import { Link, useNavigate } from 'react-router-dom';
import { ShieldOff, ArrowLeft, LogIn } from 'lucide-react';

export default function Unauthorized() {
  const navigate = useNavigate();
  return (
    <div style={{ minHeight: '100vh', background: '#0B1120', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', overflow: 'hidden', position: 'relative' }}>
      <div className="hero-grid" style={{ position: 'absolute', inset: 0, opacity: 0.25 }} />
      <div style={{ position: 'absolute', top: '30%', left: '25%', width: 320, height: 320, borderRadius: '50%', background: 'rgba(239,68,68,0.08)', filter: 'blur(80px)', animation: 'blob 8s ease-in-out infinite' }} />
      <div className="animate-fade-in" style={{ position: 'relative', textAlign: 'center', maxWidth: 480 }}>
        <div style={{
          width: 88, height: 88, borderRadius: 24, margin: '0 auto 24px',
          background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 0 40px rgba(239,68,68,0.15)',
        }}>
          <ShieldOff size={40} style={{ color: '#f87171' }} />
        </div>
        <div style={{ fontSize: '5rem', fontWeight: 900, lineHeight: 1, marginBottom: 16, background: 'linear-gradient(135deg, #EF4444, #8B5CF6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
          401
        </div>
        <h1 style={{ color: '#F8FAFC', fontWeight: 800, fontSize: '1.5rem', marginBottom: 8 }}>Not Authenticated</h1>
        <p style={{ color: '#64748B', fontSize: '0.9rem', lineHeight: 1.7, marginBottom: 28, maxWidth: 360, margin: '0 auto 28px' }}>
          You need to be signed in to access this page. Please log in with your CodeArena account.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button onClick={() => navigate(-1)} className="btn-secondary" style={{ gap: 8 }}><ArrowLeft size={15} /> Go Back</button>
          <Link to="/login" className="btn-primary" style={{ gap: 8 }}><LogIn size={15} /> Sign In</Link>
        </div>
      </div>
    </div>
  );
}
