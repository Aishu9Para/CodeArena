import { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Camera, Edit2, Save, X, Globe, ExternalLink, Trophy, Code2, Award, GitFork, Activity, Star, Zap, TrendingUp } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { profileService } from '../../services/profile.service';
import { submissionService } from '../../services/submission.service';
import { User, Submission } from '../../types';
import { formatDate, getContestStatusBadge, getSubmissionStatusBadge, timeAgo } from '../../utils/helpers';
import { ProfileSkeleton } from '../../components/ui/PageSkeletons';
import Avatar from '../../components/ui/Avatar';
import ProgressBar from '../../components/ui/ProgressBar';
import DataTable, { Column } from '../../components/ui/DataTable';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';

// ─── Badge definitions ─────────────────────────────────────────────────────
const BADGE_DEFS = [
  { id: 'first_solve',    label: 'First Blood',    icon: '🎯', desc: 'Solve your first problem',      color: '#22C55E', req: (s: number) => s >= 1 },
  { id: 'ten_solves',     label: 'Problem Crusher', icon: '💪', desc: '10 problems solved',            color: '#6366F1', req: (s: number) => s >= 10 },
  { id: 'fifty_solves',   label: 'Code Ninja',      icon: '🥷', desc: '50 problems solved',            color: '#8B5CF6', req: (s: number) => s >= 50 },
  { id: 'first_contest',  label: 'Contestant',      icon: '🏟️', desc: 'Enter your first contest',     color: '#06B6D4', req: (_: number, c: number) => c >= 1 },
  { id: 'five_contests',  label: 'Arena Regular',   icon: '⚔️', desc: '5 contests completed',         color: '#F59E0B', req: (_: number, c: number) => c >= 5 },
  { id: 'first_cert',     label: 'Certified',       icon: '🏅', desc: 'Earn your first certificate',  color: '#EF4444', req: (_: number, __: number, ce: number) => ce >= 1 },
];

