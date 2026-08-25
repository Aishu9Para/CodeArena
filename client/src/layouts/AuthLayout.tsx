import { Outlet, Navigate } from 'react-router-dom';
import { Code2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AuthLayout() {
  const { isAuthenticated, user } = useAuth();

  if (isAuthenticated && user) {
    const path = user.role === 'ADMIN' ? '/admin' : user.role === 'ORGANIZER' ? '/organizer' : '/dashboard';
    return <Navigate to={path} replace />;
  }

  return (
    <div className="min-h-screen flex" style={{ background: '#0B1120' }}>
      {/* Left — decorative panel (hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden"
        style={{ background: 'linear-gradient(145deg, #0d1630, #0B1120)' }}>
        <div className="absolute inset-0 hero-grid opacity-40" />
        {/* Blobs */}
        <div className="absolute top-20 left-20 w-72 h-72 rounded-full animate-blob"
          style={{ background: 'rgba(99,102,241,0.18)', filter: 'blur(60px)' }} />
        <div className="absolute bottom-20 right-20 w-60 h-60 rounded-full animate-blob delay-400"
          style={{ background: 'rgba(6,182,212,0.14)', filter: 'blur(60px)' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full animate-blob delay-200"
          style={{ background: 'rgba(139,92,246,0.14)', filter: 'blur(50px)' }} />

        {/* Content */}
        <div className="relative z-10 flex flex-col items-center justify-center w-full p-12">
          <Link to="/" className="flex items-center gap-3 mb-12 group">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center shadow-lg group-hover:shadow-[0_0_24px_rgba(99,102,241,0.5)] transition-shadow">
              <Code2 size={24} className="text-white" />
            </div>
            <span className="gradient-text text-2xl font-bold tracking-tight">CodeArena</span>
          </Link>

          <div className="text-center max-w-xs">
            <h2 className="text-3xl font-bold text-white mb-4 leading-tight">
              Code. Compete.<br />
              <span className="gradient-text">Conquer.</span>
            </h2>
            <p className="text-[#64748B] text-sm leading-relaxed">
              The modern platform for running coding contests, evaluating code automatically, and discovering top talent.
            </p>
          </div>

          {/* Floating stats */}
          <div className="flex gap-4 mt-10">
            {[['10K+', 'Students'], ['500+', 'Contests'], ['50K+', 'Submissions']].map(([n, l]) => (
              <div key={l} className="text-center px-4 py-3 rounded-2xl"
                style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}>
                <p className="text-[#a5b4fc] text-lg font-bold">{n}</p>
                <p className="text-[#475569] text-xs">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right — form */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-12 relative">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 right-1/4 w-64 h-64 rounded-full opacity-20 blur-3xl"
            style={{ background: 'rgba(99,102,241,0.3)' }} />
        </div>

        {/* Mobile logo */}
        <Link to="/" className="lg:hidden flex items-center gap-2.5 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center">
            <Code2 size={20} className="text-white" />
          </div>
          <span className="gradient-text text-xl font-bold">CodeArena</span>
        </Link>

        <div className="w-full max-w-md relative">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
