import React, { useState } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { SkeletonTable } from './SkeletonLoader';
import EmptyState from './EmptyState';
import { Layers } from 'lucide-react';

export interface Column<T> {
  key: string;
  label: string;
  sortable?: boolean;
  render?: (row: T, index: number) => React.ReactNode;
  width?: string;
  align?: 'left' | 'center' | 'right';
}

interface Props<T extends Record<string, unknown>> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  onSort?: (key: string, dir: 'asc' | 'desc') => void;
  className?: string;
  rowKey?: (row: T) => string;
}

export default function DataTable<T extends Record<string, unknown>>({
  columns, data, loading, emptyTitle = 'No data', emptyDescription, onSort, className = '', rowKey,
}: Props<T>) {
  const [sortKey, setSortKey] = useState('');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  if (loading) return <SkeletonTable rows={6} cols={columns.length} />;

  const handleSort = (key: string) => {
    const dir = sortKey === key && sortDir === 'asc' ? 'desc' : 'asc';
    setSortKey(key); setSortDir(dir);
    onSort?.(key, dir);
  };

  return (
    <div className={`table-wrapper ${className}`}>
      {data.length === 0 ? (
        <div style={{ background: '#0B1120' }}>
          <EmptyState icon={Layers} title={emptyTitle} description={emptyDescription} />
        </div>
      ) : (
        <table>
          <thead>
            <tr>
              {columns.map(col => (
                <th key={col.key} style={{ width: col.width, textAlign: col.align || 'left', userSelect: 'none', cursor: col.sortable ? 'pointer' : 'default' }}
                  onClick={() => col.sortable && handleSort(col.key)}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    {col.label}
                    {col.sortable && (
                      <span style={{ display: 'inline-flex', flexDirection: 'column', marginLeft: 2 }}>
                        <ChevronUp size={10} style={{ color: sortKey === col.key && sortDir === 'asc' ? '#a5b4fc' : '#334155', margin: '-1px 0' }} />
                        <ChevronDown size={10} style={{ color: sortKey === col.key && sortDir === 'desc' ? '#a5b4fc' : '#334155', margin: '-1px 0' }} />
                      </span>
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr key={rowKey ? rowKey(row) : i}
                className="animate-fade-in"
                style={{ animationDelay: `${i * 0.03}s`, background: i % 2 === 0 ? '#0B1120' : 'rgba(30,41,59,0.3)' }}>
                {columns.map(col => (
                  <td key={col.key} style={{ textAlign: col.align || 'left' }}>
                    {col.render ? col.render(row, i) : String(row[col.key] ?? '—')}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
