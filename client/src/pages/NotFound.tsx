import { Link, useNavigate } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', position: 'relative', overflow: 'hidden' }}>
      {/* Grid bg */}
      <div className="hero-grid" style={{ position: 'absolute', inset: 0, opacity: .2 }} />
      {/* Blobs */}
      <div style={{ position: 'absolute', top: '20%', left: '15%', width: 400, height: 400, borderRadius: '50%', background: 'rgba(99,102,241,.1)', filter: 'blur(90px)', animation: 'blob 8s ease-in-out infinite', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '20%', right: '15%', width: 300, height: 300, borderRadius: '50%', background: 'rgba(6,182,212,.07)', filter: 'blur(80px)', animation: 'blob 8s ease-in-out infinite', animationDelay: '3s', pointerEvents: 'none' }} />

      <div className="animate-fade-in" style={{ position: 'relative', textAlign: 'center', maxWidth: 540 }}>
        {/* 404 */}
        <div style={{ marginBottom: 24, animation: 'float 4s ease-in-out infinite' }}>
          <span style={{
            fontSize: 'clamp(5rem, 20vw, 10rem)', fontWeight: 900, lineHeight: 1,
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6, #06b6d4)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
            display: 'block', letterSpacing: '-.05em',
            filter: 'drop-shadow(0 0 40px rgba(99,102,241,.3))',
          }}>404</span>
        </div>

        <h1 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: 'clamp(1.4rem,4vw,2rem)', marginBottom: 12, color: 'var(--text)' }}>
          Page not found
        </h1>
        <p style={{ color: 'var(--text3)', fontSize: '1rem', lineHeight: 1.7, marginBottom: 32, maxWidth: 400, margin: '0 auto 32px' }}>
          The page you're looking for doesn't exist or has been moved. Let's get you back on track.
        </p>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button onClick={() => navigate(-1)} className="btn btn-secondary btn-lg" style={{ gap: 8 }}>
            <ArrowLeft size={16} /> Go Back
          </button>
          <Link to="/" className="btn btn-primary btn-lg" style={{ gap: 8 }}>
            <Home size={16} /> Go Home
          </Link>
        </div>

        <p style={{ color: 'var(--text5)', fontSize: '.8rem', marginTop: 32 }}>Error code: 404 · Page Not Found</p>
      </div>
    </div>
  );
}
