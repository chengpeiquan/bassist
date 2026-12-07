use jsonc_parser::{ParseOptions, ast::Value, common::Ranged, parse_to_ast};
use std::collections::HashSet;

pub struct Check {
    pub problems: Vec<(usize, String)>,
    pub fixed: Option<String>,
}

struct Visitor<'a> {
    text: &'a str,
    problems: Vec<(usize, String)>,
    safe: bool,
}

impl Visitor<'_> {
    fn render(&mut self, value: &Value) -> String {
        match value {
            Value::Array(array) => {
                let mut result = String::new();
                let mut cursor = array.start();
                for element in &array.elements {
                    result.push_str(&self.text[cursor..element.start()]);
                    result.push_str(&self.render(element));
                    cursor = element.end();
                }
                result.push_str(&self.text[cursor..array.end()]);
                result
            }
            Value::Object(object) if !object.properties.is_empty() => {
                let mut seen = HashSet::new();
                let mut entries = Vec::new();
                let mut separators = Vec::new();
                let mut cursor = object.start() + 1;
                let mut sortable = true;
                for (index, prop) in object.properties.iter().enumerate() {
                    let name = prop.name.as_str();
                    if !seen.insert(name) {
                        self.safe = false;
                        self.problems
                            .push((prop.start(), format!("duplicate key {name:?}")));
                    }
                    if index > 0 {
                        let previous = object.properties[index - 1].name.as_str();
                        if natord::compare(previous, name).is_gt() {
                            self.problems
                                .push((prop.start(), format!("sort {name:?} before {previous:?}")));
                        }
                    }
                    let gap = &self.text[cursor..prop.start()];
                    let after_comma = if index == 0 {
                        gap
                    } else {
                        gap.trim_start().strip_prefix(',').unwrap_or_else(|| {
                            sortable = false;
                            gap
                        })
                    };
                    let leading = after_comma.trim_start();
                    let whitespace = &after_comma[..after_comma.len() - leading.len()];
                    if !leading.is_empty()
                        && (!whitespace.contains('\n')
                            || leading
                                .trim_end()
                                .lines()
                                .last()
                                .is_some_and(|line| !line.trim_start().starts_with("//")))
                    {
                        sortable = false;
                    }
                    separators.push(&gap[..gap.len() - leading.len()]);
                    let prefix = &self.text[prop.start()..prop.value.start()];
                    entries.push((
                        name,
                        format!("{leading}{prefix}{}", self.render(&prop.value)),
                    ));
                    cursor = prop.value.end();
                }
                let tail = &self.text[cursor..object.end()];
                if !entries.is_sorted_by(|left, right| !natord::compare(left.0, right.0).is_gt()) {
                    if sortable && !tail.contains('/') {
                        entries.sort_by(|left, right| natord::compare(left.0, right.0));
                    } else {
                        self.safe = false;
                        self.problems.push((
                            object.start(),
                            "manual fix: ambiguous comment attachment".into(),
                        ));
                    }
                }
                let mut result = String::from("{");
                for (separator, (_, entry)) in separators.into_iter().zip(entries) {
                    result.push_str(separator);
                    result.push_str(&entry);
                }
                result.push_str(tail);
                result
            }
            _ => self.text[value.start()..value.end()].to_owned(),
        }
    }
}

pub fn check(text: &str, jsonc: bool) -> Result<Check, String> {
    let options = ParseOptions {
        allow_comments: jsonc,
        allow_trailing_commas: jsonc,
        allow_loose_object_property_names: false,
        allow_missing_commas: false,
        allow_single_quoted_strings: false,
        allow_hexadecimal_numbers: false,
        allow_unary_plus_numbers: false,
        allow_bare_decimal_point_numbers: false,
        allow_non_finite_numbers: false,
        allow_extended_string_escapes: false,
    };
    let parsed =
        parse_to_ast(text, &Default::default(), &options).map_err(|error| error.to_string())?;
    let value = parsed.value.ok_or("expected a JSON value")?;
    let mut visitor = Visitor {
        text,
        problems: vec![],
        safe: true,
    };
    let body = visitor.render(&value);
    let fixed = (visitor.safe && !visitor.problems.is_empty())
        .then(|| format!("{}{}{}", &text[..value.start()], body, &text[value.end()..]));
    Ok(Check {
        problems: visitor.problems,
        fixed,
    })
}
