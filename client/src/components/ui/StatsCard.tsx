import { LucideIcon } from 'lucide-react';

interface Props {
  title: string;
  value: string | number;
  icon: LucideIcon;
  color?: 'blue' | 'purple' | 'green' | 'yellow' | 'red' | 'cyan';
  subtitle?: string;
  trend?: { value: number; label: string };
}

const colorMap = {
  blue:   { bg: 'rgba(99,102,241,0.12)',  icon: '#6366F1',  glow: 'rgba(99,102,241,0.25)',  text: '#a5b4fc', ring: 'rgba(99,102,241,0.2)'  },
  purple: { bg: 'rgba(139,92,246,0.12)', icon: '#8B5CF6',  glow: 'rgba(139,92,246,0.25)', text: '#c4b5fd', ring: 'rgba(139,92,246,0.2)' },
  cyan:   { bg: 'rgba(6,182,212,0.12)',  icon: '#06B6D4',  glow: 'rgba(6,182,212,0.25)',  text: '#67e8f9', ring: 'rgba(6,182,212,0.2)'  },
  green:  { bg: 'rgba(34,197,94,0.12)',  icon: '#22C55E',  glow: 'rgba(34,197,94,0.25)',  text: '#86efac', ring: 'rgba(34,197,94,0.2)'  },
  yellow: { bg: 'rgba(245,158,11,0.12)', icon: '#F59E0B',  glow: 'rgba(245,158,11,0.25)', text: '#fcd34d', ring: 'rgba(245,158,11,0.2)' },
  red:    { bg: 'rgba(239,68,68,0.12)',  icon: '#EF4444',  glow: 'rgba(239,68,68,0.25)',  text: '#fca5a5', ring: 'rgba(239,68,68,0.2)'  },
};

export default function StatsCard({ title, value, icon: Icon, color = 'blue', subtitle, trend }: Props) {
  const c = colorMap[color];
  return (
    <div className="card flex items-center gap-4 animate-fade-in" style={{ padding: '20px 24px' }}>
      <div className="rounded-2xl p-3 flex-shrink-0 transition-all duration-300 hover:scale-105"
        style={{ background: c.bg, boxShadow: `0 0 0 1px ${c.ring}, 0 4px 12px ${c.glow}` }}>
        <Icon size={22} style={{ color: c.icon }} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[#94A3B8] text-xs font-medium uppercase tracking-wide">{title}</p>
        <p className="text-2xl font-bold mt-0.5 leading-tight" style={{ color: c.text }}>{value.toLocaleString()}</p>
        {subtitle && <p className="text-[#64748B] text-xs mt-0.5">{subtitle}</p>}
      </div>
      {trend && (
        <div className={`text-xs font-semibold flex-shrink-0 ${trend.value >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
          {trend.value >= 0 ? '↑' : '↓'} {Math.abs(trend.value)}%
          <p className="text-[#475569] font-normal">{trend.label}</p>
        </div>
      )}
    </div>
  );
}
