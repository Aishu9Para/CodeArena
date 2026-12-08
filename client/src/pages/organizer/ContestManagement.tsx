import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Users, Code2, Megaphone, Trophy, Download, PlusCircle, Trash2, Edit2 } from 'lucide-react';
import { contestService } from '../../services/contest.service';
import { adminService } from '../../services/admin.service';
import { certificateService } from '../../services/certificate.service';
import { Contest, Problem, Announcement } from '../../types';
import { formatDateTime, exportToCSV } from '../../utils/helpers';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import Modal from '../../components/ui/Modal';
import { problemService } from '../../services/problem.service';
import toast from 'react-hot-toast';

type Tab = 'participants' | 'problems' | 'announcements' | 'results';

export default function ContestManagement() {
  const { id } = useParams<{ id: string }>();
  const [contest, setContest] = useState<Contest | null>(null);
  const [tab, setTab] = useState<Tab>('participants');
  const [participants, setParticipants] = useState<{ user: { id: string; name: string; email: string; college: string | null } }[]>([]);
  const [myProblems, setMyProblems] = useState<Problem[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [annModal, setAnnModal] = useState(false);
  const [annForm, setAnnForm] = useState({ title: '', content: '' });
  const [addProbModal, setAddProbModal] = useState(false);
  const [selectedProbId, setSelectedProbId] = useState('');

  useEffect(() => {
    if (!id) return;
    Promise.all([
      contestService.get(id),
      contestService.getParticipants(id),
      problemService.getMyProblems(),
    ]).then(([c, p, mp]) => {
      setContest(c);
      setParticipants(p);
      setMyProblems(mp);
      setAnnouncements(c.announcements || []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  const downloadCSV = () => {
    if (!participants.length) return;
    exportToCSV(
      ['Name', 'Email', 'College'],
      participants.map(p => [p.user.name, p.user.email, p.user.college || '']),
      `${contest?.title || 'contest'}_participants.csv`
    );
  };

  const createAnn = async () => {
    if (!id || !annForm.title || !annForm.content) return;
    try {
      const ann = await import('../../services/api').then(m => m.default.post(`/announcements/contest/${id}`, annForm));
      setAnnouncements(a => [ann.data.data, ...a]);
      setAnnModal(false);
      setAnnForm({ title: '', content: '' });
      toast.success('Announcement posted');
    } catch { toast.error('Failed'); }
  };

  const deleteAnn = async (annId: string) => {
    try {
      await import('../../services/api').then(m => m.default.delete(`/announcements/${annId}`));
      setAnnouncements(a => a.filter(an => an.id !== annId));
      toast.success('Deleted');
    } catch { toast.error('Failed'); }
  };

  const addProblem = async () => {
    if (!id || !selectedProbId) return;
    try {
      await contestService.addProblem(id, selectedProbId, contest?.problems?.length || 0, 100);
      const fresh = await contestService.get(id);
      setContest(fresh);
      setAddProbModal(false);
      toast.success('Problem added');
    } catch { toast.error('Failed to add'); }
  };

  const removeProblem = async (problemId: string) => {
    if (!id) return;
    try {
      await contestService.removeProblem(id, problemId);
      const fresh = await contestService.get(id);
      setContest(fresh);
      toast.success('Removed');
    } catch { toast.error('Failed'); }
  };

  const declareResults = async () => {
    if (!id) return;
    try {
      await adminService.declareResults(id);
      toast.success('Results declared!');
      const fresh = await contestService.get(id);
      setContest(fresh);
    } catch { toast.error('Failed'); }
  };

  const generateCerts = async () => {
    if (!id) return;
    try {
      await certificateService.generate(id);
      toast.success('Certificates generated!');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed';
      toast.error(msg);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!contest) return null;

  const tabs: { key: Tab; label: string; icon: typeof Users }[] = [
    { key: 'participants', label: 'Participants', icon: Users },
    { key: 'problems', label: 'Problems', icon: Code2 },
    { key: 'announcements', label: 'Announcements', icon: Megaphone },
    { key: 'results', label: 'Results', icon: Trophy },
  ];

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">{contest.title}</h1>
          <p className="text-slate-400 text-sm mt-1">{formatDateTime(contest.startTime)}</p>
        </div>
        <Link to={`/organizer/contests/${id}/edit`} className="btn-secondary text-sm flex items-center gap-2"><Edit2 size={14} /> Edit</Link>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 rounded-xl p-1 w-fit" style={{ background: 'var(--bg2)', border: '1px solid var(--border)' }}>
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${tab === t.key ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}>
            <t.icon size={14} />{t.label}
          </button>
        ))}
      </div>

      {/* Participants */}
      {tab === 'participants' && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <p className="text-slate-400 text-sm">{participants.length} registered</p>
            <button onClick={downloadCSV} className="btn-secondary text-sm flex items-center gap-2"><Download size={14} /> Export CSV</button>
          </div>
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Name</th><th>Email</th><th>College</th></tr></thead>
              <tbody>
                {participants.map((p, i) => (
                  <tr key={i}>
                    <td className="text-white font-medium">{p.user.name}</td>
                    <td className="text-slate-400">{p.user.email}</td>
                    <td className="text-slate-400">{p.user.college || '—'}</td>
                  </tr>
                ))}
                {!participants.length && <tr><td colSpan={3} className="text-center text-slate-500 py-8">No participants yet</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Problems */}
      {tab === 'problems' && (
        <div>
          <div className="flex justify-between mb-4">
            <p className="text-slate-400 text-sm">{contest.problems?.length || 0} problems</p>
            <button onClick={() => setAddProbModal(true)} className="btn-primary text-sm flex items-center gap-2"><PlusCircle size={14} /> Add Problem</button>
          </div>
          <div className="space-y-2">
            {contest.problems?.map((cp, i) => (
              <div key={cp.id} className="card flex items-center gap-4">
                <span className="text-slate-400 font-mono w-6">{String.fromCharCode(65 + i)}</span>
                <span className="text-white flex-1">{cp.problem.title}</span>
                <span className="text-slate-400 text-sm">{cp.maxScore}pts</span>
                <button onClick={() => removeProblem(cp.problemId)} className="text-red-400 hover:text-red-300 p-1 transition-colors"><Trash2 size={15} /></button>
              </div>
            ))}
            {!contest.problems?.length && <p className="text-slate-500 text-sm text-center py-6">No problems added</p>}
          </div>
        </div>
      )}

      {/* Announcements */}
      {tab === 'announcements' && (
        <div>
          <div className="flex justify-between mb-4">
            <p className="text-slate-400 text-sm">{announcements.length} announcements</p>
            <button onClick={() => setAnnModal(true)} className="btn-primary text-sm flex items-center gap-2"><PlusCircle size={14} /> New Announcement</button>
          </div>
          <div className="space-y-3">
            {announcements.map(a => (
              <div key={a.id} className="card flex items-start gap-4">
                <div className="flex-1">
                  <p className="text-white font-semibold">{a.title}</p>
                  <p className="text-slate-300 text-sm mt-1">{a.content}</p>
                  <p className="text-slate-500 text-xs mt-2">{formatDateTime(a.createdAt)}</p>
                </div>
                <button onClick={() => deleteAnn(a.id)} className="text-red-400 hover:text-red-300 p-1 transition-colors flex-shrink-0"><Trash2 size={15} /></button>
              </div>
            ))}
            {!announcements.length && <p className="text-slate-500 text-sm text-center py-6">No announcements yet</p>}
          </div>
        </div>
      )}

      {/* Results */}
      {tab === 'results' && (
        <div className="card max-w-md">
          <h2 className="text-white font-semibold mb-4">Contest Results</h2>
          <p className="text-slate-400 text-sm mb-6">Declare the contest as completed and generate certificates for all participants.</p>
          <div className="space-y-3">
            <button onClick={declareResults} disabled={contest.status === 'COMPLETED'} className="btn-primary w-full justify-center py-3 disabled:opacity-50">
              <Trophy size={16} /> {contest.status === 'COMPLETED' ? 'Results Declared' : 'Declare Results'}
            </button>
            <button onClick={generateCerts} disabled={contest.status !== 'COMPLETED'} className="btn-secondary w-full justify-center py-3 disabled:opacity-50">
              Generate Certificates
            </button>
            <Link to={`/leaderboard/${id}`} className="btn-secondary w-full justify-center py-3 text-sm flex items-center gap-2">
              <Trophy size={14} /> View Leaderboard
            </Link>
          </div>
        </div>
      )}

      {/* Add Problem Modal */}
      <Modal isOpen={addProbModal} onClose={() => setAddProbModal(false)} title="Add Problem to Contest" size="sm">
        <div className="space-y-4">
          <select value={selectedProbId} onChange={e => setSelectedProbId(e.target.value)} className="input">
            <option value="">Select a problem</option>
            {myProblems.filter(p => !contest.problems?.some(cp => cp.problemId === p.id)).map(p => (
              <option key={p.id} value={p.id}>{p.title} ({p.difficulty})</option>
            ))}
          </select>
          <div className="flex gap-3">
            <button onClick={() => setAddProbModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button onClick={addProblem} disabled={!selectedProbId} className="btn-primary flex-1 justify-center">Add Problem</button>
          </div>
        </div>
      </Modal>

      {/* Announcement Modal */}
      <Modal isOpen={annModal} onClose={() => setAnnModal(false)} title="New Announcement">
        <div className="space-y-4">
          <div>
            <label className="block text-slate-300 text-sm mb-1.5">Title</label>
            <input value={annForm.title} onChange={e => setAnnForm(f => ({ ...f, title: e.target.value }))} className="input" placeholder="Contest extended by 10 minutes" />
          </div>
          <div>
            <label className="block text-slate-300 text-sm mb-1.5">Content</label>
            <textarea value={annForm.content} onChange={e => setAnnForm(f => ({ ...f, content: e.target.value }))} className="input resize-none" rows={4} />
          </div>
          <div className="flex gap-3">
            <button onClick={() => setAnnModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button onClick={createAnn} disabled={!annForm.title || !annForm.content} className="btn-primary flex-1 justify-center">Post</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
