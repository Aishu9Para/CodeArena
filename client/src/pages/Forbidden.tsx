import { Link, useNavigate } from 'react-router-dom';
import { Shield, ArrowLeft, Home } from 'lucide-react';

export default function Forbidden() {
  const navigate = useNavigate();
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', position: 'relative', overflow: 'hidden' }}>
      <div className="hero-grid" style={{ position: 'absolute', inset: 0, opacity: .15 }} />
      <div style={{ position: 'absolute', bottom: '25%', right: '20%', width: 280, height: 280, borderRadius: '50%', background: 'rgba(245,158,11,.07)', filter: 'blur(70px)', pointerEvents: 'none' }} />

      <div className="animate-fade-in" style={{ position: 'relative', textAlign: 'center', maxWidth: 480 }}>
        <div style={{ width: 88, height: 88, borderRadius: 24, margin: '0 auto 24px', background: 'rgba(245,158,11,.1)', border: '1px solid rgba(245,158,11,.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 40px rgba(245,158,11,.1)', animation: 'float 3s ease-in-out infinite' }}>
          <Shield size={40} style={{ color: '#fbbf24' }} />
        </div>
        <div style={{ fontSize: '5rem', fontWeight: 900, lineHeight: 1, marginBottom: 16, background: 'linear-gradient(135deg,#f59e0b,#6366f1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>403</div>
        <h1 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: '1.6rem', marginBottom: 10, color: 'var(--text)' }}>Access Forbidden</h1>
        <p style={{ color: 'var(--text3)', fontSize: '.9rem', lineHeight: 1.7, marginBottom: 28, maxWidth: 360, margin: '0 auto 28px' }}>
          You don't have permission to access this page. Contact your administrator if you believe this is an error.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button onClick={() => navigate(-1)} className="btn btn-secondary" style={{ gap: 8 }}><ArrowLeft size={15} /> Go Back</button>
          <Link to="/" className="btn btn-primary" style={{ gap: 8 }}><Home size={15} /> Go Home</Link>
        </div>
      </div>
    </div>
  );
}
