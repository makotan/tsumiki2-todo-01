//! SQLite の接続とマイグレーション(PRAGMA user_version で版を管理する)。

use std::path::Path;

use rusqlite::Connection;

/// ファイルの DB を開き、外部キーを有効にしてマイグレーションする。
pub fn open(path: &Path) -> rusqlite::Result<Connection> {
    let conn = Connection::open(path)?;
    prepare(&conn)?;
    Ok(conn)
}

/// テスト用:メモリ上の DB を開き、マイグレーション済みで返す。
pub fn open_in_memory() -> rusqlite::Result<Connection> {
    let conn = Connection::open_in_memory()?;
    prepare(&conn)?;
    Ok(conn)
}

fn prepare(conn: &Connection) -> rusqlite::Result<()> {
    conn.pragma_update(None, "foreign_keys", true)?;
    migrate(conn)
}

/// 未適用のマイグレーションを順に当てる。何度呼んでもよい。
pub fn migrate(conn: &Connection) -> rusqlite::Result<()> {
    let version: i64 = conn.pragma_query_value(None, "user_version", |r| r.get(0))?;
    for (i, step) in MIGRATIONS.iter().enumerate().skip(version as usize) {
        let tx = conn.unchecked_transaction()?;
        step(&tx)?;
        tx.pragma_update(None, "user_version", (i + 1) as i64)?;
        tx.commit()?;
    }
    Ok(())
}

type Migration = fn(&Connection) -> rusqlite::Result<()>;

/// 添字 + 1 が適用後の user_version になる。
const MIGRATIONS: &[Migration] = &[v1];

const INITIAL_CONTEXTS: [&str; 4] = ["@PC", "@自宅", "@外出", "@電話"];

fn v1(conn: &Connection) -> rusqlite::Result<()> {
    conn.execute_batch(
        "CREATE TABLE projects (
            id         TEXT PRIMARY KEY,
            title      TEXT NOT NULL,
            status     TEXT NOT NULL,
            sort_order INTEGER NOT NULL,
            created_at TEXT NOT NULL
        );
        CREATE TABLE contexts (
            id   TEXT PRIMARY KEY,
            name TEXT NOT NULL UNIQUE
        );
        CREATE TABLE items (
            id           TEXT PRIMARY KEY,
            title        TEXT NOT NULL,
            notes        TEXT NOT NULL DEFAULT '',
            status       TEXT NOT NULL,
            project_id   TEXT REFERENCES projects(id),
            context_id   TEXT REFERENCES contexts(id),
            waiting_for  TEXT,
            date         TEXT,
            sort_order   INTEGER NOT NULL,
            created_at   TEXT NOT NULL,
            completed_at TEXT,
            trashed_from TEXT
        );
        CREATE TABLE settings (
            key   TEXT PRIMARY KEY,
            value TEXT NOT NULL
        );",
    )?;
    let mut stmt = conn.prepare("INSERT INTO contexts (id, name) VALUES (?1, ?2)")?;
    for name in INITIAL_CONTEXTS {
        stmt.execute((uuid::Uuid::new_v4().to_string(), name))?;
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn user_version(conn: &Connection) -> i64 {
        conn.pragma_query_value(None, "user_version", |r| r.get(0))
            .unwrap()
    }

    fn context_names(conn: &Connection) -> Vec<String> {
        let mut stmt = conn
            .prepare("SELECT name FROM contexts ORDER BY rowid")
            .unwrap();
        stmt.query_map([], |r| r.get(0))
            .unwrap()
            .collect::<Result<_, _>>()
            .unwrap()
    }

    #[test]
    fn migration_sets_user_version_1() {
        let conn = open_in_memory().unwrap();
        assert_eq!(user_version(&conn), 1);
    }

    #[test]
    fn migration_creates_tables() {
        let conn = open_in_memory().unwrap();
        for table in ["items", "projects", "contexts", "settings"] {
            let n: i64 = conn
                .query_row(
                    "SELECT COUNT(*) FROM sqlite_master WHERE type='table' AND name=?1",
                    [table],
                    |r| r.get(0),
                )
                .unwrap();
            assert_eq!(n, 1, "table {table}");
        }
    }

    #[test]
    fn migration_inserts_initial_contexts() {
        let conn = open_in_memory().unwrap();
        assert_eq!(context_names(&conn), ["@PC", "@自宅", "@外出", "@電話"]);
    }

    #[test]
    fn migration_is_idempotent() {
        let conn = open_in_memory().unwrap();
        migrate(&conn).unwrap();
        assert_eq!(user_version(&conn), 1);
        assert_eq!(context_names(&conn).len(), 4);
    }

    #[test]
    fn foreign_keys_are_enabled() {
        let conn = open_in_memory().unwrap();
        let on: i64 = conn
            .pragma_query_value(None, "foreign_keys", |r| r.get(0))
            .unwrap();
        assert_eq!(on, 1);
    }

    #[test]
    fn context_name_is_unique() {
        let conn = open_in_memory().unwrap();
        let err = conn.execute("INSERT INTO contexts (id, name) VALUES ('x', '@PC')", []);
        assert!(err.is_err());
    }

    #[test]
    fn open_file_db_persists_migration() {
        let dir = std::env::temp_dir().join(format!("questlog-test-{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        let path = dir.join("questlog.db");
        let _ = std::fs::remove_file(&path);
        drop(open(&path).unwrap());
        let conn = open(&path).unwrap();
        assert_eq!(user_version(&conn), 1);
        assert_eq!(context_names(&conn).len(), 4);
        drop(conn);
        std::fs::remove_dir_all(&dir).unwrap();
    }
}
