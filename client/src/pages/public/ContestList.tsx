import { useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import { Contest } from '../../types';
import { contestService } from '../../services/contest.service';
import ContestCard from '../../components/contest/ContestCard';
import Pagination from '../../components/ui/Pagination';
import { ContestListSkeleton } from '../../components/ui/PageSkeletons';
import { EmptyContests } from '../../components/ui/EmptyStates';
import { useDebounce } from '../../hooks/useDebounce';

const FILTERS = [
  { label: 'All',       value: ''          },
  { label: '🔴 Live',   value: 'RUNNING'   },
  { label: 'Upcoming',  value: 'APPROVED'  },
  { label: 'Completed', value: 'COMPLETED' },
];

export default function ContestList() {
  const [contests, setContests]       = useState<Contest[]>([]);
  const [total, setTotal]             = useState(0);
  const [page, setPage]               = useState(1);
  const [totalPages, setTotalPages]   = useState(1);
  const [search, setSearch]           = useState('');
  const [status, setStatus]           = useState('');
  const [loading, setLoading]         = useState(true);
  const debouncedSearch = useDebounce(search, 400);

  useEffect(() => {
    setLoading(true);
    const params: Record<string, string> = { page: String(page), limit: '12' };
    if (debouncedSearch) params.search = debouncedSearch;
    if (status)          params.status = status;
    contestService.list(params)
      .then(d => { setContests(d.contests || []); setTotal(d.total || 0); setTotalPages(d.totalPages || 1); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [debouncedSearch, status, page]);

  useEffect(() => { setPage(1); }, [debouncedSearch, status]);

  return (
    <div style={{
      maxWidth: 1400,
      margin: '0 auto',
      padding: '2rem 2rem',
      /* Stretch to fill remaining page — no blank bottom */
      minHeight: 'calc(100vh - 64px)',
      display: 'flex',
      flexDirection: 'column',
    }}>

      {/* ── Header ── */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: 'clamp(1.6rem,4vw,2.4rem)', letterSpacing: '-.03em', marginBottom: 4 }}>
          Contests
        </h1>
        <p style={{ color: 'var(--text4)', fontSize: '.875rem' }}>
          {loading ? 'Loading…' : `${total} contest${total !== 1 ? 's' : ''} available`}
        </p>
      </div>

      {/* ── Search + filters ── */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 24, flexWrap: 'wrap', alignItems: 'center' }}>
        {/* Search input */}
        <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 380 }}>
          <Search size={14} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: '#6366f1', opacity: .7, pointerEvents: 'none' }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search contests…"
            style={{
              width: '100%', background: 'var(--bg2)', border: '1px solid var(--border)',
              borderRadius: 10, padding: '.55rem .85rem .55rem 2.3rem',
              color: 'var(--text)', fontSize: '.85rem', fontFamily: "'Inter',sans-serif",
              outline: 'none', transition: 'all .2s', caretColor: '#6366f1',
            }}
            onFocus={e => { (e.target as HTMLInputElement).style.borderColor = '#6366f1'; (e.target as HTMLInputElement).style.boxShadow = '0 0 0 3px rgba(99,102,241,.15)'; }}
            onBlur={e  => { (e.target as HTMLInputElement).style.borderColor = 'var(--border)'; (e.target as HTMLInputElement).style.boxShadow = 'none'; }}
          />
          {search && (
            <button onClick={() => setSearch('')} style={{ position: 'absolute', right: 9, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text4)', lineHeight: 1 }}>
              <X size={12} />
            </button>
          )}
        </div>

        {/* Status tabs */}
        <div style={{ display: 'flex', gap: 3, background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 10, padding: 3 }}>
          {FILTERS.map(f => (
            <button key={f.value} onClick={() => setStatus(f.value)}
              style={{
                padding: '5px 13px', borderRadius: 8, fontSize: '.78rem', fontWeight: 500,
                cursor: 'pointer', border: 'none', fontFamily: "'Inter',sans-serif",
                transition: 'all .15s', whiteSpace: 'nowrap',
                background: status === f.value ? 'linear-gradient(135deg,#6366f1,#8b5cf6)' : 'transparent',
                color:      status === f.value ? '#fff'                                      : 'var(--text3)',
                boxShadow:  status === f.value ? '0 2px 8px rgba(99,102,241,.3)'            : 'none',
              }}>
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Content (flex:1 so it stretches and kills empty space) ── */}
      <div style={{ flex: 1 }}>
        {loading ? (
          <ContestListSkeleton />
        ) : contests.length === 0 ? (
          /* Empty state centred in remaining space */
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 320 }}>
            <EmptyContests />
          </div>
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 18, marginBottom: 28 }}>
              {contests.map(c => <ContestCard key={c.id} contest={c} />)}
            </div>
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
