import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, Zap } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import FormField from '../../components/ui/FormField';
import toast from 'react-hot-toast';

const schema = z.object({
  email:    z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
  remember: z.boolean().optional(),
});
type FormData = z.infer<typeof schema>;

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      await login(data.email, data.password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Invalid email or password';
      toast.error(msg);
    }
  };

  const demoLogin = async (email: string, pw: string) => {
    try { await login(email, pw); navigate('/dashboard'); }
    catch { toast.error('Demo login failed'); }
  };

  const cardStyle: React.CSSProperties = {
    background: 'linear-gradient(145deg, rgba(17,24,39,0.9), rgba(11,17,32,0.8))',
    border: '1px solid rgba(99,102,241,0.2)', borderRadius: 24,
    padding: '2rem',
    boxShadow: '0 24px 64px rgba(0,0,0,0.4), 0 0 0 1px rgba(99,102,241,0.08)',
    backdropFilter: 'blur(16px)',
  };

  return (
    <div className="animate-fade-in" style={cardStyle}>
      <div style={{ height: 1, margin: '-2rem -2rem 1.5rem', background: 'linear-gradient(90deg, transparent, rgba(99,102,241,0.6), rgba(139,92,246,0.4), transparent)', opacity: 0.6 }} />

      <h1 style={{ color: '#F8FAFC', fontWeight: 800, fontSize: '1.5rem', marginBottom: 4, letterSpacing: '-0.02em' }}>Welcome back</h1>
      <p style={{ color: '#64748B', fontSize: '0.875rem', marginBottom: 28 }}>Sign in to your CodeArena account</p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormField label="Email address" type="email" error={errors.email?.message}
          placeholder="you@example.com" autoComplete="email" required
          {...register('email')} />

        <FormField label="Password" type="password" error={errors.password?.message}
          autoComplete="current-password" required
          {...register('password')} />

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, marginTop: -8 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: '0.8rem', color: '#64748B', cursor: 'pointer', userSelect: 'none' }}>
            <input type="checkbox" {...register('remember')} style={{ accentColor: '#6366F1', width: 14, height: 14 }} aria-label="Remember me" />
            Remember me
          </label>
          <Link to="/forgot-password" style={{ color: '#6366F1', fontSize: '0.8rem', textDecoration: 'none' }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = '#a5b4fc'}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = '#6366F1'}>
            Forgot password?
          </Link>
        </div>

        <button type="submit" disabled={isSubmitting} className="btn-primary"
          style={{ width: '100%', justifyContent: 'center', padding: '0.7rem 1.25rem', fontSize: '0.9rem', gap: 8 }}
          aria-busy={isSubmitting}>
          {isSubmitting ? (
            <span style={{ width: 15, height: 15, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} aria-hidden="true" />
          ) : <ArrowRight size={16} />}
          {isSubmitting ? 'Signing in…' : 'Sign In'}
        </button>
      </form>

      <p style={{ textAlign: 'center', fontSize: '0.875rem', color: '#64748B', marginTop: 20 }}>
        Don't have an account?{' '}
        <Link to="/register" style={{ color: '#6366F1', fontWeight: 600, textDecoration: 'none' }}>Create one free</Link>
      </p>

      {/* Demo accounts */}
      <div style={{ marginTop: 20, paddingTop: 18, borderTop: '1px solid rgba(99,102,241,0.12)' }}>
        <p style={{ fontSize: '0.75rem', color: '#475569', textAlign: 'center', marginBottom: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
          <Zap size={11} style={{ color: '#6366F1' }} /> Quick demo access
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
          {[
            { label: 'Student',   email: 'student@codearena.dev',   pw: 'Student@1234',   color: '#6366F1' },
            { label: 'Organizer', email: 'organizer@codearena.dev', pw: 'Organizer@1234', color: '#8B5CF6' },
            { label: 'Admin',     email: 'admin@codearena.dev',     pw: 'Admin@1234',     color: '#06B6D4' },
          ].map(acc => (
            <button key={acc.label} type="button" onClick={() => demoLogin(acc.email, acc.pw)}
              style={{ padding: '7px 4px', borderRadius: 10, fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer', background: `${acc.color}10`, border: `1px solid ${acc.color}28`, color: '#94A3B8', transition: 'all 0.18s' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = acc.color; (e.currentTarget as HTMLElement).style.color = '#fff'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = `${acc.color}28`; (e.currentTarget as HTMLElement).style.color = '#94A3B8'; }}>
              {acc.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
