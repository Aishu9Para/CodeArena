interface TextProps { lines?: number; className?: string }
interface AvatarProps { size?: number; shape?: 'circle' | 'square' }
interface TableProps { rows?: number; cols?: number }
interface CardProps { className?: string }

export function SkeletonText({ lines = 3, className = '' }: TextProps) {
  return (
    <div className={`space-y-2 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className="skeleton" style={{
          height: 12, borderRadius: 6,
          width: i === lines - 1 ? '65%' : i % 2 === 0 ? '100%' : '85%',
        }} />
      ))}
    </div>
  );
}

export function SkeletonAvatar({ size = 40, shape = 'square' }: AvatarProps) {
  return (
    <div className="skeleton" style={{
      width: size, height: size, borderRadius: shape === 'circle' ? '50%' : Math.round(size * 0.25),
      flexShrink: 0,
    }} />
  );
}

export function SkeletonCard({ className = '' }: CardProps) {
  return (
    <div className={`card ${className}`} style={{ background: '#1E293B' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
        <SkeletonAvatar size={44} />
        <div style={{ flex: 1 }}>
          <div className="skeleton" style={{ height: 14, width: '60%', borderRadius: 6, marginBottom: 8 }} />
          <div className="skeleton" style={{ height: 10, width: '40%', borderRadius: 6 }} />
        </div>
      </div>
      <SkeletonText lines={3} />
    </div>
  );
}

export function SkeletonTable({ rows = 5, cols = 4 }: TableProps) {
  return (
    <div style={{ overflow: 'hidden', borderRadius: 16, border: '1px solid #334155' }}>
      {/* Header */}
      <div style={{ display: 'flex', gap: 12, padding: '12px 16px', background: 'rgba(99,102,241,0.06)', borderBottom: '1px solid rgba(99,102,241,0.15)' }}>
        {Array.from({ length: cols }).map((_, i) => (
          <div key={i} className="skeleton" style={{ height: 10, flex: i === 0 ? 2 : 1, borderRadius: 5 }} />
        ))}
      </div>
      {/* Rows */}
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} style={{ display: 'flex', gap: 12, padding: '14px 16px', background: r % 2 === 0 ? '#0B1120' : 'rgba(30,41,59,0.4)', borderTop: r > 0 ? '1px solid rgba(51,65,85,0.3)' : undefined }}>
          <div style={{ flex: 2, display: 'flex', alignItems: 'center', gap: 10 }}>
            <SkeletonAvatar size={28} />
            <div className="skeleton" style={{ height: 10, flex: 1, borderRadius: 5 }} />
          </div>
          {Array.from({ length: cols - 1 }).map((_, c) => (
            <div key={c} className="skeleton" style={{ height: 10, flex: 1, borderRadius: 5 }} />
          ))}
        </div>
      ))}
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16 }}>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="card" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div className="skeleton" style={{ width: 44, height: 44, borderRadius: 14, flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <div className="skeleton" style={{ height: 10, width: '50%', borderRadius: 5, marginBottom: 8 }} />
              <div className="skeleton" style={{ height: 22, width: '70%', borderRadius: 6 }} />
            </div>
          </div>
        ))}
      </div>
      {/* 2-col */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <SkeletonCard />
        <SkeletonCard />
      </div>
      <SkeletonTable />
    </div>
  );
}
