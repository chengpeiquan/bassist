use std::{fs, path::Path, process::Command};

fn lint(path: &Path, fix: bool) -> std::process::Output {
    let mut command = Command::new(env!("CARGO_BIN_EXE_basslint"));
    if fix {
        command.arg("--fix");
    }
    command.arg(path).output().unwrap()
}

#[test]
fn checks_and_fixes_without_losing_comments() {
    let directory = tempfile::tempdir().unwrap();
    let file = directory.path().join("messages.jsonc");
    let source = "[{\r\n  // ten\r\n  \"item10\": {\"z\":1,\"a\":0},\r\n  // two\r\n  \"item2\": 2,\r\n}]\r\n";
    let expected = "[{\r\n  // two\r\n  \"item2\": 2,\r\n  // ten\r\n  \"item10\": {\"a\":0,\"z\":1},\r\n}]\r\n";
    fs::write(&file, source).unwrap();
    assert!(!lint(&file, false).status.success());
    assert_eq!(fs::read_to_string(&file).unwrap(), source);
    for _ in 0..2 {
        let output = lint(&file, true);
        assert!(
            output.status.success(),
            "{}",
            String::from_utf8_lossy(&output.stderr)
        );
        assert_eq!(fs::read_to_string(&file).unwrap(), expected);
    }
    assert!(lint(&file, false).status.success());
}

#[test]
fn unsafe_and_invalid_inputs_are_unchanged() {
    let directory = tempfile::tempdir().unwrap();
    for (name, source) in [
        ("duplicate.json", r#"{"z":1,"a":2,"\u0061":3}"#),
        ("strict.json", "{ // comment\n\"z\": 1 }"),
        ("ambiguous.jsonc", "{\"z\":1, // attached to z\n\"a\":2}"),
        ("missing.jsonc", "{\"z\":1 \"a\":2}"),
    ] {
        let file = directory.path().join(name);
        fs::write(&file, source).unwrap();
        assert!(!lint(&file, true).status.success(), "{name}");
        assert_eq!(fs::read_to_string(&file).unwrap(), source);
    }
}
#[test]
fn markdown_copywriting() {
    let directory = tempfile::tempdir().unwrap();
    let file = directory.path().join("guide.md");
    let source = "# EnglishHeading\n\n## 使用Rust\n\n我用Rust写了3个工具。日本語のRust。한국어Rust。DeutschundRust。FrançaisetRust。\n\n中文APIです。中文字APIです。\n\n`中文API` 和[中文API](https://example.com/中文API)。\n\n```js\nconst text = '中文API'\n```\n";
    let expected = "# EnglishHeading\n\n## 使用 Rust\n\n我用 Rust 写了 3 个工具。日本語の Rust。한국어 Rust。DeutschundRust。FrançaisetRust。\n\n中文 API です。中文字 API です。\n\n`中文API` 和[中文 API](https://example.com/中文API)。\n\n```js\nconst text = '中文 API'\n```\n";
    fs::write(&file, source).unwrap();
    let report = lint(&file, false);
    assert_eq!(report.status.code(), Some(1));
    assert!(String::from_utf8_lossy(&report.stderr).contains("guide.md:3:"));
    assert_eq!(fs::read_to_string(&file).unwrap(), source);
    for _ in 0..2 {
        assert!(lint(&file, true).status.success());
        assert_eq!(fs::read_to_string(&file).unwrap(), expected);
    }
    assert!(lint(&file, false).status.success());
}
