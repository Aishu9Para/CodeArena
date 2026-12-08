import { useEffect, useState, memo } from 'react';
import { Link } from 'react-router-dom';
import {
  Trophy, Code2, Award, Calendar, ChevronRight,
  Activity, Zap, ArrowUpRight, Clock, TrendingUp, Flame, Star,
  BookOpen, Target
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { contestService } from '../../services/contest.service';
import { submissionService } from '../../services/submission.service';
import { profileService } from '../../services/profile.service';
import AnimatedCounter from '../../components/ui/AnimatedCounter';
import ProgressBar from '../../components/ui/ProgressBar';
import Avatar from '../../components/ui/Avatar';
import { getContestStatusBadge, formatDateTime, getSubmissionStatusBadge, timeAgo } from '../../utils/helpers';
import { Registration, Submission } from '../../types';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const ChartTip = memo(({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--card2)', border: '1px solid var(--border)', borderRadius: 10, padding: '8px 12px', fontSize: '.8rem' }}>
      <p style={{ color: 'var(--text3)', marginBottom: 2 }}>{label}</p>
      <p style={{ color: '#a5b4fc', fontWeight: 700 }}>{payload[0].value} solved</p>
    </div>
  );
});

function computeStreak(subs: Submission[]): number {
  if (!subs.length) return 0;
  const days = [...new Set(subs.map(s => s.submittedAt.split('T')[0]))].sort().reverse();
  let streak = 0;
  let cursor = new Date().toISOString().split('T')[0];
  for (const d of days) {
    if (d === cursor) { streak++; const dt = new Date(cursor); dt.setDate(dt.getDate() - 1); cursor = dt.toISOString().split('T')[0]; }
    else if (d < cursor) break;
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

  const now = Date.now();
  const running  = regs.filter(r => { const s = new Date(r.contest!.startTime).getTime(), e = new Date(r.contest!.endTime).getTime(); return now >= s && now <= e; });
  const upcoming = regs.filter(r => new Date(r.contest!.startTime).getTime() > now);
  const completed = regs.filter(r => new Date(r.contest!.endTime).getTime() < now);
  const streak = computeStreak(allSubs);
  const nextMilestone = Math.ceil((stats.totalSolved + 1) / 10) * 10;
  const progress = stats.totalSolved > 0 ? ((stats.totalSolved % 10) / 10) * 100 : 0;

  const weekData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    const ds = d.toISOString().split('T')[0];
    return { day: d.toLocaleDateString('en', { weekday: 'short' }), solved: allSubs.filter(s => s.submittedAt.startsWith(ds) && s.status === 'ACCEPTED').length };
  });

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16 }}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card" style={{ height: 96 }}>
              <div className="skeleton" style={{ height: 12, width: '50%', marginBottom: 10 }} />
              <div className="skeleton" style={{ height: 24, width: '70%' }} />
            </div>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card" style={{ height: 200 }}>
              <div className="skeleton" style={{ height: 16, width: '40%', marginBottom: 16 }} />
              <div className="skeleton" style={{ height: 12, marginBottom: 8 }} />
              <div className="skeleton" style={{ height: 12, width: '80%' }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* ── Greeting bar (CodeChef-style) ── */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 16,
        padding: '18px 24px', borderRadius: 16, marginBottom: 24,
        background: 'linear-gradient(135deg, rgba(99,102,241,.15), rgba(139,92,246,.1), rgba(6,182,212,.07))',
        border: '1px solid rgba(99,102,241,.2)',
      }}>
        <Avatar name={user?.name || 'U'} size="md" shape="square" />
        <div style={{ flex: 1 }}>
          <p style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: '1.1rem' }}>
            Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'}, {user?.name?.split(' ')[0]}! 👋
          </p>
          <p style={{ color: 'var(--text3)', fontSize: '.85rem' }}>Welcome back to CodeArena — continue your journey</p>
        </div>
        {streak > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 16px', background: 'rgba(245,158,11,.12)', border: '1px solid rgba(245,158,11,.25)', borderRadius: 12 }}>
            <Flame size={18} style={{ color: '#f59e0b' }} />
            <div>
              <p style={{ color: '#fcd34d', fontWeight: 700, fontSize: '.9rem' }}>{streak} Day Streak!</p>
              <p style={{ color: 'var(--text4)', fontSize: '.72rem' }}>Keep it going</p>
            </div>
          </div>
        )}
        <div style={{ display: 'flex', gap: 8 }}>
          <Link to="/contests" className="btn btn-primary btn-sm">Browse Contests</Link>
          <Link to="/my-contests" className="btn btn-secondary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>My Contests</Link>
        </div>
      </div>

      {/* ── Stats row ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, marginBottom: 24 }} className="stats-4">
        {[
          { icon: Trophy, label: 'Contests', value: stats.totalContests, color: '#6366f1', light: 'rgba(99,102,241,.1)' },
          { icon: Code2,  label: 'Solved',   value: stats.totalSolved,   color: '#06b6d4', light: 'rgba(6,182,212,.1)'  },
          { icon: Award,  label: 'Certs',    value: stats.totalCerts,    color: '#8b5cf6', light: 'rgba(139,92,246,.1)' },
          { icon: Flame,  label: 'Streak',   value: streak,              color: '#f59e0b', light: 'rgba(245,158,11,.1)' },
        ].map(({ icon: Icon, label, value, color, light }) => (
          <div key={label} className="card" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '18px 20px' }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: light, border: `1px solid ${color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Icon size={20} style={{ color }} />
            </div>
            <div>
              <p style={{ color: 'var(--text3)', fontSize: '.7rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em' }}>{label}</p>
              <p style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: '1.6rem', lineHeight: 1, color }}>
                <AnimatedCounter value={value} />
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Progress to milestone */}
      {stats.totalSolved > 0 && (
        <div className="card" style={{ marginBottom: 20, padding: '16px 20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <p style={{ fontWeight: 600, fontSize: '.875rem', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Target size={15} style={{ color: '#6366f1' }} /> Progress to next milestone
            </p>
            <span style={{ color: '#a5b4fc', fontSize: '.8rem', fontWeight: 700, fontFamily: "'JetBrains Mono',monospace" }}>
              {stats.totalSolved} / {nextMilestone} solved
            </span>
          </div>
          <ProgressBar value={progress} color="primary" size="md" animated />
        </div>
      )}

      {/* Main 2-col grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginBottom: 18 }}>

        {/* Live contests */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 600, fontSize: '.95rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Activity size={15} style={{ color: '#22c55e' }} /> Live Contests
              {running.length > 0 && <span className="badge badge-live" style={{ fontSize: '.6rem' }}>{running.length}</span>}
            </h3>
            <Link to="/my-contests" style={{ color: '#6366f1', fontSize: '.75rem', display: 'flex', alignItems: 'center', gap: 3 }}>
              All <ArrowUpRight size={11} />
            </Link>
          </div>
          {running.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '24px 0' }}>
              <Zap size={28} style={{ color: 'var(--border)', margin: '0 auto 8px' }} />
              <p style={{ color: 'var(--text4)', fontSize: '.85rem', marginBottom: 10 }}>No live contests right now</p>
              <Link to="/contests" className="btn btn-primary btn-sm">Find Contests</Link>
            </div>
          ) : running.map(r => (
            <Link key={r.id} to={`/contests/${r.contestId}/workspace`}
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 10, marginBottom: 6, background: 'rgba(34,197,94,.07)', border: '1px solid rgba(34,197,94,.18)', textDecoration: 'none', transition: 'all .15s' }}>
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#22c55e', flexShrink: 0, animation: 'livePulse 1.5s ease-in-out infinite' }} />
              <span style={{ flex: 1, color: 'var(--text)', fontSize: '.875rem', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.contest?.title}</span>
              <span className="badge badge-live" style={{ fontSize: '.6rem' }}>LIVE</span>
            </Link>
          ))}
        </div>

        {/* Upcoming */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 600, fontSize: '.95rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Calendar size={15} style={{ color: '#6366f1' }} /> Upcoming
            </h3>
            <Link to="/contests" style={{ color: '#6366f1', fontSize: '.75rem', display: 'flex', alignItems: 'center', gap: 3 }}>Browse <ArrowUpRight size={11} /></Link>
          </div>
          {upcoming.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '24px 0' }}>
              <Calendar size={28} style={{ color: 'var(--border)', margin: '0 auto 8px' }} />
              <p style={{ color: 'var(--text4)', fontSize: '.85rem', marginBottom: 10 }}>No upcoming contests</p>
              <Link to="/contests" className="btn btn-primary btn-sm">Find Contests</Link>
            </div>
          ) : upcoming.slice(0, 4).map(r => (
            <Link key={r.id} to={`/contests/${r.contestId}`}
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderBottom: '1px solid var(--border)', textDecoration: 'none', transition: 'opacity .15s' }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.opacity = '.8'}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.opacity = '1'}>
              <div style={{ width: 32, height: 32, borderRadius: 9, background: 'rgba(99,102,241,.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Trophy size={14} style={{ color: '#6366f1' }} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ color: 'var(--text)', fontSize: '.85rem', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.contest?.title}</p>
                <p style={{ color: 'var(--text4)', fontSize: '.72rem', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Clock size={10} />{formatDateTime(r.contest!.startTime)}
                </p>
              </div>
              <span className={`badge ${getContestStatusBadge(r.contest!.status).cls}`} style={{ fontSize: '.6rem', flexShrink: 0 }}>{getContestStatusBadge(r.contest!.status).label}</span>
            </Link>
          ))}
        </div>

        {/* Weekly chart */}
        <div className="card">
          <h3 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 600, fontSize: '.95rem', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
            <TrendingUp size={15} style={{ color: '#22c55e' }} /> Weekly Progress
          </h3>
          <p style={{ color: 'var(--text4)', fontSize: '.75rem', marginBottom: 14 }}>Problems solved this week</p>
          <ResponsiveContainer width="100%" height={130}>
            <AreaChart data={weekData}>
              <defs>
                <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#22c55e" stopOpacity={.25} />
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="day" stroke="transparent" tick={{ fill: 'var(--text4)', fontSize: 10 }} />
              <YAxis stroke="transparent" tick={{ fill: 'var(--text4)', fontSize: 10 }} allowDecimals={false} />
              <Tooltip content={<ChartTip />} cursor={{ fill: 'rgba(34,197,94,.04)' }} />
              <Area type="monotone" dataKey="solved" stroke="#22c55e" strokeWidth={2} fill="url(#sg)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Recent submissions */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 600, fontSize: '.95rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Code2 size={15} style={{ color: '#8b5cf6' }} /> Recent Submissions
            </h3>
            <Link to="/submissions" style={{ color: '#6366f1', fontSize: '.75rem', display: 'flex', alignItems: 'center', gap: 3 }}>All <ArrowUpRight size={11} /></Link>
          </div>
          {recentSubs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '24px 0' }}>
              <Code2 size={28} style={{ color: 'var(--border)', margin: '0 auto 8px' }} />
              <p style={{ color: 'var(--text4)', fontSize: '.85rem' }}>No submissions yet</p>
            </div>
          ) : recentSubs.map((s, i) => {
            const { label, cls } = getSubmissionStatusBadge(s.status);
            return (
              <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 0', borderTop: i > 0 ? '1px solid var(--border)' : undefined }}>
                <div style={{ width: 30, height: 30, borderRadius: 8, background: s.status === 'ACCEPTED' ? 'rgba(34,197,94,.1)' : 'rgba(239,68,68,.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Code2 size={13} style={{ color: s.status === 'ACCEPTED' ? '#22c55e' : '#ef4444' }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ color: 'var(--text)', fontSize: '.85rem', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.problem?.title || 'Unknown'}</p>
                  <p style={{ color: 'var(--text4)', fontSize: '.72rem' }}>{s.language} · {timeAgo(s.submittedAt)}</p>
                </div>
                <span className={`badge ${cls}`} style={{ fontSize: '.6rem', flexShrink: 0 }}>{label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom completed + quick actions */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 18, alignItems: 'start' }}>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <h3 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 600, fontSize: '.95rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Award size={15} style={{ color: '#f59e0b' }} /> Completed Contests
            </h3>
            <Link to="/certificates" style={{ color: '#6366f1', fontSize: '.75rem' }}>Certs</Link>
          </div>
          {completed.length === 0 ? (
            <p style={{ color: 'var(--text4)', fontSize: '.85rem', textAlign: 'center', padding: '16px 0' }}>No completed contests yet</p>
          ) : completed.slice(0, 3).map(r => (
            <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
              <Trophy size={13} style={{ color: 'var(--text4)', flexShrink: 0 }} />
              <span style={{ flex: 1, color: 'var(--text2)', fontSize: '.875rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.contest?.title}</span>
              <Link to={`/leaderboard/${r.contestId}`} style={{ color: '#6366f1', fontSize: '.75rem', display: 'flex', alignItems: 'center', gap: 3, flexShrink: 0 }}>Results</Link>
            </div>
          ))}
        </div>

        {/* Quick links card */}
        <div className="card" style={{ minWidth: 200 }}>
          <h3 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 600, fontSize: '.95rem', marginBottom: 14 }}>Quick Links</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              { to: '/contests',    label: 'Browse Contests', icon: Trophy,   color: '#6366f1' },
              { to: '/submissions', label: 'Submissions',     icon: Code2,    color: '#8b5cf6' },
              { to: '/certificates',label: 'Certificates',    icon: Award,    color: '#f59e0b' },
              { to: '/profile',     label: 'Profile',         icon: BookOpen, color: '#22c55e' },
              { to: '/settings',    label: 'Settings',        icon: Star,     color: '#06b6d4' },
            ].map(({ to, label, icon: Icon, color }) => (
              <Link key={to} to={to} style={{
                display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px',
                borderRadius: 10, textDecoration: 'none', transition: 'background .15s',
                color: 'var(--text2)', fontSize: '.85rem', fontWeight: 500,
              }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(99,102,241,.08)'; (e.currentTarget as HTMLElement).style.color = 'var(--text)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = 'var(--text2)'; }}>
                <Icon size={14} style={{ color, flexShrink: 0 }} />
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
