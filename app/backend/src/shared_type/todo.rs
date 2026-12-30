use serde::Deserialize;
use serde::Serialize;

#[derive(Default, Deserialize, Serialize, Debug, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub(crate) struct Lists {
    pub(crate) pending: Vec<Card>,
    pub(crate) ongoing: Vec<Card>,
    pub(crate) reviewing: Vec<Card>,
}

#[derive(Deserialize, Serialize, Debug, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub(crate) struct Card {
    pub(crate) title: String,
    pub(crate) detail: String,
    pub(crate) deadline: String,
}
