//! items / projects / contexts / settings の読み書きと規則。
//! 規則(状態の遷移、日付の必須、並び順)はすべてここで守る。

use std::collections::BTreeMap;

use rusqlite::{Connection, OptionalExtension, Row};
use serde::{Deserialize, Deserializer, Serialize, Serializer};

// ---------- エラー ----------

#[derive(Debug, thiserror::Error)]
pub enum Error {
    /// 入力の誤り。メッセージは日本語(D15)
    #[error("{0}")]
    Validation(String),
    #[error("見つかりません: {0}")]
    NotFound(String),
    #[error("その状態には移せません: {from} → {to}")]
    InvalidTransition { from: String, to: String },
    #[error("データベースのエラーです: {0}")]
    Db(#[from] rusqlite::Error),
    #[error("内部のエラーです: {0}")]
    Internal(String),
}

/// Tauri へはメッセージの文字列として渡す。
impl Serialize for Error {
    fn serialize<S: Serializer>(&self, s: S) -> std::result::Result<S::Ok, S::Error> {
        s.serialize_str(&self.to_string())
    }
}

pub type Result<T> = std::result::Result<T, Error>;

// ---------- 型 ----------

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum ItemStatus {
    Inbox,
    Next,
    Waiting,
    Someday,
    Calendar,
    Done,
    Trash,
}

impl ItemStatus {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Inbox => "inbox",
            Self::Next => "next",
            Self::Waiting => "waiting",
            Self::Someday => "someday",
            Self::Calendar => "calendar",
            Self::Done => "done",
            Self::Trash => "trash",
        }
    }

    pub fn parse(s: &str) -> Result<Self> {
        Ok(match s {
            "inbox" => Self::Inbox,
            "next" => Self::Next,
            "waiting" => Self::Waiting,
            "someday" => Self::Someday,
            "calendar" => Self::Calendar,
            "done" => Self::Done,
            "trash" => Self::Trash,
            _ => return Err(Error::Validation(format!("項目の状態が不明です: {s}"))),
        })
    }

    /// 進行中の 5 状態(D3)。
    pub fn is_active(self) -> bool {
        !matches!(self, Self::Done | Self::Trash)
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum ProjectStatus {
    Active,
    Someday,
    Done,
    Trash,
}

impl ProjectStatus {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Active => "active",
            Self::Someday => "someday",
            Self::Done => "done",
            Self::Trash => "trash",
        }
    }

    pub fn parse(s: &str) -> Result<Self> {
        Ok(match s {
            "active" => Self::Active,
            "someday" => Self::Someday,
            "done" => Self::Done,
            "trash" => Self::Trash,
            _ => {
                return Err(Error::Validation(format!(
                    "プロジェクトの状態が不明です: {s}"
                )));
            }
        })
    }
}

#[derive(Debug, Clone, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Item {
    pub id: String,
    pub title: String,
    pub notes: String,
    pub status: ItemStatus,
    pub project_id: Option<String>,
    pub context_id: Option<String>,
    pub waiting_for: Option<String>,
    pub date: Option<String>,
    pub sort_order: i64,
    pub created_at: String,
    pub completed_at: Option<String>,
    pub trashed_from: Option<ItemStatus>,
}

#[derive(Debug, Clone, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Project {
    pub id: String,
    pub title: String,
    pub status: ProjectStatus,
    pub sort_order: i64,
    pub created_at: String,
}

#[derive(Debug, Clone, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Context {
    pub id: String,
    pub name: String,
}

#[derive(Debug, Clone, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ListAll {
    pub items: Vec<Item>,
    pub projects: Vec<Project>,
    pub contexts: Vec<Context>,
    pub settings: BTreeMap<String, String>,
}

// ---------- 入力 ----------

/// 「キーが無い」= None、「null」= Some(None)、「値」= Some(Some(v))。
fn double_option<'de, T, D>(d: D) -> std::result::Result<Option<Option<T>>, D::Error>
where
    T: Deserialize<'de>,
    D: Deserializer<'de>,
{
    Option::<T>::deserialize(d).map(Some)
}

