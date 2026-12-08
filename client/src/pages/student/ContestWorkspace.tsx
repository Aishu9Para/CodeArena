import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { BookOpen, Megaphone, Trophy, Shield, ChevronRight, Clock, Zap } from 'lucide-react';
import { Contest, Announcement } from '../../types';
import { contestService } from '../../services/contest.service';
import { getDifficultyBadge, formatDuration } from '../../utils/helpers';
import { useContestTimer } from '../../hooks/useContestTimer';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

function Timer({ endTime }: { endTime: string }) {
  const timer = useContestTimer(endTime);
  const urgent = !timer.isExpired && timer.hours === 0 && timer.minutes < 30;
  return (
    <div className={`flex items-center gap-2 text-sm font-mono font-bold ${
      timer.isExpired ? 'text-[#EF4444]' : urgent ? 'text-[#F59E0B]' : 'text-[#22C55E]'
    }`}>
      <Clock size={13} />
      <span>{timer.isExpired ? 'Contest Ended' : timer.formatted}</span>
      {!timer.isExpired && !urgent && (
        <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E] animate-live" />
      )}
    </div>
  );
}

type SidebarTab = 'problems' | 'announcements' | 'leaderboard' | 'rules';

export default function ContestWorkspace() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [contest, setContest] = useState<Contest | null>(null);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [sideTab, setSideTab] = useState<SidebarTab>('problems');

  useEffect(() => {
    if (!id) return;
    contestService.get(id)
      .then(c => { setContest(c); setAnnouncements(c.announcements || []); })
      .catch(() => navigate('/my-contests'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  if (loading) return <LoadingSpinner fullPage text="Loading workspace..." />;
  if (!contest) return null;

  const tabs: { key: SidebarTab; icon: typeof BookOpen; label: string }[] = [
    { key: 'problems', icon: BookOpen, label: 'Problems' },
    { key: 'announcements', icon: Megaphone, label: 'Announcements' },
    { key: 'leaderboard', icon: Trophy, label: 'Leaderboard' },
    { key: 'rules', icon: Shield, label: 'Rules' },
  ];

  return (
    <div className="flex flex-col lg:flex-row gap-4 animate-fade-in" style={{ height: 'calc(100vh - 5.5rem)', minHeight: 0 }}>
      {/* Sidebar */}
      <div className="w-full lg:w-72 flex-shrink-0 flex flex-col overflow-hidden"
        style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '20px' }}>
        {/* Contest header */}
        <div className="p-4 border-b" style={{ borderColor: 'rgba(99,102,241,0.12)' }}>
          <p className="font-bold text-sm truncate mb-1.5" style={{ color: 'var(--text)' }}>{contest.title}</p>
          <Timer endTime={contest.endTime} />
        </div>

        {/* Tab icons */}
        <div className="flex border-b" style={{ borderColor: 'rgba(99,102,241,0.12)' }}>
          {tabs.map(t => (
            <button key={t.key} onClick={() => setSideTab(t.key)} title={t.label}
              className={`flex-1 py-3 flex items-center justify-center transition-all duration-200 ${
                sideTab === t.key
                  ? 'text-[#a5b4fc]'
                  : 'text-[#475569] hover:text-[#94A3B8]'
              }`}
              style={sideTab === t.key ? { borderBottom: '2px solid #6366F1', background: 'rgba(99,102,241,0.08)' } : {}}>
              <t.icon size={15} />
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="flex-1 overflow-y-auto p-3">
          {sideTab === 'problems' && (
            <div className="space-y-1.5">
              {contest.problems?.map((cp, i) => {
                const { label, cls } = getDifficultyBadge(cp.problem.difficulty);
                return (
                  <Link key={cp.id} to={`/contests/${id}/problems/${cp.problemId}`}
                    className="flex items-center gap-2.5 p-2.5 rounded-xl group transition-all duration-200 hover:-translate-x-0.5"
                    style={{ background: 'rgba(11,17,32,0.6)', border: '1px solid rgba(99,102,241,0.1)' }}
                    onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = 'rgba(99,102,241,0.3)'}
                    onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = 'rgba(99,102,241,0.1)'}>
                    <span className="text-[#6366F1] text-sm font-bold w-5 flex-shrink-0">{String.fromCharCode(65 + i)}</span>
                    <span className="text-sm flex-1 truncate transition-colors" style={{ color: 'var(--text)' }}>{cp.problem.title}</span>
                    <span className={`badge text-xs ${cls}`}>{label}</span>
                    <ChevronRight size={11} className="text-[#475569] group-hover:text-[#6366F1] transition-colors" />
                  </Link>
                );
              })}
              {(!contest.problems || contest.problems.length === 0) && (
                <p className="text-[#475569] text-sm text-center py-6">No problems yet</p>
              )}
            </div>
          )}

          {sideTab === 'announcements' && (
            <div className="space-y-2">
              {announcements.length === 0 && (
                <p className="text-[#475569] text-sm text-center py-6">No announcements</p>
              )}
              {announcements.map(a => (
                <div key={a.id} className="p-3 rounded-xl"
                  style={{ background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.15)' }}>
                  <p className="text-[#a5b4fc] text-xs font-semibold mb-1 flex items-center gap-1"><Megaphone size={10} />{a.title}</p>
                  <p className="text-[#94A3B8] text-xs leading-relaxed">{a.content}</p>
                </div>
              ))}
            </div>
          )}

          {sideTab === 'leaderboard' && (
            <div className="text-center py-8">
              <div className="w-14 h-14 rounded-2xl mx-auto mb-3 flex items-center justify-center"
                style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)' }}>
                <Trophy size={24} className="text-[#F59E0B]" />
              </div>
              <p className="text-[#64748B] text-sm mb-4">View the full leaderboard</p>
              <Link to={`/leaderboard/${id}`} target="_blank" className="btn-primary text-xs py-2 px-4">Open Leaderboard</Link>
            </div>
          )}

          {sideTab === 'rules' && (
            <div className="p-1">
              {contest.rules
                ? <pre className="text-[#94A3B8] text-xs leading-relaxed whitespace-pre-wrap font-sans">{contest.rules}</pre>
                : <p className="text-[#475569] text-sm text-center py-6">No rules specified</p>
              }
            </div>
          )}
        </div>
      </div>

      {/* Main workspace */}
      <div className="flex-1 flex flex-col overflow-hidden"
        style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '20px' }}>
        <div className="p-6 border-b" style={{ borderColor: 'var(--border)' }}>
          <h2 className="font-bold text-lg flex items-center gap-2" style={{ color: 'var(--text)' }}>
            <Zap size={18} className="text-[#6366F1]" /> Contest Workspace
          </h2>
          <p className="text-[#64748B] text-sm mt-0.5">
            {formatDuration(contest.duration)} · {contest.problems?.length ?? 0} problems
          </p>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <p className="text-[#64748B] text-sm mb-6">Select a problem from the sidebar to start solving.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
            {contest.problems?.map((cp, i) => {
              const { label, cls } = getDifficultyBadge(cp.problem.difficulty);
              return (
                <Link key={cp.id} to={`/contests/${id}/problems/${cp.problemId}`}
                  className="group p-5 rounded-2xl transition-all duration-200 hover:-translate-y-1"
                  style={{ background: 'rgba(11,17,32,0.7)', border: '1px solid rgba(99,102,241,0.12)' }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = 'rgba(99,102,241,0.4)'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = 'rgba(99,102,241,0.12)'}>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[#6366F1] font-bold font-mono">Problem {String.fromCharCode(65 + i)}</span>
                    <span className={`badge ${cls}`}>{label}</span>
                  </div>
                  <p className="font-semibold group-hover:text-[#a5b4fc] transition-colors" style={{ color: 'var(--text)' }}>{cp.problem.title}</p>
                  <div className="flex items-center justify-between mt-4">
                    <span className="text-[#475569] text-xs">{cp.maxScore} pts</span>
                    <span className="text-[#6366F1] text-xs flex items-center gap-1 group-hover:text-[#a5b4fc]">Solve <ChevronRight size={11} /></span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="p-4 border-t flex items-center justify-between" style={{ borderColor: 'rgba(99,102,241,0.12)' }}>
          <span className="text-[#475569] text-sm truncate">{contest.title}</span>
          <Link to={`/leaderboard/${id}`}
            className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5">
            <Trophy size={12} /> Leaderboard
          </Link>
        </div>
      </div>
    </div>
  );
}
