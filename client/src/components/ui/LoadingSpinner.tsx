interface Props {
  size?: 'sm' | 'md' | 'lg';
  fullPage?: boolean;
  text?: string;
}

export default function LoadingSpinner({ size = 'md', fullPage, text }: Props) {
  const dim = { sm: 20, md: 36, lg: 52 }[size];

  const spinner = (
    <div style={{ position: 'relative', width: dim, height: dim }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '2px solid rgba(99,102,241,.15)' }} />
      <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '2px solid transparent', borderTopColor: '#6366f1', borderRightColor: 'rgba(139,92,246,.5)', animation: 'spin .8s linear infinite' }} />
      {size !== 'sm' && (
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', borderRadius: '50%', width: Math.round(dim * .2), height: Math.round(dim * .2), background: '#6366f1', boxShadow: '0 0 8px rgba(99,102,241,.6)' }} />
      )}
    </div>
  );

  if (fullPage) return (
    <div style={{ position: 'fixed', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', zIndex: 9999, gap: 16 }}>
      {spinner}
      <p style={{ color: 'var(--text4)', fontSize: '.875rem', fontFamily: "'Inter',sans-serif", animation: 'livePulse 1.5s ease-in-out infinite' }}>{text || 'Loading…'}</p>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, padding: '2.5rem 0' }}>
      {spinner}
      {text && <p style={{ color: 'var(--text4)', fontSize: '.85rem' }}>{text}</p>}
    </div>
  );
}
