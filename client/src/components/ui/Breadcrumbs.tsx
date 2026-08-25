import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

interface BreadcrumbItem { label: string; href?: string }

interface Props { items: BreadcrumbItem[]; className?: string }

export default function Breadcrumbs({ items, className = '' }: Props) {
  return (
    <nav aria-label="breadcrumb" className={className}>
      <ol style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0px', listStyle: 'none', padding: 0, margin: 0 }}>
        <li style={{ display: 'flex', alignItems: 'center' }}>
          <Link to="/" style={{ color: '#64748B', display: 'flex', alignItems: 'center', textDecoration: 'none', transition: 'color 0.15s' }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = '#a5b4fc'}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = '#64748B'}>
            <Home size={13} />
          </Link>
        </li>
        {items.map((item, i) => (
          <li key={i} style={{ display: 'flex', alignItems: 'center' }}>
            <ChevronRight size={12} style={{ color: '#334155', margin: '0 4px' }} />
            {item.href && i < items.length - 1 ? (
              <Link to={item.href} style={{ color: '#64748B', fontSize: '0.8rem', fontWeight: 500, textDecoration: 'none', transition: 'color 0.15s' }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = '#a5b4fc'}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = '#64748B'}>
                {item.label}
              </Link>
            ) : (
              <span style={{ color: i === items.length - 1 ? '#F8FAFC' : '#64748B', fontSize: '0.8rem', fontWeight: i === items.length - 1 ? 600 : 500 }}>
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
