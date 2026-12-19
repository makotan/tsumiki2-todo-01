//! projects / contexts / settings / list_all の試験。
use super::*;
use crate::db;

fn conn() -> Connection {
    db::open_in_memory().unwrap()
}

fn mk_project(conn: &Connection, title: &str) -> Project {
    create_project(
        conn,
        CreateProjectInput {
            title: title.into(),
            ..Default::default()
        },
    )
    .unwrap()
}

fn project_status(conn: &Connection, id: &str, status: ProjectStatus) -> Result<Project> {
    update_project(
        conn,
        UpdateProjectInput {
            id: id.into(),
            patch: ProjectPatch {
                status: Some(status),
                ..Default::default()
            },
        },
    )
}

fn mk_item_in(conn: &Connection, project: Option<&str>, context: Option<&str>) -> Item {
    create_item(
        conn,
        CreateItemInput {
            title: "行動".into(),
            project_id: project.map(Into::into),
            context_id: context.map(Into::into),
            ..Default::default()
        },
    )
    .unwrap()
}

fn mk_context(conn: &Connection, name: &str) -> Result<Context> {
    create_context(conn, NameInput { name: name.into() })
}

fn setting(conn: &Connection, key: &str, value: &str) -> Result<()> {
    set_setting(
        conn,
        SettingInput {
            key: key.into(),
            value: value.into(),
        },
    )
}

// ----- projects -----

#[test]
fn create_project_defaults_to_active_and_appends() {
    let c = conn();
    let a = mk_project(&c, "  引っ越し ");
    let b = mk_project(&c, "b");
    assert_eq!(a.title, "引っ越し");
    assert_eq!(a.status, ProjectStatus::Active);
    assert!(b.sort_order > a.sort_order);
    assert!(chrono::DateTime::parse_from_rfc3339(&a.created_at).is_ok());
    assert_eq!(get_project(&c, &a.id).unwrap(), a);
}

#[test]
fn create_project_accepts_someday_but_not_done_or_trash() {
    let c = conn();
    let p = create_project(
        &c,
        CreateProjectInput {
            title: "x".into(),
            status: Some(ProjectStatus::Someday),
        },
    )
    .unwrap();
    assert_eq!(p.status, ProjectStatus::Someday);
    for s in [ProjectStatus::Done, ProjectStatus::Trash] {
        let e = create_project(
            &c,
            CreateProjectInput {
                title: "x".into(),
                status: Some(s),
            },
        )
        .unwrap_err();
        assert!(matches!(e, Error::Validation(_)), "{e}");
    }
}

#[test]
fn create_project_rejects_blank_title() {
    let c = conn();
    let e = create_project(
        &c,
        CreateProjectInput {
            title: " ".into(),
            ..Default::default()
        },
    )
    .unwrap_err();
    assert!(matches!(e, Error::Validation(_)), "{e}");
}

#[test]
fn update_project_title_and_status() {
    let c = conn();
    let p = mk_project(&c, "a");
    let other = mk_project(&c, "b");
    let renamed = update_project(
        &c,
        UpdateProjectInput {
            id: p.id.clone(),
            patch: ProjectPatch {
                title: Some(" a2 ".into()),
                ..Default::default()
            },
        },
    )
    .unwrap();
    assert_eq!(renamed.title, "a2");
    assert_eq!(renamed.sort_order, p.sort_order);
    let done = project_status(&c, &p.id, ProjectStatus::Done).unwrap();
    assert_eq!(done.status, ProjectStatus::Done);
    assert!(done.sort_order > other.sort_order);
    let e = update_project(
        &c,
        UpdateProjectInput {
            id: p.id.clone(),
            patch: ProjectPatch {
                title: Some("".into()),
                ..Default::default()
            },
        },
    )
    .unwrap_err();
    assert!(matches!(e, Error::Validation(_)), "{e}");
}

#[test]
fn update_project_unknown_is_not_found() {
    let c = conn();
    let e = project_status(&c, "nope", ProjectStatus::Done).unwrap_err();
    assert!(matches!(e, Error::NotFound(_)), "{e}");
}

