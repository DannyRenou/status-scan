import { invoke } from "@tauri-apps/api/core";
import { RepoInfo, RepoStatus } from "../types/git";

export function useGitScanner() {
  async function scanAllRepos(): Promise<RepoInfo[]> {
    return await invoke("scan_all_git_repos");
  }

  async function checkStatus(paths: string[]): Promise<RepoStatus[]> {
    return await invoke("check_git_status", { paths });
  }

  return { scanAllRepos, checkStatus };
}
