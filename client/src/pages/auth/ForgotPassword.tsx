import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react';
import { authService } from '../../services/auth.service';
import toast from 'react-hot-toast';

const schema = z.object({ email: z.string().email('Invalid email') });
type FormData = z.infer<typeof schema>;

export default function ForgotPassword() {
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    try {
      await authService.forgotPassword(data.email);
      setSent(true);
    } catch {
      toast.error('Something went wrong. Please try again.');
    }
  };

  if (sent) return (
    <div className="card text-center animate-fade-in">
      <div className="w-14 h-14 rounded-2xl bg-green-500/20 flex items-center justify-center mx-auto mb-4">
        <CheckCircle size={28} className="text-green-400" />
      </div>
      <h2 className="text-xl font-bold text-white mb-2">Check your email</h2>
      <p className="text-slate-400 text-sm mb-6">If an account exists with that email, we've sent a password reset link. Check your inbox.</p>
      <Link to="/login" className="btn-primary justify-center w-full py-2.5"><ArrowLeft size={16} /> Back to Login</Link>
    </div>
  );

  return (
    <div className="card animate-fade-in">
      <Link to="/login" className="flex items-center gap-1.5 text-slate-400 hover:text-white text-sm mb-6 transition-colors w-fit">
        <ArrowLeft size={14} /> Back to login
      </Link>
      <div className="w-12 h-12 rounded-2xl bg-blue-500/20 flex items-center justify-center mb-4">
        <Mail size={22} className="text-blue-400" />
      </div>
      <h1 className="text-2xl font-bold text-white mb-1">Forgot password?</h1>
      <p className="text-slate-400 text-sm mb-6">No worries — we'll send you a reset link.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Email Address</label>
          <input {...register('email')} type="email" placeholder="you@example.com" className="input" autoFocus />
          {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
        </div>
        <button type="submit" disabled={isSubmitting} className="btn-primary w-full justify-center py-2.5">
          {isSubmitting ? 'Sending...' : 'Send Reset Link'}
        </button>
      </form>
    </div>
  );
}
