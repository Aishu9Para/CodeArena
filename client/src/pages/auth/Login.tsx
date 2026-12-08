import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { ArrowRight, Zap, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const schema = z.object({
  email:    z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
  remember: z.boolean().optional(),
});
type FormData = z.infer<typeof schema>;

export default function Login() {
  const { login }  = useAuth();
  const navigate   = useNavigate();
  const [showPw, setShowPw] = useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      await login(data.email, data.password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
        || 'Invalid email or password';
      toast.error(msg);
    }
  };

  const demoLogin = async (email: string, pw: string) => {
    try { await login(email, pw); navigate('/dashboard'); }
    catch { toast.error('Demo login failed — make sure the server is running'); }
  };

  return (
    <div className="animate-fade-in" style={{
      background: 'var(--card)',
      border: '1px solid var(--border)',
      borderRadius: 22,
      padding: '2rem',
      boxShadow: 'var(--shadow-lg)',
      backdropFilter: 'blur(20px)',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Top accent */}
      <div style={{ position:'absolute', top:0, left:'8%', right:'8%', height:1, background:'linear-gradient(90deg,transparent,rgba(99,102,241,.7),rgba(139,92,246,.5),transparent)', opacity:.7 }} />

      <h1 style={{ fontFamily:"'Poppins',sans-serif", fontWeight:700, fontSize:'1.5rem', marginBottom:4, color:'var(--text)', letterSpacing:'-.02em' }}>
        Welcome back
      </h1>
      <p style={{ color:'var(--text3)', fontSize:'.875rem', marginBottom:28 }}>
        Sign in to your CodeArena account
      </p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        {/* Email */}
        <div style={{ marginBottom:18 }}>
          <label style={{ display:'block', fontSize:'.8rem', fontWeight:600, color:'var(--text2)', marginBottom:6 }}>
            Email address <span style={{ color:'#ef4444' }}>*</span>
          </label>
          <input
            {...register('email')}
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            className="input"
          />
          {errors.email && <p style={{ color:'#f87171', fontSize:'.75rem', marginTop:5 }}>⚠ {errors.email.message}</p>}
        </div>

        {/* Password */}
        <div style={{ marginBottom:14 }}>
          <label style={{ display:'block', fontSize:'.8rem', fontWeight:600, color:'var(--text2)', marginBottom:6 }}>
            Password <span style={{ color:'#ef4444' }}>*</span>
          </label>
          <div style={{ position:'relative' }}>
            <input
              {...register('password')}
              type={showPw ? 'text' : 'password'}
              placeholder="••••••••"
              autoComplete="current-password"
              className="input"
              style={{ paddingRight:'2.75rem' }}
            />
            <button type="button" onClick={() => setShowPw(v => !v)}
              style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'#64748b', padding:2, zIndex:1 }}>
              {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
          {errors.password && <p style={{ color:'#f87171', fontSize:'.75rem', marginTop:5 }}>⚠ {errors.password.message}</p>}
        </div>

        {/* Remember + Forgot */}
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:22 }}>
          <label style={{ display:'flex', alignItems:'center', gap:7, fontSize:'.8rem', color:'var(--text3)', cursor:'pointer', userSelect:'none' }}>
            <input type="checkbox" {...register('remember')} style={{ accentColor:'#6366f1', width:14, height:14 }} />
            Remember me
          </label>
          <Link to="/forgot-password" style={{ color:'#6366f1', fontSize:'.8rem', fontWeight:500 }}>Forgot password?</Link>
        </div>

        {/* Submit */}
        <button type="submit" disabled={isSubmitting}
          style={{ width:'100%', display:'flex', alignItems:'center', justifyContent:'center', gap:8, padding:'.72rem 1.25rem', borderRadius:12, border:'none', cursor:isSubmitting?'not-allowed':'pointer', background:'linear-gradient(135deg,#6366f1,#8b5cf6)', color:'#fff', fontWeight:700, fontSize:'.9rem', fontFamily:"'Inter',sans-serif", boxShadow:'0 2px 8px rgba(99,102,241,.4)', transition:'all .2s', opacity:isSubmitting?.7:1 }}>
          {isSubmitting
            ? <span style={{ width:15, height:15, border:'2px solid rgba(255,255,255,.3)', borderTopColor:'#fff', borderRadius:'50%', display:'inline-block', animation:'spin .7s linear infinite' }} />
            : <ArrowRight size={16} />}
          {isSubmitting ? 'Signing in…' : 'Sign In'}
        </button>
      </form>

      <p style={{ textAlign:'center', fontSize:'.875rem', color:'var(--text3)', marginTop:20 }}>
        Don't have an account?{' '}
        <Link to="/register" style={{ color:'#6366f1', fontWeight:600 }}>Create one free</Link>
      </p>

      {/* Demo accounts */}
      <div style={{ marginTop:20, paddingTop:18, borderTop:'1px solid rgba(99,102,241,.15)' }}>
        <p style={{ fontSize:'.72rem', color:'#475569', textAlign:'center', marginBottom:10, display:'flex', alignItems:'center', justifyContent:'center', gap:5 }}>
          <Zap size={11} style={{ color:'#6366f1' }} /> Quick demo access
        </p>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:8 }}>
          {[
            { label:'Student',   email:'student@codearena.dev',   pw:'Student@1234',   color:'#6366f1' },
            { label:'Organizer', email:'organizer@codearena.dev', pw:'Organizer@1234', color:'#8b5cf6' },
            { label:'Admin',     email:'admin@codearena.dev',     pw:'Admin@1234',     color:'#06b6d4' },
          ].map(acc => (
            <button key={acc.label} type="button" onClick={() => demoLogin(acc.email, acc.pw)}
              style={{ padding:'7px 4px', borderRadius:10, fontSize:'.78rem', fontWeight:600, cursor:'pointer', background:`${acc.color}12`, border:`1px solid ${acc.color}28`, color:'#94a3b8', transition:'all .18s', fontFamily:"'Inter',sans-serif" }}
              onMouseEnter={e => { const el = e.currentTarget; el.style.borderColor=acc.color; el.style.color='#fff'; el.style.background=`${acc.color}22`; }}
              onMouseLeave={e => { const el = e.currentTarget; el.style.borderColor=`${acc.color}28`; el.style.color='#94a3b8'; el.style.background=`${acc.color}12`; }}>
              {acc.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
