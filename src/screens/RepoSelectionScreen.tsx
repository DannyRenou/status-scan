import { useState } from "react";
import { RepoInfo } from "../types/git";
import { invoke } from "@tauri-apps/api/core";
import { FolderGit2, CheckCircle2, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

interface Props {
  repos: RepoInfo[];
  onStatusReady: (statuses: any[]) => void;
}

export default function RepoSelectionScreen({ repos, onStatusReady }: Props) {
  const [selected, setSelected] = useState<string[]>([]);
  const [analyzing, setAnalyzing] = useState(false);

  function toggle(path: string) {
    setSelected(prev =>
      prev.includes(path)
        ? prev.filter(p => p !== path)
        : [...prev, path]
    );
  }

  async function analyze() {
    setAnalyzing(true);
    try {
      const statuses = await invoke("check_git_status", {
        paths: selected,
      });
      onStatusReady(statuses as any[]);
    } catch (err) {
      console.error(err);
      setAnalyzing(false);
    }
  }

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="card"
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2 style={{ margin: 0 }}>Select Repositories</h2>
        <span className="badge-info status-badge">{repos.length} found</span>
      </div>

      <div className="repo-list" style={{ marginBottom: '2rem' }}>
        {repos.map(r => {
          const isSelected = selected.includes(r.path);
          return (
            <div 
              key={r.path} 
              className={`repo-item ${isSelected ? 'selected' : ''}`}
              onClick={() => toggle(r.path)}
            >
              <div style={{ color: isSelected ? '#3b82f6' : '#64748b' }}>
                <FolderGit2 size={24} />
              </div>
              <div className="repo-info">
                <span className="repo-name">{r.name}</span>
                <span className="repo-path">{r.path}</span>
              </div>
              {isSelected && <CheckCircle2 size={20} color="#3b82f6" />}
            </div>
          );
        })}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
        <button 
          className="primary-btn" 
          onClick={analyze} 
          disabled={selected.length === 0 || analyzing}
        >
          {analyzing ? "Analyzing..." : `Analyze Selected (${selected.length})`}
          {!analyzing && <ChevronRight size={20} style={{ marginLeft: '8px' }} />}
        </button>
      </div>
    </motion.div>
  );
}
