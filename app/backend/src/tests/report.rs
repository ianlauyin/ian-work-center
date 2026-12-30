use std::fs;
use std::path::Path;
use std::process;

use crate::report::files;
use crate::report::title;

#[test]
fn reads_the_title_of_a_report() {
    assert_eq!(title("<html><head><title> Login change </title></head>"), Some("Login change"));
    assert_eq!(title("<html><head><title></title></head>"), None);
    assert_eq!(title("<html><body>text</body></html>"), None);
}

#[test]
fn lists_the_reports_in_a_folder_and_in_its_date_folders() {
    let root = Path::new("target").join(format!("test-report-{}", process::id()));
    for path in [
        "top.html",
        "old/20261206-1642-a.html",
        "refactor/20261230/1437-b.html",
        "refactor/20261230/1437-b/after.png",
        "refactor/20261230/deep/c.html",
        "refactor/images/d.html",
    ] {
        let file = root.join(path);
        fs::create_dir_all(file.parent().unwrap()).unwrap();
        fs::write(file, "<title>T</title>").unwrap();
    }
    let paths: Vec<String> = files(&root).into_iter().map(|file| file.path).collect();
    fs::remove_dir_all(&root).unwrap();
    assert_eq!(paths, ["old/20261206-1642-a.html", "refactor/20261230/1437-b.html"]);
}
