pub mod db;
pub mod repo;

pub const APP_NAME: &str = "QUESTLOG";

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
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
