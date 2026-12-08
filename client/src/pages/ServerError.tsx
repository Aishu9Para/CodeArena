import { Link, useNavigate } from 'react-router-dom';
import { Home, RefreshCw } from 'lucide-react';

export default function ServerError() {
  const navigate = useNavigate();
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', position: 'relative', overflow: 'hidden' }}>
      <div className="hero-grid" style={{ position: 'absolute', inset: 0, opacity: .2 }} />
      <div style={{ position: 'absolute', top: '25%', right: '20%', width: 350, height: 350, borderRadius: '50%', background: 'rgba(239,68,68,.07)', filter: 'blur(80px)', pointerEvents: 'none' }} />

      <div className="animate-fade-in" style={{ position: 'relative', textAlign: 'center', maxWidth: 540 }}>
        <div style={{ marginBottom: 24, animation: 'float 4s ease-in-out infinite' }}>
          <span style={{
            fontSize: 'clamp(5rem, 20vw, 10rem)', fontWeight: 900, lineHeight: 1,
            background: 'linear-gradient(135deg, #ef4444, #8b5cf6)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
            display: 'block', letterSpacing: '-.05em',
          }}>500</span>
        </div>

        <h1 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: 'clamp(1.4rem,4vw,2rem)', marginBottom: 12, color: 'var(--text)' }}>
          Something went wrong
        </h1>
        <p style={{ color: 'var(--text3)', fontSize: '1rem', lineHeight: 1.7, marginBottom: 32, maxWidth: 400, margin: '0 auto 32px' }}>
          Our server encountered an unexpected error. This is on us — please try again.
        </p>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button onClick={() => navigate(0)} className="btn btn-secondary btn-lg" style={{ gap: 8 }}>
            <RefreshCw size={16} /> Retry
          </button>
          <Link to="/" className="btn btn-primary btn-lg" style={{ gap: 8 }}>
            <Home size={16} /> Go Home
          </Link>
        </div>

        <p style={{ color: 'var(--text5)', fontSize: '.8rem', marginTop: 32 }}>Error code: 500 · Internal Server Error</p>
      </div>
    </div>
  );
}
