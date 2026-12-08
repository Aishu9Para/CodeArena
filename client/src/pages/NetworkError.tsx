import { useNavigate } from 'react-router-dom';
import { WifiOff, RefreshCw } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function NetworkError() {
  const navigate = useNavigate();
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const on  = () => setIsOnline(true);
    const off = () => setIsOnline(false);
    window.addEventListener('online',  on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', position: 'relative', overflow: 'hidden' }}>
      <div className="hero-grid" style={{ position: 'absolute', inset: 0, opacity: .15 }} />

      <div className="animate-fade-in" style={{ position: 'relative', textAlign: 'center', maxWidth: 480 }}>
        <div style={{ width: 88, height: 88, borderRadius: 24, margin: '0 auto 24px', background: 'rgba(100,116,139,.1)', border: '1px solid rgba(100,116,139,.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'float 3s ease-in-out infinite' }}>
          <WifiOff size={40} style={{ color: 'var(--text3)' }} />
        </div>

        <h1 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: '1.8rem', marginBottom: 12, color: 'var(--text)' }}>
          {isOnline ? 'Connection Error' : "You're Offline"}
        </h1>
        <p style={{ color: 'var(--text3)', fontSize: '.9rem', lineHeight: 1.7, marginBottom: 24, maxWidth: 360, margin: '0 auto 24px' }}>
          {isOnline
            ? 'Could not reach the server. It may be temporarily unavailable.'
            : 'No internet connection detected. Check your network and try again.'}
        </p>

        {isOnline && (
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(34,197,94,.08)', border: '1px solid rgba(34,197,94,.2)', borderRadius: 20, padding: '5px 14px', marginBottom: 24 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#22c55e' }} />
            <span style={{ color: '#86efac', fontSize: '.78rem', fontWeight: 600 }}>Internet connected</span>
          </div>
        )}

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <button onClick={() => navigate(-1)} className="btn btn-secondary">Go Back</button>
          <button onClick={() => window.location.reload()} className="btn btn-primary" style={{ gap: 8 }}>
            <RefreshCw size={15} /> Retry
          </button>
        </div>
      </div>
    </div>
  );
}
