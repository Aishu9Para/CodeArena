import { useEffect, useState } from 'react';
import { Users, Trophy, Code2, BarChart3 } from 'lucide-react';
import { adminService } from '../../services/admin.service';
import { AdminAnalytics } from '../../types';
import StatsCard from '../../components/ui/StatsCard';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line,
} from 'recharts';

const COLORS = ['#3b82f6', '#8b5cf6', '#22c55e', '#f59e0b', '#ef4444', '#06b6d4'];

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService.getAnalytics().then(setAnalytics).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (!analytics) return <div className="text-slate-400">Failed to load</div>;

  const rolePie = [
    { name: 'Students', value: analytics.totalStudents },
    { name: 'Organizers', value: analytics.totalOrganizers },
    { name: 'Admins', value: analytics.totalAdmins },
  ];

  const contestStatusData = analytics.contestsByStatus.map(cs => ({
    name: cs.status.replace(/_/g, ' '),
    value: cs._count._all,
  }));

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>Platform Analytics</h1>
        <p style={{ color: 'var(--text3)', marginTop: 4 }}>Comprehensive platform statistics</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard title="Total Users" value={analytics.totalUsers} icon={Users} color="blue" />
        <StatsCard title="Total Contests" value={analytics.totalContests} icon={Trophy} color="purple" />
        <StatsCard title="Total Problems" value={analytics.totalProblems} icon={Code2} color="green" />
        <StatsCard title="Submissions" value={analytics.totalSubmissions} icon={BarChart3} color="yellow" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly registrations */}
        <div className="card">
          <h3 className="font-semibold mb-4" style={{ color: 'var(--text)' }}>Monthly User Registrations</h3>
          {analytics.recentUsers.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={analytics.recentUsers}>
                <XAxis dataKey="month" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8 }} labelStyle={{ color: 'var(--text2)' }} />
                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-slate-500 text-sm text-center py-10">No data yet</p>}
        </div>

        {/* User role breakdown */}
        <div className="card">
          <h3 className="font-semibold mb-4" style={{ color: 'var(--text)' }}>User Roles</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={rolePie} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}>
                {rolePie.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Legend wrapperStyle={{ color: '#94a3b8', fontSize: 12 }} />
              <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Contest status breakdown */}
        <div className="card lg:col-span-2">
          <h3 className="font-semibold mb-4" style={{ color: 'var(--text)' }}>Contests by Status</h3>
          {contestStatusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={contestStatusData} layout="vertical">
                <XAxis type="number" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis type="category" dataKey="name" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} width={130} />
                <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8 }} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {contestStatusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-slate-500 text-sm text-center py-10">No contest data yet</p>}
        </div>
      </div>
    </div>
  );
}
