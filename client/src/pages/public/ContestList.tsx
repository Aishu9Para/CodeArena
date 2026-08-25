import { useEffect, useState } from 'react';
import { Filter } from 'lucide-react';
import { Contest } from '../../types';
import { contestService } from '../../services/contest.service';
import ContestCard from '../../components/contest/ContestCard';
import SearchBar from '../../components/ui/SearchBar';
import Pagination from '../../components/ui/Pagination';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';
import { ContestListSkeleton } from '../../components/ui/PageSkeletons';
import { useDebounce } from '../../hooks/useDebounce';
import { Trophy } from 'lucide-react';

const STATUS_FILTERS = [
  { label: 'All', value: '' },
  { label: 'Upcoming', value: 'APPROVED' },
  { label: 'Live', value: 'RUNNING' },
  { label: 'Completed', value: 'COMPLETED' },
];

export default function ContestList() {
  const [contests, setContests] = useState<Contest[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const debouncedSearch = useDebounce(search, 400);

  useEffect(() => {
    setLoading(true);
    const params: Record<string, string> = { page: String(page), limit: '12' };
    if (debouncedSearch) params.search = debouncedSearch;
    if (status) params.status = status;

    contestService.list(params)
      .then(d => { setContests(d.contests); setTotal(d.total); setTotalPages(d.totalPages); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [debouncedSearch, status, page]);

  // Reset page on filter change
  useEffect(() => { setPage(1); }, [debouncedSearch, status]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Contests</h1>
        <p className="text-slate-400">{total} contest{total !== 1 ? 's' : ''} found</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <SearchBar value={search} onChange={setSearch} placeholder="Search contests..." className="flex-1 max-w-md" />
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-slate-400 flex-shrink-0" />
          <div className="flex gap-1">
            {STATUS_FILTERS.map(f => (
              <button key={f.value} onClick={() => setStatus(f.value)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  status === f.value ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700'
                }`}>
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <ContestListSkeleton />
      ) : contests.length === 0 ? (
        <EmptyState icon={Trophy} title="No contests found" description="Try adjusting your filters or check back later." />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {contests.map(c => <ContestCard key={c.id} contest={c} />)}
          </div>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
