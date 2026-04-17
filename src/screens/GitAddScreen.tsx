import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { History, Plus, FileCode, CheckCircle2, Circle, Zap, RefreshCw, Layers } from "lucide-react";
import { invoke } from "@tauri-apps/api/core";
import { GitFile } from "../types/git";

interface Props {
  onBack: () => void;
  repoPath: string;
}

/**
 * GitAddScreen - Handles staging of files (git add) for a specific repository.
 * Allows choosing between adding all files or selecting specific ones.
 */
export default function GitAddScreen({ onBack, repoPath }: Props) {
  const [files, setFiles] = useState<GitFile[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // Fetch the list of changed files when the screen loads
  useEffect(() => {
    fetchFiles();
  }, [repoPath]);

  async function fetchFiles() {
    setLoading(true);
    try {
      const result = await invoke("get_git_changed_files", { path: repoPath });
      setFiles(result as GitFile[]);
      // Default: nothing selected
      setSelectedFiles([]);
    } catch (err) {
      console.error("Failed to fetch changed files:", err);
    } finally {
      setLoading(false);
    }
  }

  const toggleFile = (name: string) => {
    setSelectedFiles(prev => 
      prev.includes(name) ? prev.filter(f => f !== name) : [...prev, name]
    );
  };

  /**
   * Triggers git_add on the backend.
   * If paths is empty, it adds everything (git add .).
   */
  async function handleAdd(paths: string[]) {
    setActing(true);
    setMessage(null);
    try {
      const response = await invoke("add_git_files", { path: repoPath, files: paths });
      // Case: Success -> response is the success message
      setMessage(response as string);
      // Refresh file list after adding
      setTimeout(() => {
        fetchFiles();
      }, 1000);
    } catch (err) {
      // Case: Error -> err is the Error String from Rust
      console.error("Git add failed:", err);
      setMessage(String(err));
    } finally {
      setActing(false);
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "M": return "#fcd34d"; // Modified -> Yellow
      case "A": return "#34d399"; // Added -> Green
      case "??": return "#fb7185"; // Untracked -> Rose
      case "D": return "#f87171"; // Deleted -> Red
      default: return "#cbd5e1";
    }
  };

  return (
    <div style={{ minHeight: '90vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '3rem 0' }}>
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="card"
        style={{ maxWidth: '800px' }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {/* Header */}
          <div style={{ 
            background: 'linear-gradient(135deg, rgba(244, 63, 94, 0.1), rgba(236, 72, 153, 0.1))',
            padding: '2rem',
            borderRadius: '2.5rem',
            marginBottom: '2rem',
            color: '#f43f5e',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Layers size={48} />
          </div>
          
          <h2 style={{ fontSize: '2.5rem', fontWeight: 900, margin: 0 }}>Préparation de l'ajout</h2>
          <p className="subtitle" style={{ marginBottom: '2.5rem' }}>
            Dépôt : <span style={{ color: '#f43f5e', fontWeight: 700 }}>{repoPath.split('\\').pop() || 'Repo'}</span>
          </p>

          {/* Feedback Message */}
          <AnimatePresence>
            {message && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }} 
                animate={{ opacity: 1, y: 0 }}
                style={{ 
                  background: '#f0fdf4', 
                  color: '#166534', 
                  padding: '1rem 2rem', 
                  borderRadius: '1.5rem', 
                  marginBottom: '2rem',
                  fontWeight: 600,
                  border: '1px solid #bbfcce'
                }}
              >
                {message}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Action Row */}
          <div style={{ display: 'flex', gap: '1rem', width: '100%', marginBottom: '2.5rem' }}>
            <button 
              className="primary-btn" 
              onClick={() => handleAdd([])} 
              disabled={acting || loading || files.length === 0}
              style={{ flex: 1, padding: '1.25rem', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
            >
              {acting ? <RefreshCw className="animate-spin" size={20} /> : <Zap size={20} style={{ flexShrink: 0, marginTop: '-1px' }} />}
              <span style={{ marginLeft: '12px', lineHeight: 1 }}>Tout Ajouter</span>
            </button>
            
            <button 
              className="primary-btn" 
              onClick={() => handleAdd(selectedFiles)} 
              disabled={acting || loading || selectedFiles.length === 0}
              style={{ 
                flex: 1, 
                background: '#f8fafc', 
                color: '#0f172a', 
                border: '1px solid #f43f5e', 
                boxShadow: 'none',
                padding: '1.25rem',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              {acting ? <RefreshCw className="animate-spin" size={20} /> : <Plus size={20} style={{ flexShrink: 0, marginTop: '-1px' }} />}
              <span style={{ marginLeft: '12px', lineHeight: 1 }}>Ajouter la Sélection</span>
            </button>
          </div>

          {/* File List */}
          <div style={{ 
            width: '100%', 
            maxHeight: '400px', 
            overflowY: 'auto', 
            background: '#f8fafc', 
            borderRadius: '2rem', 
            padding: '1.5rem',
            border: '1px solid #f1f5f9',
            textAlign: 'left'
          }}>
            {loading ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
                <RefreshCw className="animate-spin" size={32} style={{ marginBottom: '1rem' }} />
                <p>Récupération des modifications...</p>
              </div>
            ) : files.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
                <CheckCircle2 size={48} style={{ marginBottom: '1rem', opacity: 0.3 }} />
                <p>Aucun fichier à ajouter.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {files.map((file) => (
                  <div 
                    key={file.name}
                    onClick={() => toggleFile(file.name)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '1rem 1.5rem',
                      background: 'white',
                      borderRadius: '1.25rem',
                      cursor: 'pointer',
                      border: selectedFiles.includes(file.name) ? '2px solid #f43f5e' : '1px solid #e2e8f0',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      {selectedFiles.includes(file.name) ? (
                        <CheckCircle2 size={24} color="#f43f5e" />
                      ) : (
                        <Circle size={24} color="#cbd5e1" />
                      )}
                      <div>
                        <div style={{ fontWeight: 700, color: '#0f172a' }}>{file.name}</div>
                        <div style={{ fontSize: '0.8rem', color: getStatusColor(file.status), fontWeight: 800 }}>
                           {file.status === "M" ? "MODIFIÉ" : file.status === "??" ? "NOUVEAU" : "SUPPRIMÉ"}
                        </div>
                      </div>
                    </div>
                    <FileCode size={20} color="#94a3b8" />
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <button 
            className="primary-btn" 
            onClick={onBack}
            style={{ 
              marginTop: '3rem',
              background: 'transparent', 
              color: '#64748b', 
              boxShadow: 'none',
              padding: '0.8rem 2rem',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <History size={20} style={{ flexShrink: 0, marginTop: '-1px' }} />
            <span style={{ marginLeft: '12px', lineHeight: 1 }}>Retour aux résultats</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
