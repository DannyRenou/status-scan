import { RepoStatus } from "../types/git";
import { History, ChevronDown, ChevronUp, Clock, Download, RefreshCw, PlusCircle, Send } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";

interface Props {
  statuses: RepoStatus[];
  onGoToAdd?: (path: string) => void;
  onGoToCommit?: (path: string) => void; // Prop for commit navigation
}

/**
 * Enhanced StatusResultScreen with contextual action buttons:
 * - Git Pull: For clean repositories.
 * - Git Add: For repositories with unstaged changes.
 * - Git Commit: For repositories with staged changes (ready to commit).
 */
export default function StatusResultScreen({ statuses, onGoToAdd, onGoToCommit }: Props) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [pulling, setPulling] = useState<Record<string, boolean>>({});
  const [pullResult, setPullResult] = useState<Record<string, string>>({});

  const toggle = (path: string) => {
    setExpanded(prev => ({ ...prev, [path]: !prev[path] }));
  };

  async function handlePull(path: string, e: React.MouseEvent) {
    e.stopPropagation();
    setPulling(prev => ({ ...prev, [path]: true }));
    try {
      const result = await invoke("pull_git_repo", { path });
      setPullResult(prev => ({ ...prev, [path]: result as string }));
      setExpanded(prev => ({ ...prev, [path]: true }));
    } catch (err) {
      console.error("Pull failed:", err);
    } finally {
      setPulling(prev => ({ ...prev, [path]: false }));
    }
  }

  const handleAdd = (path: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (onGoToAdd) onGoToAdd(path);
  };

  const handleCommit = (path: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (onGoToCommit) onGoToCommit(path);
  };

  const colorizeLine = (line: string) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('modified:')) return { color: '#fcd34d', fontWeight: 600 };
    if (trimmed.startsWith('new file:')) return { color: '#34d399', fontWeight: 600 };
    if (trimmed.startsWith('deleted:')) return { color: '#f87171', fontWeight: 600 };
    if (trimmed.startsWith('renamed:')) return { color: '#60a5fa', fontWeight: 600 };
    if (line.match(/^\t[^\t/]/) || line.startsWith('  ')) {
      return { color: '#fb7185' };
    }
    return { color: '#e2e8f0' };
  };

  return (
    <div style={{ minHeight: '95vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '3rem 0' }}>
      <motion.div
        initial={{ opacity: 0, scale: 0.98, y: 40 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.23, 1, 0.32, 1] }}
        className="card"
        style={{ width: '800px' }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '4rem', textAlign: 'center' }}>
          <h2 style={{ fontSize: '3rem', fontWeight: 900, margin: 0 }}>Rapport de Statut</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', marginTop: '6px', fontSize: '1.25rem' }}>
            <Clock size={20} />
            <span>Généré à {new Date().toLocaleTimeString()}</span>
          </div>

          <button
            className="primary-btn"
            onClick={() => window.location.reload()}
            style={{
              marginTop: '2.5rem',
              background: '#f8fafc',
              color: '#0f172a',
              border: '1px solid #f43f5e',
              boxShadow: 'none',
              padding: '1rem 3rem'
            }}
          >
            <History size={20} style={{ flexShrink: 0, marginTop: '-1px' }} />
            <span style={{ marginLeft: '12px', lineHeight: 1 }}>Nouveau Scan</span>
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', textAlign: 'left' }}>
          {statuses.map((res, i) => {
            const lines = res.raw_status.split('\n');
            const previewLines = lines.slice(0, 5);
            const remainingLines = lines.slice(5);
            const isExpanded = expanded[res.path];

            // logic to detect status
            const isClean = res.raw_status.includes('nothing to commit') || res.raw_status.includes('working tree clean');
            // Staged changes often appear under "Changes to be committed:"
            const hasStaged = res.raw_status.includes('Changes to be committed:');
            // Unstaged changes or untracked files
            const hasUnstaged = res.raw_status.includes('Changes not staged for commit:') || res.raw_status.includes('Untracked files:');

            return (
              <motion.div
                key={res.path}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                onClick={() => toggle(res.path)}
                style={{
                  borderRadius: '2.5rem',
                  border: isExpanded ? '3px solid #f43f5e' : '1px solid rgba(244, 63, 94, 0.1)',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  transition: 'all 0.5s cubic-bezier(0.23, 1, 0.32, 1)',
                  background: 'white',
                  boxShadow: isExpanded ? '0 30px 60px -12px rgba(244, 63, 94, 0.15)' : 'none'
                }}
              >
                <div style={{ padding: '2rem 2.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                      <div style={{
                        width: '12px',
                        height: '12px',
                        borderRadius: '50%',
                        background: isClean ? '#10b981' : (hasStaged && !hasUnstaged ? '#34d399' : '#f43f5e'),
                        boxShadow: `0 0 10px ${isClean ? '#10b98188' : '#f43f5e88'}`
                      }} />
                      <h3 style={{ margin: 0, color: '#0f172a', fontWeight: 900, fontSize: '1.75rem' }}>{res.name}</h3>
                    </div>

                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                      {isClean && (
                        <button
                          onClick={(e) => handlePull(res.path, e)}
                          disabled={pulling[res.path]}
                          style={{
                            background: '#eff6ff',
                            color: '#1d4ed8',
                            fontSize: '0.9rem',
                            padding: '0.7rem 1.25rem',
                            border: '1px solid #dbeafe'
                          }}
                        >
                          {pulling[res.path] ? <RefreshCw className="animate-spin" size={18} /> : <Download size={18} />}
                          <span style={{ marginLeft: '8px', lineHeight: 1 }}>{pulling[res.path] ? 'Pulling...' : 'Git Pull'}</span>
                        </button>
                      )}

                      {/* Always show Add if there are unstaged changes */}
                      {hasUnstaged && (
                        <button
                          onClick={(e) => handleAdd(res.path, e)}
                          style={{
                            background: '#fff1f2',
                            color: '#e11d48',
                            fontSize: '0.9rem',
                            padding: '0.7rem 1.25rem',
                            border: '1px solid #fecdd3'
                          }}
                        >
                          <PlusCircle size={18} />
                          <span style={{ marginLeft: '8px', lineHeight: 1 }}>Git Add</span>
                        </button>
                      )}

                      {/* Show Commit if there are staged changes */}
                      {hasStaged && (
                        <button
                          onClick={(e) => handleCommit(res.path, e)}
                          style={{
                            background: '#f0fdf4',
                            color: '#16a34a',
                            fontSize: '0.9rem',
                            padding: '0.7rem 1.25rem',
                            border: '1px solid #bbfcce'
                          }}
                        >
                          <Send size={18} style={{ flexShrink: 0, marginTop: '-1px' }} />
                          <span style={{ marginLeft: '8px', lineHeight: 1 }}>Git Commit</span>
                        </button>
                      )}

                      <div style={{ color: '#f43f5e', background: '#fff1f2', padding: '0.75rem', borderRadius: '1.5rem', display: 'flex', alignItems: 'center' }}>
                        {isExpanded ? <ChevronUp size={28} /> : <ChevronDown size={28} />}
                      </div>
                    </div>
                  </div>

                  <div className="terminal-block">
                    <pre style={{
                      margin: 0,
                      fontFamily: '"JetBrains Mono", "Fira Code", monospace',
                      fontSize: '0.95rem',
                      lineHeight: '1.7',
                      color: '#cbd5e1',
                      whiteSpace: 'pre'
                    }}>
                      <code style={{ color: '#f43f5e', opacity: 0.8 }}>$ git status</code>
                      {'\n'}
                      {previewLines.map((line, idx) => (
                        <div key={idx} style={colorizeLine(line)}>{line}</div>
                      ))}

                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            style={{ overflow: 'hidden' }}
                          >
                            {remainingLines.map((line, idx) => (
                              <div key={idx} style={colorizeLine(line)}>{line}</div>
                            ))}
                            {pullResult[res.path] && (
                              <div style={{ marginTop: '1.5rem', borderTop: '1px dashed rgba(244, 63, 94, 0.3)', paddingTop: '1.5rem' }}>
                                <code style={{ color: '#fbbf24', opacity: 0.8 }}>$ git pull</code>
                                {'\n'}
                                <span style={{ color: '#10b981' }}>{pullResult[res.path]}</span>
                              </div>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {remainingLines.length > 0 && !isExpanded && (
                        <div style={{ color: '#f43f5e', marginTop: '1rem', fontWeight: 700, fontStyle: 'italic', fontSize: '0.85rem' }}>
                          --- {remainingLines.length} extra lines (click to expand) ---
                        </div>
                      )}
                    </pre>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
