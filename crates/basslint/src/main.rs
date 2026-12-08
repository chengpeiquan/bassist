mod json;
mod markdown;
mod report;

use std::{env, fs, path::Path, process::ExitCode};

pub(crate) fn display_path(path: &Path) -> String {
    let Ok(cwd) = env::current_dir() else {
        return path.display().to_string();
    };
    let (Ok(cwd), Ok(file)) = (fs::canonicalize(&cwd), fs::canonicalize(path)) else {
        return path.display().to_string();
    };
    file.strip_prefix(cwd)
        .ok()
        .filter(|relative| !relative.as_os_str().is_empty())
        .map(|relative| relative.display().to_string())
        .unwrap_or_else(|| path.display().to_string())
}

pub(crate) fn location(path: &Path, line: usize, column: usize) -> String {
    format!("{}:{line}:{column}", display_path(path))
}

fn run(path: &Path, fix: bool) -> Result<bool, String> {
    let jsonc = match path.extension().and_then(|ext| ext.to_str()) {
        Some("jsonc") => true,
        Some("json") => false,
        Some("md" | "markdown") => return markdown::run(path, fix),
        _ => return Err("expected a .json, .jsonc, .md or .markdown file".into()),
    };
    let text = fs::read_to_string(path).map_err(|error| error.to_string())?;
    if path.file_name().is_some_and(|name| name == "package.json") {
        return Ok(true);
    }
    let check = json::check(&text, jsonc)?;
    if fix && let Some(fixed) = check.fixed {
        if !json::check(&fixed, jsonc)?.problems.is_empty() {
            return Err("refusing to write an unverified fix".into());
        }
        fs::write(path, fixed).map_err(|error| error.to_string())?;
        return Ok(true);
    }
    for (offset, message) in &check.problems {
        let prefix = &text[..*offset];
        let line = prefix.bytes().filter(|byte| *byte == b'\n').count() + 1;
        let column = prefix.rsplit('\n').next().unwrap_or("").chars().count() + 1;
        report::emit(
            path,
            &text,
            line,
            column,
            report::Diagnostic {
                rule: "json",
                message,
                compact: message,
                help: None,
                span: json_span(&text[*offset..]),
                warning: false,
            },
        );
    }
    Ok(check.problems.is_empty())
}

fn json_span(text: &str) -> usize {
    let mut chars = text.chars();
    if chars.next() != Some('"') {
        return text
            .chars()
            .take_while(|char| !char.is_whitespace())
            .count()
            .max(1);
    }
    let mut count = 1;
    let mut escaped = false;
    for char in chars {
        count += 1;
        if escaped {
            escaped = false;
            continue;
        }
        if char == '\\' {
            escaped = true;
        } else if char == '"' {
            return count;
        }
    }
    count.max(1)
}

fn main() -> ExitCode {
    let mut fix = false;
    let mut files = Vec::new();
    for arg in env::args_os().skip(1) {
        if arg == "--fix" {
            fix = true;
        } else {
            files.push(arg);
        }
    }
    if files.is_empty() {
        eprintln!("Usage: basslint [--fix] FILE ... (JSON, JSONC or Markdown)");
        return ExitCode::from(2);
    }
    let mut success = true;
    for file in files {
        let path = Path::new(&file);
        success &= run(path, fix).unwrap_or_else(|message| {
            eprintln!("{}: {message}", path.display());
            false
        });
    }
    ExitCode::from(u8::from(!success))
}
