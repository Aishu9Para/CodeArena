import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Save } from 'lucide-react';
import { problemService } from '../../services/problem.service';
import { Problem } from '../../types';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import toast from 'react-hot-toast';

export default function EditProblem() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [problem, setProblem] = useState<Problem | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', inputFormat: '', outputFormat: '', constraints: '', explanation: '', difficulty: 'MEDIUM', tags: '', maxScore: 100, timeLimit: 2, memoryLimit: 256, isPublic: false });

  useEffect(() => {
    if (!id) return;
    problemService.get(id).then(p => {
      setProblem(p);
      setForm({ title: p.title, description: p.description, inputFormat: p.inputFormat || '', outputFormat: p.outputFormat || '', constraints: p.constraints || '', explanation: p.explanation || '', difficulty: p.difficulty, tags: p.tags.join(', '), maxScore: p.maxScore, timeLimit: p.timeLimit, memoryLimit: p.memoryLimit, isPublic: p.isPublic });
    }).catch(() => navigate('/organizer/problems')).finally(() => setLoading(false));
  }, [id, navigate]);

  const setField = (k: string, v: unknown) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async () => {
    if (!id) return;
    setSaving(true);
    try {
      await problemService.update(id, { ...form, difficulty: form.difficulty as 'EASY' | 'MEDIUM' | 'HARD', tags: form.tags.split(',').map(t => t.trim()).filter(Boolean) });
      toast.success('Problem updated!');
      navigate('/organizer/problems');
    } catch { toast.error('Failed'); }
    finally { setSaving(false); }
  };

  if (loading) return <LoadingSpinner />;
  if (!problem) return null;

  return (
    <div className="max-w-3xl animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Edit Problem</h1>
        <p className="text-slate-400 mt-1">{problem.title}</p>
      </div>

      <div className="card space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-slate-300 text-sm mb-1.5">Title</label>
            <input value={form.title} onChange={e => setField('title', e.target.value)} className="input" />
          </div>
          <div>
            <label className="block text-slate-300 text-sm mb-1.5">Difficulty</label>
            <select value={form.difficulty} onChange={e => setField('difficulty', e.target.value)} className="input">
              {['EASY', 'MEDIUM', 'HARD'].map(d => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-slate-300 text-sm mb-1.5">Max Score</label>
            <input type="number" value={form.maxScore} onChange={e => setField('maxScore', +e.target.value)} className="input" />
          </div>
          <div>
            <label className="block text-slate-300 text-sm mb-1.5">Time Limit (s)</label>
            <input type="number" value={form.timeLimit} onChange={e => setField('timeLimit', +e.target.value)} className="input" />
          </div>
          <div>
            <label className="block text-slate-300 text-sm mb-1.5">Memory Limit (MB)</label>
            <input type="number" value={form.memoryLimit} onChange={e => setField('memoryLimit', +e.target.value)} className="input" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-slate-300 text-sm mb-1.5">Tags</label>
            <input value={form.tags} onChange={e => setField('tags', e.target.value)} className="input" placeholder="array, dp, greedy" />
          </div>
        </div>

        {[
          { label: 'Description', key: 'description', rows: 5 },
          { label: 'Input Format', key: 'inputFormat', rows: 3 },
          { label: 'Output Format', key: 'outputFormat', rows: 2 },
          { label: 'Constraints', key: 'constraints', rows: 2 },
          { label: 'Explanation', key: 'explanation', rows: 3 },
        ].map(f => (
          <div key={f.key}>
            <label className="block text-slate-300 text-sm mb-1.5">{f.label}</label>
            <textarea value={form[f.key as keyof typeof form] as string} onChange={e => setField(f.key, e.target.value)} className="input resize-none" rows={f.rows} />
          </div>
        ))}

        <label className="flex items-center gap-3 cursor-pointer">
          <input type="checkbox" checked={form.isPublic} onChange={e => setField('isPublic', e.target.checked)} />
          <span className="text-slate-300 text-sm">Make public</span>
        </label>
      </div>

      <div className="flex gap-3 mt-6">
        <button onClick={() => navigate(-1)} className="btn-secondary flex-1 justify-center py-3">Cancel</button>
        <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 justify-center py-3">
          <Save size={16} /> {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}
