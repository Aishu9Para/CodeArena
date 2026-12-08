import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Code2, PlusCircle, Edit2, Trash2 } from 'lucide-react';
import { problemService } from '../../services/problem.service';
import { Problem } from '../../types';
import { getDifficultyBadge, formatDate } from '../../utils/helpers';
import SearchBar from '../../components/ui/SearchBar';
import { EmptyProblems } from '../../components/ui/EmptyStates';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import Modal from '../../components/ui/Modal';
import toast from 'react-hot-toast';

export default function ProblemBank() {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    problemService.getMyProblems()
      .then(setProblems).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await problemService.delete(deleteId);
      setProblems(ps => ps.filter(p => p.id !== deleteId));
      setDeleteId(null);
      toast.success('Problem deleted');
    } catch { toast.error('Failed to delete'); }
    finally { setDeleting(false); }
  };

  const filtered = search
    ? problems.filter(p => p.title.toLowerCase().includes(search.toLowerCase()))
    : problems;

  if (loading) return <LoadingSpinner />;

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: '1.6rem', letterSpacing: '-.03em', marginBottom: 4 }}>
            Problem Bank
          </h1>
          <p style={{ color: 'var(--text4)', fontSize: '.9rem' }}>{problems.length} problems</p>
        </div>
        <Link to="/organizer/problems/create" className="btn btn-primary" style={{ gap: 7 }}>
          <PlusCircle size={15} /> Create Problem
        </Link>
      </div>

      <SearchBar value={search} onChange={setSearch} placeholder="Search problems…" className="max-w-sm mb-6" />

      {filtered.length === 0 ? (
        <EmptyProblems isOrganizer />
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Title</th><th>Difficulty</th><th>Tags</th><th style={{ textAlign: 'right' }}>Max Score</th><th>Created</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => {
                const { label, cls } = getDifficultyBadge(p.difficulty);
                return (
                  <tr key={p.id}>
                    <td style={{ color: 'var(--text)', fontWeight: 600 }}>{p.title}</td>
                    <td><span className={`badge ${cls}`}>{label}</span></td>
                    <td>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                        {p.tags.slice(0, 3).map(t => <span key={t} className="badge badge-gray">{t}</span>)}
                        {p.tags.length > 3 && <span style={{ color: 'var(--text4)', fontSize: '.75rem' }}>+{p.tags.length - 3}</span>}
                      </div>
                    </td>
                    <td style={{ textAlign: 'right', fontFamily: "'JetBrains Mono',monospace", color: 'var(--text2)' }}>{p.maxScore}</td>
                    <td style={{ color: 'var(--text4)', fontSize: '.82rem' }}>{formatDate(p.createdAt)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <Link to={`/organizer/problems/${p.id}/edit`}
                          style={{ width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 8, color: '#6366f1', textDecoration: 'none', transition: 'background .15s' }}
                          onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(99,102,241,.1)'}
                          onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'none'}>
                          <Edit2 size={14} />
                        </Link>
                        <button onClick={() => setDeleteId(p.id)}
                          style={{ width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 8, background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', transition: 'background .15s' }}
                          onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(239,68,68,.1)'}
                          onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'none'}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Problem" size="sm">
        <p style={{ color: 'var(--text2)', fontSize: '.9rem', marginBottom: 8 }}>Are you sure?</p>
        <p style={{ color: 'var(--text4)', fontSize: '.8rem', marginBottom: 24 }}>
          This will permanently delete the problem and all its test cases.
        </p>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={() => setDeleteId(null)} className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
          <button onClick={handleDelete} disabled={deleting} className="btn btn-danger" style={{ flex: 1, justifyContent: 'center' }}>
            {deleting ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
