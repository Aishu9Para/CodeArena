import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, ArrowRight, CheckCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const schema = z.object({
  name: z.string()
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name too long')
    .regex(/^[a-zA-Z\s'-]+$/, 'Name can only contain letters, spaces, hyphens and apostrophes'),
  email: z.string()
    .email('Enter a valid email address (e.g. john@gmail.com)'),
  college: z.string().max(100).optional(),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Must contain at least one number'),
  confirmPassword: z.string(),
}).refine(d => d.password === d.confirmPassword, { message: "Passwords don't match", path: ['confirmPassword'] });

type FormData = z.infer<typeof schema>;

function PasswordStrength({ password }: { password: string }) {
  if (!password) return null;
  const checks = [
    { label: '8+ chars',   ok: password.length >= 8   },
    { label: 'Uppercase',  ok: /[A-Z]/.test(password) },
    { label: 'Number',     ok: /[0-9]/.test(password) },
  ];
  const score  = checks.filter(c => c.ok).length;
  const colors = ['#ef4444','#f59e0b','#22c55e'];
  const labels = ['Weak','Fair','Strong'];
  return (
    <div style={{ marginTop:8 }}>
      <div style={{ display:'flex', gap:4, marginBottom:5 }}>
        {[0,1,2].map(i => <div key={i} style={{ flex:1, height:3, borderRadius:99, background:i<score?colors[score-1]:'#1e3052', transition:'background .3s' }} />)}
      </div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div style={{ display:'flex', gap:10 }}>
          {checks.map(c => (
            <span key={c.label} style={{ display:'flex', alignItems:'center', gap:3, fontSize:'.68rem', color:c.ok?'#86efac':'#475569' }}>
              {c.ok ? <CheckCircle size={10}/> : '○'} {c.label}
            </span>
          ))}
        </div>
        {score>0 && <span style={{ fontSize:'.72rem', fontWeight:700, color:colors[score-1] }}>{labels[score-1]}</span>}
      </div>
    </div>
  );
}

export default function Register() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [showPw, setShowPw] = useState(false);

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema), mode: 'onChange',
  });
  const passwordValue = watch('password','');

  const onSubmit = async (data: FormData) => {
    try {
      await registerUser({ name: data.name, email: data.email, password: data.password, college: data.college });
      toast.success('Account created! Welcome to CodeArena! Check your email.');
      navigate('/dashboard');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Registration failed';
      toast.error(msg);
    }
  };

  const lbl = (text: string, req?: boolean) => (
    <label style={{ display:'block', fontSize:'.8rem', fontWeight:600, color:'var(--text2)', marginBottom:6 }}>
      {text} {req && <span style={{ color:'#ef4444' }}>*</span>}
    </label>
  );
  const err = (msg?: string) => msg ? <p style={{ color:'#f87171', fontSize:'.75rem', marginTop:5 }}>⚠ {msg}</p> : null;

  return (
    <div className="animate-fade-in" style={{ background:'var(--card)', border:'1px solid var(--border)', borderRadius:22, padding:'2rem', boxShadow:'var(--shadow-lg)', backdropFilter:'blur(20px)', position:'relative', overflow:'hidden' }}>
      <div style={{ position:'absolute', top:0, left:'8%', right:'8%', height:1, background:'linear-gradient(90deg,transparent,rgba(99,102,241,.7),rgba(139,92,246,.5),transparent)', opacity:.7 }} />

      <h1 style={{ fontFamily:"'Poppins',sans-serif", fontWeight:700, fontSize:'1.5rem', marginBottom:4, color:'var(--text)', letterSpacing:'-.02em' }}>Create account</h1>
      <p style={{ color:'var(--text3)', fontSize:'.875rem', marginBottom:24 }}>Join CodeArena and start competing today</p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate style={{ display:'flex', flexDirection:'column', gap:0 }}>
        <div style={{ marginBottom:14 }}>
          {lbl('Full Name', true)}
          <input {...register('name')} type="text" placeholder="John Doe" className="input" autoComplete="name" />
          {err(errors.name?.message)}
        </div>

        <div style={{ marginBottom:14 }}>
          {lbl('Email Address', true)}
          <input {...register('email')} type="email" placeholder="you@example.com" className="input" autoComplete="email" />
          {err(errors.email?.message)}
        </div>

        <div style={{ marginBottom:14 }}>
          {lbl('College / Institution')}
          <input {...register('college')} type="text" placeholder="MIT, IIT Bombay… (optional)" className="input" />
        </div>

        <div style={{ marginBottom:14 }}>
          {lbl('Password', true)}
          <div style={{ position:'relative' }}>
            <input {...register('password')} type={showPw?'text':'password'} placeholder="Min. 8 chars, 1 uppercase, 1 number" className="input" style={{ paddingRight:'2.75rem' }} autoComplete="new-password" />
            <button type="button" onClick={() => setShowPw(v => !v)}
              style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'#64748b', padding:2 }}>
              {showPw ? <EyeOff size={15}/> : <Eye size={15}/>}
            </button>
          </div>
          {err(errors.password?.message)}
          <PasswordStrength password={passwordValue} />
        </div>

        <div style={{ marginBottom:20 }}>
          {lbl('Confirm Password', true)}
          <input {...register('confirmPassword')} type="password" placeholder="••••••••" className="input" autoComplete="new-password" />
          {err(errors.confirmPassword?.message)}
        </div>

        <button type="submit" disabled={isSubmitting}
          style={{ width:'100%', display:'flex', alignItems:'center', justifyContent:'center', gap:8, padding:'.72rem 1.25rem', borderRadius:12, border:'none', cursor:isSubmitting?'not-allowed':'pointer', background:'linear-gradient(135deg,#6366f1,#8b5cf6)', color:'#fff', fontWeight:700, fontSize:'.9rem', fontFamily:"'Inter',sans-serif", boxShadow:'0 2px 8px rgba(99,102,241,.4)', transition:'all .2s', opacity:isSubmitting?.7:1 }}>
          {isSubmitting ? <span style={{ width:15, height:15, border:'2px solid rgba(255,255,255,.3)', borderTopColor:'#fff', borderRadius:'50%', display:'inline-block', animation:'spin .7s linear infinite' }} /> : <ArrowRight size={16}/>}
          {isSubmitting ? 'Creating account…' : 'Create Account'}
        </button>
      </form>

      <p style={{ textAlign:'center', fontSize:'.875rem', color:'var(--text3)', marginTop:20 }}>
        Already have an account?{' '}
        <Link to="/login" style={{ color:'#6366f1', fontWeight:600 }}>Sign in</Link>
      </p>
    </div>
  );
}
