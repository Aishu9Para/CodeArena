import { useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Trophy, Code2, Award, Megaphone, CheckCheck, X, Check } from 'lucide-react';
import { Notification } from '../types';
import { timeAgo } from '../utils/helpers';

const typeIcon: Record<string, React.ElementType> = {
  CONTEST_STARTED: Trophy, CONTEST_ENDING_SOON: Trophy, CONTEST_REGISTERED: Trophy,
  ANNOUNCEMENT: Megaphone, CERTIFICATE_READY: Award, SUBMISSION_RESULT: Code2,
  ROLE_CHANGED: Bell, CONTEST_APPROVED: Trophy, CONTEST_REJECTED: Trophy, SYSTEM: Bell,
};
const typeColor: Record<string, string> = {
  CONTEST_STARTED: '#22C55E', CONTEST_ENDING_SOON: '#F59E0B', CONTEST_REGISTERED: '#6366F1',
  ANNOUNCEMENT: '#06B6D4', CERTIFICATE_READY: '#F59E0B', SUBMISSION_RESULT: '#8B5CF6',
  ROLE_CHANGED: '#64748B', CONTEST_APPROVED: '#22C55E', CONTEST_REJECTED: '#EF4444', SYSTEM: '#64748B',
};

interface Props {
  isOpen: boolean;
  onClose: () => void;
  notifications: Notification[];
  unreadCount: number;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
}

export default function NotificationDropdown({ isOpen, onClose, notifications, unreadCount, onMarkRead, onMarkAllRead }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) onClose(); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [onClose]);

  if (!isOpen) return null;

  return (
    <div ref={ref} className="animate-scale-in" style={{
      position: 'absolute', top: 'calc(100% + 8px)', right: 0,
      width: 360, maxHeight: 480,
      background: '#111827',
      border: '1px solid rgba(99,102,241,0.2)',
      borderRadius: 20,
      boxShadow: '0 20px 60px rgba(0,0,0,0.5), 0 0 0 1px rgba(99,102,241,0.1)',
      display: 'flex', flexDirection: 'column',
      zIndex: 100, overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{ padding: '14px 18px 12px', borderBottom: '1px solid rgba(99,102,241,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ color: '#F8FAFC', fontWeight: 700, fontSize: '0.9rem' }}>Notifications</span>
          {unreadCount > 0 && (
            <span style={{ background: 'linear-gradient(135deg,#6366F1,#8B5CF6)', color: '#fff', fontSize: '0.65rem', fontWeight: 700, padding: '2px 7px', borderRadius: 99 }}>
              {unreadCount}
            </span>
          )}
        </div>
        {unreadCount > 0 && (
          <button onClick={onMarkAllRead} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6366F1', fontSize: '0.75rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
            <CheckCheck size={13} /> All read
          </button>
        )}
      </div>

      {/* List */}
      <div style={{ overflowY: 'auto', flex: 1 }}>
        {notifications.length === 0 ? (
          <div style={{ padding: '40px 20px', textAlign: 'center' }}>
            <Bell size={32} style={{ color: '#334155', margin: '0 auto 12px' }} />
            <p style={{ color: '#64748B', fontSize: '0.875rem' }}>You're all caught up!</p>
          </div>
        ) : notifications.slice(0, 20).map(n => {
          const Icon = typeIcon[n.type] || Bell;
          const color = typeColor[n.type] || '#64748B';
          return (
            <div key={n.id}
              onClick={() => { onMarkRead(n.id); if (n.link) { navigate(n.link); onClose(); } }}
              style={{
                display: 'flex', alignItems: 'flex-start', gap: 12, padding: '12px 16px',
                cursor: n.link ? 'pointer' : 'default',
                background: !n.isRead ? 'rgba(99,102,241,0.05)' : 'transparent',
                borderLeft: !n.isRead ? '2px solid #6366F1' : '2px solid transparent',
                borderBottom: '1px solid rgba(51,65,85,0.3)',
                transition: 'background 0.15s',
              }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(99,102,241,0.08)'}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = !n.isRead ? 'rgba(99,102,241,0.05)' : 'transparent'}
            >
              <div style={{ width: 32, height: 32, borderRadius: 10, background: `${color}18`, border: `1px solid ${color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon size={15} style={{ color }} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ color: n.isRead ? '#94A3B8' : '#F8FAFC', fontSize: '0.8rem', fontWeight: n.isRead ? 400 : 600, lineHeight: 1.4 }}>{n.title}</p>
                <p style={{ color: '#64748B', fontSize: '0.75rem', lineHeight: 1.4, marginTop: 2, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' as const }}>{n.message}</p>
                <p style={{ color: '#334155', fontSize: '0.7rem', marginTop: 4 }}>{timeAgo(n.createdAt)}</p>
              </div>
              {!n.isRead && (
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#6366F1', flexShrink: 0, marginTop: 6 }} />
              )}
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div style={{ padding: '10px 16px', borderTop: '1px solid rgba(99,102,241,0.12)', flexShrink: 0 }}>
        <button onClick={() => { navigate('/notifications'); onClose(); }}
          style={{ width: '100%', padding: '8px', background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.15)', borderRadius: 10, color: '#a5b4fc', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s' }}
          onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(99,102,241,0.15)'}
          onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'rgba(99,102,241,0.08)'}>
          View all notifications
        </button>
      </div>
    </div>
  );
}
