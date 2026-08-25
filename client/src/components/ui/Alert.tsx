import { CheckCircle, AlertTriangle, XCircle, Info, X } from 'lucide-react';

type AlertType = 'info' | 'success' | 'warning' | 'error';

interface Props {
  type?: AlertType;
  title?: string;
  message: string;
  onClose?: () => void;
  className?: string;
}

const cfg: Record<AlertType, { bg: string; border: string; icon: typeof Info; iconColor: string; titleColor: string; msgColor: string }> = {
  info:    { bg: 'rgba(99,102,241,0.08)',  border: 'rgba(99,102,241,0.25)',  icon: Info,          iconColor: '#a5b4fc', titleColor: '#c7d2fe', msgColor: '#818cf8' },
  success: { bg: 'rgba(34,197,94,0.08)',   border: 'rgba(34,197,94,0.25)',   icon: CheckCircle,   iconColor: '#4ade80', titleColor: '#bbf7d0', msgColor: '#86efac' },
  warning: { bg: 'rgba(245,158,11,0.08)',  border: 'rgba(245,158,11,0.25)',  icon: AlertTriangle, iconColor: '#fbbf24', titleColor: '#fef08a', msgColor: '#fde047' },
  error:   { bg: 'rgba(239,68,68,0.08)',   border: 'rgba(239,68,68,0.25)',   icon: XCircle,       iconColor: '#f87171', titleColor: '#fecaca', msgColor: '#fca5a5' },
};

export default function Alert({ type = 'info', title, message, onClose, className = '' }: Props) {
  const c = cfg[type];
  const Icon = c.icon;

  return (
    <div className={`animate-fade-in ${className}`} style={{
      display: 'flex', alignItems: 'flex-start', gap: '0.75rem',
      padding: '14px 16px', borderRadius: '14px',
      background: c.bg, border: `1px solid ${c.border}`,
    }}>
      <Icon size={18} style={{ color: c.iconColor, flexShrink: 0, marginTop: 1 }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        {title && <p style={{ color: c.titleColor, fontWeight: 600, fontSize: '0.875rem', marginBottom: 2 }}>{title}</p>}
        <p style={{ color: c.msgColor, fontSize: '0.8125rem', lineHeight: 1.5 }}>{message}</p>
      </div>
      {onClose && (
        <button onClick={onClose} style={{
          flexShrink: 0, color: c.iconColor, opacity: 0.7, background: 'none', border: 'none',
          cursor: 'pointer', padding: '2px', borderRadius: '6px', lineHeight: 1,
        }}>
          <X size={14} />
        </button>
      )}
    </div>
  );
}
