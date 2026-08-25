import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Code2, PlusCircle, Edit2, Trash2 } from 'lucide-react';
import { problemService } from '../../services/problem.service';
import { Problem } from '../../types';
import { getDifficultyBadge, formatDate } from '../../utils/helpers';
import SearchBar from '../../components/ui/SearchBar';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import Modal from '../../components/ui/Modal';
import toast from 'react-hot-toast';

export default function ProblemBank() {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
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

  const filtered = search ? problems.filter(p => p.title.toLowerCase().includes(search.toLowerCase())) : problems;

  if (loading) return <LoadingSpinner />;

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Problem Bank</h1>
          <p className="text-slate-400 mt-1">{problems.length} problems</p>
        </div>
        <Link to="/organizer/problems/create" className="btn-primary text-sm flex items-center gap-2"><PlusCircle size={15} /> Create Problem</Link>
      </div>

      <SearchBar value={search} onChange={setSearch} placeholder="Search problems..." className="mb-4 max-w-sm" />

      {filtered.length === 0 ? (
        <EmptyState icon={Code2} title="No problems yet"
          description="Create your first problem to add to contests."
          action={<Link to="/organizer/problems/create" className="btn-primary text-sm">Create Problem</Link>} />
      ) : (
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Title</th><th>Difficulty</th><th>Tags</th><th>Max Score</th><th>Created</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.map(p => {
                const { label, cls } = getDifficultyBadge(p.difficulty);
                return (
                  <tr key={p.id}>
                    <td className="text-white font-medium">{p.title}</td>
                    <td><span className={`badge ${cls}`}>{label}</span></td>
                    <td>
                      <div className="flex flex-wrap gap-1">
                        {p.tags.slice(0, 3).map(t => <span key={t} className="badge badge-gray">{t}</span>)}
                        {p.tags.length > 3 && <span className="text-slate-500 text-xs">+{p.tags.length - 3}</span>}
                      </div>
                    </td>
                    <td className="font-mono">{p.maxScore}</td>
                    <td className="text-slate-400">{formatDate(p.createdAt)}</td>
                    <td>
                      <div className="flex gap-2">
                        <Link to={`/organizer/problems/${p.id}/edit`} className="btn-secondary text-xs py-1 px-2 flex items-center gap-1"><Edit2 size={12} /></Link>
                        <button onClick={() => setDeleteId(p.id)} className="btn-danger text-xs py-1 px-2 flex items-center gap-1"><Trash2 size={12} /></button>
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
        <p className="text-slate-300 text-sm mb-6">Are you sure? This will permanently delete the problem and all associated test cases.</p>
        <div className="flex gap-3">
          <button onClick={() => setDeleteId(null)} className="btn-secondary flex-1 justify-center">Cancel</button>
          <button onClick={handleDelete} disabled={deleting} className="btn-danger flex-1 justify-center">{deleting ? 'Deleting…' : 'Delete'}</button>
        </div>
      </Modal>
    </div>
  );
}
