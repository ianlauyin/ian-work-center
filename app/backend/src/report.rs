use std::fs;
use std::fs::File;
use std::io::Read as _;
use std::path::Path;
use std::time::UNIX_EPOCH;

use serde_json::Value;

use crate::config;
use crate::env::PROJECTS_FILE;
use crate::env::REPORT_DIR;
use crate::shared_type::report::Repo;
use crate::shared_type::report::ReportFile;

pub(crate) fn dirs() -> Vec<(String, String)> {
    let projects: Value = fs::read_to_string(PROJECTS_FILE).ok().and_then(|text| serde_json::from_str(&text).ok()).unwrap_or_default();
    let home = config::home().unwrap_or_default();
    let mut out = vec![("ian-work-center".to_owned(), REPORT_DIR.to_owned())];
    for (name, project) in projects.as_object().into_iter().flatten() {
        let path = project.get("path").and_then(Value::as_str).unwrap_or_default();
        out.push((name.clone(), format!("{}/report", path.replacen('~', &home, 1))));
    }
    out
}

pub(crate) fn repos() -> Vec<Repo> {
    dirs()
        .into_iter()
        .filter(|(_, dir)| Path::new(dir).is_dir())
        .map(|(name, dir)| Repo { name, files: files(Path::new(&dir)) })
        .collect()
}

pub(crate) fn title(html: &str) -> Option<&str> {
    let (_, rest) = html.split_once("<title>")?;
    let (title, _) = rest.split_once("</title>")?;
    let title = title.trim();
    (!title.is_empty()).then_some(title)
}

fn names(dir: &Path) -> Vec<String> {
    fs::read_dir(dir)
        .into_iter()
        .flatten()
        .flatten()
        .map(|entry| entry.file_name().to_string_lossy().into_owned())
        .collect()
}

fn is_date(name: &str) -> bool {
    name.len() == 8 && name.bytes().all(|b| b.is_ascii_digit())
}

pub(crate) fn files(root: &Path) -> Vec<ReportFile> {
    let mut paths = Vec::new();
    for folder in names(root) {
        for name in names(&root.join(&folder)) {
            let path = format!("{folder}/{name}");
            if is_date(&name) {
                paths.extend(names(&root.join(&path)).into_iter().map(|file| format!("{path}/{file}")));
            } else {
                paths.push(path);
            }
        }
    }
    paths.retain(|path| path.ends_with(".html"));
    paths.sort();
    paths.into_iter().filter_map(|path| read(root, path)).collect()
}

fn read(root: &Path, path: String) -> Option<ReportFile> {
    let file = File::open(root.join(&path)).ok()?;
    let updated = file
        .metadata()
        .and_then(|m| m.modified())
        .ok()
        .and_then(|t| t.duration_since(UNIX_EPOCH).ok())
        .map_or(0, |d| d.as_secs());
    let mut head = Vec::new();
    let _ = file.take(4096).read_to_end(&mut head);
    let title = title(&String::from_utf8_lossy(&head)).unwrap_or_default().to_owned();
    Some(ReportFile { path, title, updated })
}
