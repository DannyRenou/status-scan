import { useState } from "react";
import HomeScreen from "./screens/HomeScreen";
import RepoSelectionScreen from "./screens/RepoSelectionScreen";
import StatusResultScreen from "./screens/StatusResultScreen";
import { RepoInfo, RepoStatus } from "./types/git";

export default function App() {
  const [repos, setRepos] = useState<RepoInfo[] | null>(null);
  const [statuses, setStatuses] = useState<RepoStatus[] | null>(null);

  if (!repos) {
    return <HomeScreen onScanComplete={setRepos} />;
  }

  if (!statuses) {
    return <RepoSelectionScreen repos={repos} onStatusReady={setStatuses} />;
  }

  return <StatusResultScreen statuses={statuses} />;
}
