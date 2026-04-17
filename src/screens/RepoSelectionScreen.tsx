import { useState } from "react";
import { RepoInfo } from "../types/git";
import { invoke } from "@tauri-apps/api/core";
import { CheckCircle2, Zap, FolderGit2, RefreshCcw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Props {
  // Input: List of identified repositories from the scan
  repos: RepoInfo[];
  // Callback: Function to pass the result of the git status analysis
  onStatusReady: (statuses: any[]) => void;
}

/**
 * Screen used to display found repositories and let the user select which ones to analyze.
 */
export default function RepoSelectionScreen({ repos, onStatusReady }: Props) {
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  function toggle(path: string) {
    setSelected(prev =>
      prev.includes(path)
        ? prev.filter(p => p !== path)
        : [...prev, path]
    );
  }

  async function handleStatus() {
    setLoading(true);
    try {
      const statuses = await invoke("check_git_status", { paths: selected });
      onStatusReady(statuses as any[]);
    } catch (err) {
      console.error("Analysis failed:", err);
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: '95vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '3rem 0' }}>
      <motion.div
        initial={{ opacity: 0, scale: 0.98, y: 40 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.23, 1, 0.32, 1] }}
        className="card"
        style={{ maxWidth: '820px' }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '4rem', textAlign: 'center' }}>
          <h2 style={{ fontSize: '3rem', fontWeight: 900, margin: 0 }}>Sélection des dépôts</h2>
          <p style={{ margin: '0.5rem 0 1.25rem 0', color: '#64748b', fontSize: '1.25rem' }}>Quels projets souhaitez-vous surveiller ?</p>
          <span className="badge-info status-badge">{repos.length} Projets Identifiés</span>
        </div>

        <div className="repo-list">
          <AnimatePresence>
            {repos.map((r, i) => {
              const isSelected = selected.includes(r.path);
              return (
                <motion.div
                  key={r.path}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className={`repo-item ${isSelected ? 'selected' : ''}`}
                  onClick={() => toggle(r.path)}
                  style={{
                    padding: '1.5rem 2.5rem',
                    marginBottom: '1rem',
                    border: isSelected ? '2px solid #f43f5e' : '1px solid rgba(244, 63, 94, 0.1)',
                    background: isSelected ? 'rgba(244, 63, 94, 0.04)' : 'white',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '2rem',
                    cursor: 'pointer',
                    transition: 'all 0.3s cubic-bezier(0.23, 1, 0.32, 1)'
                  }}
                  whileHover={{ scale: 1.01, translateY: -2 }}
                >
                  <div style={{
                    background: isSelected ? 'rgba(244, 63, 94, 0.12)' : '#f8fafc',
                    padding: '1rem',
                    borderRadius: '1.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: isSelected ? '#f43f5e' : '#64748b',
                    boxShadow: isSelected ? '0 10px 15px -3px rgba(244, 63, 94, 0.1)' : 'none',
                    transition: 'all 0.3s ease'
                  }}>
                    {isSelected ? <CheckCircle2 size={32} /> : <FolderGit2 size={32} />}
                  </div>
                  <div className="repo-info">
                    <span className="repo-name" style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a' }}>{r.name}</span>
                    <p style={{ margin: '4px 0 0 0', fontSize: '1rem', color: '#94a3b8', fontStyle: 'italic' }}>{r.path}</p>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '4rem' }}>
          <button
            className="primary-btn"
            onClick={handleStatus}
            disabled={selected.length === 0 || loading}
            style={{ width: '100%', maxWidth: '380px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
          >
            {loading ? (
              <>
                <RefreshCcw className="animate-spin" size={24} style={{ flexShrink: 0 }} />
                <span style={{ marginLeft: '12px', lineHeight: 1 }}>Progression...</span>
              </>
            ) : (
              <>
                <span style={{ marginRight: '12px', lineHeight: 1 }}>Lancer Git Status</span>
                <Zap size={22} fill={selected.length > 0 ? "white" : "none"} style={{ flexShrink: 0 }} />
              </>
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
