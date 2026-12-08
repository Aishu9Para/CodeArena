import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle, Trash2, Save } from 'lucide-react';
import { problemService } from '../../services/problem.service';
import toast from 'react-hot-toast';

interface Example { input: string; output: string; explanation: string; }
interface TestCase { input: string; output: string; isHidden: boolean; points: number; }

export default function CreateProblem() {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', inputFormat: '', outputFormat: '',
    constraints: '', explanation: '', difficulty: 'MEDIUM' as const, tags: '',
    maxScore: 100, timeLimit: 2, memoryLimit: 256, isPublic: false,
  });
  const [examples, setExamples] = useState<Example[]>([{ input: '', output: '', explanation: '' }]);
  const [testCases, setTestCases] = useState<TestCase[]>([{ input: '', output: '', isHidden: false, points: 10 }]);

  const setField = (k: string, v: unknown) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async () => {
    if (!form.title || !form.description) {
      toast.error('Title and description are required');
      return;
    }

    setSaving(true);

    try {
      await problemService.create({
        ...form,
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
        examples: examples
          .filter(e => e.input)
          .map((e, index) => ({
            ...e,
            id: crypto.randomUUID(),
            orderIndex: index,
          })),
        testCases,
      });

      toast.success('Problem created!');
      navigate('/organizer/problems');
    } catch {
      toast.error('Failed to create');
    } finally {
      setSaving(false);
    }
  };

  const addExample = () => setExamples(e => [...e, { input: '', output: '', explanation: '' }]);
  const removeExample = (i: number) => setExamples(e => e.filter((_, idx) => idx !== i));
  const updateExample = (i: number, k: keyof Example, v: string) => setExamples(e => e.map((ex, idx) => idx === i ? { ...ex, [k]: v } : ex));

  const addTestCase = () => setTestCases(t => [...t, { input: '', output: '', isHidden: false, points: 10 }]);
  const removeTC = (i: number) => setTestCases(t => t.filter((_, idx) => idx !== i));
  const updateTC = (i: number, k: keyof TestCase, v: unknown) => setTestCases(t => t.map((tc, idx) => idx === i ? { ...tc, [k]: v } : tc));

  return (
    <div className="max-w-4xl animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Create Problem</h1>
        <p className="text-slate-400 mt-1">Add a new problem to your bank</p>
      </div>

      <div className="space-y-6">
        {/* Basic */}
        <div className="card space-y-4">
          <h2 className="text-white font-semibold">Problem Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-slate-300 text-sm mb-1.5">Title *</label>
              <input value={form.title} onChange={e => setField('title', e.target.value)} className="input" placeholder="Two Sum" />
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
              <label className="block text-slate-300 text-sm mb-1.5">Time Limit (seconds)</label>
              <input type="number" value={form.timeLimit} onChange={e => setField('timeLimit', +e.target.value)} className="input" />
            </div>
            <div>
              <label className="block text-slate-300 text-sm mb-1.5">Memory Limit (MB)</label>
              <input type="number" value={form.memoryLimit} onChange={e => setField('memoryLimit', +e.target.value)} className="input" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-slate-300 text-sm mb-1.5">Tags (comma-separated)</label>
              <input value={form.tags} onChange={e => setField('tags', e.target.value)} className="input" placeholder="array, hash-table, dynamic-programming" />
            </div>
          </div>

          {[
            { label: 'Description *', key: 'description', rows: 5 },
            { label: 'Input Format', key: 'inputFormat', rows: 3 },
            { label: 'Output Format', key: 'outputFormat', rows: 2 },
            { label: 'Constraints', key: 'constraints', rows: 2 },
            { label: 'Explanation / Notes', key: 'explanation', rows: 3 },
          ].map(f => (
            <div key={f.key}>
              <label className="block text-slate-300 text-sm mb-1.5">{f.label}</label>
              <textarea value={form[f.key as keyof typeof form] as string} onChange={e => setField(f.key, e.target.value)} className="input resize-none" rows={f.rows} />
            </div>
          ))}

          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" checked={form.isPublic} onChange={e => setField('isPublic', e.target.checked)} className="w-4 h-4 rounded" />
            <span className="text-slate-300 text-sm">Make this problem public (visible to all users)</span>
          </label>
        </div>

        {/* Examples */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-semibold">Examples (Visible)</h2>
            <button onClick={addExample} className="btn-secondary text-xs py-1.5 flex items-center gap-1"><PlusCircle size={13} /> Add</button>
          </div>
          {examples.map((ex, i) => (
            <div key={i} className="mb-4 p-4 rounded-xl bg-[#0f172a] border border-[#334155]">
              <div className="flex justify-between mb-3">
                <span className="text-slate-400 text-sm font-medium">Example {i + 1}</span>
                {examples.length > 1 && <button onClick={() => removeExample(i)} className="text-red-400 hover:text-red-300 transition-colors"><Trash2 size={14} /></button>}
              </div>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div><label className="text-slate-500 text-xs mb-1 block">Input</label><textarea value={ex.input} onChange={e => updateExample(i, 'input', e.target.value)} className="input text-xs font-mono resize-none" rows={3} /></div>
                <div><label className="text-slate-500 text-xs mb-1 block">Output</label><textarea value={ex.output} onChange={e => updateExample(i, 'output', e.target.value)} className="input text-xs font-mono resize-none" rows={3} /></div>
              </div>
              <div><label className="text-slate-500 text-xs mb-1 block">Explanation</label><input value={ex.explanation} onChange={e => updateExample(i, 'explanation', e.target.value)} className="input text-xs" /></div>
            </div>
          ))}
        </div>

        {/* Test Cases */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-semibold">Test Cases</h2>
            <button onClick={addTestCase} className="btn-secondary text-xs py-1.5 flex items-center gap-1"><PlusCircle size={13} /> Add</button>
          </div>
          {testCases.map((tc, i) => (
            <div key={i} className="mb-4 p-4 rounded-xl bg-[#0f172a] border border-[#334155]">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-4">
                  <span className="text-slate-400 text-sm">TC {i + 1}</span>
                  <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer">
                    <input type="checkbox" checked={tc.isHidden} onChange={e => updateTC(i, 'isHidden', e.target.checked)} />
                    Hidden
                  </label>
                  <div className="flex items-center gap-1 text-xs text-slate-400">
                    <span>Points:</span>
                    <input type="number" value={tc.points} onChange={e => updateTC(i, 'points', +e.target.value)} className="w-16 input text-xs py-1 px-2" />
                  </div>
                </div>
                {testCases.length > 1 && <button onClick={() => removeTC(i)} className="text-red-400 hover:text-red-300 transition-colors"><Trash2 size={14} /></button>}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-slate-500 text-xs mb-1 block">Input</label><textarea value={tc.input} onChange={e => updateTC(i, 'input', e.target.value)} className="input text-xs font-mono resize-none" rows={3} /></div>
                <div><label className="text-slate-500 text-xs mb-1 block">Expected Output</label><textarea value={tc.output} onChange={e => updateTC(i, 'output', e.target.value)} className="input text-xs font-mono resize-none" rows={3} /></div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-3">
          <button onClick={() => navigate(-1)} className="btn-secondary flex-1 justify-center py-3">Cancel</button>
          <button onClick={handleSubmit} disabled={saving} className="btn-primary flex-1 justify-center py-3">
            <Save size={16} /> {saving ? 'Creating…' : 'Create Problem'}
          </button>
        </div>
      </div>
    </div>
  );
}
