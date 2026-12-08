import { useState } from 'react';
import { Sparkles, ChevronRight, RotateCcw, Lightbulb, Compass, ListOrdered, AlertTriangle, X, Loader } from 'lucide-react';
import { aiService, HintResponse } from '../../services/ai.service';
import toast from 'react-hot-toast';

interface Props {
  problemId: string;
  userCode?: string;
}

// Each hint level has its own icon, color and description shown BEFORE the hint loads
const LEVEL_META = [
  { level: 1, icon: Lightbulb,    color: '#6366f1', bg: 'rgba(99,102,241,.1)',  border: 'rgba(99,102,241,.25)', label: 'Concept Hint',      desc: 'Understand the core idea' },
  { level: 2, icon: Compass,      color: '#06b6d4', bg: 'rgba(6,182,212,.1)',   border: 'rgba(6,182,212,.25)',  label: 'Approach Hint',     desc: 'Which algorithm to use' },
  { level: 3, icon: ListOrdered,  color: '#22c55e', bg: 'rgba(34,197,94,.1)',   border: 'rgba(34,197,94,.25)',  label: 'Step-by-Step Hint', desc: 'Break down the solution steps' },
  { level: 4, icon: AlertTriangle,color: '#f59e0b', bg: 'rgba(245,158,11,.1)',  border: 'rgba(245,158,11,.25)', label: 'Common Mistake',    desc: 'What usually goes wrong' },
] as const;

