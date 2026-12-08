import { useEffect, useState, memo } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Users, Code2, PlusCircle, Settings, BarChart3, Megaphone, ArrowUpRight, Zap, TrendingUp, Clock, CheckCircle } from 'lucide-react';
import { contestService } from '../../services/contest.service';
import { problemService } from '../../services/problem.service';
import { useAuth } from '../../context/AuthContext';
import StatsCard from '../../components/ui/StatsCard';
import ProgressBar from '../../components/ui/ProgressBar';
import TopBar from '../../components/ui/TopBar';
import { getContestStatusBadge, formatDateTime, formatDuration } from '../../utils/helpers';
import { Contest } from '../../types';
import { DashboardSkeleton } from '../../components/ui/SkeletonLoader';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const ChartTooltip = memo(({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 10, padding: '8px 12px', fontSize: '0.8rem' }}>
      <p style={{ color: 'var(--text3)' }}>{label}</p>
      <p style={{ color: '#a5b4fc', fontWeight: 700 }}>{payload[0].value} registrations</p>
    </div>
  );
});

export default function OrganizerDashboard() {
  const { user } = useAuth();
  const [contests, setContests] = useState<Contest[]>([]);
  const [problemCount, setProblemCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([contestService.getOrganizerContests(), problemService.getMyProblems()])
      .then(([c, p]) => { setContests(c); setProblemCount(p.length); })
      .catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardSkeleton />;

  const totalParticipants = contests.reduce((sum, c: Contest & { _count?: { registrations: number } }) => sum + (c._count?.registrations || 0), 0);
  const activeContests = contests.filter(c => c.status === 'RUNNING' || c.status === 'APPROVED');
  const pendingApproval = contests.filter(c => c.status === 'PENDING_APPROVAL');
  const completedContests = contests.filter(c => c.status === 'COMPLETED');

  // Registration trend (simulated from contest data)
  const trendData = contests.slice(-6).map((c: Contest & { _count?: { registrations: number } }) => ({
    name: c.title.substring(0, 12) + (c.title.length > 12 ? '…' : ''),
    regs: c._count?.registrations || 0,
  }));

  return (
    <div className="animate-fade-in">
      <TopBar
        title={`Welcome back, ${user?.name?.split(' ')[0]}!`}
        subtitle="Here's your contest management overview"
        breadcrumbs={[{ label: 'Organizer' }]}
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            <Link to="/organizer/problems/create" className="btn-secondary" style={{ fontSize: '0.8rem', padding: '7px 14px' }}>
              <Code2 size={14} /> New Problem
            </Link>
            <Link to="/organizer/contests/create" className="btn-primary" style={{ fontSize: '0.8rem', padding: '7px 14px' }}>
              <PlusCircle size={14} /> Create Contest
            </Link>
          </div>
        }
      />

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 24 }} className="stats-grid-4">
        <StatsCard title="Total Contests" value={contests.length} icon={Trophy} color="blue" />
        <StatsCard title="Participants" value={totalParticipants} icon={Users} color="cyan" />
        <StatsCard title="Problems" value={problemCount} icon={Code2} color="purple" />
        <StatsCard title="Active Now" value={activeContests.length} icon={Zap} color="green" />
      </div>

      {/* Alert: pending approval */}
      {pendingApproval.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)', borderRadius: 14, marginBottom: 20 }}>
          <Clock size={16} style={{ color: '#F59E0B', flexShrink: 0 }} />
          <p style={{ color: '#fcd34d', fontSize: '0.875rem', flex: 1 }}>
            <strong>{pendingApproval.length} contest{pendingApproval.length > 1 ? 's' : ''}</strong> awaiting admin approval
          </p>
          <Link to="/organizer/contests/create" style={{ color: '#F59E0B', fontSize: '0.8rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
            View <ArrowUpRight size={12} />
          </Link>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 18, marginBottom: 18 }}>
        {/* Active contests */}
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 20, padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ color: 'var(--text)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Trophy size={16} style={{ color: '#F59E0B' }} /> My Contests
            </h3>
            <Link to="/organizer/contests/create" className="btn-primary" style={{ fontSize: '0.75rem', padding: '5px 12px', gap: 5 }}>
              <PlusCircle size={12} /> New
            </Link>
          </div>
          {contests.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '24px 0' }}>
              <Trophy size={32} style={{ color: '#334155', margin: '0 auto 10px' }} />
              <p style={{ color: '#475569', fontSize: '0.875rem', marginBottom: 14 }}>No contests yet</p>
              <Link to="/organizer/contests/create" className="btn-primary" style={{ fontSize: '0.8rem' }}>Create Your First Contest</Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {contests.slice(0, 6).map((c: Contest & { _count?: { registrations: number; problems: number } }) => {
                const { label, cls } = getContestStatusBadge(c.status);
                return (
                  <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', borderRadius: 12, transition: 'background 0.15s', cursor: 'pointer' }}
                    onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(99,102,241,0.06)'}
                    onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                        <p style={{ color: 'var(--text)', fontWeight: 600, fontSize: '0.85rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.title}</p>
                        <span className={`badge ${cls}`} style={{ flexShrink: 0 }}>{label}</span>
                      </div>
                      <p style={{ color: '#475569', fontSize: '0.75rem' }}>{formatDateTime(c.startTime)} · {formatDuration(c.duration)}</p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
                      <span style={{ color: '#64748B', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Users size={11} /> {c._count?.registrations || 0}
                      </span>
                      <span style={{ color: '#64748B', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Code2 size={11} /> {c._count?.problems || 0}
                      </span>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <Link to={`/organizer/contests/${c.id}/edit`} onClick={e => e.stopPropagation()}
                          style={{ width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 8, background: 'rgba(99,102,241,0.1)', color: '#a5b4fc', textDecoration: 'none', fontSize: '0.7rem' }}>
                          <Settings size={12} />
                        </Link>
                        <Link to={`/organizer/contests/${c.id}`}
                          style={{ width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 8, background: 'rgba(99,102,241,0.1)', color: '#a5b4fc', textDecoration: 'none' }}>
                          <Megaphone size={12} />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Summary panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Contest health */}
          <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 20, padding: 20 }}>
            <h3 style={{ color: 'var(--text)', fontWeight: 700, marginBottom: 16, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <BarChart3 size={14} style={{ color: '#8B5CF6' }} /> Contest Overview
            </h3>
            {[
              { label: 'Active', value: activeContests.length, color: '#22C55E' },
              { label: 'Pending Review', value: pendingApproval.length, color: '#F59E0B' },
              { label: 'Completed', value: completedContests.length, color: '#6366F1' },
            ].map(item => (
              <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid rgba(51,65,85,0.3)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: item.color }} />
                  <span style={{ color: 'var(--text3)', fontSize: '0.8rem' }}>{item.label}</span>
                </div>
                <span style={{ color: 'var(--text)', fontWeight: 700, fontSize: '0.9rem' }}>{item.value}</span>
              </div>
            ))}
          </div>

          {/* Quick actions */}
          <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 20, padding: 20 }}>
            <h3 style={{ color: 'var(--text)', fontWeight: 700, marginBottom: 12, fontSize: '0.9rem' }}>Quick Actions</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                { to: '/organizer/contests/create', label: 'Create Contest', icon: PlusCircle, color: '#6366F1' },
                { to: '/organizer/problems/create', label: 'Add Problem', icon: Code2, color: '#8B5CF6' },
                { to: '/organizer/problems', label: 'Problem Bank', icon: Settings, color: '#06B6D4' },
              ].map(a => (
                <Link key={a.to} to={a.to}
                  style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', borderRadius: 10, background: `${a.color}10`, border: `1px solid ${a.color}20`, color: 'var(--text)', fontSize: '0.8rem', fontWeight: 500, textDecoration: 'none', transition: 'all 0.15s' }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = `${a.color}20`}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = `${a.color}10`}>
                  <a.icon size={14} style={{ color: a.color }} /> {a.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Registration chart */}
      {trendData.length > 0 && (
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 20, padding: 24 }}>
          <h3 style={{ color: 'var(--text)', fontWeight: 700, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
            <TrendingUp size={16} style={{ color: '#22C55E' }} /> Registration Analytics
          </h3>
          <p style={{ color: 'var(--text4)', fontSize: '0.75rem', marginBottom: 16 }}>Participants per contest</p>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={trendData} barSize={32}>
              <XAxis dataKey="name" stroke="transparent" tick={{ fill: '#475569', fontSize: 11 }} />
              <YAxis stroke="transparent" tick={{ fill: '#475569', fontSize: 11 }} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(99,102,241,0.06)', radius: 8 }} />
              <Bar dataKey="regs" radius={[6, 6, 0, 0]}>
                {trendData.map((_, i) => <Cell key={i} fill={['#6366F1','#8B5CF6','#06B6D4','#22C55E','#F59E0B','#EF4444'][i % 6]} fillOpacity={0.85} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
