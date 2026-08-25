import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email'),
  college: z.string().optional(),
  password: z.string().min(8, 'Minimum 8 characters'),
  confirmPassword: z.string(),
}).refine(d => d.password === d.confirmPassword, { message: "Passwords don't match", path: ['confirmPassword'] });
type FormData = z.infer<typeof schema>;

export default function Register() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [showPw, setShowPw] = useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      await registerUser({ name: data.name, email: data.email, password: data.password, college: data.college });
      toast.success('Account created! Welcome to CodeArena!');
      navigate('/dashboard');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Registration failed';
      toast.error(msg);
    }
  };

  return (
    <div className="animate-fade-in" style={{
      background: 'linear-gradient(145deg, rgba(17,24,39,0.9), rgba(11,17,32,0.8))',
      border: '1px solid rgba(99,102,241,0.2)',
      borderRadius: '24px',
      padding: '2rem',
      boxShadow: '0 24px 64px rgba(0,0,0,0.4), 0 0 0 1px rgba(99,102,241,0.08)',
      backdropFilter: 'blur(16px)',
    }}>
      <div className="h-px mb-6 -mx-8 opacity-60"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(99,102,241,0.6), rgba(139,92,246,0.4), transparent)' }} />

      <h1 className="text-2xl font-bold text-white mb-1">Create account</h1>
      <p className="text-[#64748B] text-sm mb-7">Join CodeArena and start competing today</p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-[#CBD5E1] mb-1.5">Full Name</label>
          <input {...register('name')} type="text" placeholder="John Doe" className="input" />
          {errors.name && <p className="text-red-400 text-xs mt-1.5">⚠ {errors.name.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-[#CBD5E1] mb-1.5">Email</label>
          <input {...register('email')} type="email" placeholder="you@example.com" className="input" />
          {errors.email && <p className="text-red-400 text-xs mt-1.5">⚠ {errors.email.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-[#CBD5E1] mb-1.5">
            College / Institution <span className="text-[#475569] font-normal">(optional)</span>
          </label>
          <input {...register('college')} type="text" placeholder="MIT, IIT Bombay…" className="input" />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#CBD5E1] mb-1.5">Password</label>
          <div className="relative">
            <input {...register('password')} type={showPw ? 'text' : 'password'} placeholder="Min. 8 characters" className="input pr-10" />
            <button type="button" onClick={() => setShowPw(v => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-white transition-colors p-0.5">
              {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
          {errors.password && <p className="text-red-400 text-xs mt-1.5">⚠ {errors.password.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-[#CBD5E1] mb-1.5">Confirm Password</label>
          <input {...register('confirmPassword')} type="password" placeholder="••••••••" className="input" />
          {errors.confirmPassword && <p className="text-red-400 text-xs mt-1.5">⚠ {errors.confirmPassword.message}</p>}
        </div>

        <button type="submit" disabled={isSubmitting} className="btn-primary w-full justify-center py-3 mt-2">
          {isSubmitting ? (
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <><ArrowRight size={16} /> Create Account</>
          )}
        </button>
      </form>

      <p className="text-center text-sm text-[#64748B] mt-6">
        Already have an account?{' '}
        <Link to="/login" className="text-[#6366F1] hover:text-[#a5b4fc] transition-colors font-semibold">Sign in</Link>
      </p>
    </div>
  );
}
