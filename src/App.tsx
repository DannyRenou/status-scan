import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import HomeScreen from "./screens/HomeScreen";
import RepoSelectionScreen from "./screens/RepoSelectionScreen";
import StatusResultScreen from "./screens/StatusResultScreen";
import GitAddScreen from "./screens/GitAddScreen";
import GitCommitScreen from "./screens/GitCommitScreen";
import { RepoInfo, RepoStatus } from "./types/git";

/**
 * Root App component managing the screen-based navigation state and global data.
 */
function App() {
  // Navigation stack: "home", "selection", "results", "gitadd", or "gitcommit"
  const [screen, setScreen] = useState<"home" | "selection" | "results" | "gitadd" | "gitcommit">("home");
  
  const [repos, setRepos] = useState<RepoInfo[]>([]);
  const [statuses, setStatuses] = useState<RepoStatus[]>([]);
  const [currentRepoPath, setCurrentRepoPath] = useState<string>("");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleScanComplete = (found: RepoInfo[]) => {
    setRepos(found);
    setScreen("selection");
  };

  const handleStatusReady = (results: RepoStatus[]) => {
    setStatuses(results);
    setScreen("results");
  };

  const handleGoToAdd = (path: string) => {
    setCurrentRepoPath(path);
    setScreen("gitadd");
  };

  const handleGoToCommit = (path: string) => {
    setCurrentRepoPath(path);
    setScreen("gitcommit");
  };

  /**
   * Refreshes status when returning from any Git operation screen.
   */
  const handleRefreshAndBack = async () => {
    setIsRefreshing(true);
    try {
      const activePaths = statuses.map(s => s.path);
      if (activePaths.length > 0) {
        const updatedStatuses = await invoke("check_git_status", { paths: activePaths });
        setStatuses(updatedStatuses as RepoStatus[]);
      }
    } catch (err) {
      console.error("Failed to refresh status:", err);
    } finally {
      setIsRefreshing(false);
      setScreen("results");
    }
  };

  return (
    <main className="app-container">
      {screen === "home" && (
        <HomeScreen onScanComplete={handleScanComplete} />
      )}
      
      {screen === "selection" && (
        <RepoSelectionScreen 
          repos={repos} 
          onStatusReady={handleStatusReady} 
        />
      )}
      
      {screen === "results" && (
        <StatusResultScreen 
          statuses={statuses} 
          onGoToAdd={handleGoToAdd}
          onGoToCommit={handleGoToCommit} 
        />
      )}

      {screen === "gitadd" && (
        <GitAddScreen 
          repoPath={currentRepoPath} 
          onBack={handleRefreshAndBack} 
        />
      )}

      {screen === "gitcommit" && (
        <GitCommitScreen 
          repoPath={currentRepoPath} 
          onBack={handleRefreshAndBack} 
        />
      )}

      {isRefreshing && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          background: 'rgba(244, 63, 94, 0.9)',
          color: 'white',
          padding: '10px 20px',
          borderRadius: '9999px',
          fontWeight: 700,
          boxShadow: '0 10px 15px rgba(244, 63, 94, 0.2)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          Synchronisation...
        </div>
      )}
    </main>
  );
}

export default App;
