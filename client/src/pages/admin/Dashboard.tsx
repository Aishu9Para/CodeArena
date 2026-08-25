import { useEffect, useState, memo } from 'react';
import { Link } from 'react-router-dom';
import { Users, Trophy, Code2, BarChart3, ShieldAlert, CheckCircle, XCircle, Clock, ArrowUpRight, Activity, Zap, TrendingUp } from 'lucide-react';
import { adminService } from '../../services/admin.service';
import { contestService } from '../../services/contest.service';
import { AdminAnalytics, Contest } from '../../types';
import StatsCard from '../../components/ui/StatsCard';
import Avatar from '../../components/ui/Avatar';
import ProgressBar from '../../components/ui/ProgressBar';
import { DashboardSkeleton } from '../../components/ui/SkeletonLoader';
import TopBar from '../../components/ui/TopBar';
import { formatDateTime, getContestStatusBadge } from '../../utils/helpers';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LineChart, Line, AreaChart, Area } from 'recharts';
import toast from 'react-hot-toast';

const COLORS = ['#6366F1', '#8B5CF6', '#06B6D4', '#22C55E', '#F59E0B', '#EF4444'];

const ChartTooltip = memo(({ active, payload, label }: { active?: boolean; payload?: { value: number; name?: string }[]; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#111827', border: '1px solid rgba(99,102,241,0.3)', borderRadius: 10, padding: '8px 12px', fontSize: '0.8rem' }}>
      <p style={{ color: '#94A3B8', marginBottom: 2 }}>{label}</p>
      {payload.map((p, i) => <p key={i} style={{ color: '#a5b4fc', fontWeight: 700 }}>{p.value}</p>)}
    </div>
  );
});

