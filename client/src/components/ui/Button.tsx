import React from 'react';
import { LucideIcon } from 'lucide-react';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
type Size = 'sm' | 'md' | 'lg';

interface Props extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: LucideIcon;
  iconRight?: LucideIcon;
  children?: React.ReactNode;
  fullWidth?: boolean;
}

const styles: Record<Variant, React.CSSProperties & { _hover?: string }> = {
  primary: {
    background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
    color: '#fff',
    border: 'none',
    boxShadow: '0 2px 8px rgba(99,102,241,0.35)',
  },
  secondary: {
    background: 'rgba(51,65,85,0.8)',
    color: '#CBD5E1',
    border: '1px solid #334155',
  },
  outline: {
    background: 'transparent',
    color: '#a5b4fc',
    border: '1px solid rgba(99,102,241,0.4)',
  },
  ghost: {
    background: 'transparent',
    color: '#94A3B8',
    border: '1px solid transparent',
  },
  danger: {
    background: 'linear-gradient(135deg, #EF4444, #DC2626)',
    color: '#fff',
    border: 'none',
    boxShadow: '0 2px 8px rgba(239,68,68,0.3)',
  },
  success: {
    background: 'linear-gradient(135deg, #22C55E, #16A34A)',
    color: '#fff',
    border: 'none',
    boxShadow: '0 2px 8px rgba(34,197,94,0.3)',
  },
};

const sizes: Record<Size, React.CSSProperties> = {
  sm: { padding: '0.35rem 0.75rem', fontSize: '0.75rem', borderRadius: '8px' },
  md: { padding: '0.5rem 1.1rem',  fontSize: '0.875rem', borderRadius: '10px' },
  lg: { padding: '0.7rem 1.5rem',  fontSize: '1rem',      borderRadius: '12px' },
};

const Spinner = () => (
  <span style={{
    width: 14, height: 14,
    border: '2px solid rgba(255,255,255,0.3)',
    borderTopColor: '#fff',
    borderRadius: '50%',
    display: 'inline-block',
    animation: 'spin 0.7s linear infinite',
    flexShrink: 0,
  }} />
);

export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon: Icon,
  iconRight: IconRight,
  children,
  fullWidth,
  disabled,
  style,
  ...rest
}: Props) {
  const base: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.4rem',
    fontWeight: 600,
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    opacity: disabled || loading ? 0.55 : 1,
    transition: 'all 0.18s cubic-bezier(0.4,0,0.2,1)',
    fontFamily: 'inherit',
    outline: 'none',
    whiteSpace: 'nowrap',
    width: fullWidth ? '100%' : undefined,
    ...styles[variant],
    ...sizes[size],
    ...style,
  };

  return (
    <button
      {...rest}
      disabled={disabled || loading}
      style={base}
      onMouseEnter={e => {
        if (disabled || loading) return;
        const el = e.currentTarget as HTMLButtonElement;
        if (variant === 'primary') { el.style.transform = 'translateY(-2px) scale(1.02)'; el.style.boxShadow = '0 6px 20px rgba(99,102,241,0.5)'; }
        if (variant === 'secondary') { el.style.background = 'rgba(99,102,241,0.15)'; el.style.borderColor = 'rgba(99,102,241,0.4)'; el.style.color = '#fff'; }
        if (variant === 'outline') { el.style.background = 'rgba(99,102,241,0.12)'; }
        if (variant === 'ghost') { el.style.background = 'rgba(99,102,241,0.1)'; el.style.color = '#fff'; }
        if (variant === 'danger') { el.style.transform = 'translateY(-1px)'; el.style.boxShadow = '0 4px 16px rgba(239,68,68,0.45)'; }
        if (variant === 'success') { el.style.transform = 'translateY(-1px)'; }
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLButtonElement;
        el.style.transform = '';
        Object.assign(el.style, styles[variant]);
      }}
    >
      {loading ? <Spinner /> : Icon ? <Icon size={size === 'sm' ? 13 : size === 'lg' ? 18 : 15} /> : null}
      {children}
      {!loading && IconRight && <IconRight size={size === 'sm' ? 13 : size === 'lg' ? 18 : 15} />}
    </button>
  );
}
