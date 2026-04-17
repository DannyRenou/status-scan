import { RepoStatus } from "../types/git";
import { Terminal, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";

interface Props {
  statuses: RepoStatus[];
}

export default function StatusResultScreen({ statuses }: Props) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="card"
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2 style={{ margin: 0 }}>Git Status Results</h2>
        <button onClick={() => window.location.reload()} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <RefreshCw size={16} /> New Scan
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {statuses.map((res) => (
          <div key={res.path} style={{ textAlign: 'left' }}>
            <h3 style={{ margin: '0 0 0.5rem 0', color: '#60a5fa' }}>{res.name}</h3>
            <div style={{ 
              padding: '1rem', 
              background: '#020617', 
              borderRadius: '0.5rem',
              border: '1px solid rgba(255,255,255,0.1)',
              fontFamily: 'monospace',
              fontSize: '0.9rem',
              color: '#cbd5e1',
              whiteSpace: 'pre-wrap',
              display: 'flex',
              gap: '0.75rem'
            }}>
              <Terminal size={16} style={{ color: '#3b82f6', flexShrink: 0, marginTop: '2px' }} />
              <code>{res.raw_status}</code>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
