//! #[tauri::command] の薄い層。規則はすべて repo にある。
//! JS からの呼び方は src-tauri/COMMANDS.md を参照。

use std::sync::Mutex;

use rusqlite::Connection;
use tauri::{Builder, Runtime, State};

use crate::repo::{
    self, Context, CreateItemInput, CreateProjectInput, Error, IdInput, IdsInput, Item, ListAll,
    NameInput, Project, RenameContextInput, Result, SettingInput, UpdateItemInput,
    UpdateProjectInput,
};

type Db = Mutex<Connection>;

/// 全コマンドを登録する。
pub fn register<R: Runtime>(builder: Builder<R>) -> Builder<R> {
    builder.invoke_handler(tauri::generate_handler![
        list_all,
        create_item,
        update_item,
        restore_item,
        empty_trash,
        reorder_items,
        create_project,
        update_project,
        reorder_projects,
        create_context,
        rename_context,
        delete_context,
        set_setting,
    ])
}

fn with<T>(db: State<'_, Db>, f: impl FnOnce(&Connection) -> Result<T>) -> Result<T> {
    let conn = db
        .lock()
        .map_err(|_| Error::Internal("データベースの鍵が壊れています".into()))?;
    f(&conn)
}

#[tauri::command]
fn list_all(db: State<'_, Db>) -> Result<ListAll> {
    with(db, repo::list_all)
}

#[tauri::command]
fn create_item(db: State<'_, Db>, input: CreateItemInput) -> Result<Item> {
    with(db, |c| repo::create_item(c, input))
}

#[tauri::command]
fn update_item(db: State<'_, Db>, input: UpdateItemInput) -> Result<Item> {
    with(db, |c| repo::update_item(c, input))
}

#[tauri::command]
fn restore_item(db: State<'_, Db>, input: IdInput) -> Result<Item> {
    with(db, |c| repo::restore_item(c, input))
}

#[tauri::command]
fn empty_trash(db: State<'_, Db>) -> Result<usize> {
    with(db, repo::empty_trash)
}

#[tauri::command]
fn reorder_items(db: State<'_, Db>, input: IdsInput) -> Result<()> {
    with(db, |c| repo::reorder_items(c, input))
}

#[tauri::command]
fn create_project(db: State<'_, Db>, input: CreateProjectInput) -> Result<Project> {
    with(db, |c| repo::create_project(c, input))
}

#[tauri::command]
fn update_project(db: State<'_, Db>, input: UpdateProjectInput) -> Result<Project> {
    with(db, |c| repo::update_project(c, input))
}

#[tauri::command]
fn reorder_projects(db: State<'_, Db>, input: IdsInput) -> Result<()> {
    with(db, |c| repo::reorder_projects(c, input))
}

#[tauri::command]
fn create_context(db: State<'_, Db>, input: NameInput) -> Result<Context> {
    with(db, |c| repo::create_context(c, input))
}

#[tauri::command]
fn rename_context(db: State<'_, Db>, input: RenameContextInput) -> Result<Context> {
    with(db, |c| repo::rename_context(c, input))
}

#[tauri::command]
fn delete_context(db: State<'_, Db>, input: IdInput) -> Result<()> {
    with(db, |c| repo::delete_context(c, input))
}

#[tauri::command]
fn set_setting(db: State<'_, Db>, input: SettingInput) -> Result<()> {
    with(db, |c| repo::set_setting(c, input))
}

#[cfg(test)]
mod tests {
    use serde_json::{Value, json};
    use tauri::test::{
        INVOKE_KEY, MockRuntime, get_ipc_response, mock_builder, mock_context, noop_assets,
    };
    use tauri::webview::InvokeRequest;
    use tauri::{WebviewWindow, WebviewWindowBuilder};

    use super::*;
    use crate::db;

    fn app() -> (tauri::App<MockRuntime>, WebviewWindow<MockRuntime>) {
        let app = register(mock_builder())
            .manage(Mutex::new(db::open_in_memory().unwrap()))
            .build(mock_context(noop_assets()))
            .unwrap();
        let w = WebviewWindowBuilder::new(&app, "main", Default::default())
            .build()
            .unwrap();
        (app, w)
    }

