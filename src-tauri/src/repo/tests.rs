use super::*;
use crate::db;
use ItemStatus::*;

fn conn() -> Connection {
    db::open_in_memory().unwrap()
}

fn mk(conn: &Connection, title: &str) -> Item {
    create_item(
        conn,
        CreateItemInput {
            title: title.into(),
            ..Default::default()
        },
    )
    .unwrap()
}

fn patch(conn: &Connection, id: &str, patch: ItemPatch) -> Result<Item> {
    update_item(
        conn,
        UpdateItemInput {
            id: id.into(),
            patch,
        },
    )
}

fn set_status(conn: &Connection, id: &str, status: ItemStatus) -> Result<Item> {
    patch(
        conn,
        id,
        ItemPatch {
            status: Some(status),
            ..Default::default()
        },
    )
}

fn set_date(conn: &Connection, id: &str, date: &str) -> Item {
    patch(
        conn,
        id,
        ItemPatch {
            date: Some(Some(date.into())),
            ..Default::default()
        },
    )
    .unwrap()
}

/// プロジェクトを SQL で直接入れる(items の試験をプロジェクトの実装から切り離す)。
fn raw_project(conn: &Connection, id: &str, status: &str) {
    conn.execute(
        "INSERT INTO projects (id, title, status, sort_order, created_at) VALUES (?1, 'p', ?2, 0, '')",
        (id, status),
    )
    .unwrap();
}

fn first_context_id(conn: &Connection) -> String {
    conn.query_row("SELECT id FROM contexts ORDER BY rowid LIMIT 1", [], |r| {
        r.get(0)
    })
    .unwrap()
}

fn order_of(conn: &Connection, id: &str) -> i64 {
    get_item(conn, id).unwrap().sort_order
}

// ----- create_item -----

#[test]
fn create_item_defaults_to_inbox_with_trimmed_title() {
    let c = conn();
    let it = mk(&c, "  牛乳を買う  ");
    assert_eq!(it.title, "牛乳を買う");
    assert_eq!(it.status, Inbox);
    assert_eq!(it.notes, "");
    assert_eq!(it.project_id, None);
    assert_eq!(it.completed_at, None);
    assert_eq!(it.trashed_from, None);
    assert_eq!(uuid::Uuid::parse_str(&it.id).unwrap().get_version_num(), 4);
    assert!(chrono::DateTime::parse_from_rfc3339(&it.created_at).is_ok());
    assert_eq!(get_item(&c, &it.id).unwrap(), it);
}

#[test]
fn create_item_rejects_blank_title() {
    let c = conn();
    let err = create_item(
        &c,
        CreateItemInput {
            title: "   ".into(),
            ..Default::default()
        },
    )
    .unwrap_err();
    assert!(matches!(err, Error::Validation(_)), "{err}");
}

#[test]
fn create_item_appends_to_end() {
    let c = conn();
    let a = mk(&c, "a");
    let b = mk(&c, "b");
    assert!(b.sort_order > a.sort_order);
}

#[test]
fn create_item_accepts_status_project_context_date() {
    let c = conn();
    raw_project(&c, "p1", "active");
    let ctx = first_context_id(&c);
    let it = create_item(
        &c,
        CreateItemInput {
            title: "電話する".into(),
            status: Some(Calendar),
            project_id: Some("p1".into()),
            context_id: Some(ctx.clone()),
            date: Some("2026-12-24".into()),
        },
    )
    .unwrap();
    assert_eq!(it.status, Calendar);
    assert_eq!(it.project_id.as_deref(), Some("p1"));
    assert_eq!(it.context_id, Some(ctx));
    assert_eq!(it.date.as_deref(), Some("2026-12-24"));
}

#[test]
fn create_item_calendar_requires_date() {
    let c = conn();
    let err = create_item(
        &c,
        CreateItemInput {
            title: "x".into(),
            status: Some(Calendar),
            ..Default::default()
        },
    )
    .unwrap_err();
    assert!(matches!(err, Error::Validation(_)), "{err}");
}

#[test]
fn create_item_rejects_bad_date_format() {
    let c = conn();
    for bad in ["2026-1-01", "2026/12/24", "2026-02-30", "tomorrow"] {
        let err = create_item(
            &c,
            CreateItemInput {
                title: "x".into(),
                date: Some(bad.into()),
                ..Default::default()
            },
        )
        .unwrap_err();
        assert!(matches!(err, Error::Validation(_)), "{bad}: {err}");
    }
}

