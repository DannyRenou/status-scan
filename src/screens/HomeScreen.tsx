import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Play, RefreshCcw } from "lucide-react";
import { motion } from "framer-motion";

interface Props {
  onScanComplete: (repos: any[]) => void;
}

export default function HomeScreen({ onScanComplete }: Props) {
  const [loading, setLoading] = useState(false);

  async function start() {
    setLoading(true);
    try {
      const repos = await invoke("scan_all_git_repos");
      onScanComplete(repos as any[]);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  }

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="card"
    >
      <div style={{ padding: '2rem 0' }}>
        <h1 style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>Status Scan</h1>
        <p className="subtitle" style={{ fontSize: '1.2rem', marginBottom: '3rem' }}>
          Identifiez instantanément vos changements git en attente
        </p>
        
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <button 
            className="primary-btn" 
            onClick={start} 
            disabled={loading}
            style={{ minWidth: '240px' }}
          >
            {loading ? (
              <>
                <RefreshCcw className="animate-spin" size={24} style={{ marginRight: '10px' }} />
                Scanning...
              </>
            ) : (
              <>
                <Play fill="currentColor" size={24} style={{ marginRight: '10px' }} />
                Start Scanning
              </>
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
