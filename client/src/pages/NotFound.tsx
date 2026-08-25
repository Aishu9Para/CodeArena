import { Link, useNavigate } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div style={{ minHeight: '100vh', background: '#0B1120', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', position: 'relative', overflow: 'hidden' }}>
      {/* Grid */}
      <div className="hero-grid" style={{ position: 'absolute', inset: 0, opacity: 0.3 }} />
      {/* Blobs */}
      <div style={{ position: 'absolute', top: '20%', left: '20%', width: 400, height: 400, borderRadius: '50%', background: 'rgba(99,102,241,0.1)', filter: 'blur(80px)', animation: 'blob 8s ease-in-out infinite' }} />
      <div style={{ position: 'absolute', bottom: '20%', right: '20%', width: 300, height: 300, borderRadius: '50%', background: 'rgba(6,182,212,0.08)', filter: 'blur(80px)', animation: 'blob 8s ease-in-out infinite', animationDelay: '3s' }} />

      <div className="animate-fade-in" style={{ position: 'relative', textAlign: 'center', maxWidth: 520 }}>
        {/* 404 number */}
        <div style={{ position: 'relative', marginBottom: '1.5rem', animation: 'float 4s ease-in-out infinite' }}>
          <span style={{
            fontSize: 'clamp(6rem, 20vw, 10rem)', fontWeight: 900, lineHeight: 1,
            background: 'linear-gradient(135deg, #6366F1, #8B5CF6, #06B6D4)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
            display: 'block', letterSpacing: '-0.05em',
            filter: 'drop-shadow(0 0 40px rgba(99,102,241,0.3))',
          }}>404</span>
        </div>

        <h1 style={{ color: '#F8FAFC', fontWeight: 800, fontSize: '1.75rem', marginBottom: '0.75rem', letterSpacing: '-0.02em' }}>
          Page not found
        </h1>
        <p style={{ color: '#64748B', fontSize: '1rem', lineHeight: 1.7, marginBottom: '2rem', maxWidth: 380, margin: '0 auto 2rem' }}>
          The page you're looking for doesn't exist or has been moved. Let's get you back on track.
        </p>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button onClick={() => navigate(-1)} className="btn-secondary"
            style={{ gap: 8, padding: '0.65rem 1.5rem', fontSize: '0.9rem' }}>
            <ArrowLeft size={16} /> Go Back
          </button>
          <Link to="/" className="btn-primary"
            style={{ gap: 8, padding: '0.65rem 1.5rem', fontSize: '0.9rem' }}>
            <Home size={16} /> Go Home
          </Link>
        </div>

        <p style={{ color: '#334155', fontSize: '0.8rem', marginTop: '2.5rem' }}>
          Error code: 404 · Page Not Found
        </p>
      </div>
    </div>
  );
}
