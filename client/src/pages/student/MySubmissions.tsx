import { useEffect, useState } from 'react';
import { Code2 } from 'lucide-react';
import { submissionService } from '../../services/submission.service';
import { Submission } from '../../types';
import { getSubmissionStatusBadge, formatDateTime } from '../../utils/helpers';
import SearchBar from '../../components/ui/SearchBar';
import Pagination from '../../components/ui/Pagination';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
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
      .then(d => { setSubmissions(d.submissions || []); setTotal(d.total || 0); setTotalPages(d.totalPages || 1); })
      .catch(() => {}).finally(() => setLoading(false));
  }, [page]);

  const filtered = search
    ? submissions.filter(s =>
        s.problem?.title?.toLowerCase().includes(search.toLowerCase()) ||
        s.language.toLowerCase().includes(search.toLowerCase()))
    : submissions;

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: '1.6rem', letterSpacing: '-.03em', marginBottom: 4 }}>
            My Submissions
          </h1>
          <p style={{ color: 'var(--text4)', fontSize: '.9rem' }}>{total} total submissions</p>
        </div>
        <SearchBar value={search} onChange={setSearch} placeholder="Filter by problem or language…" className="w-72" />
      </div>

      {loading ? <SubmissionsSkeleton /> :
       filtered.length === 0 ? <EmptySubmissions /> : (
        <>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Problem</th>
                  <th>Contest</th>
                  <th>Language</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Score</th>
                  <th>Submitted</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(s => {
                  const { label, cls } = getSubmissionStatusBadge(s.status);
                  return (
                    <tr key={s.id}>
                      <td style={{ fontWeight: 600, color: 'var(--text)' }}>{s.problem?.title || '—'}</td>
                      <td style={{ color: 'var(--text3)', fontSize: '.82rem' }}>{s.contest?.title || '—'}</td>
                      <td><span className="badge badge-gray">{s.language}</span></td>
                      <td><span className={`badge ${cls}`}>{label}</span></td>
                      <td style={{ textAlign: 'right', fontFamily: "'JetBrains Mono',monospace", fontWeight: 700, color: s.status === 'ACCEPTED' ? '#22c55e' : 'var(--text4)' }}>{s.score}</td>
                      <td style={{ color: 'var(--text4)', fontSize: '.8rem' }}>{formatDateTime(s.submittedAt)}</td>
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
