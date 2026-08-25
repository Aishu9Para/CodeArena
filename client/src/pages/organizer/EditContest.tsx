import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Save } from 'lucide-react';
import { contestService } from '../../services/contest.service';
import { Contest } from '../../types';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const schema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  rules: z.string().optional(),
  prize: z.string().optional(),
  startTime: z.string().min(1),
  endTime: z.string().min(1),
  duration: z.number({ coerce: true }).min(5),
  registrationDeadline: z.string().min(1),
  visibility: z.enum(['PUBLIC', 'PRIVATE']),
  accessPassword: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

function toLocalInput(iso: string) {
  return format(new Date(iso), "yyyy-MM-dd'T'HH:mm");
}

export default function EditContest() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [contest, setContest] = useState<Contest | null>(null);
  const [loading, setLoading] = useState(true);

  const { register, handleSubmit, watch, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const visibility = watch('visibility');

  useEffect(() => {
    if (!id) return;
    contestService.get(id)
      .then(c => {
        setContest(c);
        reset({
          title: c.title, description: c.description, rules: c.rules || '', prize: c.prize || '',
          startTime: toLocalInput(c.startTime), endTime: toLocalInput(c.endTime),
          duration: c.duration, registrationDeadline: toLocalInput(c.registrationDeadline),
          visibility: c.visibility, accessPassword: c.accessPassword || '',
        });
      })
      .catch(() => navigate('/organizer'))
      .finally(() => setLoading(false));
  }, [id, navigate, reset]);

  const onSubmit = async (data: FormData) => {
    if (!id) return;
    const form = new FormData();
    Object.entries(data).forEach(([k, v]) => { if (v !== undefined && v !== '') form.append(k, String(v)); });
    try {
      await contestService.update(id, form);
      toast.success('Contest updated!');
      navigate(`/organizer/contests/${id}`);
    } catch { toast.error('Failed to update'); }
  };

  if (loading) return <LoadingSpinner />;
  if (!contest) return null;

  return (
    <div className="max-w-3xl animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Edit Contest</h1>
        <p className="text-slate-400 mt-1">{contest.title}</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="card space-y-4">
          <h2 className="text-white font-semibold">Basic Info</h2>
          {[
            { label: 'Title *', key: 'title', type: 'input' },
            { label: 'Description *', key: 'description', type: 'textarea' },
            { label: 'Rules', key: 'rules', type: 'textarea' },
            { label: 'Prizes', key: 'prize', type: 'input' },
          ].map(f => (
            <div key={f.key}>
              <label className="block text-slate-300 text-sm mb-1.5">{f.label}</label>
              {f.type === 'textarea'
                ? <textarea {...register(f.key as keyof FormData)} className="input resize-none" rows={3} />
                : <input {...register(f.key as keyof FormData)} className="input" />
              }
              {errors[f.key as keyof FormData] && <p className="text-red-400 text-xs mt-1">{errors[f.key as keyof FormData]?.message as string}</p>}
            </div>
          ))}
        </div>

        <div className="card space-y-4">
          <h2 className="text-white font-semibold">Schedule</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: 'Start Time', key: 'startTime' },
              { label: 'End Time', key: 'endTime' },
              { label: 'Registration Deadline', key: 'registrationDeadline' },
            ].map(f => (
              <div key={f.key}>
                <label className="block text-slate-300 text-sm mb-1.5">{f.label}</label>
                <input {...register(f.key as keyof FormData)} type="datetime-local" className="input" />
              </div>
            ))}
            <div>
              <label className="block text-slate-300 text-sm mb-1.5">Duration (minutes)</label>
              <input {...register('duration', { valueAsNumber: true })} type="number" className="input" min={5} />
            </div>
          </div>
        </div>

        <div className="card space-y-4">
          <h2 className="text-white font-semibold">Visibility</h2>
          <div className="flex gap-3">
            {['PUBLIC', 'PRIVATE'].map(v => (
              <label key={v} className={`flex-1 p-3 rounded-xl border cursor-pointer flex items-center gap-3 transition-colors ${visibility === v ? 'border-blue-500 bg-blue-500/10' : 'border-[#334155]'}`}>
                <input {...register('visibility')} type="radio" value={v} className="hidden" />
                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${visibility === v ? 'border-blue-500' : 'border-slate-500'}`}>
                  {visibility === v && <div className="w-2 h-2 rounded-full bg-blue-500" />}
                </div>
                <span className="text-white text-sm">{v}</span>
              </label>
            ))}
          </div>
          {visibility === 'PRIVATE' && (
            <div>
              <label className="block text-slate-300 text-sm mb-1.5">Access Password</label>
              <input {...register('accessPassword')} className="input" />
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary flex-1 justify-center py-3">Cancel</button>
          <button type="submit" disabled={isSubmitting} className="btn-primary flex-1 justify-center py-3">
            <Save size={16} /> {isSubmitting ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
