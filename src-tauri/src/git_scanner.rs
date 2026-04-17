use serde::{Deserialize, Serialize};
use std::path::Path;
use std::process::Command;
use walkdir::WalkDir;

/// Represents basic information about a found Git repository.
#[derive(Serialize, Deserialize, Debug)]
pub struct RepoInfo {
    pub name: String,
    pub path: String,
}

/// Represents a single file and its Git status (Modified, New, etc.)
#[derive(Serialize, Deserialize, Debug)]
pub struct GitFile {
    pub name: String,
    pub status: String, // e.g., "M", "A", "??", "D"
}

/// Represents the full status information for a repository.
#[derive(Serialize, Deserialize, Debug)]
pub struct RepoStatus {
    pub name: String,
    pub path: String,
    pub raw_status: String,
}

/// Scans the user's root directories (Documents) for any folder containing a .git subdirectory.
pub fn scan_user_repos() -> Vec<RepoInfo> {
    let mut repos = Vec::new();
    // Get the base home directory for the current user
    let home = std::env::var("USERPROFILE").unwrap_or_else(|_| "C:".to_string());

    // We focus on the Documents folder for standard projects
    // You can add Desktop or others here
    let base_paths = vec![format!("{}\\Documents", home)];

    for base in base_paths {
        if !Path::new(&base).exists() {
            continue;
        }

        // WalkDir efficiently traverses the file system
        for entry in WalkDir::new(base)
            .into_iter()
            .filter_entry(|e| {
                let name = e.file_name().to_string_lossy();
                // Performance Optimization: Skip massive/irrelevant directories during search
                name != "node_modules"
                    && name != "target"
                    && name != ".git"
                    && name != "dist"
                    && name != "vendor"
            })
            .filter_map(|e| e.ok())
        {
            // If the folder contains a .git folder, it's a repo
            let git_dir = entry.path().join(".git");
            if git_dir.is_dir() {
                repos.push(RepoInfo {
                    name: entry.file_name().to_string_lossy().to_string(),
                    path: entry.path().to_string_lossy().to_string(),
                });
            }
        }
    }
    // Sort by name for a clean UI experience
    repos.sort_by(|a, b| a.name.cmp(&b.name));
    repos
}

/// Executes a native 'git status' command and returns the stdout.
pub fn get_repo_status(path: &str) -> Result<String, String> {
    if !Path::new(path).exists() {
        return Err(format!("Le chemin n'existe pas : {}", path));
    }

    let output = Command::new("git")
        .arg("status")
        .current_dir(path)
        .output()
        .map_err(|e| e.to_string())?;

    if output.status.success() {
        Ok(String::from_utf8_lossy(&output.stdout).to_string())
    } else {
        Err(String::from_utf8_lossy(&output.stderr).to_string())
    }
}

/// Executes a native 'git pull' command.
pub fn pull_repo(path: &str) -> Result<String, String> {
    let output = Command::new("git")
        .arg("pull")
        .current_dir(path)
        .output()
        .map_err(|e| e.to_string())?;

    let stdout = String::from_utf8_lossy(&output.stdout).to_string();
    let stderr = String::from_utf8_lossy(&output.stderr).to_string();

    if output.status.success() {
        Ok(stdout)
    } else {
        Err(format!("{}\n{}", stdout, stderr))
    }
}

/// Returns a list of changed files using 'git status --porcelain'
pub fn get_changed_files(path: &str) -> Vec<GitFile> {
    let output = Command::new("git")
        .args(["status", "--porcelain"])
        .current_dir(path)
        .output();

    let mut files = Vec::new();

    if let Ok(out) = output {
        let content = String::from_utf8_lossy(&out.stdout);
        for line in content.lines() {
            if line.len() > 3 {
                let status = line[..2].trim().to_string();
                let name = line[3..].to_string();
                files.push(GitFile { name, status });
            }
        }
    }
    files
}

/// Executes 'git add' for a list of files. If files is empty, it adds everything.
pub fn execute_git_add(path: &str, files: Vec<String>) -> Result<String, String> {
    let mut command = Command::new("git");
    command.arg("add").current_dir(path);

    if files.is_empty() {
        command.arg(".");
    } else {
        for file in files {
            // Security: arg() handles spaces and special chars safely
            command.arg(file);
        }
    }

    let output = command.output().map_err(|e| e.to_string())?;

    if output.status.success() {
        Ok("Fichiers ajoutés avec succès !".to_string())
    } else {
        Err(String::from_utf8_lossy(&output.stderr).to_string())
    }
}

/// Executes 'git commit -m <message>'
pub fn execute_git_commit(path: &str, message: &str) -> Result<String, String> {
    if message.trim().is_empty() {
        return Err("Le message de commit ne peut pas être vide.".to_string());
    }

    let output = Command::new("git")
        .args(["commit", "-m", message])
        .current_dir(path)
        .output()
        .map_err(|e| e.to_string())?;

    if output.status.success() {
        Ok("Commit effectué avec succès !".to_string())
    } else {
        let stderr = String::from_utf8_lossy(&output.stderr).to_string();
        let stdout = String::from_utf8_lossy(&output.stdout).to_string();
        if stderr.is_empty() {
            Err(stdout)
        } else {
            Err(stderr)
        }
    }
}

/// Executes 'git push'
pub fn execute_git_push(path: &str) -> Result<String, String> {
    let output = Command::new("git")
        .arg("push")
        .current_dir(path)
        .output()
        .map_err(|e| e.to_string())?;

    if output.status.success() {
        Ok("Push effectué avec succès !".to_string())
    } else {
        let stderr = String::from_utf8_lossy(&output.stderr).to_string();
        let stdout = String::from_utf8_lossy(&output.stdout).to_string();
        if stderr.is_empty() {
            Err(stdout)
        } else {
            Err(stderr)
        }
    }
}
