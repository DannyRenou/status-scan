mod git_scanner;
use git_scanner::{RepoInfo, RepoStatus, scan_user_repos, get_repo_status};

#[tauri::command]
fn scan_all_git_repos() -> Vec<RepoInfo> {
    scan_user_repos()
}

#[tauri::command]
fn check_git_status(paths: Vec<String>) -> Vec<RepoStatus> {
    paths.into_iter()
        .map(|path| get_repo_status(&path))
        .collect()
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            scan_all_git_repos, 
            check_git_status
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