#[derive(Debug, Clone, Default, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct CreateItemInput {
    pub title: String,
    #[serde(default)]
    pub status: Option<ItemStatus>,
    #[serde(default)]
    pub project_id: Option<String>,
    #[serde(default)]
    pub context_id: Option<String>,
    #[serde(default)]
    pub date: Option<String>,
}

#[derive(Debug, Clone, Default, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct ItemPatch {
    #[serde(default)]
    pub title: Option<String>,
    #[serde(default)]
    pub notes: Option<String>,
    #[serde(default)]
    pub status: Option<ItemStatus>,
    #[serde(default, deserialize_with = "double_option")]
    pub project_id: Option<Option<String>>,
    #[serde(default, deserialize_with = "double_option")]
    pub context_id: Option<Option<String>>,
    #[serde(default, deserialize_with = "double_option")]
    pub waiting_for: Option<Option<String>>,
    #[serde(default, deserialize_with = "double_option")]
    pub date: Option<Option<String>>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct UpdateItemInput {
    pub id: String,
    pub patch: ItemPatch,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct IdInput {
    pub id: String,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct IdsInput {
    pub ids: Vec<String>,
}

#[derive(Debug, Clone, Default, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct CreateProjectInput {
    pub title: String,
    #[serde(default)]
    pub status: Option<ProjectStatus>,
}

#[derive(Debug, Clone, Default, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct ProjectPatch {
    #[serde(default)]
    pub title: Option<String>,
    #[serde(default)]
    pub status: Option<ProjectStatus>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct UpdateProjectInput {
    pub id: String,
    pub patch: ProjectPatch,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct NameInput {
    pub name: String,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct RenameContextInput {
    pub id: String,
    pub name: String,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct SettingInput {
    pub key: String,
    pub value: String,
}

// ---------- 共通 ----------

fn now() -> String {
    chrono::Utc::now().to_rfc3339_opts(chrono::SecondsFormat::Millis, true)
}

fn new_id() -> String {
    uuid::Uuid::new_v4().to_string()
}

// ---------- SQL との変換 ----------

macro_rules! sql_enum {
    ($t:ty) => {
        impl rusqlite::types::ToSql for $t {
            // rusqlite 0.44 から to_sql は Assign を受け取る形(ToSqlOutput は無い)
            fn to_sql(&self, a: rusqlite::types::Assign) -> rusqlite::Result<()> {
                self.as_str().to_sql(a)
            }
        }
        impl rusqlite::types::FromSql for $t {
            fn column_result(
                v: rusqlite::types::ValueRef<'_>,
            ) -> rusqlite::types::FromSqlResult<Self> {
                <$t>::parse(v.as_str()?)
                    .map_err(|e| rusqlite::types::FromSqlError::Other(e.to_string().into()))
            }
        }
    };
}
sql_enum!(ItemStatus);
sql_enum!(ProjectStatus);

// ---------- 検証 ----------

fn valid_title(title: &str) -> Result<String> {
    let t = title.trim();
    if t.is_empty() {
        return Err(Error::Validation("題を入力してください".into()));
    }
    Ok(t.to_string())
}

/// `YYYY-MM-DD` で、実在する日付であること。
fn valid_date(date: &str) -> Result<()> {
    let ok = chrono::NaiveDate::parse_from_str(date, "%Y-%m-%d")
        .is_ok_and(|d| d.format("%Y-%m-%d").to_string() == date);
    if ok {
        Ok(())
    } else {
        Err(Error::Validation(format!(
            "日付は YYYY-MM-DD で、実在する日にしてください: {date}"
        )))
    }
}

fn exists(conn: &Connection, table: &'static str, id: &str) -> Result<()> {
    let found = conn
        .query_row(
            &format!("SELECT 1 FROM {table} WHERE id = ?1"),
            [id],
            |_| Ok(()),
        )
        .optional()?;
    found.ok_or_else(|| Error::NotFound(format!("{table} {id}")))
}

fn next_order(conn: &Connection, table: &'static str) -> Result<i64> {
    Ok(conn.query_row(
        &format!("SELECT COALESCE(MAX(sort_order), 0) + 1 FROM {table}"),
        [],
        |r| r.get(0),
    )?)
}

/// D9:渡された行が今持つ sort_order を昇順に並べ、配列の順に割り当てる。
fn reorder(conn: &Connection, table: &'static str, ids: &[String]) -> Result<()> {
    let mut seen = std::collections::HashSet::new();
    if let Some(dup) = ids.iter().find(|id| !seen.insert(id.as_str())) {
        return Err(Error::Validation(format!("同じ id が 2 回あります: {dup}")));
    }
    let tx = conn.unchecked_transaction()?;
    let mut slots = Vec::with_capacity(ids.len());
    for id in ids {
        let order: Option<i64> = tx
            .query_row(
                &format!("SELECT sort_order FROM {table} WHERE id = ?1"),
                [id],
                |r| r.get(0),
            )
            .optional()?;
        slots.push(order.ok_or_else(|| Error::NotFound(format!("{table} {id}")))?);
    }
    slots.sort_unstable();
    for (id, order) in ids.iter().zip(slots) {
        tx.execute(
            &format!("UPDATE {table} SET sort_order = ?1 WHERE id = ?2"),
            (order, id),
        )?;
    }
    tx.commit()?;
    Ok(())
}

// ---------- items ----------

const ITEM_COLS: &str = "id, title, notes, status, project_id, context_id, waiting_for, date, \
                         sort_order, created_at, completed_at, trashed_from";

fn item_from_row(r: &Row) -> rusqlite::Result<Item> {
    Ok(Item {
        id: r.get(0)?,
        title: r.get(1)?,
        notes: r.get(2)?,
        status: r.get(3)?,
        project_id: r.get(4)?,
        context_id: r.get(5)?,
        waiting_for: r.get(6)?,
        date: r.get(7)?,
        sort_order: r.get(8)?,
        created_at: r.get(9)?,
        completed_at: r.get(10)?,
        trashed_from: r.get(11)?,
    })
}

pub fn get_item(conn: &Connection, id: &str) -> Result<Item> {
    conn.query_row(
        &format!("SELECT {ITEM_COLS} FROM items WHERE id = ?1"),
        [id],
        item_from_row,
    )
    .optional()?
    .ok_or_else(|| Error::NotFound(format!("items {id}")))
}

pub fn list_items(conn: &Connection) -> Result<Vec<Item>> {
    let mut stmt = conn.prepare(&format!(
        "SELECT {ITEM_COLS} FROM items ORDER BY sort_order, rowid"
    ))?;
    let rows = stmt.query_map([], item_from_row)?;
    Ok(rows.collect::<rusqlite::Result<_>>()?)
}

fn save_item(conn: &Connection, it: &Item) -> Result<()> {
    conn.execute(
        "UPDATE items SET title = ?2, notes = ?3, status = ?4, project_id = ?5, context_id = ?6,
            waiting_for = ?7, date = ?8, sort_order = ?9, completed_at = ?10, trashed_from = ?11
         WHERE id = ?1",
        rusqlite::params![
            it.id,
            it.title,
            it.notes,
            it.status,
            it.project_id,
            it.context_id,
            it.waiting_for,
            it.date,
            it.sort_order,
            it.completed_at,
            it.trashed_from,
        ],
    )?;
    Ok(())
}

fn require_calendar_date(it: &Item) -> Result<()> {
    if it.status == ItemStatus::Calendar && it.date.is_none() {
        return Err(Error::Validation(
            "日付指定(calendar)には日付が要ります".into(),
        ));
    }
    Ok(())
}

pub fn create_item(conn: &Connection, input: CreateItemInput) -> Result<Item> {
    let status = input.status.unwrap_or(ItemStatus::Inbox);
    if !status.is_active() {
        return Err(Error::Validation(format!(
            "{} の状態では作れません",
            status.as_str()
        )));
    }
    let item = Item {
        id: new_id(),
        title: valid_title(&input.title)?,
        notes: String::new(),
        status,
        project_id: input.project_id,
        context_id: input.context_id,
        waiting_for: None,
        date: input.date,
        sort_order: next_order(conn, "items")?,
        created_at: now(),
        completed_at: None,
        trashed_from: None,
    };
    if let Some(d) = &item.date {
        valid_date(d)?;
    }
    require_calendar_date(&item)?;
    if let Some(p) = &item.project_id {
        exists(conn, "projects", p)?;
    }
    if let Some(c) = &item.context_id {
        exists(conn, "contexts", c)?;
    }
    conn.execute(
        &format!("INSERT INTO items ({ITEM_COLS}) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)"),
        rusqlite::params![
            item.id,
            item.title,
            item.notes,
            item.status,
            item.project_id,
            item.context_id,
            item.waiting_for,
            item.date,
            item.sort_order,
            item.created_at,
            item.completed_at,
            item.trashed_from,
        ],
    )?;
    Ok(item)
}

/// D3:進行中の 5 状態の間は自由。done からは next と trash だけ。trash からは restore_item だけ。
fn check_transition(from: ItemStatus, to: ItemStatus) -> Result<()> {
    let ok = from == to
        || from.is_active()
        || (from == ItemStatus::Done && matches!(to, ItemStatus::Next | ItemStatus::Trash));
    if ok && from != ItemStatus::Trash {
        Ok(())
    } else {
        Err(Error::InvalidTransition {
            from: from.as_str().into(),
            to: to.as_str().into(),
        })
    }
}

pub fn update_item(conn: &Connection, input: UpdateItemInput) -> Result<Item> {
    let cur = get_item(conn, &input.id)?;
    let p = input.patch;
    // ゴミ箱の項目は状態も中身も変えない(戻すのは restore_item)
    check_transition(cur.status, p.status.unwrap_or(cur.status))?;
    let mut next = cur.clone();
    if let Some(t) = &p.title {
        next.title = valid_title(t)?;
    }
    if let Some(n) = p.notes {
        next.notes = n;
    }
    if let Some(v) = p.project_id {
        if let Some(id) = &v {
            exists(conn, "projects", id)?;
        }
        next.project_id = v;
    }
    if let Some(v) = p.context_id {
        if let Some(id) = &v {
            exists(conn, "contexts", id)?;
        }
        next.context_id = v;
    }
    if let Some(v) = p.waiting_for {
        next.waiting_for = v;
    }
    if let Some(v) = p.date {
        if let Some(d) = &v {
            valid_date(d)?;
        }
        next.date = v;
    }
    if let Some(to) = p.status
        && to != cur.status
    {
        if to == ItemStatus::Done {
            next.completed_at = Some(now());
        } else if cur.status == ItemStatus::Done && to == ItemStatus::Next {
            next.completed_at = None; // D4:完了の取り消し
        }
        if to == ItemStatus::Trash {
            next.trashed_from = Some(cur.status); // completed_at は残す
        }
        next.status = to;
        next.sort_order = next_order(conn, "items")?;
    }
    require_calendar_date(&next)?;
    save_item(conn, &next)?;
    Ok(next)
}

pub fn restore_item(conn: &Connection, input: IdInput) -> Result<Item> {
    let mut it = get_item(conn, &input.id)?;
    if it.status != ItemStatus::Trash {
        return Err(Error::InvalidTransition {
            from: it.status.as_str().into(),
            to: "restore".into(),
        });
    }
    it.status = it.trashed_from.take().unwrap_or(ItemStatus::Inbox);
    it.sort_order = next_order(conn, "items")?;
    save_item(conn, &it)?;
    Ok(it)
}

/// 完了 1 件あたりの EXP。
const EXP_PER_DONE: i64 = 10;

/// D10:ゴミ箱の項目とプロジェクトを消す。D16:消した項目の数だけを返す。
/// D17:消す項目のうち完了済みのものの EXP を、消す前に `exp_archived` へ足す。
pub fn empty_trash(conn: &Connection) -> Result<usize> {
    let tx = conn.unchecked_transaction()?;
    let completed: i64 = tx.query_row(
        "SELECT COUNT(*) FROM items WHERE status = 'trash' AND completed_at IS NOT NULL",
        [],
        |r| r.get(0),
    )?;
    if completed > 0 {
        let before: Option<String> = tx
            .query_row(
                "SELECT value FROM settings WHERE key = 'exp_archived'",
                [],
                |r| r.get(0),
            )
            .optional()?;
        let before: i64 = match before {
            Some(v) => v
                .parse()
                .map_err(|_| Error::Internal(format!("exp_archived が整数ではありません: {v}")))?,
            None => 0,
        };
        upsert_setting(
            &tx,
            "exp_archived",
            &(before + completed * EXP_PER_DONE).to_string(),
        )?;
    }
    let n = tx.execute("DELETE FROM items WHERE status = 'trash'", [])?;
    tx.execute(
        "UPDATE items SET project_id = NULL
         WHERE project_id IN (SELECT id FROM projects WHERE status = 'trash')",
        [],
    )?;
    tx.execute("DELETE FROM projects WHERE status = 'trash'", [])?;
    tx.commit()?;
    Ok(n)
}

pub fn reorder_items(conn: &Connection, input: IdsInput) -> Result<()> {
    reorder(conn, "items", &input.ids)
}

// ---------- projects ----------

const PROJECT_COLS: &str = "id, title, status, sort_order, created_at";

fn project_from_row(r: &Row) -> rusqlite::Result<Project> {
    Ok(Project {
        id: r.get(0)?,
        title: r.get(1)?,
        status: r.get(2)?,
        sort_order: r.get(3)?,
        created_at: r.get(4)?,
    })
}

pub fn get_project(conn: &Connection, id: &str) -> Result<Project> {
    conn.query_row(
        &format!("SELECT {PROJECT_COLS} FROM projects WHERE id = ?1"),
        [id],
        project_from_row,
    )
    .optional()?
    .ok_or_else(|| Error::NotFound(format!("projects {id}")))
}

pub fn list_projects(conn: &Connection) -> Result<Vec<Project>> {
    let mut stmt = conn.prepare(&format!(
        "SELECT {PROJECT_COLS} FROM projects ORDER BY sort_order, rowid"
    ))?;
    let rows = stmt.query_map([], project_from_row)?;
    Ok(rows.collect::<rusqlite::Result<_>>()?)
}

pub fn create_project(conn: &Connection, input: CreateProjectInput) -> Result<Project> {
    let status = input.status.unwrap_or(ProjectStatus::Active);
    if !matches!(status, ProjectStatus::Active | ProjectStatus::Someday) {
        return Err(Error::Validation(format!(
            "{} の状態では作れません",
            status.as_str()
        )));
    }
    let p = Project {
        id: new_id(),
        title: valid_title(&input.title)?,
        status,
        sort_order: next_order(conn, "projects")?,
        created_at: now(),
    };
    conn.execute(
        &format!("INSERT INTO projects ({PROJECT_COLS}) VALUES (?1, ?2, ?3, ?4, ?5)"),
        rusqlite::params![p.id, p.title, p.status, p.sort_order, p.created_at],
    )?;
    Ok(p)
}

/// 状態は自由に移せる(D11:trash から戻すのもこれで行う)。
/// trash にしても属する項目には触らない。状態が変わったら末尾に並ぶ。
pub fn update_project(conn: &Connection, input: UpdateProjectInput) -> Result<Project> {
    let mut p = get_project(conn, &input.id)?;
    if let Some(t) = &input.patch.title {
        p.title = valid_title(t)?;
    }
    if let Some(to) = input.patch.status
        && to != p.status
    {
        p.status = to;
        p.sort_order = next_order(conn, "projects")?;
    }
    conn.execute(
        "UPDATE projects SET title = ?2, status = ?3, sort_order = ?4 WHERE id = ?1",
        rusqlite::params![p.id, p.title, p.status, p.sort_order],
    )?;
    Ok(p)
}

pub fn reorder_projects(conn: &Connection, input: IdsInput) -> Result<()> {
    reorder(conn, "projects", &input.ids)
}

// ---------- contexts ----------

pub fn list_contexts(conn: &Connection) -> Result<Vec<Context>> {
    let mut stmt = conn.prepare("SELECT id, name FROM contexts ORDER BY rowid")?;
    let rows = stmt.query_map([], |r| {
        Ok(Context {
            id: r.get(0)?,
            name: r.get(1)?,
        })
    })?;
    Ok(rows.collect::<rusqlite::Result<_>>()?)
}

/// 前後の空白を除いて 1 文字以上、他の印と重ならないこと。
fn valid_context_name(conn: &Connection, name: &str, except_id: Option<&str>) -> Result<String> {
    let name = name.trim();
    if name.is_empty() {
        return Err(Error::Validation(
            "コンテキストの名前を入力してください".into(),
        ));
    }
    let taken = conn
        .query_row(
            "SELECT 1 FROM contexts WHERE name = ?1 AND id IS NOT ?2",
            (name, except_id),
            |_| Ok(()),
        )
        .optional()?;
    if taken.is_some() {
        return Err(Error::Validation(format!(
            "同じ名前のコンテキストがあります: {name}"
        )));
    }
    Ok(name.to_string())
}

pub fn create_context(conn: &Connection, input: NameInput) -> Result<Context> {
    let ctx = Context {
        id: new_id(),
        name: valid_context_name(conn, &input.name, None)?,
    };
    conn.execute(
        "INSERT INTO contexts (id, name) VALUES (?1, ?2)",
        (&ctx.id, &ctx.name),
    )?;
    Ok(ctx)
}

pub fn rename_context(conn: &Connection, input: RenameContextInput) -> Result<Context> {
    exists(conn, "contexts", &input.id)?;
    let name = valid_context_name(conn, &input.name, Some(&input.id))?;
    conn.execute(
        "UPDATE contexts SET name = ?2 WHERE id = ?1",
        (&input.id, &name),
    )?;
    Ok(Context { id: input.id, name })
}

/// 消すと、その印が付いた項目の context_id を NULL にする。
pub fn delete_context(conn: &Connection, input: IdInput) -> Result<()> {
    exists(conn, "contexts", &input.id)?;
    let tx = conn.unchecked_transaction()?;
    tx.execute(
        "UPDATE items SET context_id = NULL WHERE context_id = ?1",
        [&input.id],
    )?;
    tx.execute("DELETE FROM contexts WHERE id = ?1", [&input.id])?;
    tx.commit()?;
    Ok(())
}

// ---------- settings ----------

fn upsert_setting(conn: &Connection, key: &str, value: &str) -> Result<()> {
    conn.execute(
        "INSERT INTO settings (key, value) VALUES (?1, ?2)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value",
        (key, value),
    )?;
    Ok(())
}

/// 書けるキーは sound_enabled と last_review_at だけ。
/// exp_archived は empty_trash の内部だけで書く(D17)。
pub fn set_setting(conn: &Connection, input: SettingInput) -> Result<()> {
    let ok = match input.key.as_str() {
        "sound_enabled" => matches!(input.value.as_str(), "true" | "false"),
        "last_review_at" => chrono::DateTime::parse_from_rfc3339(&input.value).is_ok(),
        _ => {
            return Err(Error::Validation(format!(
                "この設定は書けません: {}",
                input.key
            )));
        }
    };
    if !ok {
        return Err(Error::Validation(format!(
            "設定 {} の値が正しくありません: {}",
            input.key, input.value
        )));
    }
    upsert_setting(conn, &input.key, &input.value)
}

fn list_settings(conn: &Connection) -> Result<BTreeMap<String, String>> {
    let mut stmt = conn.prepare("SELECT key, value FROM settings")?;
    let rows = stmt.query_map([], |r| Ok((r.get(0)?, r.get(1)?)))?;
    Ok(rows.collect::<rusqlite::Result<_>>()?)
}

/// 完了・ゴミ箱を含む全件。絞り込みは TS 側で行う。
pub fn list_all(conn: &Connection) -> Result<ListAll> {
    Ok(ListAll {
        items: list_items(conn)?,
        projects: list_projects(conn)?,
        contexts: list_contexts(conn)?,
        settings: list_settings(conn)?,
    })
}

#[cfg(test)]
mod tests;

#[cfg(test)]
mod tests_rest;
