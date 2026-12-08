import { useEffect, useState } from 'react';
import { Trophy, CheckCircle, XCircle, Trash2 } from 'lucide-react';
import { contestService } from '../../services/contest.service';
import { Contest } from '../../types';
import { getContestStatusBadge, formatDateTime } from '../../utils/helpers';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import Modal from '../../components/ui/Modal';
import EmptyState from '../../components/ui/EmptyState';
import toast from 'react-hot-toast';

export default function ContestApproval() {
  const [contests, setContests] = useState<Contest[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('PENDING_APPROVAL');
  const [rejectModal, setRejectModal] = useState<Contest | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [deleteModal, setDeleteModal] = useState<Contest | null>(null);

  const fetch = () => {
    setLoading(true);
    contestService.getAllAdmin({ status: statusFilter, limit: '50' })
      .then(d => setContests(d.contests))
      .catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { fetch(); }, [statusFilter]);

  const handleApprove = async (id: string) => {
    try {
      await contestService.approve(id);
      toast.success('Contest approved!');
      fetch();
    } catch { toast.error('Failed'); }
  };

  const handleReject = async () => {
    if (!rejectModal) return;
    try {
      await contestService.reject(rejectModal.id, rejectReason);
      setRejectModal(null);
      toast.success('Contest rejected');
      fetch();
    } catch { toast.error('Failed'); }
  };

  const handleDelete = async () => {
    if (!deleteModal) return;
    try {
      await contestService.delete(deleteModal.id);
      setDeleteModal(null);
      toast.success('Contest deleted');
      fetch();
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Contest Approval</h1>
        <p className="text-slate-400 mt-1">Review and approve contest submissions</p>
      </div>

      <div className="flex gap-1 mb-6 rounded-xl p-1 w-fit" style={{ background: 'var(--bg2)', border: '1px solid var(--border)' }}>
        {[['PENDING_APPROVAL', 'Pending'], ['APPROVED', 'Approved'], ['REJECTED', 'Rejected'], ['', 'All']].map(([v, l]) => (
          <button key={v} onClick={() => setStatusFilter(v)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${statusFilter === v ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}>{l}</button>
        ))}
      </div>

      {loading ? <LoadingSpinner /> : contests.length === 0 ? (
        <EmptyState icon={Trophy} title="No contests found" description="No contests match the current filter." />
      ) : (
        <div className="space-y-3">
          {contests.map(c => {
            const { label, cls } = getContestStatusBadge(c.status);
            return (
              <div key={c.id} className="card">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-white font-semibold truncate">{c.title}</h3>
                      <span className={`badge ${cls} flex-shrink-0`}>{label}</span>
                    </div>
                    <p className="text-slate-400 text-sm">by {c.organizer?.name}</p>
                    <p className="text-slate-500 text-xs mt-1">{formatDateTime(c.startTime)} · {c._count?.registrations} registered</p>
                    <p className="text-slate-400 text-sm mt-2 line-clamp-2">{c.description}</p>
                  </div>
                  <div className="flex flex-col gap-2 flex-shrink-0">
                    {c.status === 'PENDING_APPROVAL' && (
                      <>
                        <button onClick={() => handleApprove(c.id)} className="flex items-center gap-1.5 text-green-400 hover:text-green-300 text-sm bg-green-500/10 hover:bg-green-500/20 px-3 py-1.5 rounded-lg transition-colors">
                          <CheckCircle size={14} /> Approve
                        </button>
                        <button onClick={() => { setRejectModal(c); setRejectReason(''); }} className="flex items-center gap-1.5 text-red-400 hover:text-red-300 text-sm bg-red-500/10 hover:bg-red-500/20 px-3 py-1.5 rounded-lg transition-colors">
                          <XCircle size={14} /> Reject
                        </button>
                      </>
                    )}
                    <button onClick={() => setDeleteModal(c)} className="flex items-center gap-1.5 text-slate-400 hover:text-red-400 text-sm hover:bg-red-500/10 px-3 py-1.5 rounded-lg transition-colors">
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal isOpen={!!rejectModal} onClose={() => setRejectModal(null)} title="Reject Contest" size="sm">
        <p className="text-slate-300 text-sm mb-3">Reason for rejection (optional)</p>
        <textarea value={rejectReason} onChange={e => setRejectReason(e.target.value)} className="input resize-none mb-4" rows={3} placeholder="e.g. Incomplete description..." />
        <div className="flex gap-3">
          <button onClick={() => setRejectModal(null)} className="btn-secondary flex-1 justify-center">Cancel</button>
          <button onClick={handleReject} className="btn-danger flex-1 justify-center">Reject</button>
        </div>
      </Modal>

      <Modal isOpen={!!deleteModal} onClose={() => setDeleteModal(null)} title="Delete Contest" size="sm">
        <p className="text-slate-300 text-sm mb-6">Delete <strong className="text-white">{deleteModal?.title}</strong>? This cannot be undone.</p>
        <div className="flex gap-3">
          <button onClick={() => setDeleteModal(null)} className="btn-secondary flex-1 justify-center">Cancel</button>
          <button onClick={handleDelete} className="btn-danger flex-1 justify-center">Delete</button>
        </div>
      </Modal>
    </div>
  );
}
