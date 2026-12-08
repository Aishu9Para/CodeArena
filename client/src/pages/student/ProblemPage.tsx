import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Send, Upload, ChevronDown, ChevronUp } from 'lucide-react';
import { Problem } from '../../types';
import { problemService } from '../../services/problem.service';
import { submissionService } from '../../services/submission.service';
import { getDifficultyBadge } from '../../utils/helpers';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import AIHintPanel from '../../components/ui/AIHintPanel';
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
  if (!problem) return <div style={{ color: 'var(--text3)', padding: '1.5rem' }}>Problem not found</div>;

  const { label, cls } = getDifficultyBadge(problem.difficulty);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, minHeight: 'calc(100vh - 6rem)' }}
      className="animate-fade-in lg:flex-row">

      {/* ── Left: Problem Statement ── */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        <div className="card" style={{ height: '100%' }}>

          {/* Title + badges */}
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <h1 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: '1.2rem', color: 'var(--text)' }}>
              {problem.title}
            </h1>
            <span className={`badge ${cls}`}>{label}</span>
            {problem.tags.map(tag => (
              <span key={tag} className="badge badge-gray">{tag}</span>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, color: 'var(--text2)', fontSize: '.875rem', lineHeight: 1.75 }}>

            {/* Description */}
            <div>
              <h3 style={{ color: 'var(--text)', fontWeight: 600, marginBottom: 8 }}>Problem Description</h3>
              <p style={{ whiteSpace: 'pre-wrap' }}>{problem.description}</p>
            </div>

            {/* Input/Output format */}
            {problem.inputFormat && (
              <div>
                <h3 style={{ color: 'var(--text)', fontWeight: 600, marginBottom: 8 }}>Input Format</h3>
                <p style={{ whiteSpace: 'pre-wrap' }}>{problem.inputFormat}</p>
              </div>
            )}
            {problem.outputFormat && (
              <div>
                <h3 style={{ color: 'var(--text)', fontWeight: 600, marginBottom: 8 }}>Output Format</h3>
                <p style={{ whiteSpace: 'pre-wrap' }}>{problem.outputFormat}</p>
              </div>
            )}

            {/* Constraints */}
            {problem.constraints && (
              <div>
                <h3 style={{ color: 'var(--text)', fontWeight: 600, marginBottom: 8 }}>Constraints</h3>
                <pre style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: '.8rem', background: 'rgba(11,17,32,.8)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 14px', color: '#a5b4fc' }}>
                  {problem.constraints}
                </pre>
              </div>
            )}

            {/* Examples */}
            {problem.examples && problem.examples.length > 0 && (
              <div>
                <button onClick={() => setShowExamples(v => !v)}
                  style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text)', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', marginBottom: 12, fontFamily: 'inherit', fontSize: '.875rem' }}>
                  Examples {showExamples ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                </button>
                {showExamples && problem.examples.map((ex, i) => (
                  <div key={ex.id} style={{ marginBottom: 14, borderRadius: 12, overflow: 'hidden', border: '1px solid var(--border)' }}>
                    <div style={{ background: 'rgba(11,17,32,.6)', padding: '6px 14px', fontSize: '.72rem', fontWeight: 700, color: 'var(--text4)', textTransform: 'uppercase', letterSpacing: '.06em' }}>
                      Example {i + 1}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderTop: '1px solid var(--border)' }}>
                      <div style={{ padding: '10px 14px', borderRight: '1px solid var(--border)' }}>
                        <p style={{ color: 'var(--text4)', fontSize: '.7rem', marginBottom: 5 }}>Input</p>
                        <pre style={{ color: 'var(--text)', fontSize: '.8rem', fontFamily: "'JetBrains Mono',monospace", whiteSpace: 'pre-wrap' }}>{ex.input}</pre>
                      </div>
                      <div style={{ padding: '10px 14px' }}>
                        <p style={{ color: 'var(--text4)', fontSize: '.7rem', marginBottom: 5 }}>Output</p>
                        <pre style={{ color: 'var(--text)', fontSize: '.8rem', fontFamily: "'JetBrains Mono',monospace", whiteSpace: 'pre-wrap' }}>{ex.output}</pre>
                      </div>
                    </div>
                    {ex.explanation && (
                      <div style={{ padding: '8px 14px', background: 'rgba(11,17,32,.4)', borderTop: '1px solid var(--border)' }}>
                        <p style={{ color: 'var(--text4)', fontSize: '.78rem' }}>💡 {ex.explanation}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Right: Submit + AI Hint ── */}
      <div style={{ width: '100%', maxWidth: 400, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>

        {/* ── AI Hint Panel ── */}
        {problemId && (
          <AIHintPanel problemId={problemId} userCode={code} />
        )}

        {/* ── Submit Solution ── */}
        <div className="card" style={{ flex: 1 }}>
          <h2 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 600, fontSize: '.95rem', marginBottom: 16, color: 'var(--text)' }}>
            Submit Solution
          </h2>

          {/* Language selector */}
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', color: 'var(--text4)', fontSize: '.75rem', fontWeight: 600, marginBottom: 6, textTransform: 'uppercase', letterSpacing: '.05em' }}>Language</label>
            <div style={{ position: 'relative' }}>
              <select value={language} onChange={e => setLanguage(e.target.value)} className="input" style={{ paddingRight: '2rem' }}>
                {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
          </div>

          {/* Code editor */}
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', color: 'var(--text4)', fontSize: '.75rem', fontWeight: 600, marginBottom: 6, textTransform: 'uppercase', letterSpacing: '.05em' }}>Your Code</label>
            <textarea
              value={code}
              onChange={e => setCode(e.target.value)}
              placeholder={`// Write your ${language} solution here...\n// Use Ctrl+K for AI hints if you're stuck!`}
              rows={12}
              className="input"
              style={{ minHeight: 200, fontFamily: "'JetBrains Mono',monospace", fontSize: '.78rem', resize: 'vertical', lineHeight: 1.6 }}
            />
          </div>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            <span style={{ color: 'var(--text5)', fontSize: '.72rem' }}>or upload file</span>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          </div>

          {/* File upload */}
          <label style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
            padding: '14px', borderRadius: 12,
            border: `2px dashed ${file ? 'rgba(34,197,94,.4)' : 'var(--border)'}`,
            cursor: 'pointer', marginBottom: 14, transition: 'border-color .2s',
          }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = 'rgba(99,102,241,.4)'}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = file ? 'rgba(34,197,94,.4)' : 'var(--border)'}>
            <Upload size={18} style={{ color: 'var(--text4)' }} />
            <span style={{ color: file ? '#86efac' : 'var(--text4)', fontSize: '.78rem', textAlign: 'center' }}>
              {file ? `✓ ${file.name}` : 'Upload .py, .cpp, .java, .txt...'}
            </span>
            <input type="file" style={{ display: 'none' }} onChange={e => setFile(e.target.files?.[0] || null)} accept=".py,.cpp,.c,.java,.js,.ts,.go,.rs,.txt" />
          </label>

          {/* Result banner */}
          {lastResult && (
            <div style={{
              padding: '10px 14px', borderRadius: 10, marginBottom: 14,
              fontSize: '.85rem', fontWeight: 600,
              background: lastResult.status === 'ACCEPTED' ? 'rgba(34,197,94,.1)' : 'rgba(239,68,68,.1)',
              border: `1px solid ${lastResult.status === 'ACCEPTED' ? 'rgba(34,197,94,.3)' : 'rgba(239,68,68,.3)'}`,
              color: lastResult.status === 'ACCEPTED' ? '#86efac' : '#fca5a5',
            }}>
              {lastResult.status === 'ACCEPTED'
                ? `✓ Accepted · Score: ${lastResult.score}`
                : `✗ ${lastResult.status.replace(/_/g, ' ')}`}
            </div>
          )}

          {/* Submit button */}
          <button onClick={handleSubmit} disabled={submitting} className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', padding: '.7rem 1.25rem', fontSize: '.9rem', gap: 8 }}>
            {submitting
              ? <span style={{ width: 15, height: 15, border: '2px solid rgba(255,255,255,.3)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin .7s linear infinite' }} />
              : <Send size={16} />}
            {submitting ? 'Submitting…' : 'Submit Solution'}
          </button>
        </div>

        {/* Problem meta */}
        <div className="card" style={{ padding: '14px 18px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              { label: 'Time Limit',   value: `${problem.timeLimit}s`     },
              { label: 'Memory Limit', value: `${problem.memoryLimit}MB`  },
              { label: 'Max Score',    value: `${problem.maxScore} pts`   },
            ].map(({ label: l, value }) => (
              <div key={l} style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text4)', fontSize: '.78rem' }}>{l}</span>
                <span style={{ color: 'var(--text)', fontSize: '.78rem', fontFamily: "'JetBrains Mono',monospace", fontWeight: 600 }}>{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
