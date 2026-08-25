interface Props {
  size?: 'sm' | 'md' | 'lg';
  fullPage?: boolean;
  text?: string;
}

export default function LoadingSpinner({ size = 'md', fullPage, text }: Props) {
  const dim = { sm: 20, md: 36, lg: 52 }[size];

  const spinner = (
    <div className="relative" style={{ width: dim, height: dim }}>
      {/* Outer ring */}
      <div className="absolute inset-0 rounded-full"
        style={{ border: `2px solid rgba(99,102,241,0.15)` }} />
      {/* Spinning ring */}
      <div className="absolute inset-0 rounded-full animate-spin"
        style={{ border: `2px solid transparent`, borderTopColor: '#6366F1', borderRightColor: 'rgba(139,92,246,0.5)' }} />
      {/* Center dot */}
      {size !== 'sm' && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ width: dim * 0.2, height: dim * 0.2, background: '#6366F1', boxShadow: '0 0 8px rgba(99,102,241,0.6)' }} />
      )}
    </div>
  );

  if (fullPage) {
    return (
      <div className="fixed inset-0 flex items-center justify-center"
        style={{ background: '#0B1120', zIndex: 9999 }}>
        <div className="flex flex-col items-center gap-4">
          {spinner}
          <p className="text-[#64748B] text-sm animate-pulse">{text || 'Loading...'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center gap-3 py-10">
      {spinner}
      {text && <p className="text-[#64748B] text-sm">{text}</p>}
    </div>
  );
}
