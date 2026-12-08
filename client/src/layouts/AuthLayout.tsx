import { Outlet, Navigate } from 'react-router-dom';
import { Code2, Trophy, Users, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AuthLayout() {
  const { isAuthenticated, user } = useAuth();

  if (isAuthenticated && user) {
    const path = user.role === 'ADMIN' ? '/admin' : user.role === 'ORGANIZER' ? '/organizer' : '/dashboard';
    return <Navigate to={path} replace />;
  }

  return (
    <div style={{
      minHeight: '100vh',
      width: '100%',
      display: 'flex',
      background: 'var(--bg)',
      overflow: 'hidden',
    }}>
      {/* ── Left branding panel ── */}
      <div style={{
        display: 'none',
        width: '50%',
        position: 'relative',
        overflow: 'hidden',
        background: 'linear-gradient(145deg, #0d1a2e, #050816)',
        flexShrink: 0,
      }} className="auth-left-panel">
        {/* Grid */}
        <div className="hero-grid" style={{ position: 'absolute', inset: 0, opacity: .3 }} />
        {/* Blobs */}
        <div style={{ position: 'absolute', top: '15%', left: '10%', width: 300, height: 300, borderRadius: '50%', background: 'rgba(99,102,241,.18)', filter: 'blur(70px)', animation: 'blob 8s ease-in-out infinite', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '15%', right: '10%', width: 250, height: 250, borderRadius: '50%', background: 'rgba(6,182,212,.12)', filter: 'blur(60px)', animation: 'blob 8s ease-in-out infinite', animationDelay: '4s', pointerEvents: 'none' }} />

        {/* Content — perfectly centered */}
        <div style={{ position: 'relative', zIndex: 1, height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '3rem 3.5rem' }}>
          {/* Logo */}
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none', marginBottom: 48 }}>
            <div style={{ width: 44, height: 44, borderRadius: 14, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 24px rgba(99,102,241,.4)' }}>
              <Code2 size={22} color="#fff" />
            </div>
            <span style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: '1.4rem', background: 'linear-gradient(135deg,#6366f1,#8b5cf6,#06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              CodeArena
            </span>
          </Link>

          {/* Headline */}
          <div style={{ textAlign: 'center', maxWidth: 360, marginBottom: 48 }}>
            <h2 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: '2.2rem', letterSpacing: '-.03em', lineHeight: 1.15, marginBottom: 16, color: '#f8fafc' }}>
              Code. Compete.<br />
              <span style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6,#06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                Conquer.
              </span>
            </h2>
            <p style={{ color: '#64748b', fontSize: '.95rem', lineHeight: 1.7 }}>
              The modern platform for coding contests at your college. Compete, win, and earn certificates.
            </p>
          </div>

          {/* Feature pills */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%', maxWidth: 320 }}>
            {[
              { icon: Trophy, label: 'Live coding contests', color: '#f59e0b' },
              { icon: Users,  label: 'Real-time leaderboards', color: '#06b6d4' },
              { icon: Zap,    label: 'AI-powered hints', color: '#8b5cf6' },
            ].map(({ icon: Icon, label, color }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', borderRadius: 12, background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.07)' }}>
                <div style={{ width: 30, height: 30, borderRadius: 8, background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon size={15} style={{ color }} />
                </div>
                <span style={{ color: '#94a3b8', fontSize: '.85rem' }}>{label}</span>
              </div>
            ))}
          </div>

          {/* Stats */}
          <div style={{ display: 'flex', gap: 24, marginTop: 40 }}>
            {[['10K+', 'Students'], ['500+', 'Contests'], ['100+', 'Colleges']].map(([n, l]) => (
              <div key={l} style={{ textAlign: 'center' }}>
                <p style={{ fontFamily: "'Poppins',sans-serif", fontSize: '1.4rem', fontWeight: 800, color: '#6366f1', lineHeight: 1 }}>{n}</p>
                <p style={{ color: '#475569', fontSize: '.72rem', marginTop: 3 }}>{l}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right: form panel ── */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem 1.5rem',
        overflowY: 'auto',
        minHeight: '100vh',
      }}>
        {/* Mobile logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', marginBottom: 32 }} className="auth-mobile-logo">
          <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Code2 size={18} color="#fff" />
          </div>
          <span style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: '1.2rem', background: 'linear-gradient(135deg,#6366f1,#8b5cf6,#06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
            CodeArena
          </span>
        </Link>

        <div style={{ width: '100%', maxWidth: 420 }}>
          <Outlet />
        </div>
      </div>

      {/* CSS for responsive left panel */}
      <style>{`
        @media (min-width: 900px) {
          .auth-left-panel { display: flex !important; }
          .auth-mobile-logo { display: none !important; }
        }
      `}</style>
    </div>
  );
}
