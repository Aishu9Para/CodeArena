import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Trophy, RefreshCw } from 'lucide-react';
import { leaderboardService } from '../../services/leaderboard.service';
import { useAuth } from '../../context/AuthContext';
import LeaderboardTable from '../../components/leaderboard/LeaderboardTable';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { LeaderboardEntry, Contest } from '../../types';
import { getContestStatusBadge } from '../../utils/helpers';

import { LeaderboardSkeleton } from '../../components/ui/PageSkeletons';

export default function LeaderboardPage() {
  const { contestId } = useParams<{ contestId: string }>();
  const { user } = useAuth();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [contest, setContest] = useState<Pick<Contest, 'id' | 'title' | 'status'> | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    if (!contestId) return;
    try {
      const data = await leaderboardService.get(contestId);
      setEntries(data.leaderboard);
      setContest(data.contest);
    } catch { } finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { fetchData(); }, [contestId]);
  useEffect(() => {
    if (contest?.status !== 'RUNNING') return;
    const id = setInterval(() => { setRefreshing(true); fetchData(); }, 30000);
    return () => clearInterval(id);
  }, [contest?.status]);

  if (loading) return <LeaderboardSkeleton />;

  const myEntry = entries.find(e => e.userId === user?.id);
  const { label, cls } = contest ? getContestStatusBadge(contest.status) : { label: '', cls: '' };
  const top3 = entries.slice(0, 3);

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl font-bold text-white">{contest?.title || 'Leaderboard'}</h1>
            {contest && <span className={`badge ${cls}`}>{label}</span>}
          </div>
          <p className="text-[#64748B] text-sm">{entries.length} participants</p>
        </div>
        <button onClick={() => { setRefreshing(true); fetchData(); }}
          className="btn-secondary text-sm flex items-center gap-2">
          <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {/* My rank */}
      {myEntry && (
        <div className="relative overflow-hidden rounded-2xl p-5 mb-6"
          style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.1))', border: '1px solid rgba(99,102,241,0.35)' }}>
          <div className="absolute inset-0 pointer-events-none"
            style={{ background: 'radial-gradient(ellipse at 0% 0%, rgba(99,102,241,0.2) 0%, transparent 60%)' }} />
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-white font-black text-xl"
                style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)', boxShadow: '0 4px 16px rgba(99,102,241,0.4)' }}>
                #{myEntry.rank}
              </div>
              <div>
                <p className="text-white font-bold">Your Position</p>
                <p className="text-[#64748B] text-sm">out of {entries.length} participants</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-3xl font-black text-[#a5b4fc]">{myEntry.score}</p>
              <p className="text-[#64748B] text-xs">points</p>
            </div>
          </div>
        </div>
      )}

      {/* Podium */}
      {top3.length >= 3 && (
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[top3[1], top3[0], top3[2]].map((e, i) => (
            <div key={e.userId}
              className="card text-center relative overflow-hidden"
              style={i === 1 ? { border: '1px solid rgba(245,158,11,0.4)', boxShadow: '0 0 20px rgba(245,158,11,0.15)' } : {}}>
              {i === 1 && (
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#F59E0B] to-transparent" />
              )}
              <div className="text-3xl mb-2">{i === 1 ? '🥇' : i === 0 ? '🥈' : '🥉'}</div>
              <p className="text-white font-semibold text-sm truncate">{e.name}</p>
              <p className="text-[#64748B] text-xs mt-0.5">{e.score} pts</p>
            </div>
          ))}
        </div>
      )}

      <LeaderboardTable entries={entries} highlightUserId={user?.id} />

      {entries.length === 0 && (
        <div className="card text-center py-14">
          <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center"
            style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)' }}>
            <Trophy size={28} className="text-[#F59E0B]" />
          </div>
          <p className="text-white font-semibold mb-1">No entries yet</p>
          <p className="text-[#475569] text-sm">Be the first to submit a solution!</p>
        </div>
      )}
    </div>
  );
}
