import { useEffect, useState, memo } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Code2, Award, Calendar, ChevronRight, Activity, Zap, ArrowUpRight, Clock, TrendingUp, Flame, Star } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { contestService } from '../../services/contest.service';
import { submissionService } from '../../services/submission.service';
import { profileService } from '../../services/profile.service';
import StatsCard from '../../components/ui/StatsCard';
import TopBar from '../../components/ui/TopBar';
import ProgressBar from '../../components/ui/ProgressBar';
import Avatar from '../../components/ui/Avatar';
import AnimatedCounter from '../../components/ui/AnimatedCounter';
import { getContestStatusBadge, formatDateTime, getSubmissionStatusBadge, timeAgo } from '../../utils/helpers';
import { Registration, Submission } from '../../types';
import { DashboardSkeleton } from '../../components/ui/SkeletonLoader';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const ChartTooltip = memo(({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#111827', border: '1px solid rgba(99,102,241,0.3)', borderRadius: 10, padding: '8px 12px', fontSize: '0.8rem' }}>
      <p style={{ color: '#94A3B8' }}>{label}</p>
      <p style={{ color: '#a5b4fc', fontWeight: 700 }}>{payload[0].value} solved</p>
    </div>
  );
});

// compute streak from submissions
function computeStreak(submissions: Submission[]): number {
  if (!submissions.length) return 0;
  const days = [...new Set(submissions.map(s => s.submittedAt.split('T')[0]))].sort().reverse();
  let streak = 0;
  const today = new Date().toISOString().split('T')[0];
  let cursor = today;
  for (const day of days) {
    if (day === cursor) { streak++; const d = new Date(cursor); d.setDate(d.getDate() - 1); cursor = d.toISOString().split('T')[0]; }
    else if (day < cursor) break;
  }
  return streak;
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const [regs, setRegs] = useState<Registration[]>([]);
  const [recentSubs, setRecentSubs] = useState<Submission[]>([]);
  const [allSubs, setAllSubs] = useState<Submission[]>([]);
  const [stats, setStats] = useState({ totalContests: 0, totalSolved: 0, totalCerts: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      contestService.getMyContests(),
      submissionService.getMySubmissions({ limit: '5' }),
      submissionService.getMySubmissions({ limit: '100' }),
      profileService.getStats(),
    ]).then(([r, rs, as_, st]) => {
      setRegs(r);
      setRecentSubs(rs.submissions || []);
      setAllSubs(as_.submissions || []);
      setStats(st);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardSkeleton />;

  const now = Date.now();
  const running  = regs.filter(r => { const s = new Date(r.contest!.startTime).getTime(), e = new Date(r.contest!.endTime).getTime(); return now >= s && now <= e; });
  const upcoming = regs.filter(r => new Date(r.contest!.startTime).getTime() > now);
  const completed = regs.filter(r => new Date(r.contest!.endTime).getTime() < now);
  const streak = computeStreak(allSubs);
  const acceptedSubs = allSubs.filter(s => s.status === 'ACCEPTED').length;
  const nextMilestone = Math.ceil((stats.totalSolved + 1) / 10) * 10;
  const progressToMilestone = stats.totalSolved > 0 ? ((stats.totalSolved % 10) / 10) * 100 : 0;

  // Weekly solve trend (last 7 days)
  const weekData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    const ds = d.toISOString().split('T')[0];
    return { day: d.toLocaleDateString('en', { weekday: 'short' }), solved: allSubs.filter(s => s.submittedAt.startsWith(ds) && s.status === 'ACCEPTED').length };
  });

  // Badges earned
  const badges = [
    stats.totalSolved >= 1  && { icon: '🎯', label: 'First Blood' },
    stats.totalSolved >= 10 && { icon: '💪', label: 'Problem Crusher' },
    stats.totalContests >= 1 && { icon: '🏟️', label: 'Contestant' },
    stats.totalCerts >= 1   && { icon: '🏅', label: 'Certified' },
    streak >= 3             && { icon: '🔥', label: `${streak}-Day Streak` },
  ].filter(Boolean) as { icon: string; label: string }[];

  return (
    <div className="animate-fade-in">
      <TopBar
        title={`Welcome back, ${user?.name?.split(' ')[0]}! 👋`}
        subtitle="Your coding journey at a glance"
        breadcrumbs={[{ label: 'Dashboard' }]}
        actions={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Link to="/contests" className="btn-secondary" style={{ fontSize: '0.8rem', padding: '7px 14px' }}>Browse Contests</Link>
            <Link to="/profile" className="btn-primary" style={{ fontSize: '0.8rem', padding: '7px 14px', gap: 6 }}>
              <Avatar name={user?.name || 'U'} size="xs" /> Profile
            </Link>
          </div>
        }
      />

      {/* Streak banner */}
      {streak >= 1 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 18px', background: 'linear-gradient(135deg, rgba(245,158,11,0.12), rgba(239,68,68,0.08))', border: '1px solid rgba(245,158,11,0.25)', borderRadius: 14, marginBottom: 20 }}>
          <Flame size={20} style={{ color: '#F59E0B' }} />
          <div style={{ flex: 1 }}>
            <p style={{ color: '#fcd34d', fontWeight: 700, fontSize: '0.9rem' }}>🔥 {streak}-day submission streak!</p>
            <p style={{ color: '#94A3B8', fontSize: '0.75rem' }}>Keep it up — solve at least one problem today to extend your streak</p>
          </div>
          <Link to="/contests" style={{ color: '#F59E0B', fontSize: '0.8rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
            Solve now <ChevronRight size={13} />
          </Link>
        </div>
      )}

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 20 }} className="stats-grid-4">
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '18px 20px' }}>
          <div style={{ width: 44, height: 44, borderRadius: 14, background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Trophy size={20} style={{ color: '#6366F1' }} />
          </div>
          <div>
            <p style={{ color: '#94A3B8', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Contests</p>
            <p style={{ color: '#a5b4fc', fontWeight: 800, fontSize: '1.5rem', lineHeight: 1 }}><AnimatedCounter value={stats.totalContests} /></p>
          </div>
        </div>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '18px 20px' }}>
          <div style={{ width: 44, height: 44, borderRadius: 14, background: 'rgba(6,182,212,0.12)', border: '1px solid rgba(6,182,212,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Code2 size={20} style={{ color: '#06B6D4' }} />
          </div>
          <div>
            <p style={{ color: '#94A3B8', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Solved</p>
            <p style={{ color: '#67e8f9', fontWeight: 800, fontSize: '1.5rem', lineHeight: 1 }}><AnimatedCounter value={stats.totalSolved} /></p>
          </div>
        </div>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '18px 20px' }}>
          <div style={{ width: 44, height: 44, borderRadius: 14, background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Award size={20} style={{ color: '#8B5CF6' }} />
          </div>
          <div>
            <p style={{ color: '#94A3B8', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Certificates</p>
            <p style={{ color: '#c4b5fd', fontWeight: 800, fontSize: '1.5rem', lineHeight: 1 }}><AnimatedCounter value={stats.totalCerts} /></p>
          </div>
        </div>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '18px 20px' }}>
          <div style={{ width: 44, height: 44, borderRadius: 14, background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Flame size={20} style={{ color: '#F59E0B' }} />
          </div>
          <div>
            <p style={{ color: '#94A3B8', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Streak</p>
            <p style={{ color: '#fcd34d', fontWeight: 800, fontSize: '1.5rem', lineHeight: 1 }}><AnimatedCounter value={streak} suffix=" 🔥" /></p>
          </div>
        </div>
      </div>

      {/* Progress to milestone */}
      {stats.totalSolved > 0 && (
        <div className="card" style={{ marginBottom: 20, padding: '16px 20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <p style={{ color: '#F8FAFC', fontWeight: 600, fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Star size={14} style={{ color: '#F59E0B' }} /> Progress to next milestone
            </p>
            <span style={{ color: '#a5b4fc', fontSize: '0.8rem', fontWeight: 700 }}>{stats.totalSolved} / {nextMilestone} solved</span>
          </div>
          <ProgressBar value={progressToMilestone} color="primary" size="md" animated />
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginBottom: 18 }}>
        {/* Weekly solve trend */}
        <div style={{ background: '#1E293B', border: '1px solid rgba(99,102,241,0.15)', borderRadius: 20, padding: 24 }}>
          <h3 style={{ color: '#F8FAFC', fontWeight: 700, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
            <TrendingUp size={15} style={{ color: '#22C55E' }} /> Weekly Progress
          </h3>
          <p style={{ color: '#64748B', fontSize: '0.75rem', marginBottom: 14 }}>Problems solved this week</p>
          <ResponsiveContainer width="100%" height={130}>
            <AreaChart data={weekData}>
              <defs>
                <linearGradient id="solveGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22C55E" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="day" stroke="transparent" tick={{ fill: '#475569', fontSize: 10 }} />
              <YAxis stroke="transparent" tick={{ fill: '#475569', fontSize: 10 }} allowDecimals={false} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(34,197,94,0.05)' }} />
              <Area type="monotone" dataKey="solved" stroke="#22C55E" strokeWidth={2} fill="url(#solveGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Badges earned */}
        <div style={{ background: '#1E293B', border: '1px solid rgba(99,102,241,0.15)', borderRadius: 20, padding: 24 }}>
          <h3 style={{ color: '#F8FAFC', fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Star size={15} style={{ color: '#F59E0B' }} /> Your Achievements
          </h3>
          {badges.length > 0 ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {badges.map(b => (
                <div key={b.label} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 20 }}>
                  <span style={{ fontSize: '1.1rem' }}>{b.icon}</span>
                  <span style={{ color: '#a5b4fc', fontSize: '0.75rem', fontWeight: 600 }}>{b.label}</span>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: '#475569', fontSize: '0.875rem' }}>Complete challenges to earn badges!</p>
          )}
          <Link to="/profile#badges" style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 14, color: '#6366F1', fontSize: '0.8rem', textDecoration: 'none' }}>
            View all badges <ArrowUpRight size={12} />
          </Link>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginBottom: 18 }}>
        {/* Live Contests */}
        <div style={{ background: '#1E293B', border: '1px solid rgba(99,102,241,0.15)', borderRadius: 20, padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ color: '#F8FAFC', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Activity size={15} style={{ color: '#22C55E' }} /> Live Contests
              {running.length > 0 && <span style={{ background: 'rgba(34,197,94,0.2)', color: '#4ade80', border: '1px solid rgba(34,197,94,0.3)', fontSize: '0.65rem', fontWeight: 700, padding: '2px 7px', borderRadius: 99 }}>{running.length}</span>}
            </h3>
            <Link to="/my-contests" style={{ color: '#6366F1', fontSize: '0.75rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 3 }}>All <ArrowUpRight size={11} /></Link>
          </div>
          {running.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '16px 0' }}>
              <Zap size={24} style={{ color: '#334155', margin: '0 auto 6px' }} />
              <p style={{ color: '#475569', fontSize: '0.8rem' }}>No live contests</p>
              <Link to="/contests" style={{ color: '#6366F1', fontSize: '0.75rem', textDecoration: 'none' }}>Browse upcoming →</Link>
            </div>
          ) : running.map(r => (
            <Link key={r.id} to={`/contests/${r.contestId}/workspace`}
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 12, marginBottom: 6, background: 'rgba(34,197,94,0.07)', border: '1px solid rgba(34,197,94,0.18)', textDecoration: 'none', transition: 'all 0.15s' }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = 'rgba(34,197,94,0.35)'}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = 'rgba(34,197,94,0.18)'}>
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#22C55E', flexShrink: 0, animation: 'live-pulse 1.5s ease-in-out infinite' }} />
              <span style={{ color: '#F8FAFC', fontSize: '0.85rem', flex: 1, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.contest?.title}</span>
              <ChevronRight size={14} style={{ color: '#4ade80', flexShrink: 0 }} />
            </Link>
          ))}
        </div>

        {/* Upcoming */}
        <div style={{ background: '#1E293B', border: '1px solid rgba(99,102,241,0.15)', borderRadius: 20, padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ color: '#F8FAFC', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Calendar size={15} style={{ color: '#6366F1' }} /> Upcoming
            </h3>
            <Link to="/contests" style={{ color: '#6366F1', fontSize: '0.75rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 3 }}>Browse <ArrowUpRight size={11} /></Link>
          </div>
          {upcoming.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '16px 0' }}>
              <Calendar size={24} style={{ color: '#334155', margin: '0 auto 6px' }} />
              <p style={{ color: '#475569', fontSize: '0.8rem', marginBottom: 8 }}>No upcoming contests</p>
              <Link to="/contests" className="btn-primary" style={{ fontSize: '0.75rem', padding: '5px 12px' }}>Find Contests</Link>
            </div>
          ) : upcoming.slice(0, 3).map(r => (
            <Link key={r.id} to={`/contests/${r.contestId}`}
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderBottom: '1px solid rgba(51,65,85,0.3)', textDecoration: 'none', transition: 'opacity 0.15s' }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.opacity = '0.8'}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.opacity = '1'}>
              <div style={{ width: 32, height: 32, borderRadius: 10, background: 'rgba(99,102,241,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Trophy size={14} style={{ color: '#6366F1' }} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ color: '#F8FAFC', fontSize: '0.85rem', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.contest?.title}</p>
                <p style={{ color: '#475569', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: 4 }}><Clock size={10} />{formatDateTime(r.contest!.startTime)}</p>
              </div>
              <span className={`badge ${getContestStatusBadge(r.contest!.status).cls}`} style={{ flexShrink: 0, fontSize: '0.65rem' }}>{getContestStatusBadge(r.contest!.status).label}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent submissions */}
      <div style={{ background: '#1E293B', border: '1px solid rgba(99,102,241,0.15)', borderRadius: 20, padding: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <h3 style={{ color: '#F8FAFC', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Code2 size={15} style={{ color: '#8B5CF6' }} /> Recent Submissions
          </h3>
          <Link to="/submissions" style={{ color: '#6366F1', fontSize: '0.75rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 3 }}>View all <ArrowUpRight size={11} /></Link>
        </div>
        {recentSubs.length === 0 ? (
          <p style={{ color: '#475569', fontSize: '0.875rem', textAlign: 'center', padding: '16px 0' }}>No submissions yet. Start solving!</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {recentSubs.map((s, i) => {
              const { label, cls } = getSubmissionStatusBadge(s.status);
              return (
                <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderTop: i > 0 ? '1px solid rgba(51,65,85,0.3)' : undefined }}>
                  <div style={{ width: 30, height: 30, borderRadius: 9, background: s.status === 'ACCEPTED' ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Code2 size={13} style={{ color: s.status === 'ACCEPTED' ? '#22C55E' : '#EF4444' }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ color: '#F8FAFC', fontSize: '0.85rem', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.problem?.title || 'Unknown Problem'}</p>
                    <p style={{ color: '#475569', fontSize: '0.75rem' }}>{s.language} · {timeAgo(s.submittedAt)}</p>
                  </div>
                  <span className={`badge ${cls}`} style={{ flexShrink: 0, fontSize: '0.65rem' }}>{label}</span>
                  {s.status === 'ACCEPTED' && <span style={{ color: '#4ade80', fontSize: '0.8rem', fontWeight: 700, flexShrink: 0 }}>{s.score}pt</span>}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick actions */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 20 }}>
        <Link to="/contests" className="btn-primary" style={{ fontSize: '0.875rem' }}>Browse Contests</Link>
        <Link to="/submissions" className="btn-secondary" style={{ fontSize: '0.875rem' }}>My Submissions</Link>
        <Link to="/certificates" className="btn-secondary" style={{ fontSize: '0.875rem' }}>Certificates</Link>
        <Link to="/settings" className="btn-secondary" style={{ fontSize: '0.875rem' }}>Settings</Link>
        <Link to="/profile" className="btn-secondary" style={{ fontSize: '0.875rem' }}>Profile</Link>
      </div>
    </div>
  );
}