    /// JS の `invoke(cmd, args)` と同じ形で呼ぶ。
    fn invoke(
        w: &WebviewWindow<MockRuntime>,
        cmd: &str,
        args: Value,
    ) -> std::result::Result<Value, Value> {
        get_ipc_response(
            w,
            InvokeRequest {
                cmd: cmd.into(),
                callback: tauri::ipc::CallbackFn(0),
                error: tauri::ipc::CallbackFn(1),
                url: "tauri://localhost".parse().unwrap(),
                body: tauri::ipc::InvokeBody::Json(args),
                headers: Default::default(),
                invoke_key: INVOKE_KEY.into(),
            },
        )
        .map(|b| b.deserialize::<Value>().unwrap())
    }

    #[test]
    fn every_command_works_with_documented_payloads() {
        let (_app, w) = app();

        let all = invoke(&w, "list_all", json!({})).unwrap();
        assert_eq!(all["contexts"].as_array().unwrap().len(), 4);
        assert_eq!(all["settings"], json!({}));

        let p = invoke(
            &w,
            "create_project",
            json!({ "input": { "title": "引っ越し" } }),
        )
        .unwrap();
        let pid = p["id"].as_str().unwrap().to_string();
        let p2 = invoke(
            &w,
            "create_project",
            json!({ "input": { "title": "b", "status": "someday" } }),
        )
        .unwrap();
        let p = invoke(
            &w,
            "update_project",
            json!({ "input": { "id": pid, "patch": { "status": "done" } } }),
        )
        .unwrap();
        assert_eq!(p["status"], "done");
        assert_eq!(
            invoke(
                &w,
                "reorder_projects",
                json!({ "input": { "ids": [pid, p2["id"]] } })
            )
            .unwrap(),
            Value::Null
        );

        let ctx = invoke(
            &w,
            "create_context",
            json!({ "input": { "name": "@会社" } }),
        )
        .unwrap();
        let cid = ctx["id"].as_str().unwrap().to_string();
        let ctx = invoke(
            &w,
            "rename_context",
            json!({ "input": { "id": cid, "name": "@職場" } }),
        )
        .unwrap();
        assert_eq!(ctx["name"], "@職場");

        let a = invoke(
            &w,
            "create_item",
            json!({ "input": { "title": "見積もり", "projectId": pid, "contextId": cid } }),
        )
        .unwrap();
        assert_eq!(a["status"], "inbox");
        assert_eq!(a["projectId"], pid);
        let aid = a["id"].as_str().unwrap().to_string();
        let b = invoke(
            &w,
            "create_item",
            json!({ "input": { "title": "予約", "status": "calendar", "date": "2026-12-24" } }),
        )
        .unwrap();

        let a = invoke(
            &w,
            "update_item",
            json!({ "input": { "id": aid, "patch": { "status": "waiting", "waitingFor": "山田", "projectId": null } } }),
        )
        .unwrap();
        assert_eq!(a["waitingFor"], "山田");
        assert_eq!(a["projectId"], Value::Null);

        assert_eq!(
            invoke(
                &w,
                "reorder_items",
                json!({ "input": { "ids": [b["id"], aid] } })
            )
            .unwrap(),
            Value::Null
        );
        assert_eq!(
            invoke(&w, "delete_context", json!({ "input": { "id": cid } })).unwrap(),
            Value::Null
        );

        invoke(
            &w,
            "update_item",
            json!({ "input": { "id": aid, "patch": { "status": "trash" } } }),
        )
        .unwrap();
        let a = invoke(&w, "restore_item", json!({ "input": { "id": aid } })).unwrap();
        assert_eq!(a["status"], "waiting");
        invoke(
            &w,
            "update_item",
            json!({ "input": { "id": aid, "patch": { "status": "trash" } } }),
        )
        .unwrap();
        assert_eq!(invoke(&w, "empty_trash", json!({})).unwrap(), json!(1));

        assert_eq!(
            invoke(
                &w,
                "set_setting",
                json!({ "input": { "key": "sound_enabled", "value": "false" } })
            )
            .unwrap(),
            Value::Null
        );
        let all = invoke(&w, "list_all", json!({})).unwrap();
        assert_eq!(all["settings"], json!({ "sound_enabled": "false" }));
        assert_eq!(all["items"].as_array().unwrap().len(), 1);
    }

    #[test]
    fn rule_errors_reach_js_as_japanese_strings() {
        let (_app, w) = app();
        let e = invoke(&w, "create_item", json!({ "input": { "title": "  " } })).unwrap_err();
        assert_eq!(e, json!("題を入力してください"));
        let e = invoke(&w, "restore_item", json!({ "input": { "id": "nope" } })).unwrap_err();
        assert!(e.as_str().unwrap().starts_with("見つかりません"), "{e}");
    }
}