// ─── Activity heatmap (last 12 weeks) ──────────────────────────────────────
function ActivityHeatmap({ submissions }: { submissions: Submission[] }) {
  const weeks = 12;
  const now = new Date();
  const cells: { date: string; count: number }[] = [];
  for (let w = weeks - 1; w >= 0; w--) {
    for (let d = 0; d < 7; d++) {
      const dt = new Date(now);
      dt.setDate(now.getDate() - w * 7 - (6 - d));
      const dateStr = dt.toISOString().split('T')[0];
      const count = submissions.filter(s => s.submittedAt.startsWith(dateStr)).length;
      cells.push({ date: dateStr, count });
    }
  }
  const maxCount = Math.max(...cells.map(c => c.count), 1);
  const intensity = (n: number) => {
    if (n === 0) return 'rgba(51,65,85,0.5)';
    const pct = n / maxCount;
    if (pct < 0.25) return 'rgba(99,102,241,0.3)';
    if (pct < 0.5)  return 'rgba(99,102,241,0.55)';
    if (pct < 0.75) return 'rgba(99,102,241,0.75)';
    return '#6366F1';
  };
  return (
    <div>
      <p style={{ color: '#64748B', fontSize: '0.75rem', marginBottom: 8 }}>Submission activity — last 12 weeks</p>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${weeks * 7}, 1fr)`, gap: 2, overflowX: 'auto' }}>
        {cells.map(({ date, count }) => (
          <div key={date} title={`${date}: ${count} submission${count !== 1 ? 's' : ''}`}
            style={{ width: 12, height: 12, borderRadius: 3, background: intensity(count), cursor: 'default', transition: 'transform 0.1s' }}
            onMouseEnter={e => (e.target as HTMLElement).style.transform = 'scale(1.4)'}
            onMouseLeave={e => (e.target as HTMLElement).style.transform = ''} />
        ))}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8 }}>
        <span style={{ color: '#475569', fontSize: '0.7rem' }}>Less</span>
        {[0, 0.25, 0.5, 0.75, 1].map(p => (
          <div key={p} style={{ width: 10, height: 10, borderRadius: 2, background: intensity(p * maxCount) }} />
        ))}
        <span style={{ color: '#475569', fontSize: '0.7rem' }}>More</span>
      </div>
    </div>
  );
}

// ─── Stat mini card ────────────────────────────────────────────────────────
function MiniStat({ label, value, icon, color }: { label: string; value: string | number; icon: string; color: string }) {
  return (
    <div style={{ textAlign: 'center', padding: '16px 12px', background: `${color}10`, border: `1px solid ${color}25`, borderRadius: 14 }}>
      <div style={{ fontSize: '1.5rem', marginBottom: 4 }}>{icon}</div>
      <div style={{ color: 'var(--text)', fontWeight: 800, fontSize: '1.25rem', lineHeight: 1 }}>{value}</div>
      <div style={{ color: 'var(--text4)', fontSize: '0.7rem', marginTop: 3 }}>{label}</div>
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────
export default function ProfilePage() {
  const { userId } = useParams<{ userId?: string }>();
  const { user: authUser, refreshUser } = useAuth();
  const isOwn = !userId || userId === authUser?.id;
  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState({ totalContests: 0, totalSolved: 0, totalCerts: 0 });
  const [allSubs, setAllSubs] = useState<Submission[]>([]);
  const [activeTab, setActiveTab] = useState<'activity' | 'history' | 'certificates' | 'badges'>('activity');
  const fileRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({ name: '', college: '', bio: '', github: '', linkedin: '', website: '' });

  useEffect(() => {
    const fn = isOwn ? profileService.getMe() : profileService.getUser(userId!);
    fn.then((u: User) => {
      setProfile(u);
      setForm({ name: u.name, college: u.college || '', bio: u.profile?.bio || '', github: u.profile?.github || '', linkedin: u.profile?.linkedin || '', website: u.profile?.website || '' });
    }).catch(() => {}).finally(() => setLoading(false));
    profileService.getStats(isOwn ? undefined : userId).then(setStats).catch(() => {});
    submissionService.getMySubmissions({ limit: '100' }).then(d => setAllSubs(d.submissions || [])).catch(() => {});
  }, [userId, isOwn]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await profileService.update(form);
      await refreshUser();
      setEditing(false);
      toast.success('Profile updated');
      const u = await profileService.getMe();
      setProfile(u);
    } catch { toast.error('Failed to save'); }
    finally { setSaving(false); }
  };

  const handleAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await profileService.uploadAvatar(file);
      const u = await profileService.getMe();
      setProfile(u); await refreshUser();
      toast.success('Avatar updated');
    } catch { toast.error('Failed to upload'); }
  };

  if (loading) return <ProfileSkeleton />;
  if (!profile) return <div style={{ color: '#64748B', padding: '2rem' }}>User not found</div>;

  const earnedBadges = BADGE_DEFS.filter(b => b.req(stats.totalSolved, stats.totalContests, stats.totalCerts));
  const lockedBadges = BADGE_DEFS.filter(b => !b.req(stats.totalSolved, stats.totalContests, stats.totalCerts));

  // Build submission trend for chart
  const trendData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    const ds = d.toISOString().split('T')[0];
    return { day: d.toLocaleDateString('en', { weekday: 'short' }), count: allSubs.filter(s => s.submittedAt.startsWith(ds)).length };
  });

  const historyColumns: Column<Record<string, unknown>>[] = [
    { key: 'title', label: 'Contest', render: (r) => <span style={{ color: 'var(--text)', fontWeight: 500 }}>{String(r.title)}</span> },
    { key: 'startTime', label: 'Date', render: (r) => <span style={{ color: '#64748B' }}>{formatDate(String(r.startTime))}</span> },
    { key: 'status', label: 'Status', render: (r) => { const { label, cls } = getContestStatusBadge(r.status as never); return <span className={`badge ${cls}`}>{label}</span>; } },
  ];

  const subColumns: Column<Record<string, unknown>>[] = [
    { key: 'problem', label: 'Problem', render: (r) => { const s = r as unknown as Submission; return <span style={{ color: 'var(--text)', fontWeight: 500 }}>{s.problem?.title || '—'}</span>; } },
    { key: 'language', label: 'Language', render: (r) => <span className="badge badge-gray">{String(r.language)}</span> },
    { key: 'status', label: 'Result', render: (r) => { const { label, cls } = getSubmissionStatusBadge(r.status as never); return <span className={`badge ${cls}`}>{label}</span>; } },
    { key: 'submittedAt', label: 'Time', render: (r) => <span style={{ color: '#475569', fontSize: '0.8rem' }}>{timeAgo(String(r.submittedAt))}</span> },
  ];

  return (
    <div className="animate-fade-in" style={{ maxWidth: 960, margin: '0 auto' }}>
      {/* Cover */}
      <div className="profile-cover" style={{ position: 'relative', height: 160, borderRadius: 20, marginBottom: 60, background: 'linear-gradient(135deg, rgba(99,102,241,0.3), rgba(139,92,246,0.2), rgba(6,182,212,0.15))', border: '1px solid rgba(99,102,241,0.2)', overflow: 'visible' }}>
        <div className="hero-grid" style={{ position: 'absolute', inset: 0, opacity: 0.2, borderRadius: 20 }} />
        {/* Avatar */}
        <div className="profile-avatar-wrap" style={{ position: 'absolute', bottom: -40, left: 24, display: 'flex', alignItems: 'flex-end', gap: 16 }}>
          <div style={{ position: 'relative' }}>
            <Avatar src={profile.profile?.avatarUrl} name={profile.name} size="xl" shape="square" />
            {isOwn && (
              <button onClick={() => fileRef.current?.click()} aria-label="Change avatar"
                style={{ position: 'absolute', bottom: -2, right: -2, width: 28, height: 28, borderRadius: 9, background: 'linear-gradient(135deg,#6366F1,#8B5CF6)', border: '2px solid #0B1120', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                <Camera size={13} style={{ color: '#fff' }} />
              </button>
            )}
            <input ref={fileRef} type="file" accept="image/*" className="sr-only" aria-label="Upload avatar image" onChange={handleAvatar} />
          </div>
        </div>
        {/* Edit button */}
        {isOwn && !editing && (
          <button onClick={() => setEditing(true)} className="btn-secondary"
            style={{ position: 'absolute', top: 14, right: 14, gap: 6, padding: '6px 14px', fontSize: '0.8rem' }}>
            <Edit2 size={13} /> Edit Profile
          </button>
        )}
      </div>

      {/* Name + meta */}
      <div style={{ marginBottom: 24 }}>
        {editing ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 500, padding: '16px 20px', background: 'var(--card)', borderRadius: 16, border: '1px solid var(--border)' }}>
            {[{ label: 'Name', key: 'name', type: 'input' }, { label: 'College', key: 'college', type: 'input' }, { label: 'Bio', key: 'bio', type: 'textarea' }, { label: 'GitHub', key: 'github', type: 'input' }, { label: 'LinkedIn', key: 'linkedin', type: 'input' }, { label: 'Website', key: 'website', type: 'input' }].map(f => (
              <div key={f.key}>
                <label style={{ color: 'var(--text3)', fontSize: '0.75rem', marginBottom: 4, display: 'block' }}>{f.label}</label>
                {f.type === 'textarea'
                  ? <textarea value={form[f.key as keyof typeof form]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} className="input" rows={2} style={{ resize: 'vertical' }} />
                  : <input type="text" value={form[f.key as keyof typeof form]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} className="input" />}
              </div>
            ))}
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={handleSave} disabled={saving} className="btn-primary" style={{ gap: 6, padding: '6px 14px', fontSize: '0.8rem' }}><Save size={13} />{saving ? 'Saving…' : 'Save'}</button>
              <button onClick={() => setEditing(false)} className="btn-secondary" style={{ gap: 6, padding: '6px 14px', fontSize: '0.8rem' }}><X size={13} />Cancel</button>
            </div>
          </div>
        ) : (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 4 }}>
              <h1 style={{ color: 'var(--text)', fontWeight: 800, fontSize: '1.5rem', letterSpacing: '-0.02em' }}>{profile.name}</h1>
              <span className={`badge ${profile.role === 'ADMIN' ? 'badge-red' : profile.role === 'ORGANIZER' ? 'badge-purple' : 'badge-indigo'}`}>{profile.role}</span>
              {earnedBadges.length > 0 && <span style={{ fontSize: '0.75rem', color: '#64748B' }}>{earnedBadges.length} badge{earnedBadges.length !== 1 ? 's' : ''}</span>}
            </div>
            {profile.college && <p style={{ color: '#64748B', fontSize: '0.875rem', marginBottom: 6 }}>{profile.college}</p>}
            {profile.profile?.bio && <p style={{ color: '#94A3B8', fontSize: '0.875rem', lineHeight: 1.6, maxWidth: 480, marginBottom: 10 }}>{profile.profile.bio}</p>}
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
              {profile.profile?.github && <a href={`https://github.com/${profile.profile.github}`} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#64748B', fontSize: '0.8rem', textDecoration: 'none' }} onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = '#a5b4fc'} onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = '#64748B'}><GitFork size={13} />{profile.profile.github}</a>}
              {profile.profile?.linkedin && <a href={`https://linkedin.com/in/${profile.profile.linkedin}`} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#64748B', fontSize: '0.8rem', textDecoration: 'none' }} onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = '#a5b4fc'} onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = '#64748B'}><ExternalLink size={13} />LinkedIn</a>}
              {profile.profile?.website && <a href={profile.profile.website} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#64748B', fontSize: '0.8rem', textDecoration: 'none' }} onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = '#a5b4fc'} onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = '#64748B'}><Globe size={13} />Website</a>}
              <span style={{ color: '#334155', fontSize: '0.75rem' }}>Joined {formatDate(profile.createdAt)}</span>
            </div>
          </div>
        )}
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 24 }} className="stats-grid-4">
        <MiniStat label="Problems Solved" value={stats.totalSolved} icon="⚡" color="#6366F1" />
        <MiniStat label="Contests" value={stats.totalContests} icon="🏆" color="#F59E0B" />
        <MiniStat label="Certificates" value={stats.totalCerts} icon="🏅" color="#22C55E" />
        <MiniStat label="Submissions" value={allSubs.length} icon="📤" color="#06B6D4" />
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 2, background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 14, padding: 4, marginBottom: 20, width: 'fit-content' }}>
        {([['activity','Activity',Activity],['history','History',Trophy],['certificates','Certs',Award],['badges','Badges',Star]] as const).map(([k,l,I]) => (
          <button key={k} onClick={() => setActiveTab(k as typeof activeTab)}
            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 10, fontSize: '0.8rem', fontWeight: activeTab === k ? 600 : 500, cursor: 'pointer', background: activeTab === k ? 'linear-gradient(135deg, rgba(99,102,241,0.3), rgba(139,92,246,0.2))' : 'transparent', border: activeTab === k ? '1px solid rgba(99,102,241,0.3)' : '1px solid transparent', color: activeTab === k ? '#a5b4fc' : '#64748B', transition: 'all 0.15s' }}>
            <I size={13} />{l}
          </button>
        ))}
      </div>

      {/* Tab: Activity */}
      {activeTab === 'activity' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 20, padding: 24 }}>
            <h3 style={{ color: 'var(--text)', fontWeight: 600, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}><Activity size={16} style={{ color: '#6366F1' }} />Submission Activity</h3>
            <ActivityHeatmap submissions={allSubs} />
          </div>
          <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 20, padding: 24 }}>
            <h3 style={{ color: 'var(--text)', fontWeight: 600, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}><TrendingUp size={16} style={{ color: '#22C55E' }} />Submissions This Week</h3>
            <ResponsiveContainer width="100%" height={160}>
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="subGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" stroke="transparent" tick={{ fill: '#475569', fontSize: 11 }} />
                <YAxis stroke="transparent" tick={{ fill: '#475569', fontSize: 11 }} allowDecimals={false} />
                <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 10 }} labelStyle={{ color: 'var(--text)' }} />
                <Area type="monotone" dataKey="count" stroke="#6366F1" strokeWidth={2} fill="url(#subGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          {allSubs.length > 0 && (
            <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 20, padding: 24 }}>
              <h3 style={{ color: 'var(--text)', fontWeight: 600, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}><Zap size={16} style={{ color: '#8B5CF6' }} />Recent Submissions</h3>
              <DataTable columns={subColumns} data={allSubs.slice(0, 8) as unknown as Record<string, unknown>[]} emptyTitle="No submissions yet" rowKey={r => String(r.id)} />
            </div>
          )}
        </div>
      )}

      {/* Tab: Contest History */}
      {activeTab === 'history' && (
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 20, padding: 24 }}>
          <h3 style={{ color: 'var(--text)', fontWeight: 600, marginBottom: 16 }}>Contest History</h3>
          {profile.registrations && profile.registrations.length > 0 ? (
            <DataTable
              columns={historyColumns}
              data={(profile.registrations as { id: string; contest: { id: string; title: string; status: string; startTime: string } }[]).map(r => ({ id: r.id, title: r.contest.title, startTime: r.contest.startTime, status: r.contest.status }) as Record<string, unknown>)}
              emptyTitle="No contests yet" rowKey={r => String(r.id)} />
          ) : (
            <p style={{ color: '#475569', textAlign: 'center', padding: '2rem' }}>No contest history yet</p>
          )}
        </div>
      )}

      {/* Tab: Certificates */}
      {activeTab === 'certificates' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
          {profile.certificates && profile.certificates.length > 0
            ? (profile.certificates as { id: string; contest: { title: string }; rank: number | null; issuedAt: string }[]).map(c => (
                <div key={c.id} style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.12), rgba(139,92,246,0.08))', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 16, padding: 20 }}>
                  <div style={{ fontSize: '2rem', marginBottom: 10 }}>{c.rank === 1 ? '🥇' : c.rank === 2 ? '🥈' : c.rank === 3 ? '🥉' : '🏅'}</div>
                  <p style={{ color: 'var(--text)', fontWeight: 600, fontSize: '0.9rem', marginBottom: 4 }}>{c.contest.title}</p>
                  {c.rank && <p style={{ color: '#F59E0B', fontSize: '0.8rem', marginBottom: 4 }}>Rank #{c.rank}</p>}
                  <p style={{ color: '#475569', fontSize: '0.75rem' }}>{formatDate(c.issuedAt)}</p>
                  <Link to="/certificates" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 12, color: '#a5b4fc', fontSize: '0.8rem', textDecoration: 'none' }}>Download PDF →</Link>
                </div>
              ))
            : <p style={{ color: '#475569', textAlign: 'center', padding: '2rem', gridColumn: '1/-1' }}>No certificates earned yet</p>}
        </div>
      )}

      {/* Tab: Badges */}
      {activeTab === 'badges' && (
        <div>
          {earnedBadges.length > 0 && (
            <div style={{ marginBottom: 24 }}>
              <p style={{ color: '#94A3B8', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>Earned ({earnedBadges.length})</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12 }}>
                {earnedBadges.map(b => (
                  <div key={b.id} style={{ background: `${b.color}12`, border: `1px solid ${b.color}30`, borderRadius: 14, padding: 16, textAlign: 'center' }}>
                    <div style={{ fontSize: '2rem', marginBottom: 8 }}>{b.icon}</div>
                    <p style={{ color: 'var(--text)', fontWeight: 600, fontSize: '0.85rem', marginBottom: 4 }}>{b.label}</p>
                    <p style={{ color: '#64748B', fontSize: '0.7rem' }}>{b.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
          {lockedBadges.length > 0 && (
            <div>
              <p style={{ color: '#334155', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>Locked ({lockedBadges.length})</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12 }}>
                {lockedBadges.map(b => (
                  <div key={b.id} style={{ background: 'rgba(30,41,59,0.4)', border: '1px solid rgba(51,65,85,0.4)', borderRadius: 14, padding: 16, textAlign: 'center', opacity: 0.5 }}>
                    <div style={{ fontSize: '2rem', marginBottom: 8, filter: 'grayscale(1)' }}>{b.icon}</div>
                    <p style={{ color: '#94A3B8', fontWeight: 600, fontSize: '0.85rem', marginBottom: 4 }}>{b.label}</p>
                    <p style={{ color: '#475569', fontSize: '0.7rem' }}>{b.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
      {isOwn && <div style={{ marginTop: 24 }}><Link to="/settings" className="btn-secondary" style={{ gap: 8, fontSize: '0.875rem' }}>Manage Settings →</Link></div>}
    </div>
  );
}
