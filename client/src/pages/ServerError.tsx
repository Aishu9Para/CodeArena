import { Link, useNavigate } from 'react-router-dom';
import { Home, RefreshCw } from 'lucide-react';

export default function ServerError() {
  const navigate = useNavigate();
  return (
    <div style={{ minHeight: '100vh', background: '#0B1120', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', position: 'relative', overflow: 'hidden' }}>
      <div className="hero-grid" style={{ position: 'absolute', inset: 0, opacity: 0.3 }} />
      <div style={{ position: 'absolute', top: '20%', right: '20%', width: 400, height: 400, borderRadius: '50%', background: 'rgba(239,68,68,0.08)', filter: 'blur(80px)' }} />

      <div className="animate-fade-in" style={{ position: 'relative', textAlign: 'center', maxWidth: 520 }}>
        <div style={{ marginBottom: '1.5rem', animation: 'float 4s ease-in-out infinite' }}>
          <span style={{
            fontSize: 'clamp(6rem, 20vw, 10rem)', fontWeight: 900, lineHeight: 1,
            background: 'linear-gradient(135deg, #EF4444, #8B5CF6)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
            display: 'block', letterSpacing: '-0.05em',
          }}>500</span>
        </div>
        <h1 style={{ color: '#F8FAFC', fontWeight: 800, fontSize: '1.75rem', marginBottom: '0.75rem' }}>
          Something went wrong
        </h1>
        <p style={{ color: '#64748B', fontSize: '1rem', lineHeight: 1.7, margin: '0 auto 2rem', maxWidth: 380 }}>
          Our server encountered an error. This is on us — please try again or return home.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button onClick={() => navigate(0)} className="btn-secondary" style={{ gap: 8, padding: '0.65rem 1.5rem', fontSize: '0.9rem' }}>
            <RefreshCw size={16} /> Retry
          </button>
          <Link to="/" className="btn-primary" style={{ gap: 8, padding: '0.65rem 1.5rem', fontSize: '0.9rem' }}>
            <Home size={16} /> Go Home
          </Link>
        </div>
        <p style={{ color: '#334155', fontSize: '0.8rem', marginTop: '2.5rem' }}>Error code: 500 · Internal Server Error</p>
      </div>
    </div>
  );
}
