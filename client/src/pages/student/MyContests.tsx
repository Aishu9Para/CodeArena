import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, ChevronRight, Calendar, Clock, Zap } from 'lucide-react';
import { contestService } from '../../services/contest.service';
import { Registration } from '../../types';
import { getContestStatusBadge, formatDateTime, formatDuration } from '../../utils/helpers';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';

const TABS = [
  { key: 'all',       label: 'All',       },
  { key: 'upcoming',  label: 'Upcoming',  },
  { key: 'running',   label: '🔴 Live',   },
  { key: 'completed', label: 'Completed', },
] as const;

export default function MyContests() {
  const [regs, setRegs] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<typeof TABS[number]['key']>('all');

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
    const end   = new Date(r.contest.endTime).getTime();
    switch (tab) {
      case 'upcoming':  return now < start;
      case 'running':   return now >= start && now <= end;
      case 'completed': return now > end;
      default:          return true;
    }
  });

  if (loading) return <LoadingSpinner />;

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: '1.6rem', letterSpacing: '-.03em', marginBottom: 4 }}>
          My Contests
        </h1>
        <p style={{ color: 'var(--text4)', fontSize: '.9rem' }}>
          {regs.length} contest{regs.length !== 1 ? 's' : ''} registered
        </p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 14, padding: 4, marginBottom: 24, width: 'fit-content' }}>
        {TABS.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            style={{
              padding: '7px 16px', borderRadius: 10, fontSize: '.8rem', fontWeight: 500,
              cursor: 'pointer', border: 'none', fontFamily: "'Inter',sans-serif", transition: 'all .15s',
              background: tab === t.key ? 'linear-gradient(135deg,#6366f1,#8b5cf6)' : 'transparent',
              color: tab === t.key ? '#fff' : 'var(--text3)',
              boxShadow: tab === t.key ? '0 2px 8px rgba(99,102,241,.35)' : 'none',
            }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <EmptyState icon={Trophy}
          title={tab === 'all' ? "No contests yet" : `No ${tab} contests`}
          description={tab === 'all' ? "You haven't registered for any contests yet." : `No contests in the ${tab} category.`}
          action={<Link to="/contests" className="btn btn-primary btn-sm">Browse Contests</Link>} />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
          {filtered.map(r => {
            if (!r.contest) return null;
            const start = new Date(r.contest.startTime).getTime();
            const end   = new Date(r.contest.endTime).getTime();
            const isLive = now >= start && now <= end;
            const isOver = now > end;
            const { label, cls } = getContestStatusBadge(r.contest.status);

            return (
              <div key={r.id} className="card" style={isLive ? { borderColor: 'rgba(34,197,94,.35)', boxShadow: '0 0 20px rgba(34,197,94,.08)' } : {}}>
                {/* Status row */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                  <span className={`badge ${cls}`}>{label}</span>
                  {isLive && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#4ade80', fontSize: '.75rem', fontWeight: 700 }}>
                      <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#22c55e', animation: 'livePulse 1.5s ease-in-out infinite' }} />
                      LIVE
                    </span>
                  )}
                </div>

                {/* Title */}
                <h3 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: '1rem', marginBottom: 6, color: 'var(--text)' }}>
                  {r.contest.title}
                </h3>

                {/* Meta */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginBottom: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7, color: 'var(--text4)', fontSize: '.8rem' }}>
                    <Calendar size={12} />
                    <span>{formatDateTime(r.contest.startTime)}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7, color: 'var(--text4)', fontSize: '.8rem' }}>
                    <Clock size={12} />
                    <span>{formatDuration(r.contest.duration)}</span>
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: 8 }}>
                  {isLive ? (
                    <Link to={`/contests/${r.contestId}/workspace`} className="btn btn-primary btn-sm"
                      style={{ flex: 1, justifyContent: 'center', gap: 6 }}>
                      <Zap size={13} /> Enter Workspace
                    </Link>
                  ) : (
                    <Link to={`/contests/${r.contestId}`} className="btn btn-secondary btn-sm"
                      style={{ flex: 1, justifyContent: 'center' }}>
                      View Details
                    </Link>
                  )}
                  {isOver && (
                    <Link to={`/leaderboard/${r.contestId}`} className="btn btn-secondary btn-sm"
                      style={{ gap: 4 }}>
                      <Trophy size={12} /> Results
                    </Link>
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
