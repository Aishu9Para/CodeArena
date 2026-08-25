import { useEffect, useState } from 'react';
import { Code2 } from 'lucide-react';
import { submissionService } from '../../services/submission.service';
import { Submission } from '../../types';
import { getSubmissionStatusBadge, formatDateTime } from '../../utils/helpers';
import SearchBar from '../../components/ui/SearchBar';
import Pagination from '../../components/ui/Pagination';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';
import { EmptySubmissions } from '../../components/ui/EmptyStates';

import { SubmissionsSkeleton } from '../../components/ui/PageSkeletons';

export default function MySubmissions() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    submissionService.getMySubmissions({ page: String(page), limit: '20' })
      .then(d => { setSubmissions(d.submissions); setTotal(d.total); setTotalPages(d.totalPages); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page]);

  const filtered = search
    ? submissions.filter(s => s.problem?.title?.toLowerCase().includes(search.toLowerCase()) || s.language.toLowerCase().includes(search.toLowerCase()))
    : submissions;

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">My Submissions</h1>
          <p className="text-slate-400 mt-1">{total} total submissions</p>
        </div>
        <SearchBar value={search} onChange={setSearch} placeholder="Filter by problem..." className="w-64" />
      </div>

      {loading ? <SubmissionsSkeleton /> : filtered.length === 0 ? (
        <EmptySubmissions />
      ) : (
        <>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Problem</th>
                  <th>Contest</th>
                  <th>Language</th>
                  <th>Status</th>
                  <th>Score</th>
                  <th>Submitted</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(s => {
                  const { label, cls } = getSubmissionStatusBadge(s.status);
                  return (
                    <tr key={s.id}>
                      <td className="font-medium text-white">{s.problem?.title || '—'}</td>
                      <td className="text-slate-400">{s.contest?.title || '—'}</td>
                      <td><span className="badge badge-gray">{s.language}</span></td>
                      <td><span className={`badge ${cls}`}>{label}</span></td>
                      <td className={`font-mono ${s.status === 'ACCEPTED' ? 'text-green-400' : 'text-slate-500'}`}>{s.score}</td>
                      <td className="text-slate-400">{formatDateTime(s.submittedAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
