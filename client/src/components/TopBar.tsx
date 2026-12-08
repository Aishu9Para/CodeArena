import React from 'react';
import Breadcrumbs from './ui/Breadcrumbs';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface Props {
  title: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbItem[];
  actions?: React.ReactNode;
}

export default function TopBar({ title, subtitle, breadcrumbs, actions }: Props) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: '16px',
        padding: '0 0 24px',
        borderBottom: '1px solid var(--border)',
        marginBottom: '28px',
        flexWrap: 'wrap',
      }}
    >
      {/* Left side */}
      <div>
        {breadcrumbs && breadcrumbs.length > 0 && (
          <div style={{ marginBottom: 8 }}>
            <Breadcrumbs items={breadcrumbs} />
          </div>
        )}
        <h1
          style={{
            fontSize: '1.5rem',
            fontWeight: 700,
            color: 'var(--text)',
            lineHeight: 1.25,
            letterSpacing: '-0.02em',
          }}
        >
          {title}
        </h1>
        {subtitle && (
          <p
            style={{
              fontSize: '0.875rem',
              color: 'var(--text3)',
              marginTop: 4,
              lineHeight: 1.5,
            }}
          >
            {subtitle}
          </p>
        )}
      </div>

      {/* Right actions */}
      {actions && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            flexWrap: 'wrap',
            flexShrink: 0,
          }}
        >
          {actions}
        </div>
      )}
    </div>
  );
}
