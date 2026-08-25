import React from 'react';
import { SkeletonCard, SkeletonTable } from './SkeletonLoader';

// ─── StatsSkeleton ────────────────────────────────────────────────────────────
export function StatsSkeleton() {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '16px',
      }}
    >
      {[1, 2, 3, 4].map(i => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}

// ─── TableSkeleton ────────────────────────────────────────────────────────────
export function TableSkeleton() {
  return (
    <div>
      {/* Table header placeholder */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '16px',
        }}
      >
        <div className="skeleton" style={{ height: 20, width: 160, borderRadius: '8px' }} />
        <div className="skeleton" style={{ height: 32, width: 100, borderRadius: '8px' }} />
      </div>
      <SkeletonTable rows={5} cols={4} />
    </div>
  );
}

// ─── DashboardSkeleton ────────────────────────────────────────────────────────
export function DashboardSkeleton() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Stats row */}
      <StatsSkeleton />

      {/* 2-column card row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '20px',
        }}
      >
        {/* Card 1 */}
        <div
          style={{
            background: '#1E293B',
            border: '1px solid #334155',
            borderRadius: '20px',
            padding: '24px',
          }}
        >
          <div className="skeleton" style={{ height: 16, width: 120, marginBottom: 20, borderRadius: 6 }} />
          {[1, 2, 3].map(i => (
            <div
              key={i}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                marginBottom: 14,
              }}
            >
              <div className="skeleton" style={{ width: 36, height: 36, borderRadius: '10px', flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div className="skeleton" style={{ height: 12, width: '70%', marginBottom: 6 }} />
                <div className="skeleton" style={{ height: 9, width: '45%' }} />
              </div>
            </div>
          ))}
        </div>

        {/* Card 2 */}
        <div
          style={{
            background: '#1E293B',
            border: '1px solid #334155',
            borderRadius: '20px',
            padding: '24px',
          }}
        >
          <div className="skeleton" style={{ height: 16, width: 140, marginBottom: 20, borderRadius: 6 }} />
          {[1, 2, 3, 4].map(i => (
            <div
              key={i}
              style={{
                padding: '10px 0',
                borderBottom: i < 4 ? '1px solid rgba(51,65,85,0.3)' : 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <div className="skeleton" style={{ height: 11, flex: 1, borderRadius: 5 }} />
              <div className="skeleton" style={{ height: 20, width: 60, borderRadius: 20 }} />
            </div>
          ))}
        </div>
      </div>

      {/* Table */}
      <TableSkeleton />
    </div>
  );
}