#[test]
fn project_status_restores_from_trash_via_update() {
    // D11
    let c = conn();
    let p = mk_project(&c, "a");
    project_status(&c, &p.id, ProjectStatus::Trash).unwrap();
    let back = project_status(&c, &p.id, ProjectStatus::Active).unwrap();
    assert_eq!(back.status, ProjectStatus::Active);
}

#[test]
fn trashing_project_keeps_its_items() {
    let c = conn();
    let p = mk_project(&c, "a");
    let it = mk_item_in(&c, Some(&p.id), None);
    project_status(&c, &p.id, ProjectStatus::Trash).unwrap();
    assert_eq!(get_item(&c, &it.id).unwrap(), it);
}

#[test]
fn reorder_projects_follows_d9() {
    let c = conn();
    let a = mk_project(&c, "a");
    let x = mk_project(&c, "x");
    let b = mk_project(&c, "b");
    reorder_projects(
        &c,
        IdsInput {
            ids: vec![b.id.clone(), a.id.clone()],
        },
    )
    .unwrap();
    assert_eq!(get_project(&c, &b.id).unwrap().sort_order, a.sort_order);
    assert_eq!(get_project(&c, &a.id).unwrap().sort_order, b.sort_order);
    assert_eq!(get_project(&c, &x.id).unwrap().sort_order, x.sort_order);
    let titles: Vec<String> = list_projects(&c)
        .unwrap()
        .into_iter()
        .map(|p| p.title)
        .collect();
    assert_eq!(titles, ["b", "x", "a"]);
    let e = reorder_projects(
        &c,
        IdsInput {
            ids: vec!["nope".into()],
        },
    )
    .unwrap_err();
    assert!(matches!(e, Error::NotFound(_)), "{e}");
}

