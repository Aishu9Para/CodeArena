import { useEffect, useState } from 'react';
import { Bell, Check, Trash2, CheckCheck } from 'lucide-react';
import { notificationService } from '../../services/notification.service';
import { Notification } from '../../types';
import { timeAgo } from '../../utils/helpers';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';
import toast from 'react-hot-toast';

const typeIcon: Record<string, string> = {
  CONTEST_STARTED: '🚀', CONTEST_ENDING_SOON: '⏰', CONTEST_REGISTERED: '✅',
  ANNOUNCEMENT: '📢', CERTIFICATE_READY: '🏅', SUBMISSION_RESULT: '💻',
  ROLE_CHANGED: '👤', CONTEST_APPROVED: '✅', CONTEST_REJECTED: '❌', SYSTEM: '🔔',
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetch = () => {
    notificationService.getAll({ limit: '50' })
      .then(d => { setNotifications(d.notifications); setUnread(d.unread); })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetch(); }, []);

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
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Notifications</h1>
          {unread > 0 && <p className="text-blue-400 text-sm mt-1">{unread} unread</p>}
        </div>
        {unread > 0 && (
          <button onClick={markAll} className="btn-secondary text-sm flex items-center gap-2">
            <CheckCheck size={14} /> Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState icon={Bell} title="No notifications" description="You're all caught up!" />
      ) : (
        <div className="space-y-2">
          {notifications.map(n => (
            <div key={n.id} className={`card flex items-start gap-4 ${!n.isRead ? 'border-blue-500/30 bg-blue-950/20' : ''}`}>
              <span className="text-2xl flex-shrink-0 mt-0.5">{typeIcon[n.type] || '🔔'}</span>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium ${!n.isRead ? 'text-white' : 'text-slate-300'}`}>{n.title}</p>
                <p className="text-slate-400 text-xs mt-0.5 leading-relaxed">{n.message}</p>
                <p className="text-slate-600 text-xs mt-1">{timeAgo(n.createdAt)}</p>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                {!n.isRead && (
                  <button onClick={() => markRead(n.id)} title="Mark as read"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-green-400 hover:bg-green-500/10 transition-colors">
                    <Check size={14} />
                  </button>
                )}
                <button onClick={() => deleteN(n.id)} title="Delete"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
