use serde::{Serialize, Deserialize};
use walkdir::WalkDir;
use std::process::Command;
use std::path::Path;

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct RepoInfo {
    pub path: String,
    pub name: String,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct RepoStatus {
    pub path: String,
    pub name: String,
    pub raw_status: String,
}

pub fn scan_user_repos() -> Vec<RepoInfo> {
    let mut repos = Vec::new();
    let home = std::env::var("USERPROFILE").unwrap_or_else(|_| "C:/".to_string());
    
    let roots = vec![
        format!("{}/Documents", home),
        format!("{}/Desktop", home),
        format!("{}/Source", home),
        format!("{}/Repos", home),
        format!("{}/Projects", home),
        format!("{}/Projets", home),
    ];

    for root in roots {
        let root_path = Path::new(&root);
        if !root_path.exists() {
            continue;
        }

        let walker = WalkDir::new(root)
            .min_depth(1)
            .max_depth(5) 
            .follow_links(false)
            .into_iter()
            .filter_entry(|e| {
                let name = e.file_name().to_string_lossy();
                name != "node_modules" && name != "target" && name != "dist" && name != ".next" && name != "vendor" && name != ".git"
            });

        for entry in walker.filter_map(|e| e.ok()) {
            let dot_git = entry.path().join(".git");
            if dot_git.exists() && dot_git.is_dir() {
                let repo_path = entry.path().to_path_buf();
                let name = repo_path.file_name().unwrap_or_default().to_string_lossy().to_string();
                let normalized_path = repo_path.to_string_lossy().replace("\\", "/");

                repos.push(RepoInfo {
                    path: normalized_path,
                    name,
                });
            }
        }
    }
    
    repos.sort_by(|a, b| a.path.cmp(&b.path));
    repos.dedup_by(|a, b| a.path == b.path);
    
    repos
}

pub fn get_repo_status(path: &str) -> RepoStatus {
    let output = Command::new("git")
        .current_dir(path)
        .arg("status")
        .output();

    let name = Path::new(path).file_name().unwrap_or_default().to_string_lossy().to_string();

    let raw_status = if let Ok(out) = output {
        String::from_utf8_lossy(&out.stdout).to_string()
    } else {
        "Error running git status".to_string()
    };

    RepoStatus {
        path: path.to_string(),
        name,
        raw_status: if raw_status.trim().is_empty() { "Working tree clean".to_string() } else { raw_status },
    }
}