#[test]
fn unknown_project_status_is_rejected_on_input() {
    let r: std::result::Result<ProjectPatch, _> = serde_json::from_str(r#"{"status":"next"}"#);
    assert!(r.is_err());
}

// ----- contexts -----

#[test]
fn create_context_trims_and_rejects_blank_or_duplicate() {
    let c = conn();
    let ctx = mk_context(&c, "  @会社 ").unwrap();
    assert_eq!(ctx.name, "@会社");
    let e = mk_context(&c, "   ").unwrap_err();
    assert!(matches!(e, Error::Validation(_)), "{e}");
    let e = mk_context(&c, " @PC").unwrap_err();
    assert!(matches!(e, Error::Validation(_)), "{e}");
    let names: Vec<String> = list_contexts(&c)
        .unwrap()
        .into_iter()
        .map(|c| c.name)
        .collect();
    assert_eq!(names, ["@PC", "@自宅", "@外出", "@電話", "@会社"]);
}

#[test]
fn rename_context_validates() {
    let c = conn();
    let ctx = mk_context(&c, "@a").unwrap();
    let r = rename_context(
        &c,
        RenameContextInput {
            id: ctx.id.clone(),
            name: " @b ".into(),
        },
    )
    .unwrap();
    assert_eq!(
        r,
        Context {
            id: ctx.id.clone(),
            name: "@b".into()
        }
    );
    // 同じ名前への変更はよい
    rename_context(
        &c,
        RenameContextInput {
            id: ctx.id.clone(),
            name: "@b".into(),
        },
    )
    .unwrap();
    for bad in ["", "@PC"] {
        let e = rename_context(
            &c,
            RenameContextInput {
                id: ctx.id.clone(),
                name: bad.into(),
            },
        )
        .unwrap_err();
        assert!(matches!(e, Error::Validation(_)), "{bad}: {e}");
    }
    let e = rename_context(
        &c,
        RenameContextInput {
            id: "nope".into(),
            name: "@z".into(),
        },
    )
    .unwrap_err();
    assert!(matches!(e, Error::NotFound(_)), "{e}");
}

#[test]
fn delete_context_clears_items_context() {
    let c = conn();
    let ctx = mk_context(&c, "@a").unwrap();
    let keep = mk_context(&c, "@k").unwrap();
    let it = mk_item_in(&c, None, Some(&ctx.id));
    let other = mk_item_in(&c, None, Some(&keep.id));
    delete_context(&c, IdInput { id: ctx.id.clone() }).unwrap();
    assert_eq!(get_item(&c, &it.id).unwrap().context_id, None);
    assert_eq!(get_item(&c, &other.id).unwrap().context_id, Some(keep.id));
    assert!(list_contexts(&c).unwrap().iter().all(|x| x.id != ctx.id));
    let e = delete_context(&c, IdInput { id: ctx.id }).unwrap_err();
    assert!(matches!(e, Error::NotFound(_)), "{e}");
}

// ----- settings -----

#[test]
fn set_setting_upserts_allowed_keys() {
    let c = conn();
    setting(&c, "sound_enabled", "false").unwrap();
    setting(&c, "sound_enabled", "true").unwrap();
    setting(&c, "last_review_at", "2026-12-19T10:00:00+09:00").unwrap();
    let all = list_all(&c).unwrap();
    assert_eq!(
        all.settings.get("sound_enabled").map(String::as_str),
        Some("true")
    );
    assert_eq!(
        all.settings.get("last_review_at").map(String::as_str),
        Some("2026-12-19T10:00:00+09:00")
    );
    assert_eq!(all.settings.len(), 2);
}

#[test]
fn set_setting_rejects_unknown_key_and_bad_values() {
    let c = conn();
    for (k, v) in [
        ("theme", "dark"),
        ("exp_archived", "100"), // D17:コマンドの内部だけで書き換える
        ("sound_enabled", "yes"),
        ("sound_enabled", "TRUE"),
        ("last_review_at", "2026-12-19"),
        ("last_review_at", "yesterday"),
    ] {
        let e = setting(&c, k, v).unwrap_err();
        assert!(matches!(e, Error::Validation(_)), "{k}={v}: {e}");
    }
    assert!(list_all(&c).unwrap().settings.is_empty());
}

// ----- list_all -----

#[test]
fn list_all_returns_everything_including_done_and_trash() {
    let c = conn();
    let p = mk_project(&c, "p");
    let a = mk_item_in(&c, Some(&p.id), None);
    let b = mk_item_in(&c, None, None);
    update_item(
        &c,
        UpdateItemInput {
            id: a.id.clone(),
            patch: ItemPatch {
                status: Some(ItemStatus::Done),
                ..Default::default()
            },
        },
    )
    .unwrap();
    update_item(
        &c,
        UpdateItemInput {
            id: b.id.clone(),
            patch: ItemPatch {
                status: Some(ItemStatus::Trash),
                ..Default::default()
            },
        },
    )
    .unwrap();
    let all = list_all(&c).unwrap();
    assert_eq!(all.items.len(), 2);
    assert_eq!(all.projects, vec![p]);
    assert_eq!(all.contexts.len(), 4);
    assert!(all.settings.is_empty());
}

#[test]
fn list_all_serializes_in_camel_case_with_settings_object() {
    // D15:settings は key → value のオブジェクト
    let c = conn();
    mk_item_in(&c, None, None);
    setting(&c, "sound_enabled", "false").unwrap();
    let v = serde_json::to_value(list_all(&c).unwrap()).unwrap();
    let item = &v["items"][0];
    for key in [
        "id",
        "title",
        "notes",
        "status",
        "projectId",
        "contextId",
        "waitingFor",
        "date",
        "sortOrder",
        "createdAt",
        "completedAt",
        "trashedFrom",
    ] {
        assert!(item.get(key).is_some(), "missing {key}");
    }
    assert_eq!(item["status"], "inbox");
    assert_eq!(
        v["settings"],
        serde_json::json!({ "sound_enabled": "false" })
    );
}

#[test]
fn errors_serialize_as_japanese_message_strings() {
    // D15
    let c = conn();
    let cases = [
        mk_context(&c, " ").unwrap_err(),
        project_status(&c, "nope", ProjectStatus::Done).unwrap_err(),
        restore_item(
            &c,
            IdInput {
                id: mk_item_in(&c, None, None).id,
            },
        )
        .unwrap_err(),
    ];
    for e in cases {
        let v = serde_json::to_value(&e).unwrap();
        let s = v.as_str().expect("string");
        assert!(
            s.chars().any(|ch| ('\u{3040}'..='\u{30ff}').contains(&ch)),
            "not Japanese: {s}"
        );
    }
}
