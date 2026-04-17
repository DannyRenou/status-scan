mod git_scanner;
use git_scanner::{RepoInfo, RepoStatus, scan_user_repos, get_repo_status, pull_repo, get_changed_files, execute_git_add, execute_git_commit, execute_git_push};
use std::path::Path;

/// Tauri command to initiate the initial scan of the user's hard drive.
#[tauri::command]
fn scan_all_git_repos() -> Vec<RepoInfo> {
    scan_user_repos()
}

/// Tauri command to fetch the status of multiple repositories.
#[tauri::command]
fn check_git_status(paths: Vec<String>) -> Result<Vec<RepoStatus>, String> {
    let mut results = Vec::new();
    for path in paths {
        let name = Path::new(&path)
            .file_name()
            .unwrap_or_default()
            .to_string_lossy()
            .to_string();
        
        let raw_status = get_repo_status(&path)?;
        results.push(RepoStatus {
            name,
            path: path.clone(),
            raw_status,
        });
    }
    Ok(results)
}

/// Tauri command to pull the latest changes for a single repository.
#[tauri::command]
fn pull_git_repo(path: String) -> Result<String, String> {
    pull_repo(&path)
}

#[tauri::command]
fn get_git_changed_files(path: String) -> Vec<git_scanner::GitFile> {
    get_changed_files(&path)
}

#[tauri::command]
fn add_git_files(path: String, files: Vec<String>) -> Result<String, String> {
    execute_git_add(&path, files)
}

#[tauri::command]
fn commit_git_changes(path: String, message: String) -> Result<String, String> {
    execute_git_commit(&path, &message)
}

#[tauri::command]
fn push_git_changes(path: String) -> Result<String, String> {
    execute_git_push(&path)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            scan_all_git_repos,
            check_git_status,
            pull_git_repo,
            get_git_changed_files,
            add_git_files,
            commit_git_changes,
            push_git_changes
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
