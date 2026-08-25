import React from 'react';

type BadgeColor = 'blue' | 'purple' | 'cyan' | 'green' | 'yellow' | 'red' | 'gray' | 'live';
type BadgeSize = 'sm' | 'md';

interface Props {
  color?: BadgeColor;
  size?: BadgeSize;
  dot?: boolean;
  children: React.ReactNode;
  className?: string;
}

const colorClassMap: Record<BadgeColor, string> = {
  blue:   'badge badge-blue',
  purple: 'badge badge-purple',
  cyan:   'badge badge-cyan',
  green:  'badge badge-green',
  yellow: 'badge badge-yellow',
  red:    'badge badge-red',
  gray:   'badge badge-gray',
  live:   'badge badge-live',
};

const dotColorMap: Record<BadgeColor, string> = {
  blue:   '#a5b4fc',
  purple: '#c4b5fd',
  cyan:   '#67e8f9',
  green:  '#86efac',
  yellow: '#fcd34d',
  red:    '#fca5a5',
  gray:   '#94a3b8',
  live:   '#4ade80',
};

export default function Badge({ color = 'gray', size = 'md', dot, children, className = '' }: Props) {
  const sizeStyle: React.CSSProperties =
    size === 'sm'
      ? { padding: '0.12rem 0.45rem', fontSize: '0.62rem' }
      : {};

  return (
    <span
      className={`${colorClassMap[color]} ${className}`}
      style={sizeStyle}
    >
      {dot && (
        <span
          style={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            background: dotColorMap[color],
            flexShrink: 0,
          }}
        />
      )}
      {children}
    </span>
  );
}
