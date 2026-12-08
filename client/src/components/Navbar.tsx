import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Code2, Bell, User, LogOut, ChevronDown, Menu, X, Sun, Moon, Zap, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import NotificationDropdown from './NotificationDropdown';
import { notificationService } from '../services/notification.service';
import { Notification } from '../types';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unread, setUnread] = useState(0);
  const dropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', h);
    return () => window.removeEventListener('scroll', h);
  }, []);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) setDropdownOpen(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    notificationService.getAll({ limit: '20' })
      .then(d => { setNotifications(d.notifications || []); setUnread(d.unread || 0); })
      .catch(() => {});
  }, [isAuthenticated]);

  const handleLogout = () => { setDropdownOpen(false); logout(); navigate('/'); };
  const dashboardPath = user?.role === 'ADMIN' ? '/admin' : user?.role === 'ORGANIZER' ? '/organizer' : '/dashboard';
  const navLinks = [
    { to: '/contests', label: 'Contests' },
    ...(isAuthenticated ? [{ to: dashboardPath, label: 'Dashboard' }] : []),
  ];
  const isActive = (path: string) => location.pathname.startsWith(path);
  const handleMarkRead = async (id: string) => {
    await notificationService.markRead(id);
    setNotifications(ns => ns.map(n => n.id === id ? { ...n, isRead: true } : n));
    setUnread(u => Math.max(0, u - 1));
  };
  const handleMarkAll = async () => {
    await notificationService.markAllRead();
    setNotifications(ns => ns.map(n => ({ ...n, isRead: true })));
    setUnread(0);
  };

  return (
    <nav className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'glass shadow-lg shadow-black/30 border-b border-[rgba(99,102,241,0.15)]' : 'bg-transparent border-b border-transparent'}`}
      style={{ backdropFilter: scrolled ? 'blur(20px) saturate(1.8)' : 'none' }}>
      <div className="max-w-[1400px] mx-auto px-8 lg:px-12 h-20 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 font-bold text-xl flex-shrink-0 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center shadow-lg group-hover:shadow-[0_0_16px_rgba(99,102,241,0.5)] transition-shadow duration-300">
            <Code2 size={18} className="text-white" />
          </div>
          <span className="gradient-text text-lg tracking-tight">CodeArena</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-1 flex-1 justify-center">
          {navLinks.map(l => (
            <Link key={l.to} to={l.to}
              className={`relative px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 group ${isActive(l.to) ? 'text-[#a5b4fc]' : 'text-[#94A3B8] hover:text-[#f1f5f9]'}`}>
              {isActive(l.to) && <span className="absolute inset-0 rounded-xl bg-gradient-to-r from-[rgba(99,102,241,0.2)] to-[rgba(139,92,246,0.15)] border border-[rgba(99,102,241,0.3)]" />}
              <span className="relative">{l.label}</span>
              {!isActive(l.to) && <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-0.5 bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] rounded-full transition-all duration-200 group-hover:w-4/5" />}
            </Link>
          ))}
        </div>

        {/* Right */}
        <div className="flex items-center gap-1.5">
          {/* Ctrl+K */}
          <button onClick={() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }))}
            className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl transition-colors"
            style={{ fontSize: '0.75rem', background: 'var(--card)', border: '1px solid var(--border)', color: 'var(--text4)' }}>
            <Search size={13} />
            <kbd style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 4, padding: '1px 4px', fontSize: '0.65rem' }}>⌘K</kbd>
          </button>

          <button onClick={toggleTheme}
            className="hidden md:flex w-9 h-9 items-center justify-center rounded-xl text-[#94A3B8] hover:text-white hover:bg-white/8 transition-all duration-200 border border-transparent hover:border-[rgba(99,102,241,0.2)]">
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          {isAuthenticated && user ? (
            <>
              {/* Notifications */}
              <div className="relative">
                <button onClick={() => setNotifOpen(o => !o)}
                  className="relative w-9 h-9 flex items-center justify-center rounded-xl text-[#94A3B8] hover:text-white hover:bg-white/8 transition-all duration-200 border border-transparent hover:border-[rgba(99,102,241,0.2)]">
                  <Bell size={16} />
                  {unread > 0 && <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#EF4444] rounded-full border border-[#0B1120] animate-live" />}
                </button>
                <NotificationDropdown isOpen={notifOpen} onClose={() => setNotifOpen(false)}
                  notifications={notifications} unreadCount={unread} onMarkRead={handleMarkRead} onMarkAllRead={handleMarkAll} />
              </div>

              {/* User dropdown */}
              <div className="relative hidden md:block" ref={dropRef}>
                <button onClick={() => setDropdownOpen(o => !o)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-[rgba(99,102,241,0.12)] border border-transparent hover:border-[rgba(99,102,241,0.25)] transition-all duration-200">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center text-xs font-bold text-white shadow-sm">
                    {user.name[0].toUpperCase()}
                  </div>
          <span className="text-sm font-medium max-w-24 truncate" style={{ color: 'var(--text)' }}>{user.name.split(' ')[0]}</span>
                  <ChevronDown size={13} className={`text-[#94A3B8] transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} />
                </button>
                {dropdownOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 rounded-2xl shadow-2xl overflow-hidden z-50 animate-scale-in"
                    style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
                    <div className="px-4 py-3.5 border-b" style={{ borderColor: 'var(--border)', background: 'linear-gradient(135deg, rgba(99,102,241,0.1), rgba(139,92,246,0.05))' }}>
                      <p className="font-semibold text-sm truncate" style={{ color: 'var(--text)' }}>{user.name}</p>
                      <p className="text-xs truncate mt-0.5" style={{ color: 'var(--text4)' }}>{user.email}</p>
                      <span className={`badge mt-2 inline-flex ${user.role === 'ADMIN' ? 'badge-red' : user.role === 'ORGANIZER' ? 'badge-purple' : 'badge-indigo'}`}>{user.role}</span>
                    </div>
                    <div className="p-2">
                      <Link to="/profile" onClick={() => setDropdownOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 text-sm rounded-xl transition-all duration-150 hover:bg-[rgba(99,102,241,0.1)]" style={{ color: 'var(--text2)' }}>
                        <User size={14} className="text-[#6366F1]" /> Profile
                      </Link>
                      <button onClick={handleLogout} className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl transition-all duration-150">
                        <LogOut size={14} /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="hidden md:flex items-center gap-2">
              <Link to="/login" className="btn-secondary text-sm py-2 px-4">Login</Link>
              <Link to="/register" className="btn-primary text-sm py-2 px-4"><Zap size={14} /> Register</Link>
            </div>
          )}

          <button onClick={() => setMenuOpen(o => !o)} className="md:hidden w-9 h-9 flex items-center justify-center rounded-xl text-[#94A3B8] hover:text-white hover:bg-white/8 transition-colors">
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t animate-slide-down px-4 py-4 space-y-1"
          style={{ borderColor: 'var(--border)', background: 'var(--sidebar)', backdropFilter: 'blur(20px)' }}>
          {navLinks.map(l => (
            <Link key={l.to} to={l.to} onClick={() => setMenuOpen(false)}
              className={`block px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${isActive(l.to) ? 'text-[#a5b4fc] bg-[rgba(99,102,241,0.15)] border border-[rgba(99,102,241,0.25)]' : 'text-[#94A3B8] hover:text-white hover:bg-white/5'}`}>
              {l.label}
            </Link>
          ))}
          {isAuthenticated ? (
            <>
              <Link to="/profile" onClick={() => setMenuOpen(false)} className="block px-4 py-2.5 rounded-xl text-sm text-[#94A3B8] hover:text-white hover:bg-white/5 transition-colors">Profile</Link>
              <Link to="/notifications" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm text-[#94A3B8] hover:text-white hover:bg-white/5 transition-colors">
                Notifications {unread > 0 && <span className="badge badge-red">{unread}</span>}
              </Link>
              <button onClick={handleLogout} className="w-full text-left px-4 py-2.5 rounded-xl text-sm text-red-400 hover:bg-red-500/10 transition-colors">Sign Out</button>
            </>
          ) : (
            <div className="flex gap-2 pt-2">
              <Link to="/login" onClick={() => setMenuOpen(false)} className="btn-secondary flex-1 justify-center">Login</Link>
              <Link to="/register" onClick={() => setMenuOpen(false)} className="btn-primary flex-1 justify-center">Register</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
