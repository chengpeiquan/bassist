use std::io::{IsTerminal, stderr};
use std::path::Path;
use unicode_width::UnicodeWidthChar;

use crate::{display_path, location};

struct Paint(&'static str);
impl std::fmt::Display for Paint {
    fn fmt(&self, output: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        if self.0.is_empty() {
            Ok(())
        } else {
            write!(output, "\u{1b}[{}m", self.0)
        }
    }
}

pub struct Diagnostic<'a> {
    pub rule: &'a str,
    pub message: &'a str,
    pub compact: &'a str,
    pub help: Option<&'a str>,
    pub span: usize,
    pub warning: bool,
}

pub fn emit(path: &Path, text: &str, line: usize, column: usize, diagnostic: Diagnostic) {
    let colored =
        stderr().is_terminal() && supports_color::on(supports_color::Stream::Stderr).is_some();
    if !stderr().is_terminal() {
        eprintln!("{}: {}", location(path, line, column), diagnostic.compact);
        return;
    }
    let (icon, tone) = if diagnostic.warning {
        ("⚠", "38;2;244;191;117;1")
    } else {
        ("×", "38;2;225;80;80;1")
    };
    let (tone, link, linum, mark, help_tone, reset) = if colored {
        (
            Paint(tone),
            Paint("38;2;92;157;255;1"),
            Paint("2"),
            Paint("38;2;246;87;248"),
            Paint("38;2;106;159;181"),
            Paint("0"),
        )
    } else {
        (
            Paint(""),
            Paint(""),
            Paint(""),
            Paint(""),
            Paint(""),
            Paint(""),
        )
    };
    let lines: Vec<&str> = text.lines().collect();
    let current = lines.get(line.wrapping_sub(1)).copied().unwrap_or("");
    let (shown, underline_at, span) = window(current, column, diagnostic.span);
    let shown_lines = [line.saturating_sub(1), line, line + 1]
        .into_iter()
        .filter(|number| (1..=lines.len()).contains(number))
        .collect::<Vec<_>>();
    let width = shown_lines
        .iter()
        .map(|number| number.to_string().len())
        .max()
        .unwrap_or(1);
    eprintln!();
    eprintln!(
        "  {tone}{icon} {}{reset}: {}",
        diagnostic.rule, diagnostic.message
    );
    eprintln!(
        "    ╭─[{link}{}{reset}:{line}:{column}]",
        display_path(path)
    );
    for number in shown_lines {
        let content = if number == line {
            shown.as_str()
        } else {
            lines[number - 1]
        };
        eprintln!(" {linum}{number:>width$}{reset} │ {content}");
        if number == line {
            let indent = " ".repeat(underline_at + 1);
            let bar = "─".repeat(span.max(1));
            eprintln!(" {pad:width$} ·{indent}{mark}{bar}{reset}", pad = "");
        }
    }
    eprintln!(" {:width$} ╰────", "");
    if let Some(help) = diagnostic.help {
        eprintln!("  {help_tone}help:{reset} {help}");
    }
}

fn window(line: &str, column: usize, span: usize) -> (String, usize, usize) {
    let chars: Vec<char> = line.chars().collect();
    let start = column.saturating_sub(1).min(chars.len());
    let span = span.max(1).min(chars.len().saturating_sub(start));
    let from = start.saturating_sub(24);
    let mut to = (from + 88).max(start + span).min(chars.len());
    if to - from > 96 {
        to = (from + 96).min(chars.len());
    }
    let mut shown: String = chars[from..to].iter().collect();
    let mut at = display_width(&chars[from..start].iter().collect::<String>());
    if from > 0 {
        shown.insert(0, '…');
        at += 1;
    }
    if to < chars.len() {
        shown.push('…');
    }
    (
        shown,
        at,
        display_width(&chars[start..start + span].iter().collect::<String>()).max(1),
    )
}

fn display_width(text: &str) -> usize {
    text.chars().map(|char| char.width().unwrap_or(0)).sum()
}