#[test]
fn create_item_rejects_done_and_trash() {
    let c = conn();
    for s in [Done, Trash] {
        let err = create_item(
            &c,
            CreateItemInput {
                title: "x".into(),
                status: Some(s),
                ..Default::default()
            },
        )
        .unwrap_err();
        assert!(matches!(err, Error::Validation(_)), "{err}");
    }
}

#[test]
fn create_item_rejects_unknown_project() {
    let c = conn();
    let err = create_item(
        &c,
        CreateItemInput {
            title: "x".into(),
            project_id: Some("nope".into()),
            ..Default::default()
        },
    )
    .unwrap_err();
    assert!(matches!(err, Error::NotFound(_)), "{err}");
}

#[test]
fn unknown_status_is_rejected_on_input() {
    let r: std::result::Result<ItemPatch, _> = serde_json::from_str(r#"{"status":"archived"}"#);
    assert!(r.is_err());
    let r: std::result::Result<CreateItemInput, _> =
        serde_json::from_str(r#"{"title":"x","status":"bogus"}"#);
    assert!(r.is_err());
}

// ----- update_item: パッチの形 -----

#[test]
fn patch_distinguishes_absent_and_null() {
    let p: ItemPatch = serde_json::from_str(r#"{"date":null,"waitingFor":"山田"}"#).unwrap();
    assert_eq!(p.date, Some(None));
    assert_eq!(p.waiting_for, Some(Some("山田".into())));
    assert_eq!(p.project_id, None);
    assert_eq!(p.context_id, None);
}

#[test]
fn update_item_changes_fields_and_clears_with_null() {
    let c = conn();
    raw_project(&c, "p1", "active");
    let ctx = first_context_id(&c);
    let it = mk(&c, "a");
    let it = patch(
        &c,
        &it.id,
        ItemPatch {
            title: Some(" b ".into()),
            notes: Some("メモ".into()),
            project_id: Some(Some("p1".into())),
            context_id: Some(Some(ctx.clone())),
            waiting_for: Some(Some("山田".into())),
            date: Some(Some("2026-12-31".into())),
            ..Default::default()
        },
    )
    .unwrap();
    assert_eq!(it.title, "b");
    assert_eq!(it.notes, "メモ");
    assert_eq!(it.project_id.as_deref(), Some("p1"));
    assert_eq!(it.context_id, Some(ctx));
    assert_eq!(it.waiting_for.as_deref(), Some("山田"));
    assert_eq!(it.date.as_deref(), Some("2026-12-31"));

    // 無いキーは変えない
    let same = patch(&c, &it.id, ItemPatch::default()).unwrap();
    assert_eq!(same, it);

    // null で消す
    let cleared = patch(
        &c,
        &it.id,
        ItemPatch {
            project_id: Some(None),
            context_id: Some(None),
            waiting_for: Some(None),
            date: Some(None),
            ..Default::default()
        },
    )
    .unwrap();
    assert_eq!(cleared.project_id, None);
    assert_eq!(cleared.context_id, None);
    assert_eq!(cleared.waiting_for, None);
    assert_eq!(cleared.date, None);
    assert_eq!(cleared.title, "b");
}

#[test]
fn update_item_rejects_blank_title_and_bad_date() {
    let c = conn();
    let it = mk(&c, "a");
    let e = patch(
        &c,
        &it.id,
        ItemPatch {
            title: Some("  ".into()),
            ..Default::default()
        },
    )
    .unwrap_err();
    assert!(matches!(e, Error::Validation(_)), "{e}");
    let e = patch(
        &c,
        &it.id,
        ItemPatch {
            date: Some(Some("12/24".into())),
            ..Default::default()
        },
    )
    .unwrap_err();
    assert!(matches!(e, Error::Validation(_)), "{e}");
    assert_eq!(get_item(&c, &it.id).unwrap().title, "a");
}

#[test]
fn update_item_unknown_id_is_not_found() {
    let c = conn();
    let e = set_status(&c, "nope", Next).unwrap_err();
    assert!(matches!(e, Error::NotFound(_)), "{e}");
}

#[test]
fn update_item_rejects_unknown_context() {
    let c = conn();
    let it = mk(&c, "a");
    let e = patch(
        &c,
        &it.id,
        ItemPatch {
            context_id: Some(Some("nope".into())),
            ..Default::default()
        },
    )
    .unwrap_err();
    assert!(matches!(e, Error::NotFound(_)), "{e}");
}

// ----- update_item: calendar には日付が要る -----

#[test]
fn calendar_requires_date_in_patch_or_existing() {
    let c = conn();
    let it = mk(&c, "a");
    let e = set_status(&c, &it.id, Calendar).unwrap_err();
    assert!(matches!(e, Error::Validation(_)), "{e}");

    // パッチに日付があればよい
    let ok = patch(
        &c,
        &it.id,
        ItemPatch {
            status: Some(Calendar),
            date: Some(Some("2026-12-24".into())),
            ..Default::default()
        },
    )
    .unwrap();
    assert_eq!(ok.status, Calendar);

    // 既に日付があればよい
    let b = mk(&c, "b");
    set_date(&c, &b.id, "2026-12-25");
    assert_eq!(set_status(&c, &b.id, Calendar).unwrap().status, Calendar);
}

#[test]
fn calendar_item_cannot_clear_its_date() {
    let c = conn();
    let it = mk(&c, "a");
    set_date(&c, &it.id, "2026-12-24");
    set_status(&c, &it.id, Calendar).unwrap();
    let e = patch(
        &c,
        &it.id,
        ItemPatch {
            date: Some(None),
            ..Default::default()
        },
    )
    .unwrap_err();
    assert!(matches!(e, Error::Validation(_)), "{e}");
}

// ----- update_item: 遷移(D3) -----

#[test]
fn active_statuses_move_freely() {
    let c = conn();
    let it = mk(&c, "a");
    set_date(&c, &it.id, "2026-12-24");
    for s in [Next, Waiting, Someday, Calendar, Inbox, Calendar, Next] {
        assert_eq!(set_status(&c, &it.id, s).unwrap().status, s);
    }
}

#[test]
fn done_can_go_only_to_next_or_trash() {
    let c = conn();
    for target in [Inbox, Waiting, Someday, Calendar] {
        let it = mk(&c, "a");
        set_date(&c, &it.id, "2026-12-24");
        set_status(&c, &it.id, Done).unwrap();
        let e = set_status(&c, &it.id, target).unwrap_err();
        assert!(
            matches!(e, Error::InvalidTransition { .. }),
            "{target:?}: {e}"
        );
    }
    let it = mk(&c, "b");
    set_status(&c, &it.id, Done).unwrap();
    assert_eq!(set_status(&c, &it.id, Next).unwrap().status, Next);
    let it = mk(&c, "c");
    set_status(&c, &it.id, Done).unwrap();
    assert_eq!(set_status(&c, &it.id, Trash).unwrap().status, Trash);
}

#[test]
fn trash_cannot_be_changed_by_update() {
    let c = conn();
    let it = mk(&c, "a");
    set_status(&c, &it.id, Trash).unwrap();
    for s in [Inbox, Next, Done] {
        let e = set_status(&c, &it.id, s).unwrap_err();
        assert!(matches!(e, Error::InvalidTransition { .. }), "{e}");
    }
    let e = patch(
        &c,
        &it.id,
        ItemPatch {
            title: Some("x".into()),
            ..Default::default()
        },
    )
    .unwrap_err();
    assert!(matches!(e, Error::InvalidTransition { .. }), "{e}");
}

// ----- update_item: 完了(D4)とゴミ箱 -----

#[test]
fn entering_done_sets_completed_at() {
    let c = conn();
    let it = mk(&c, "a");
    let done = set_status(&c, &it.id, Done).unwrap();
    assert!(chrono::DateTime::parse_from_rfc3339(done.completed_at.as_deref().unwrap()).is_ok());
}

#[test]
fn done_to_next_clears_completed_at() {
    let c = conn();
    let it = mk(&c, "a");
    set_status(&c, &it.id, Done).unwrap();
    let back = set_status(&c, &it.id, Next).unwrap();
    assert_eq!(back.completed_at, None);
}

#[test]
fn entering_trash_records_trashed_from_and_keeps_completed_at() {
    let c = conn();
    let it = mk(&c, "a");
    set_status(&c, &it.id, Waiting).unwrap();
    let t = set_status(&c, &it.id, Trash).unwrap();
    assert_eq!(t.trashed_from, Some(Waiting));

    let d = mk(&c, "d");
    let done = set_status(&c, &d.id, Done).unwrap();
    let t = set_status(&c, &d.id, Trash).unwrap();
    assert_eq!(t.trashed_from, Some(Done));
    assert_eq!(t.completed_at, done.completed_at);
}

#[test]
fn leaving_waiting_keeps_waiting_for() {
    // D5
    let c = conn();
    let it = mk(&c, "a");
    patch(
        &c,
        &it.id,
        ItemPatch {
            status: Some(Waiting),
            waiting_for: Some(Some("山田".into())),
            ..Default::default()
        },
    )
    .unwrap();
    let moved = set_status(&c, &it.id, Next).unwrap();
    assert_eq!(moved.waiting_for.as_deref(), Some("山田"));
}

// ----- update_item: 並び順 -----

#[test]
fn status_change_moves_item_to_end() {
    let c = conn();
    let a = mk(&c, "a");
    let b = mk(&c, "b");
    let moved = set_status(&c, &a.id, Next).unwrap();
    assert!(moved.sort_order > b.sort_order);
}

#[test]
fn same_status_or_field_edit_keeps_order() {
    let c = conn();
    let a = mk(&c, "a");
    mk(&c, "b");
    assert_eq!(
        set_status(&c, &a.id, Inbox).unwrap().sort_order,
        a.sort_order
    );
    let edited = patch(
        &c,
        &a.id,
        ItemPatch {
            title: Some("a2".into()),
            ..Default::default()
        },
    )
    .unwrap();
    assert_eq!(edited.sort_order, a.sort_order);
}

// ----- restore_item -----

#[test]
fn restore_returns_to_trashed_from_and_appends() {
    let c = conn();
    let it = mk(&c, "a");
    set_status(&c, &it.id, Someday).unwrap();
    set_status(&c, &it.id, Trash).unwrap();
    let other = mk(&c, "b");
    let r = restore_item(&c, IdInput { id: it.id.clone() }).unwrap();
    assert_eq!(r.status, Someday);
    assert_eq!(r.trashed_from, None);
    assert!(r.sort_order > other.sort_order);
}

#[test]
fn restore_done_item_keeps_completed_at() {
    let c = conn();
    let it = mk(&c, "a");
    let done = set_status(&c, &it.id, Done).unwrap();
    set_status(&c, &it.id, Trash).unwrap();
    let r = restore_item(&c, IdInput { id: it.id.clone() }).unwrap();
    assert_eq!(r.status, Done);
    assert_eq!(r.completed_at, done.completed_at);
}

#[test]
fn restore_without_trashed_from_goes_to_inbox() {
    let c = conn();
    let it = mk(&c, "a");
    set_status(&c, &it.id, Trash).unwrap();
    c.execute(
        "UPDATE items SET trashed_from = NULL WHERE id = ?1",
        [&it.id],
    )
    .unwrap();
    let r = restore_item(&c, IdInput { id: it.id }).unwrap();
    assert_eq!(r.status, Inbox);
}

#[test]
fn restore_rejects_non_trash_and_unknown() {
    let c = conn();
    let it = mk(&c, "a");
    let e = restore_item(&c, IdInput { id: it.id }).unwrap_err();
    assert!(matches!(e, Error::InvalidTransition { .. }), "{e}");
    let e = restore_item(&c, IdInput { id: "nope".into() }).unwrap_err();
    assert!(matches!(e, Error::NotFound(_)), "{e}");
}

// ----- empty_trash(D10) -----

#[test]
fn empty_trash_deletes_trash_items_and_projects() {
    let c = conn();
    raw_project(&c, "keep", "active");
    raw_project(&c, "gone", "trash");
    let a = mk(&c, "a");
    let b = mk(&c, "b");
    let in_gone = mk(&c, "in gone project");
    let in_keep = mk(&c, "in kept project");
    patch(
        &c,
        &in_gone.id,
        ItemPatch {
            project_id: Some(Some("gone".into())),
            ..Default::default()
        },
    )
    .unwrap();
    patch(
        &c,
        &in_keep.id,
        ItemPatch {
            project_id: Some(Some("keep".into())),
            ..Default::default()
        },
    )
    .unwrap();
    // ゴミ箱にあり、消えるプロジェクトにも属する項目
    let both = mk(&c, "both");
    patch(
        &c,
        &both.id,
        ItemPatch {
            project_id: Some(Some("gone".into())),
            status: Some(Trash),
            ..Default::default()
        },
    )
    .unwrap();
    set_status(&c, &a.id, Trash).unwrap();

    assert_eq!(empty_trash(&c).unwrap(), 2);

    let ids: Vec<String> = list_items(&c).unwrap().into_iter().map(|i| i.id).collect();
    assert_eq!(ids.len(), 3);
    assert!(ids.contains(&b.id));
    assert_eq!(get_item(&c, &in_gone.id).unwrap().project_id, None);
    assert_eq!(
        get_item(&c, &in_keep.id).unwrap().project_id.as_deref(),
        Some("keep")
    );
    let projects: Vec<String> = c
        .prepare("SELECT id FROM projects")
        .unwrap()
        .query_map([], |r| r.get(0))
        .unwrap()
        .collect::<std::result::Result<_, _>>()
        .unwrap();
    assert_eq!(projects, ["keep"]);
}

#[test]
fn empty_trash_on_empty_returns_zero() {
    let c = conn();
    mk(&c, "a");
    assert_eq!(empty_trash(&c).unwrap(), 0);
}

// ----- reorder_items(D9) -----

#[test]
fn reorder_reuses_existing_slots_in_array_order() {
    let c = conn();
    let a = mk(&c, "a"); // 1
    let x = mk(&c, "x"); // 2(並べ替えに入らない)
    let b = mk(&c, "b"); // 3
    let d = mk(&c, "d"); // 4
    reorder_items(
        &c,
        IdsInput {
            ids: vec![d.id.clone(), a.id.clone(), b.id.clone()],
        },
    )
    .unwrap();
    assert_eq!(order_of(&c, &d.id), a.sort_order);
    assert_eq!(order_of(&c, &a.id), b.sort_order);
    assert_eq!(order_of(&c, &b.id), d.sort_order);
    assert_eq!(order_of(&c, &x.id), x.sort_order);
}

#[test]
fn reorder_unknown_id_fails_without_changes() {
    let c = conn();
    let a = mk(&c, "a");
    let b = mk(&c, "b");
    let e = reorder_items(
        &c,
        IdsInput {
            ids: vec![b.id.clone(), "nope".into(), a.id.clone()],
        },
    )
    .unwrap_err();
    assert!(matches!(e, Error::NotFound(_)), "{e}");
    assert_eq!(order_of(&c, &a.id), a.sort_order);
    assert_eq!(order_of(&c, &b.id), b.sort_order);
}

#[test]
fn reorder_rejects_duplicate_ids() {
    let c = conn();
    let a = mk(&c, "a");
    let e = reorder_items(
        &c,
        IdsInput {
            ids: vec![a.id.clone(), a.id.clone()],
        },
    )
    .unwrap_err();
    assert!(matches!(e, Error::Validation(_)), "{e}");
}

#[test]
fn list_items_is_in_sort_order() {
    let c = conn();
    let a = mk(&c, "a");
    let b = mk(&c, "b");
    reorder_items(
        &c,
        IdsInput {
            ids: vec![b.id.clone(), a.id.clone()],
        },
    )
    .unwrap();
    let titles: Vec<String> = list_items(&c)
        .unwrap()
        .into_iter()
        .map(|i| i.title)
        .collect();
    assert_eq!(titles, ["b", "a"]);
}

// ----- empty_trash: D16(項目だけを数える)と D17(exp_archived) -----

fn exp_archived(conn: &Connection) -> Option<String> {
    conn.query_row(
        "SELECT value FROM settings WHERE key = 'exp_archived'",
        [],
        |r| r.get(0),
    )
    .optional()
    .unwrap()
}

fn trash_done(conn: &Connection) {
    let it = mk(conn, "done");
    set_status(conn, &it.id, Done).unwrap();
    set_status(conn, &it.id, Trash).unwrap();
}

#[test]
fn empty_trash_counts_items_only_not_projects() {
    let c = conn();
    raw_project(&c, "p1", "trash");
    raw_project(&c, "p2", "trash");
    let a = mk(&c, "a");
    set_status(&c, &a.id, Trash).unwrap();
    assert_eq!(empty_trash(&c).unwrap(), 1);
}

#[test]
fn empty_trash_archives_exp_of_completed_items() {
    let c = conn();
    trash_done(&c);
    trash_done(&c);
    let plain = mk(&c, "not completed");
    set_status(&c, &plain.id, Trash).unwrap();
    // ゴミ箱に無い完了の項目は数えない
    let kept = mk(&c, "kept done");
    set_status(&c, &kept.id, Done).unwrap();

    assert_eq!(exp_archived(&c), None);
    assert_eq!(empty_trash(&c).unwrap(), 3);
    assert_eq!(exp_archived(&c).as_deref(), Some("20"));

    // 既にある値に足す
    trash_done(&c);
    empty_trash(&c).unwrap();
    assert_eq!(exp_archived(&c).as_deref(), Some("30"));
}

#[test]
fn empty_trash_without_completed_items_keeps_exp_archived() {
    let c = conn();
    let a = mk(&c, "a");
    set_status(&c, &a.id, Trash).unwrap();
    empty_trash(&c).unwrap();
    assert_eq!(exp_archived(&c), None);
}
