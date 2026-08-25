import React from 'react';

type TooltipPosition = 'top' | 'bottom' | 'left' | 'right';

interface Props {
  content: string;
  position?: TooltipPosition;
  children: React.ReactNode;
}

const positionStyles: Record<TooltipPosition, React.CSSProperties> = {
  top: {
    bottom: 'calc(100% + 8px)',
    left: '50%',
    transform: 'translateX(-50%)',
  },
  bottom: {
    top: 'calc(100% + 8px)',
    left: '50%',
    transform: 'translateX(-50%)',
  },
  left: {
    right: 'calc(100% + 8px)',
    top: '50%',
    transform: 'translateY(-50%)',
  },
  right: {
    left: 'calc(100% + 8px)',
    top: '50%',
    transform: 'translateY(-50%)',
  },
};

const arrowStyles: Record<TooltipPosition, React.CSSProperties> = {
  top: {
    top: '100%',
    left: '50%',
    transform: 'translateX(-50%)',
    borderLeft: '5px solid transparent',
    borderRight: '5px solid transparent',
    borderTop: '5px solid rgba(17,24,39,0.95)',
  },
  bottom: {
    bottom: '100%',
    left: '50%',
    transform: 'translateX(-50%)',
    borderLeft: '5px solid transparent',
    borderRight: '5px solid transparent',
    borderBottom: '5px solid rgba(17,24,39,0.95)',
  },
  left: {
    left: '100%',
    top: '50%',
    transform: 'translateY(-50%)',
    borderTop: '5px solid transparent',
    borderBottom: '5px solid transparent',
    borderLeft: '5px solid rgba(17,24,39,0.95)',
  },
  right: {
    right: '100%',
    top: '50%',
    transform: 'translateY(-50%)',
    borderTop: '5px solid transparent',
    borderBottom: '5px solid transparent',
    borderRight: '5px solid rgba(17,24,39,0.95)',
  },
};

export default function Tooltip({ content, position = 'top', children }: Props) {
  return (
    <span style={{ position: 'relative', display: 'inline-flex' }} className="tooltip-wrapper">
      {children}
      <span
        style={{
          position: 'absolute',
          ...positionStyles[position],
          background: 'rgba(17,24,39,0.95)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(99,102,241,0.2)',
          borderRadius: '8px',
          padding: '5px 10px',
          fontSize: '0.72rem',
          fontWeight: 500,
          color: '#CBD5E1',
          whiteSpace: 'nowrap',
          zIndex: 9999,
          pointerEvents: 'none',
          opacity: 0,
          transition: 'opacity 0.15s ease',
          boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
        }}
        className="tooltip-content"
      >
        {content}
        <span
          style={{
            position: 'absolute',
            width: 0,
            height: 0,
            ...arrowStyles[position],
          }}
        />
      </span>
      <style>{`
        .tooltip-wrapper:hover .tooltip-content { opacity: 1 !important; }
      `}</style>
    </span>
  );
}
