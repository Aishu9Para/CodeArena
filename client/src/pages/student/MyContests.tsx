import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, ChevronRight, Calendar } from 'lucide-react';
import { contestService } from '../../services/contest.service';
import { Registration } from '../../types';
import { getContestStatusBadge, formatDateTime, formatDuration } from '../../utils/helpers';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';

const TABS = ['all', 'upcoming', 'running', 'completed'] as const;

export default function MyContests() {
  const [regs, setRegs] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<typeof TABS[number]>('all');

  useEffect(() => {
    contestService.getMyContests()
      .then(setRegs)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const now = Date.now();
  const filtered = regs.filter(r => {
    if (!r.contest) return false;
    const start = new Date(r.contest.startTime).getTime();
    const end = new Date(r.contest.endTime).getTime();
    if (tab === 'upcoming') return now < start;
    if (tab === 'running') return now >= start && now <= end;
    if (tab === 'completed') return now > end;
    return true;
  });

  if (loading) return <LoadingSpinner />;

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">My Contests</h1>
        <p className="text-slate-400 mt-1">All contests you're registered for</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-[#1e293b] rounded-xl p-1 w-fit">
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${tab === t ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}>
            {t}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Trophy} title="No contests found"
          description={tab === 'all' ? "You haven't registered for any contests yet." : `No ${tab} contests.`}
          action={<Link to="/contests" className="btn-primary text-sm">Browse Contests</Link>} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(r => {
            const { label, cls } = getContestStatusBadge(r.contest!.status);
            const isLive = Date.now() >= new Date(r.contest!.startTime).getTime() && Date.now() <= new Date(r.contest!.endTime).getTime();
            return (
              <div key={r.id} className="card">
                <div className="flex items-start justify-between mb-3">
                  <span className={`badge ${cls}`}>{label}</span>
                  {isLive && <span className="flex items-center gap-1 text-green-400 text-xs"><span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />Live</span>}
                </div>
                <h3 className="text-white font-semibold mb-1">{r.contest?.title}</h3>
                <div className="space-y-1.5 text-xs text-slate-400 mb-4">
                  <div className="flex items-center gap-2"><Calendar size={12} />{formatDateTime(r.contest!.startTime)}</div>
                  <div className="flex items-center gap-2"><Trophy size={12} />{formatDuration(r.contest!.duration)}</div>
                </div>
                <div className="flex gap-2">
                  {isLive
                    ? <Link to={`/contests/${r.contestId}/workspace`} className="btn-primary text-xs py-1.5 flex-1 justify-center">Enter <ChevronRight size={12} /></Link>
                    : <Link to={`/contests/${r.contestId}`} className="btn-secondary text-xs py-1.5 flex-1 justify-center">View Details</Link>
                  }
                  {Date.now() > new Date(r.contest!.endTime).getTime() && (
                    <Link to={`/leaderboard/${r.contestId}`} className="btn-secondary text-xs py-1.5 px-3">Results</Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
