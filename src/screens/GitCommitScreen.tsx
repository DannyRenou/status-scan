import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { History, Send, RefreshCw, CheckCircle2, AlertCircle, CloudUpload } from "lucide-react";
import { invoke } from "@tauri-apps/api/core";

interface Props {
  onBack: () => void;
  repoPath: string;
}

/**
 * GitCommitScreen - Handles commit and automatic push.
 */
export default function GitCommitScreen({ onBack, repoPath }: Props) {
  const [message, setMessage] = useState("");
  const [acting, setActing] = useState(false);
  const [commitResult, setCommitResult] = useState<string | null>(null);
  const [pushResult, setPushResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  /**
   * Sequence: Commit -> then if success -> Push
   */
  async function handleAction() {
    if (!message.trim()) {
      setError("Le message de commit est obligatoire.");
      return;
    }

    setActing(true);
    setError(null);
    setCommitResult(null);
    setPushResult(null);

    try {
      // 1. Commit
      const commitResp = await invoke("commit_git_changes", { 
        path: repoPath, 
        message: message.trim() 
      }) as string;
      
      if (!commitResp.includes("succès")) {
        setError(commitResp);
        setActing(false);
        return;
      }
      setCommitResult(commitResp);

      // 2. Push automatically after commit success
      const pushResp = await invoke("push_git_changes", { path: repoPath }) as string;
      if (pushResp.includes("succès")) {
        setPushResult(pushResp);
        setMessage(""); // Clear message only after full success
      } else {
        // We warn about push failure but commit is already done
        setError("Commit réussi, mais le Push a échoué : " + pushResp);
      }
    } catch (err) {
      console.error("Git flow failed:", err);
      setError("Une erreur système est survenue.");
    } finally {
      setActing(false);
    }
  }

  return (
    <div style={{ minHeight: '90vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '3rem 0' }}>
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="card"
        style={{ maxWidth: '650px' }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ 
            background: 'linear-gradient(135deg, rgba(20, 184, 166, 0.1), rgba(59, 130, 246, 0.1))',
            padding: '2rem',
            borderRadius: '2.5rem',
            marginBottom: '2rem',
            color: '#14b8a6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <CloudUpload size={48} />
          </div>
          
          <h2 style={{ fontSize: '2.5rem', fontWeight: 900, margin: 0 }}>Commit & Push</h2>
          <p className="subtitle" style={{ marginBottom: '2.5rem' }}>
            Dépôt : <span style={{ color: '#14b8a6', fontWeight: 700 }}>{repoPath.split('\\').pop()}</span>
          </p>

          {/* Feedback Section */}
          <AnimatePresence>
            {(commitResult || pushResult) && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                style={{ 
                  background: '#f0fdf4', color: '#166534', padding: '1.25rem 2rem', 
                  borderRadius: '1.5rem', marginBottom: '2rem', fontWeight: 600, 
                  border: '1px solid #bbfcce', width: '100%', fontSize: '0.95rem'
                }}
              >
                {commitResult && <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><CheckCircle2 size={16} /> {commitResult}</div>}
                {pushResult && <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}><CheckCircle2 size={16} /> {pushResult}</div>}
              </motion.div>
            )}
            {error && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                style={{ 
                  background: '#fef2f2', color: '#991b1b', padding: '1.25rem 2rem', 
                  borderRadius: '1.5rem', marginBottom: '2rem', fontWeight: 600, 
                  border: '1px solid #fee2e2', display: 'flex', alignItems: 'center', gap: '12px', width: '100%'
                }}
              >
                <AlertCircle size={20} />
                <span>{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Commit Message Input */}
          <div style={{ width: '100%', marginBottom: '2rem', textAlign: 'left' }}>
            <label style={{ display: 'block', marginBottom: '1rem', fontWeight: 800, color: '#475569', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Message de Commit *
            </label>
            <textarea 
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Expliquez vos changements..."
              style={{
                width: '100%',
                height: '140px',
                padding: '1.5rem',
                borderRadius: '1.5rem',
                border: '1px solid #e2e8f0',
                background: '#f8fafc',
                fontSize: '1.1rem',
                color: '#0f172a',
                outline: 'none',
                resize: 'none'
              }}
            />
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%' }}>
            <button 
              className="primary-btn" 
              onClick={handleAction}
              disabled={acting || !message.trim()}
              style={{ 
                width: '100%', 
                background: 'linear-gradient(135deg, #14b8a6, #0d9488)',
                padding: '1.25rem'
              }}
            >
              {acting ? (
                <>
                  <RefreshCw className="animate-spin" size={24} />
                  <span style={{ marginLeft: '12px', lineHeight: 1 }}>Action en cours...</span>
                </>
              ) : (
                <>
                  <CloudUpload size={22} style={{ flexShrink: 0, marginTop: '-1px' }} />
                  <span style={{ marginLeft: '12px', lineHeight: 1 }}>Commit & Push</span>
                </>
              )}
            </button>

            <button 
              className="primary-btn" 
              onClick={onBack}
              style={{ 
                width: '100%', 
                background: 'transparent', 
                color: '#64748b', 
                boxShadow: 'none',
                padding: '1rem'
              }}
            >
              <History size={20} style={{ flexShrink: 0, marginTop: '-1px' }} />
              <span style={{ marginLeft: '12px', lineHeight: 1 }}>Retour aux résultats</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
