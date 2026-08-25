import { Link, useNavigate } from 'react-router-dom';
import { Shield, ArrowLeft, Home } from 'lucide-react';

export default function Forbidden() {
  const navigate = useNavigate();
  return (
    <div style={{ minHeight: '100vh', background: '#0B1120', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', overflow: 'hidden', position: 'relative' }}>
      <div className="hero-grid" style={{ position: 'absolute', inset: 0, opacity: 0.25 }} />
      <div style={{ position: 'absolute', bottom: '30%', right: '25%', width: 280, height: 280, borderRadius: '50%', background: 'rgba(245,158,11,0.08)', filter: 'blur(70px)' }} />
      <div className="animate-fade-in" style={{ position: 'relative', textAlign: 'center', maxWidth: 480 }}>
        <div style={{
          width: 88, height: 88, borderRadius: 24, margin: '0 auto 24px',
          background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.25)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 0 40px rgba(245,158,11,0.12)',
        }}>
          <Shield size={40} style={{ color: '#fbbf24' }} />
        </div>
        <div style={{ fontSize: '5rem', fontWeight: 900, lineHeight: 1, marginBottom: 16, background: 'linear-gradient(135deg, #F59E0B, #6366F1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
          403
        </div>
        <h1 style={{ color: '#F8FAFC', fontWeight: 800, fontSize: '1.5rem', marginBottom: 8 }}>Access Forbidden</h1>
        <p style={{ color: '#64748B', fontSize: '0.9rem', lineHeight: 1.7, marginBottom: 28, maxWidth: 360, margin: '0 auto 28px' }}>
          You don't have permission to access this page. Contact your administrator if you believe this is an error.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button onClick={() => navigate(-1)} className="btn-secondary" style={{ gap: 8 }}><ArrowLeft size={15} /> Go Back</button>
          <Link to="/" className="btn-primary" style={{ gap: 8 }}><Home size={15} /> Go Home</Link>
        </div>
      </div>
    </div>
  );
}
