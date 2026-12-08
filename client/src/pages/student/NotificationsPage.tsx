import { useEffect, useState } from 'react';
import { Bell, Check, Trash2, CheckCheck, Megaphone, Trophy, Code2, Award, Info } from 'lucide-react';
import { notificationService } from '../../services/notification.service';
import { Notification, NotificationType } from '../../types';
import { timeAgo } from '../../utils/helpers';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { EmptyNotifications } from '../../components/ui/EmptyStates';
import toast from 'react-hot-toast';

const TYPE_CONFIG: Record<NotificationType, { icon: React.ElementType; color: string; bg: string }> = {
  CONTEST_STARTED:    { icon: Trophy,    color: '#22c55e', bg: 'rgba(34,197,94,.12)'   },
  CONTEST_ENDING_SOON:{ icon: Bell,      color: '#f59e0b', bg: 'rgba(245,158,11,.12)'  },
  CONTEST_REGISTERED: { icon: Trophy,    color: '#6366f1', bg: 'rgba(99,102,241,.12)'  },
  ANNOUNCEMENT:       { icon: Megaphone, color: '#06b6d4', bg: 'rgba(6,182,212,.12)'   },
  CERTIFICATE_READY:  { icon: Award,     color: '#f59e0b', bg: 'rgba(245,158,11,.12)'  },
  SUBMISSION_RESULT:  { icon: Code2,     color: '#8b5cf6', bg: 'rgba(139,92,246,.12)'  },
  ROLE_CHANGED:       { icon: Info,      color: '#94a3b8', bg: 'rgba(100,116,139,.12)' },
  CONTEST_APPROVED:   { icon: Trophy,    color: '#22c55e', bg: 'rgba(34,197,94,.12)'   },
  CONTEST_REJECTED:   { icon: Trophy,    color: '#ef4444', bg: 'rgba(239,68,68,.12)'   },
  SYSTEM:             { icon: Bell,      color: '#94a3b8', bg: 'rgba(100,116,139,.12)' },
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchAll = () => {
    notificationService.getAll({ limit: '50' })
      .then(d => { setNotifications(d.notifications || []); setUnread(d.unread || 0); })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchAll(); }, []);

  const markRead = async (id: string) => {
    await notificationService.markRead(id);
    setNotifications(ns => ns.map(n => n.id === id ? { ...n, isRead: true } : n));
    setUnread(u => Math.max(0, u - 1));
  };

  const markAll = async () => {
    await notificationService.markAllRead();
    setNotifications(ns => ns.map(n => ({ ...n, isRead: true })));
    setUnread(0);
    toast.success('All marked as read');
  };

  const deleteN = async (id: string) => {
    await notificationService.delete(id);
    setNotifications(ns => ns.filter(n => n.id !== id));
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="animate-fade-in" style={{ maxWidth: 680, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: '1.6rem', letterSpacing: '-.03em', marginBottom: 4 }}>
            Notifications
          </h1>
          {unread > 0 && (
            <p style={{ color: '#6366f1', fontSize: '.875rem', fontWeight: 600 }}>
              {unread} unread notification{unread !== 1 ? 's' : ''}
            </p>
          )}
        </div>
        {unread > 0 && (
          <button onClick={markAll}
            style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 14px', borderRadius: 10, background: 'rgba(99,102,241,.1)', border: '1px solid rgba(99,102,241,.25)', color: '#a5b4fc', fontSize: '.8rem', fontWeight: 600, cursor: 'pointer', transition: 'all .15s', fontFamily: "'Inter',sans-serif" }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(99,102,241,.18)'}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'rgba(99,102,241,.1)'}>
            <CheckCheck size={14} /> Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyNotifications />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {notifications.map(n => {
            const cfg = TYPE_CONFIG[n.type] || TYPE_CONFIG.SYSTEM;
            const IconComp = cfg.icon;
            return (
              <div key={n.id}
                style={{
                  display: 'flex', alignItems: 'flex-start', gap: 14,
                  padding: '14px 16px', borderRadius: 16,
                  background: !n.isRead ? 'rgba(99,102,241,.06)' : 'var(--card)',
                  border: `1px solid ${!n.isRead ? 'rgba(99,102,241,.22)' : 'var(--border)'}`,
                  transition: 'all .2s',
                }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = 'rgba(99,102,241,.3)'}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = !n.isRead ? 'rgba(99,102,241,.22)' : 'var(--border)'}>

                {/* Icon */}
                <div style={{ width: 36, height: 36, borderRadius: 10, background: cfg.bg, border: `1px solid ${cfg.color}25`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <IconComp size={16} style={{ color: cfg.color }} />
                </div>

                {/* Content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ color: n.isRead ? 'var(--text2)' : 'var(--text)', fontWeight: n.isRead ? 400 : 600, fontSize: '.875rem', marginBottom: 3, lineHeight: 1.4 }}>
                    {n.title}
                  </p>
                  <p style={{ color: 'var(--text3)', fontSize: '.8rem', lineHeight: 1.5, marginBottom: 5 }}>
                    {n.message}
                  </p>
                  <p style={{ color: 'var(--text5)', fontSize: '.72rem' }}>{timeAgo(n.createdAt)}</p>
                </div>

                {/* Unread dot + actions */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                  {!n.isRead && (
                    <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#6366f1', marginRight: 4 }} />
                  )}
                  {!n.isRead && (
                    <button onClick={() => markRead(n.id)} title="Mark as read"
                      style={{ width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 8, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text4)', transition: 'all .15s' }}
                      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(34,197,94,.12)'; (e.currentTarget as HTMLElement).style.color = '#22c55e'; }}
                      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'none'; (e.currentTarget as HTMLElement).style.color = 'var(--text4)'; }}>
                      <Check size={13} />
                    </button>
                  )}
                  <button onClick={() => deleteN(n.id)} title="Delete"
                    style={{ width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 8, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text4)', transition: 'all .15s' }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(239,68,68,.1)'; (e.currentTarget as HTMLElement).style.color = '#ef4444'; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'none'; (e.currentTarget as HTMLElement).style.color = 'var(--text4)'; }}>
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
