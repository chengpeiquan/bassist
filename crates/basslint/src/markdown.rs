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
        eprintln!(
            "{}:{}:{}: autocorrect: {:?} -> {:?}",
            path.display(),
            change.line,
            change.col,
            change.old,
            change.new
        );
    }
    Ok(result.lines.is_empty())
}
