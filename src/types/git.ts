export interface RepoInfo {
  path: string;
  name: string;
}

export interface RepoStatus {
  path: string;
  name: string;
  raw_status: string;
}

export interface GitFile {
  name: string;
  status: string;
}
