use serde::Serialize;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub(crate) struct Repo {
    pub(crate) name: String,
    pub(crate) files: Vec<ReportFile>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub(crate) struct ReportFile {
    pub(crate) path: String,
    pub(crate) title: String,
    pub(crate) updated: u64,
}