export default function AIHintPanel({ problemId, userCode }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [hintLevel, setHintLevel] = useState(0);          // 0 = no hint yet
  const [loadingLevel, setLoadingLevel] = useState<number | null>(null);
  const [hints, setHints] = useState<Record<number, HintResponse>>({});

  // Fetch a specific hint level from the backend
  const fetchHint = async (level: number) => {
    if (hints[level]) return; // already fetched, use cached
    setLoadingLevel(level);
    try {
      const data = await aiService.getHint(problemId, level, level === 4 ? userCode : undefined);
      setHints(prev => ({ ...prev, [level]: data }));
      setHintLevel(level);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
        || 'Could not load hint. Make sure the server has a valid GEMINI_API_KEY.';
      toast.error(msg);
    } finally {
      setLoadingLevel(null);
    }
  };

  const handleNextHint = () => {
    const next = hintLevel + 1;
    if (next <= 4) fetchHint(next);
  };

  const handleReset = () => {
    setHintLevel(0);
    setHints({});
  };

  const currentMeta = LEVEL_META.find(m => m.level === hintLevel);

  // ── Collapsed state ─────────────────────────────────────────────────────────
  if (!isOpen) {
    return (
      <button
        onClick={() => { setIsOpen(true); if (hintLevel === 0) fetchHint(1); }}
        style={{
          width: '100%', padding: '12px 16px', borderRadius: 12,
          background: 'linear-gradient(135deg, rgba(99,102,241,.12), rgba(139,92,246,.08))',
          border: '1px solid rgba(99,102,241,.25)',
          display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer',
          transition: 'all .2s',
        }}
        onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = 'rgba(99,102,241,.5)'}
        onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = 'rgba(99,102,241,.25)'}
      >
        <div style={{ width: 32, height: 32, borderRadius: 10, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Sparkles size={16} style={{ color: '#fff' }} />
        </div>
        <div style={{ flex: 1, textAlign: 'left' }}>
          <p style={{ color: '#f8fafc', fontWeight: 600, fontSize: '.875rem' }}>Get AI Hint</p>
          <p style={{ color: '#64748b', fontSize: '.75rem' }}>4 progressive hints available</p>
        </div>
        <ChevronRight size={16} style={{ color: '#6366f1' }} />
      </button>
    );
  }

  // ── Expanded panel ──────────────────────────────────────────────────────────
  return (
    <div style={{
      borderRadius: 16,
      border: '1px solid rgba(99,102,241,.25)',
      background: 'linear-gradient(145deg, rgba(13,21,38,.9), rgba(8,17,31,.8))',
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '12px 16px',
        borderBottom: '1px solid rgba(99,102,241,.15)',
        background: 'linear-gradient(90deg, rgba(99,102,241,.1), rgba(139,92,246,.06))',
      }}>
        <div style={{ width: 28, height: 28, borderRadius: 8, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Sparkles size={14} style={{ color: '#fff' }} />
        </div>
        <div style={{ flex: 1 }}>
          <p style={{ color: '#f8fafc', fontWeight: 700, fontSize: '.85rem' }}>AI Hint Assistant</p>
          <p style={{ color: '#64748b', fontSize: '.7rem' }}>Powered by Google Gemini</p>
        </div>
        {hintLevel > 0 && (
          <button onClick={handleReset} title="Reset hints" style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#475569', padding: 4, borderRadius: 6 }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = '#94a3b8'}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = '#475569'}>
            <RotateCcw size={13} />
          </button>
        )}
        <button onClick={() => setIsOpen(false)} title="Close" style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#475569', padding: 4, borderRadius: 6 }}
          onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = '#94a3b8'}
          onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = '#475569'}>
          <X size={14} />
        </button>
      </div>

      {/* Progress indicators */}
      <div style={{ display: 'flex', gap: 6, padding: '10px 16px', borderBottom: '1px solid rgba(99,102,241,.1)' }}>
        {LEVEL_META.map(m => {
          const isActive  = hintLevel === m.level;
          const isDone    = hintLevel > m.level;
          const isLoading = loadingLevel === m.level;
          return (
            <div key={m.level} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, cursor: isDone ? 'pointer' : 'default' }}
              onClick={() => isDone && setHintLevel(m.level)}>
              <div style={{
                width: '100%', height: 3, borderRadius: 99,
                background: isDone || isActive ? m.color : 'rgba(51,65,85,.6)',
                transition: 'background .3s',
              }} />
              <p style={{ fontSize: '.6rem', fontWeight: 600, color: isDone || isActive ? m.color : '#334155', textTransform: 'uppercase', letterSpacing: '.04em' }}>
                {isLoading ? '...' : `L${m.level}`}
              </p>
            </div>
          );
        })}
      </div>

      {/* Content area */}
      <div style={{ padding: '14px 16px' }}>

        {/* Loading state */}
        {loadingLevel !== null && !hints[loadingLevel] && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, padding: '20px 0' }}>
            <div style={{ position: 'relative', width: 36, height: 36 }}>
              <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '2px solid rgba(99,102,241,.15)' }} />
              <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '2px solid transparent', borderTopColor: '#6366f1', animation: 'spin .8s linear infinite' }} />
            </div>
            <p style={{ color: '#64748b', fontSize: '.8rem' }}>
              {LEVEL_META.find(m => m.level === loadingLevel)?.desc}…
            </p>
          </div>
        )}

        {/* Hint display */}
        {hintLevel > 0 && hints[hintLevel] && currentMeta && (
          <div className="animate-fade-in">
            {/* Level badge */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <div style={{ width: 28, height: 28, borderRadius: 8, background: currentMeta.bg, border: `1px solid ${currentMeta.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <currentMeta.icon size={14} style={{ color: currentMeta.color }} />
              </div>
              <div>
                <p style={{ color: currentMeta.color, fontWeight: 700, fontSize: '.78rem', textTransform: 'uppercase', letterSpacing: '.05em' }}>{currentMeta.label}</p>
                <p style={{ color: '#475569', fontSize: '.68rem' }}>Hint {hintLevel} of 4</p>
              </div>
            </div>

            {/* Hint text */}
            <div style={{
              background: 'rgba(11,17,32,.7)',
              border: `1px solid ${currentMeta.border}`,
              borderRadius: 12, padding: '14px',
              marginBottom: 14,
            }}>
              <p style={{ color: '#cbd5e1', fontSize: '.85rem', lineHeight: 1.75, whiteSpace: 'pre-wrap' }}>
                {hints[hintLevel].hint}
              </p>
            </div>

            {/* Previous hints (collapsed) */}
            {hintLevel > 1 && (
              <div style={{ marginBottom: 12 }}>
                {Array.from({ length: hintLevel - 1 }, (_, i) => i + 1).map(lvl => {
                  const prevMeta = LEVEL_META.find(m => m.level === lvl)!;
                  return (
                    <button key={lvl} onClick={() => setHintLevel(lvl)}
                      style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '7px 10px', borderRadius: 8, background: 'transparent', border: '1px solid rgba(51,65,85,.4)', marginBottom: 5, cursor: 'pointer', transition: 'all .15s', textAlign: 'left' }}
                      onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = prevMeta.border}
                      onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = 'rgba(51,65,85,.4)'}>
                      <prevMeta.icon size={12} style={{ color: prevMeta.color, flexShrink: 0 }} />
                      <span style={{ color: '#64748b', fontSize: '.75rem' }}>Review: {prevMeta.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Next hint button or end message */}
            {hints[hintLevel].hasMoreHints ? (
              <button onClick={handleNextHint} disabled={loadingLevel !== null}
                style={{
                  width: '100%', padding: '10px 14px', borderRadius: 10,
                  background: loadingLevel !== null ? 'rgba(99,102,241,.05)' : 'linear-gradient(135deg, rgba(99,102,241,.15), rgba(139,92,246,.1))',
                  border: '1px solid rgba(99,102,241,.25)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  cursor: loadingLevel !== null ? 'not-allowed' : 'pointer',
                  transition: 'all .2s',
                }}
                onMouseEnter={e => { if (loadingLevel === null) (e.currentTarget as HTMLElement).style.borderColor = 'rgba(99,102,241,.5)'; }}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = 'rgba(99,102,241,.25)'}>
                {loadingLevel !== null
                  ? <Loader size={14} style={{ color: '#6366f1', animation: 'spin .8s linear infinite' }} />
                  : <>{(() => { const nextMeta = LEVEL_META.find(m => m.level === hintLevel + 1)!; return <nextMeta.icon size={14} style={{ color: nextMeta.color }} />; })()}</>
                }
                <span style={{ color: '#a5b4fc', fontWeight: 600, fontSize: '.8rem' }}>
                  {loadingLevel !== null ? 'Getting hint…' : `Next: ${LEVEL_META.find(m => m.level === hintLevel + 1)?.label}`}
                </span>
                {loadingLevel === null && <ChevronRight size={13} style={{ color: '#6366f1' }} />}
              </button>
            ) : (
              <div style={{ textAlign: 'center', padding: '10px', background: 'rgba(34,197,94,.06)', border: '1px solid rgba(34,197,94,.2)', borderRadius: 10 }}>
                <p style={{ color: '#86efac', fontSize: '.8rem', fontWeight: 600 }}>✓ All hints used</p>
                <p style={{ color: '#475569', fontSize: '.73rem', marginTop: 3 }}>Try implementing the steps now. You've got this!</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer note */}
      <div style={{ padding: '8px 16px 12px', borderTop: '1px solid rgba(99,102,241,.1)' }}>
        <p style={{ color: '#334155', fontSize: '.68rem', textAlign: 'center' }}>
          💡 AI hints guide without revealing answers
        </p>
      </div>
    </div>
  );
}
