import { useEffect, useState } from 'react';
import { ShieldAlert, CheckCircle, XCircle } from 'lucide-react';
import { adminService } from '../../services/admin.service';
import { Report } from '../../types';
import { formatDate } from '../../utils/helpers';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';
import Modal from '../../components/ui/Modal';
import toast from 'react-hot-toast';

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('OPEN');
  const [resolveModal, setResolveModal] = useState<Report | null>(null);
  const [resolveNote, setResolveNote] = useState('');

  const fetch = () => {
    setLoading(true);
    adminService.getReports({ status: statusFilter, limit: '50' })
      .then(d => setReports(d.reports))
      .catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { fetch(); }, [statusFilter]);

  const handleResolve = async (status: 'RESOLVED' | 'DISMISSED') => {
    if (!resolveModal) return;
    try {
      await adminService.resolveReport(resolveModal.id, status, resolveNote);
      setResolveModal(null);
      toast.success(`Report ${status.toLowerCase()}`);
      fetch();
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Reports</h1>
        <p className="text-slate-400 mt-1">Manage user, problem, and contest reports</p>
      </div>

      <div className="flex gap-1 mb-6 rounded-xl p-1 w-fit" style={{ background: 'var(--bg2)', border: '1px solid var(--border)' }}>
        {[['OPEN', 'Open'], ['RESOLVED', 'Resolved'], ['DISMISSED', 'Dismissed']].map(([v, l]) => (
          <button key={v} onClick={() => setStatusFilter(v)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${statusFilter === v ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}>{l}</button>
        ))}
      </div>

      {loading ? <LoadingSpinner /> : reports.length === 0 ? (
        <EmptyState icon={ShieldAlert} title="No reports" description={`No ${statusFilter.toLowerCase()} reports.`} />
      ) : (
        <div className="space-y-3">
          {reports.map(r => (
            <div key={r.id} className="card">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`badge ${r.type === 'USER' ? 'badge-red' : r.type === 'PROBLEM' ? 'badge-yellow' : 'badge-purple'}`}>{r.type}</span>
                    <span className={`badge ${r.status === 'OPEN' ? 'badge-yellow' : r.status === 'RESOLVED' ? 'badge-green' : 'badge-gray'}`}>{r.status}</span>
                  </div>
                  <p className="text-white text-sm font-medium">{r.reason}</p>
                  <p className="text-slate-400 text-xs mt-1">
                    Reported by {r.reportedBy?.name}
                    {r.reportedUser && ` · Against: ${r.reportedUser.name}`}
                    {' · '}{formatDate(r.createdAt)}
                  </p>
                  {r.resolvedNote && <p className="text-slate-500 text-xs mt-2 italic">Note: {r.resolvedNote}</p>}
                </div>
                {r.status === 'OPEN' && (
                  <button onClick={() => { setResolveModal(r); setResolveNote(''); }}
                    className="btn-secondary text-xs py-1.5 flex items-center gap-1.5 flex-shrink-0">
                    <ShieldAlert size={13} /> Review
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={!!resolveModal} onClose={() => setResolveModal(null)} title="Resolve Report" size="sm">
        <p className="text-slate-300 text-sm mb-3">Resolution note (optional)</p>
        <textarea value={resolveNote} onChange={e => setResolveNote(e.target.value)} className="input resize-none mb-4" rows={3} placeholder="Action taken..." />
        <div className="flex gap-3">
          <button onClick={() => handleResolve('DISMISSED')} className="btn-secondary flex-1 justify-center flex items-center gap-1.5"><XCircle size={14} /> Dismiss</button>
          <button onClick={() => handleResolve('RESOLVED')} className="btn-primary flex-1 justify-center flex items-center gap-1.5"><CheckCircle size={14} /> Resolve</button>
        </div>
      </Modal>
    </div>
  );
}
