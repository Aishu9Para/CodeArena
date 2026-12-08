import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Calendar, Clock, Users, Trophy, Lock, ChevronRight, BookOpen, Megaphone } from 'lucide-react';
import { Contest } from '../../types';
import { contestService } from '../../services/contest.service';
import { useAuth } from '../../context/AuthContext';
import { getContestStatusBadge, getDifficultyBadge, formatDateTime, formatDuration } from '../../utils/helpers';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import Modal from '../../components/ui/Modal';
import toast from 'react-hot-toast';

export default function ContestDetail() {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [contest, setContest] = useState<Contest | null>(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const [pwModal, setPwModal] = useState(false);
  const [pwInput, setPwInput] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'problems' | 'announcements'>('overview');

  useEffect(() => {
    if (!id) return;
    contestService.get(id)
      .then(c => setContest(c))
      .catch(() => navigate('/contests'))
      .finally(() => setLoading(false));

    if (isAuthenticated) {
      contestService.getMyContests()
        .then(regs => setIsRegistered(regs.some((r: { contestId: string }) => r.contestId === id)))
        .catch(() => {});
    }
  }, [id, isAuthenticated, navigate]);

  const handleRegister = async (password?: string) => {
    if (!isAuthenticated) { navigate('/login'); return; }
    setRegistering(true);
    try {
      await contestService.register(id!, password);
      setIsRegistered(true);
      setPwModal(false);
      toast.success('Registered successfully!');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Registration failed';
      toast.error(msg);
    } finally { setRegistering(false); }
  };

  if (loading) return <LoadingSpinner fullPage />;
  if (!contest) return null;

  const { label, cls } = getContestStatusBadge(contest.status);
  const canEnter = isRegistered && (contest.status === 'RUNNING' || contest.status === 'APPROVED');

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Banner */}
      <div className="relative h-56 md:h-72 rounded-2xl overflow-hidden mb-6 bg-gradient-to-br from-blue-900/50 to-purple-900/50">
        {contest.bannerUrl
          ? <img src={contest.bannerUrl} alt={contest.title} className="w-full h-full object-cover" />
          : <div className="w-full h-full flex items-center justify-center"><Trophy size={64} className="text-white/20" /></div>
        }
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
        <div className="absolute bottom-0 left-0 p-6">
          <span className={`badge ${cls} mb-2`}>{label}</span>
          <h1 className="text-2xl md:text-3xl font-bold text-white">{contest.title}</h1>
          <p className="text-slate-300 text-sm mt-1">by {contest.organizer.name}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main */}
        <div className="lg:col-span-2">
          {/* Tabs */}
          <div className="flex gap-1 mb-6 rounded-xl p-1" style={{ background: 'var(--bg2)', border: '1px solid var(--border)' }}>
            {(['overview', 'problems', 'announcements'] as const).map(t => (
              <button key={t} onClick={() => setActiveTab(t)}
                className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium capitalize transition-colors ${activeTab === t ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}>
                {t}
              </button>
            ))}
          </div>

          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="card">
                <h2 className="text-white font-semibold mb-3 flex items-center gap-2"><BookOpen size={16} /> About</h2>
                <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">{contest.description}</p>
              </div>
              {contest.rules && (
                <div className="card">
                  <h2 className="text-white font-semibold mb-3">Rules</h2>
                  <pre className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap font-sans">{contest.rules}</pre>
                </div>
              )}
              {contest.prize && (
                <div className="card">
                  <h2 className="text-white font-semibold mb-3 flex items-center gap-2"><Trophy size={16} className="text-yellow-400" /> Prizes</h2>
                  <p className="text-slate-300 text-sm">{contest.prize}</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'problems' && (
            <div className="card">
              <h2 className="text-white font-semibold mb-4">Problems ({contest.problems?.length ?? 0})</h2>
              {isRegistered ? (
                <div className="space-y-2">
                  {contest.problems?.map((cp, i) => {
                    const { label: dl, cls: dc } = getDifficultyBadge(cp.problem.difficulty);
                    return (
                      <Link key={cp.id} to={`/contests/${id}/problems/${cp.problemId}`}
                        className="flex items-center gap-3 p-3 rounded-xl bg-[#0f172a] hover:bg-slate-800 transition-colors">
                        <span className="text-slate-500 font-mono text-sm w-6">{String.fromCharCode(65 + i)}.</span>
                        <span className="text-white text-sm flex-1 font-medium">{cp.problem.title}</span>
                        <span className={`badge ${dc}`}>{dl}</span>
                        <span className="text-slate-500 text-xs">{cp.maxScore}pts</span>
                        <ChevronRight size={14} className="text-slate-500" />
                      </Link>
                    );
                  })}
                  {(!contest.problems || contest.problems.length === 0) && <p className="text-slate-500 text-sm">Problems will be visible when the contest starts.</p>}
                </div>
              ) : (
                <p className="text-slate-400 text-sm">Register for this contest to view problems.</p>
              )}
            </div>
          )}

          {activeTab === 'announcements' && (
            <div className="space-y-3">
              {contest.announcements?.length ? contest.announcements.map(a => (
                <div key={a.id} className="card">
                  <div className="flex items-center gap-2 mb-2">
                    <Megaphone size={14} className="text-blue-400" />
                    <h3 className="text-white font-medium text-sm">{a.title}</h3>
                  </div>
                  <p className="text-slate-400 text-sm">{a.content}</p>
                </div>
              )) : <div className="card text-center text-slate-500 text-sm py-8">No announcements yet</div>}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Action card */}
          <div className="card">
            {canEnter ? (
              <Link to={`/contests/${id}/workspace`} className="btn-primary w-full justify-center py-3 text-base mb-4">
                Enter Workspace <ChevronRight size={16} />
              </Link>
            ) : isRegistered ? (
              <div className="py-3 px-4 rounded-xl bg-green-500/10 border border-green-500/30 text-green-400 text-sm text-center mb-4">
                ✓ Registered — contest not active yet
              </div>
            ) : (
              <button
                onClick={() => contest.visibility === 'PRIVATE' ? setPwModal(true) : handleRegister()}
                disabled={registering || contest.status === 'COMPLETED' || new Date() > new Date(contest.registrationDeadline)}
                className="btn-primary w-full justify-center py-3 text-base mb-4 disabled:opacity-50"
              >
                {contest.visibility === 'PRIVATE' && <Lock size={16} />}
                {registering ? 'Registering...' : 'Register Now'}
              </button>
            )}

            <div className="space-y-3 text-sm">
              {[
                { icon: Calendar, label: 'Start', value: formatDateTime(contest.startTime) },
                { icon: Calendar, label: 'End', value: formatDateTime(contest.endTime) },
                { icon: Clock, label: 'Duration', value: formatDuration(contest.duration) },
                { icon: Calendar, label: 'Deadline', value: formatDateTime(contest.registrationDeadline) },
                { icon: Users, label: 'Registered', value: `${contest._count?.registrations ?? 0} participants` },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-start gap-3">
                  <Icon size={15} className="text-slate-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-slate-500 text-xs">{label}</p>
                    <p className="text-slate-300">{value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Organizer */}
          <div className="card">
            <p className="text-slate-500 text-xs mb-2">Organized by</p>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white text-xs font-bold">
                {contest.organizer.name[0]}
              </div>
              <div>
                <p className="text-white text-sm font-medium">{contest.organizer.name}</p>
                {contest.organizer.college && <p className="text-slate-500 text-xs">{contest.organizer.college}</p>}
              </div>
            </div>
          </div>

          {user?.role === 'STUDENT' && isRegistered && (
            <Link to={`/leaderboard/${id}`} className="btn-secondary w-full justify-center text-sm">View Leaderboard</Link>
          )}
        </div>
      </div>

      {/* Private password modal */}
      <Modal isOpen={pwModal} onClose={() => setPwModal(false)} title="Enter Contest Password" size="sm">
        <div className="space-y-4">
          <input type="password" value={pwInput} onChange={e => setPwInput(e.target.value)}
            placeholder="Contest password" className="input" autoFocus
            onKeyDown={e => e.key === 'Enter' && handleRegister(pwInput)} />
          <div className="flex gap-3">
            <button onClick={() => setPwModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button onClick={() => handleRegister(pwInput)} disabled={registering || !pwInput} className="btn-primary flex-1 justify-center">
              {registering ? 'Joining...' : 'Join Contest'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
