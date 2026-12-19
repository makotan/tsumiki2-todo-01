pub mod commands;
pub mod db;
pub mod repo;

use std::sync::Mutex;

use tauri::Manager;

pub const APP_NAME: &str = "QUESTLOG";

/// アプリのデータの置き場所 `app_data_dir()/questlog.db`。
const DB_FILE: &str = "questlog.db";

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    commands::register(tauri::Builder::default())
        .setup(|app| {
            let dir = app.path().app_data_dir()?;
            std::fs::create_dir_all(&dir)?;
            let conn = db::open(&dir.join(DB_FILE))?;
            app.manage(Mutex::new(conn));
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn app_name_is_questlog() {
        assert_eq!(APP_NAME, "QUESTLOG");
    }
}