// ─── Health metric row ─────────────────────────────────────────────────────
function HealthRow({ label, value, total, color }: { label: string; value: number; total: number; color: string }) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
        <span style={{ color: '#94A3B8', fontSize: '0.8rem' }}>{label}</span>
        <span style={{ color: '#F8FAFC', fontSize: '0.8rem', fontWeight: 600 }}>{value.toLocaleString()} <span style={{ color: '#475569', fontWeight: 400 }}>/ {total.toLocaleString()}</span></span>
      </div>
      <ProgressBar value={pct} color={color as 'primary'} size="sm" />
    </div>
  );
}

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [pending, setPending] = useState<Contest[]>([]);
  const [loading, setLoading] = useState(true);
  const [approving, setApproving] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      adminService.getAnalytics(),
      contestService.getAllAdmin({ status: 'PENDING_APPROVAL', limit: '5' }),
    ]).then(([a, c]) => {
      setAnalytics(a);
      setPending(c.contests || []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleApprove = async (id: string) => {
    setApproving(id);
    try {
      await contestService.approve(id);
      setPending(p => p.filter(c => c.id !== id));
      toast.success('Contest approved');
    } catch { toast.error('Failed'); }
    finally { setApproving(null); }
  };

  const handleReject = async (id: string) => {
    setApproving(id);
    try {
      await contestService.reject(id, 'Rejected by admin');
      setPending(p => p.filter(c => c.id !== id));
      toast.success('Contest rejected');
    } catch { toast.error('Failed'); }
    finally { setApproving(null); }
  };

  if (loading) return <DashboardSkeleton />;
  if (!analytics) return <div style={{ color: '#64748B', padding: '2rem' }}>Failed to load</div>;

  return (
    <div className="animate-fade-in">
      <TopBar
        title="Admin Dashboard"
        subtitle="Platform health and management overview"
        breadcrumbs={[{ label: 'Admin' }]}
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            <Link to="/admin/analytics" className="btn-secondary" style={{ fontSize: '0.8rem', padding: '7px 14px' }}>
              <BarChart3 size={14} /> Full Analytics
            </Link>
            <Link to="/admin/users" className="btn-primary" style={{ fontSize: '0.8rem', padding: '7px 14px' }}>
              <Users size={14} /> Manage Users
            </Link>
          </div>
        }
      />

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 24 }} className="stats-grid-4">
        <StatsCard title="Total Users" value={analytics.totalUsers} icon={Users} color="blue" subtitle={`${analytics.totalStudents} students`} />
        <StatsCard title="Organizers" value={analytics.totalOrganizers} icon={Users} color="purple" />
        <StatsCard title="Total Contests" value={analytics.totalContests} icon={Trophy} color="cyan" />
        <StatsCard title="Submissions" value={analytics.totalSubmissions} icon={Code2} color="green" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginBottom: 18 }}>
        {/* Pending Approvals */}
        <div style={{ background: '#1E293B', border: '1px solid rgba(99,102,241,0.15)', borderRadius: 20, padding: 24, gridColumn: pending.length === 0 ? 'auto' : 'auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ color: '#F8FAFC', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Clock size={16} style={{ color: '#F59E0B' }} />
              Pending Approvals
              {pending.length > 0 && <span style={{ background: 'linear-gradient(135deg,#F59E0B,#D97706)', color: '#fff', fontSize: '0.65rem', fontWeight: 700, padding: '2px 7px', borderRadius: 99 }}>{pending.length}</span>}
            </h3>
            <Link to="/admin/contests" style={{ color: '#6366F1', fontSize: '0.75rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
              View all <ArrowUpRight size={12} />
            </Link>
          </div>
          {pending.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <CheckCircle size={28} style={{ color: '#22C55E', margin: '0 auto 8px' }} />
              <p style={{ color: '#22C55E', fontSize: '0.875rem', fontWeight: 600 }}>All clear!</p>
              <p style={{ color: '#475569', fontSize: '0.8rem' }}>No contests awaiting approval</p>
            </div>
          ) : pending.map(c => (
            <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid rgba(51,65,85,0.4)', lastChild: { borderBottom: 'none' } as React.CSSProperties }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ color: '#F8FAFC', fontWeight: 600, fontSize: '0.85rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.title}</p>
                <p style={{ color: '#64748B', fontSize: '0.75rem' }}>by {c.organizer?.name} · {formatDateTime(c.startTime)}</p>
              </div>
              <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                <button onClick={() => handleApprove(c.id)} disabled={approving === c.id}
                  style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '4px 10px', borderRadius: 8, background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.25)', color: '#4ade80', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s' }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(34,197,94,0.22)'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'rgba(34,197,94,0.12)'}>
                  <CheckCircle size={12} /> Approve
                </button>
                <button onClick={() => handleReject(c.id)} disabled={approving === c.id}
                  style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '4px 10px', borderRadius: 8, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s' }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(239,68,68,0.2)'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'rgba(239,68,68,0.1)'}>
                  <XCircle size={12} /> Reject
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Platform Health */}
        <div style={{ background: '#1E293B', border: '1px solid rgba(99,102,241,0.15)', borderRadius: 20, padding: 24 }}>
          <h3 style={{ color: '#F8FAFC', fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Activity size={16} style={{ color: '#22C55E' }} /> Platform Health
          </h3>
          <HealthRow label="Students" value={analytics.totalStudents} total={analytics.totalUsers} color="primary" />
          <HealthRow label="Organizers" value={analytics.totalOrganizers} total={analytics.totalUsers} color="purple" />
          <HealthRow label="Active Contests" value={analytics.contestsByStatus.find(s => s.status === 'RUNNING')?._count._all ?? 0} total={analytics.totalContests} color="success" />
          <HealthRow label="Completed Contests" value={analytics.contestsByStatus.find(s => s.status === 'COMPLETED')?._count._all ?? 0} total={analytics.totalContests} color="cyan" />
          <div style={{ marginTop: 16, padding: '10px 14px', background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: 10 }}>
            <p style={{ color: '#4ade80', fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Zap size={13} /> System Status: <span style={{ color: '#86efac' }}>Operational</span>
            </p>
          </div>
        </div>
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: 18, marginBottom: 18 }}>
        {/* Monthly registrations */}
        <div style={{ background: '#1E293B', border: '1px solid rgba(99,102,241,0.15)', borderRadius: 20, padding: 24 }}>
          <h3 style={{ color: '#F8FAFC', fontWeight: 700, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
            <TrendingUp size={16} style={{ color: '#6366F1' }} /> User Growth
          </h3>
          <p style={{ color: '#64748B', fontSize: '0.75rem', marginBottom: 16 }}>Registrations last 6 months</p>
          {analytics.recentUsers.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={analytics.recentUsers}>
                <defs>
                  <linearGradient id="userGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke="transparent" tick={{ fill: '#475569', fontSize: 11 }} />
                <YAxis stroke="transparent" tick={{ fill: '#475569', fontSize: 11 }} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(99,102,241,0.06)' }} />
                <Area type="monotone" dataKey="count" stroke="#6366F1" strokeWidth={2} fill="url(#userGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : <p style={{ color: '#475569', textAlign: 'center', padding: '40px 0', fontSize: '0.875rem' }}>No data yet</p>}
        </div>

        {/* Contest breakdown */}
        <div style={{ background: '#1E293B', border: '1px solid rgba(99,102,241,0.15)', borderRadius: 20, padding: 24 }}>
          <h3 style={{ color: '#F8FAFC', fontWeight: 700, marginBottom: 4 }}>Contests by Status</h3>
          <p style={{ color: '#64748B', fontSize: '0.75rem', marginBottom: 16 }}>Distribution overview</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {analytics.contestsByStatus.slice(0, 5).map(({ status, _count }, i) => (
              <div key={status} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: COLORS[i % COLORS.length], flexShrink: 0 }} />
                <span style={{ color: '#94A3B8', fontSize: '0.8rem', flex: 1 }}>{status.replace(/_/g, ' ')}</span>
                <div style={{ width: 60, height: 4, background: 'rgba(51,65,85,0.6)', borderRadius: 99, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${Math.min(100, (_count._all / Math.max(1, analytics.totalContests)) * 100)}%`, background: COLORS[i % COLORS.length], borderRadius: 99 }} />
                </div>
                <span style={{ color: '#F8FAFC', fontSize: '0.8rem', fontWeight: 700, width: 24, textAlign: 'right' }}>{_count._all}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick action nav */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }} className="stats-grid-4">
        {[
          { to: '/admin/users',     icon: Users,      label: 'Manage Users',       sub: `${analytics.totalUsers} total`,       color: '#6366F1', bg: 'rgba(99,102,241,0.08)',  border: 'rgba(99,102,241,0.2)' },
          { to: '/admin/contests',  icon: Trophy,     label: 'Contest Approvals',  sub: `${pending.length} pending`,           color: '#F59E0B', bg: 'rgba(245,158,11,0.08)',  border: 'rgba(245,158,11,0.2)' },
          { to: '/admin/reports',   icon: ShieldAlert,label: 'Reports',            sub: 'Review issues',                       color: '#EF4444', bg: 'rgba(239,68,68,0.08)',   border: 'rgba(239,68,68,0.2)' },
          { to: '/admin/analytics', icon: BarChart3,  label: 'Analytics',          sub: 'Full insights',                       color: '#8B5CF6', bg: 'rgba(139,92,246,0.08)',  border: 'rgba(139,92,246,0.2)' },
        ].map(item => (
          <Link key={item.to} to={item.to}
            style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 18px', background: item.bg, border: `1px solid ${item.border}`, borderRadius: 16, textDecoration: 'none', transition: 'all 0.18s' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'; (e.currentTarget as HTMLElement).style.boxShadow = `0 6px 20px ${item.bg}`; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = ''; (e.currentTarget as HTMLElement).style.boxShadow = ''; }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: `${item.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <item.icon size={18} style={{ color: item.color }} />
            </div>
            <div style={{ minWidth: 0 }}>
              <p style={{ color: '#F8FAFC', fontWeight: 600, fontSize: '0.85rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.label}</p>
              <p style={{ color: '#64748B', fontSize: '0.75rem' }}>{item.sub}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
