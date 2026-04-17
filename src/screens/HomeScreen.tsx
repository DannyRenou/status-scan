import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Play, RefreshCcw, Scan } from "lucide-react";
import { motion } from "framer-motion";

interface Props {
  // Callback function to pass the list of repositories to the parent
  onScanComplete: (repos: any[]) => void;
}

/**
 * HomeScreen provides a clean, welcoming landing page to start the repository search.
 */
export default function HomeScreen({ onScanComplete }: Props) {
  const [loading, setLoading] = useState(false);

  /**
   * Triggers the scan_all_git_repos command on the Rust backend.
   */
  async function start() {
    setLoading(true);
    try {
      const repos = await invoke("scan_all_git_repos");
      onScanComplete(repos as any[]);
    } catch (err) {
      console.error("Scan failed:", err);
      setLoading(false);
    }
  }

  return (
    <div style={{ height: '90vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.23, 1, 0.32, 1] }}
        className="card"
        style={{ maxWidth: '540px' }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <motion.div
            whileHover={{ scale: 1.1, rotate: 5 }}
            transition={{ type: "spring", stiffness: 300, damping: 10 }}
            style={{
              background: 'linear-gradient(135deg, rgba(244, 63, 94, 0.15), rgba(236, 72, 153, 0.15))',
              padding: '2.5rem',
              borderRadius: '3rem',
              marginBottom: '3rem',
              color: '#f43f5e',
              boxShadow: '0 20px 30px -10px rgba(244, 63, 94, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Scan size={80} className={loading ? "animate-spin" : ""} />
          </motion.div>

          <h1>Status Scan</h1>
          <p className="subtitle" style={{ fontSize: '1.35rem' }}>
            Un contrôle total sur vos dépôts Git, avec une touche d'élégance supplémentaire.
          </p>

          <button
            className="primary-btn"
            onClick={start}
            disabled={loading}
            style={{ width: '100%', padding: '1.5rem', fontSize: '1.25rem', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
          >
            {loading ? (
              <>
                <RefreshCcw className="animate-spin" size={28} style={{ flexShrink: 0 }} />
                <span style={{ marginLeft: '12px', lineHeight: 1 }}>Scanning...</span>
              </>
            ) : (
              <>
                <Play fill="currentColor" size={24} style={{ flexShrink: 0 }} />
                <span style={{ marginLeft: '12px', lineHeight: 1 }}>Démarrer l'aventure</span>
              </>
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
