import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Upload, Trophy } from 'lucide-react';
import { useRef, useState } from 'react';
import { contestService } from '../../services/contest.service';
import toast from 'react-hot-toast';

const schema = z.object({
  title: z.string().min(3, 'Title required'),
  description: z.string().min(10, 'Description required'),
  rules: z.string().optional(),
  prize: z.string().optional(),
  startTime: z.string().min(1, 'Start time required'),
  endTime: z.string().min(1, 'End time required'),
  duration: z.number({ coerce: true }).min(5, 'Min 5 minutes'),
  registrationDeadline: z.string().min(1, 'Registration deadline required'),
  visibility: z.enum(['PUBLIC', 'PRIVATE']),
  accessPassword: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

export default function CreateContest() {
  const navigate = useNavigate();
  const [banner, setBanner] = useState<File | null>(null);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { visibility: 'PUBLIC', duration: 120 },
  });

  const visibility = watch('visibility');

  const handleBanner = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setBanner(f);
    setBannerPreview(URL.createObjectURL(f));
  };

  const onSubmit = async (data: FormData) => {
    const form = new FormData();
    Object.entries(data).forEach(([k, v]) => { if (v !== undefined && v !== '') form.append(k, String(v)); });
    if (banner) form.append('banner', banner);
    try {
      const contest = await contestService.create(form);
      toast.success('Contest created! Awaiting admin approval.');
      navigate(`/organizer/contests/${contest.id}`);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to create';
      toast.error(msg);
    }
  };

  return (
    <div className="max-w-3xl animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Create Contest</h1>
        <p className="text-slate-400 mt-1">Fill in the details to create a new contest</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Banner */}
        <div className="card">
          <h2 className="text-white font-semibold mb-4">Contest Banner</h2>
          <div onClick={() => fileRef.current?.click()} className="cursor-pointer h-40 rounded-xl border-2 border-dashed border-[#334155] hover:border-blue-500/50 transition-colors flex items-center justify-center overflow-hidden">
            {bannerPreview
              ? <img src={bannerPreview} className="w-full h-full object-cover rounded-xl" alt="banner" />
              : <div className="text-center"><Trophy size={32} className="text-slate-600 mx-auto mb-2" /><p className="text-slate-400 text-sm">Click to upload banner</p></div>
            }
          </div>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleBanner} />
        </div>

        {/* Basic info */}
        <div className="card space-y-4">
          <h2 className="text-white font-semibold">Basic Info</h2>
          <div>
            <label className="block text-slate-300 text-sm mb-1.5">Contest Title *</label>
            <input {...register('title')} className="input" placeholder="e.g. Annual Coding Championship 2025" />
            {errors.title && <p className="text-red-400 text-xs mt-1">{errors.title.message}</p>}
          </div>
          <div>
            <label className="block text-slate-300 text-sm mb-1.5">Description *</label>
            <textarea {...register('description')} className="input resize-none" rows={4} placeholder="Describe the contest..." />
            {errors.description && <p className="text-red-400 text-xs mt-1">{errors.description.message}</p>}
          </div>
          <div>
            <label className="block text-slate-300 text-sm mb-1.5">Rules</label>
            <textarea {...register('rules')} className="input resize-none" rows={3} placeholder="1. No plagiarism&#10;2. One submission per problem..." />
          </div>
          <div>
            <label className="block text-slate-300 text-sm mb-1.5">Prizes</label>
            <input {...register('prize')} className="input" placeholder="e.g. Top 3 get certificates + cash prizes" />
          </div>
        </div>

        {/* Schedule */}
        <div className="card space-y-4">
          <h2 className="text-white font-semibold">Schedule</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-300 text-sm mb-1.5">Start Time *</label>
              <input {...register('startTime')} type="datetime-local" className="input" />
              {errors.startTime && <p className="text-red-400 text-xs mt-1">{errors.startTime.message}</p>}
            </div>
            <div>
              <label className="block text-slate-300 text-sm mb-1.5">End Time *</label>
              <input {...register('endTime')} type="datetime-local" className="input" />
              {errors.endTime && <p className="text-red-400 text-xs mt-1">{errors.endTime.message}</p>}
            </div>
            <div>
              <label className="block text-slate-300 text-sm mb-1.5">Duration (minutes) *</label>
              <input {...register('duration', { valueAsNumber: true })} type="number" className="input" min={5} />
              {errors.duration && <p className="text-red-400 text-xs mt-1">{errors.duration.message}</p>}
            </div>
            <div>
              <label className="block text-slate-300 text-sm mb-1.5">Registration Deadline *</label>
              <input {...register('registrationDeadline')} type="datetime-local" className="input" />
              {errors.registrationDeadline && <p className="text-red-400 text-xs mt-1">{errors.registrationDeadline.message}</p>}
            </div>
          </div>
        </div>

        {/* Visibility */}
        <div className="card space-y-4">
          <h2 className="text-white font-semibold">Visibility</h2>
          <div className="flex gap-3">
            {['PUBLIC', 'PRIVATE'].map(v => (
              <label key={v} className={`flex-1 flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${visibility === v ? 'border-blue-500 bg-blue-500/10' : 'border-[#334155] hover:border-slate-500'}`}>
                <input {...register('visibility')} type="radio" value={v} className="hidden" />
                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${visibility === v ? 'border-blue-500' : 'border-slate-500'}`}>
                  {visibility === v && <div className="w-2 h-2 rounded-full bg-blue-500" />}
                </div>
                <div>
                  <p className="text-white text-sm font-medium">{v === 'PUBLIC' ? 'Public' : 'Private'}</p>
                  <p className="text-slate-400 text-xs">{v === 'PUBLIC' ? 'Anyone can see & register' : 'Password protected'}</p>
                </div>
              </label>
            ))}
          </div>
          {visibility === 'PRIVATE' && (
            <div>
              <label className="block text-slate-300 text-sm mb-1.5">Access Password *</label>
              <input {...register('accessPassword')} type="text" className="input" placeholder="Contest access password" />
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary flex-1 justify-center py-3">Cancel</button>
          <button type="submit" disabled={isSubmitting} className="btn-primary flex-1 justify-center py-3">
            <Upload size={16} />
            {isSubmitting ? 'Creating…' : 'Create Contest'}
          </button>
        </div>
      </form>
    </div>
  );
}
