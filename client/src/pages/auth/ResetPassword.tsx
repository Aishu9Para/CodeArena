import { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, KeyRound, CheckCircle } from 'lucide-react';
import { authService } from '../../services/auth.service';
import toast from 'react-hot-toast';

const schema = z.object({
  password: z.string().min(8, 'Minimum 8 characters'),
  confirm: z.string(),
}).refine(d => d.password === d.confirm, { message: "Passwords don't match", path: ['confirm'] });
type FormData = z.infer<typeof schema>;

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') || '';
  const [done, setDone] = useState(false);
  const [showPw, setShowPw] = useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({ resolver: zodResolver(schema) });

  if (!token) return (
    <div className="card text-center">
      <p className="text-red-400 mb-4">Invalid or missing reset token.</p>
      <Link to="/forgot-password" className="btn-primary justify-center">Request new link</Link>
    </div>
  );

  const onSubmit = async (data: FormData) => {
    try {
      await authService.resetPassword(token, data.password);
      setDone(true);
    } catch {
      toast.error('Reset failed. The link may have expired.');
    }
  };

  if (done) return (
    <div className="card text-center animate-fade-in">
      <div className="w-14 h-14 rounded-2xl bg-green-500/20 flex items-center justify-center mx-auto mb-4">
        <CheckCircle size={28} className="text-green-400" />
      </div>
      <h2 className="text-xl font-bold text-white mb-2">Password reset!</h2>
      <p className="text-slate-400 text-sm mb-6">Your password has been updated successfully.</p>
      <button onClick={() => navigate('/login')} className="btn-primary w-full justify-center py-2.5">Go to Login</button>
    </div>
  );

  return (
    <div className="card animate-fade-in">
      <div className="w-12 h-12 rounded-2xl bg-blue-500/20 flex items-center justify-center mb-4">
        <KeyRound size={22} className="text-blue-400" />
      </div>
      <h1 className="text-2xl font-bold text-white mb-1">Set new password</h1>
      <p className="text-slate-400 text-sm mb-6">Choose a strong password for your account.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">New Password</label>
          <div className="relative">
            <input {...register('password')} type={showPw ? 'text' : 'password'} placeholder="Min. 8 characters" className="input pr-10" autoFocus />
            <button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors">
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Confirm Password</label>
          <input {...register('confirm')} type="password" placeholder="••••••••" className="input" />
          {errors.confirm && <p className="text-red-400 text-xs mt-1">{errors.confirm.message}</p>}
        </div>
        <button type="submit" disabled={isSubmitting} className="btn-primary w-full justify-center py-2.5">
          {isSubmitting ? 'Resetting...' : 'Reset Password'}
        </button>
      </form>
    </div>
  );
}
