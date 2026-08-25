import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Send, Upload, ChevronDown, ChevronUp } from 'lucide-react';
import { Problem } from '../../types';
import { problemService } from '../../services/problem.service';
import { submissionService } from '../../services/submission.service';
import { getDifficultyBadge } from '../../utils/helpers';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import toast from 'react-hot-toast';

const LANGUAGES = ['C++', 'Python', 'Java', 'JavaScript', 'Go', 'Rust', 'C'];

export default function ProblemPage() {
  const { problemId, contestId } = useParams<{ problemId: string; contestId: string }>();
  const [problem, setProblem] = useState<Problem | null>(null);
  const [loading, setLoading] = useState(true);
  const [language, setLanguage] = useState('C++');
  const [code, setCode] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showExamples, setShowExamples] = useState(true);
  const [lastResult, setLastResult] = useState<{ status: string; score: number } | null>(null);

  useEffect(() => {
    if (!problemId) return;
    problemService.get(problemId)
      .then(setProblem)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [problemId]);

  const handleSubmit = async () => {
    if (!problemId) return;
    if (!code.trim() && !file) { toast.error('Please provide code or upload a file'); return; }
    setSubmitting(true);
    try {
      const result = await submissionService.submit({ problemId, contestId, language, code, file: file || undefined });
      setLastResult({ status: result.status, score: result.score });
      if (result.status === 'ACCEPTED') toast.success('Accepted!');
      else toast.error(`${result.status.replace(/_/g, ' ')}`);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Submission failed';
      toast.error(msg);
    } finally { setSubmitting(false); }
  };

  if (loading) return <LoadingSpinner />;
  if (!problem) return <div className="text-slate-400 p-6">Problem not found</div>;

  const { label, cls } = getDifficultyBadge(problem.difficulty);

  return (
    <div className="flex flex-col lg:flex-row gap-4 animate-fade-in" style={{ minHeight: 'calc(100vh - 6rem)' }}>
      {/* Problem Statement */}
      <div className="flex-1 overflow-y-auto">
        <div className="card h-full">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <h1 className="text-xl font-bold text-white">{problem.title}</h1>
            <span className={`badge ${cls}`}>{label}</span>
            {problem.tags.map(tag => (
              <span key={tag} className="badge badge-gray">{tag}</span>
            ))}
          </div>

          <div className="space-y-6 text-slate-300 text-sm leading-relaxed">
            <div>
              <h3 className="text-white font-semibold mb-2">Description</h3>
              <p className="whitespace-pre-wrap">{problem.description}</p>
            </div>
            {problem.inputFormat && (
              <div><h3 className="text-white font-semibold mb-2">Input Format</h3><p className="whitespace-pre-wrap">{problem.inputFormat}</p></div>
            )}
            {problem.outputFormat && (
              <div><h3 className="text-white font-semibold mb-2">Output Format</h3><p className="whitespace-pre-wrap">{problem.outputFormat}</p></div>
            )}
            {problem.constraints && (
              <div><h3 className="text-white font-semibold mb-2">Constraints</h3><pre className="font-mono text-xs bg-[#0f172a] p-3 rounded-lg">{problem.constraints}</pre></div>
            )}

            {/* Examples */}
            {problem.examples && problem.examples.length > 0 && (
              <div>
                <button onClick={() => setShowExamples(v => !v)} className="flex items-center gap-2 text-white font-semibold mb-3 w-full">
                  Examples {showExamples ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
                {showExamples && problem.examples.map((ex, i) => (
                  <div key={ex.id} className="mb-4 rounded-xl overflow-hidden border border-[#334155]">
                    <div className="bg-[#0f172a] px-4 py-2 text-slate-400 text-xs font-semibold">Example {i + 1}</div>
                    <div className="grid grid-cols-2 divide-x divide-[#334155]">
                      <div className="p-3">
                        <p className="text-slate-500 text-xs mb-1">Input</p>
                        <pre className="text-slate-200 text-xs font-mono whitespace-pre-wrap">{ex.input}</pre>
                      </div>
                      <div className="p-3">
                        <p className="text-slate-500 text-xs mb-1">Output</p>
                        <pre className="text-slate-200 text-xs font-mono whitespace-pre-wrap">{ex.output}</pre>
                      </div>
                    </div>
                    {ex.explanation && (
                      <div className="px-4 py-2 bg-[#0f172a] border-t border-[#334155]">
                        <p className="text-slate-500 text-xs">{ex.explanation}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Submission Panel */}
      <div className="w-full lg:w-96 flex-shrink-0 flex flex-col gap-4">
        <div className="card flex-1">
          <h2 className="text-white font-semibold mb-4">Submit Solution</h2>

          {/* Language */}
          <div className="mb-4">
            <label className="block text-slate-400 text-xs mb-1.5">Language</label>
            <select value={language} onChange={e => setLanguage(e.target.value)} className="input">
              {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>

          {/* Code */}
          <div className="mb-4">
            <label className="block text-slate-400 text-xs mb-1.5">Code</label>
            <textarea
              value={code}
              onChange={e => setCode(e.target.value)}
              placeholder="// Paste your code here..."
              rows={12}
              className="input font-mono text-xs resize-none"
              style={{ minHeight: 200 }}
            />
          </div>

          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-px bg-[#334155]" />
            <span className="text-slate-500 text-xs">or upload file</span>
            <div className="flex-1 h-px bg-[#334155]" />
          </div>

          {/* File upload */}
          <label className="flex flex-col items-center gap-2 p-4 rounded-xl border-2 border-dashed border-[#334155] hover:border-blue-500/50 cursor-pointer transition-colors mb-4">
            <Upload size={18} className="text-slate-400" />
            <span className="text-slate-400 text-xs">{file ? file.name : 'Upload .py, .cpp, .java, .txt...'}</span>
            <input type="file" className="hidden" onChange={e => setFile(e.target.files?.[0] || null)} accept=".py,.cpp,.c,.java,.js,.ts,.go,.rs,.txt" />
          </label>

          {/* Result */}
          {lastResult && (
            <div className={`p-3 rounded-xl mb-4 text-sm font-medium ${lastResult.status === 'ACCEPTED' ? 'bg-green-500/15 text-green-400 border border-green-500/30' : 'bg-red-500/15 text-red-400 border border-red-500/30'}`}>
              {lastResult.status === 'ACCEPTED' ? `✓ Accepted · Score: ${lastResult.score}` : `✗ ${lastResult.status.replace(/_/g, ' ')}`}
            </div>
          )}

          <button onClick={handleSubmit} disabled={submitting} className="btn-primary w-full justify-center py-3">
            <Send size={16} />
            {submitting ? 'Submitting...' : 'Submit Solution'}
          </button>
        </div>

        {/* Problem meta */}
        <div className="card text-xs space-y-2 text-slate-400">
          <div className="flex justify-between"><span>Time Limit</span><span className="text-white">{problem.timeLimit}s</span></div>
          <div className="flex justify-between"><span>Memory Limit</span><span className="text-white">{problem.memoryLimit}MB</span></div>
          <div className="flex justify-between"><span>Max Score</span><span className="text-white">{problem.maxScore}pts</span></div>
        </div>
      </div>
    </div>
  );
}
