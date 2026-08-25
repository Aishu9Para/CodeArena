type Size = 'sm' | 'md' | 'lg';

interface Props {
  value: number;     // 0-100
  color?: 'primary' | 'success' | 'warning' | 'danger' | 'cyan';
  label?: string;
  showPercent?: boolean;
  size?: Size;
  animated?: boolean;
}

const heights: Record<Size, number> = { sm: 4, md: 6, lg: 10 };

const gradients: Record<string, string> = {
  primary: 'linear-gradient(90deg, #6366F1, #8B5CF6)',
  success: 'linear-gradient(90deg, #22C55E, #16A34A)',
  warning: 'linear-gradient(90deg, #F59E0B, #D97706)',
  danger:  'linear-gradient(90deg, #EF4444, #DC2626)',
  cyan:    'linear-gradient(90deg, #06B6D4, #0891B2)',
};

export default function ProgressBar({ value, color = 'primary', label, showPercent, size = 'md', animated }: Props) {
  const pct = Math.max(0, Math.min(100, value));
  const h = heights[size];

  return (
    <div>
      {(label || showPercent) && (
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
          {label && <span style={{ fontSize: '0.75rem', color: '#94A3B8' }}>{label}</span>}
          {showPercent && <span style={{ fontSize: '0.75rem', color: '#a5b4fc', fontWeight: 600 }}>{pct}%</span>}
        </div>
      )}
      <div style={{ height: h, background: 'rgba(51,65,85,0.6)', borderRadius: 99, overflow: 'hidden' }}>
        <div style={{
          height: '100%',
          width: `${pct}%`,
          background: gradients[color],
          borderRadius: 99,
          transition: 'width 0.6s cubic-bezier(0.4,0,0.2,1)',
          boxShadow: color === 'primary' ? '0 0 8px rgba(99,102,241,0.4)' : undefined,
          backgroundSize: animated ? '200% 100%' : undefined,
          animation: animated ? 'gradient-move 2s linear infinite' : undefined,
        }} />
      </div>
    </div>
  );
}
