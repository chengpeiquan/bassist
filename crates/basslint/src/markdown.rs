use std::{fs, path::Path};

pub fn run(path: &Path, fix: bool) -> Result<bool, String> {
    let text = fs::read_to_string(path).map_err(|error| error.to_string())?;
    if fix {
        let result = autocorrect::format_for(&text, "md");
        if !result.error.is_empty() {
            return Err(result.error);
        }
        if result.out != text {
            fs::write(path, result.out).map_err(|error| error.to_string())?;
        }
        return Ok(true);
    }
    let result = autocorrect::lint_for(&text, "md");
    if !result.error.is_empty() {
        return Err(result.error);
    }
    for change in &result.lines {
        let compact = format!("autocorrect: {:?} -> {:?}", change.old, change.new);
        let old_line = clip(change.old.lines().next().unwrap_or(""), 28);
        let new_line = clip(change.new.lines().next().unwrap_or(""), 72);
        let message = format!("{old_line:?} -> {:?}", clip(&new_line, 28));
        crate::report::emit(
            path,
            &text,
            change.line,
            change.col,
            crate::report::Diagnostic {
                rule: "autocorrect",
                message: &message,
                compact: &compact,
                help: (new_line.chars().count() > 28).then_some(new_line.as_str()),
                span: change.old.lines().next().unwrap_or("").chars().count(),
                warning: true,
            },
        );
    }
    Ok(result.lines.is_empty())
}

fn clip(text: &str, max: usize) -> String {
    let mut clipped: String = text.chars().take(max).collect();
    if text.chars().count() > max {
        clipped.push('…');
    }
    clipped
}
