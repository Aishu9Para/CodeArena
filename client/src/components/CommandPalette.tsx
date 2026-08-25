import { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { Search, Trophy, Home, User, Code2, Award, BarChart3, Users, Settings, ChevronRight, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface Command { id: string; label: string; category: string; icon: React.ElementType; action: () => void; shortcut?: string }

interface Props { isOpen: boolean; onClose: () => void }

export default function CommandPalette({ isOpen, onClose }: Props) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const navigate = useNavigate();
  const { user } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);

  const baseCommands: Command[] = [
    { id: 'home', label: 'Go to Home', category: 'Navigation', icon: Home, action: () => navigate('/') },
    { id: 'contests', label: 'Browse Contests', category: 'Navigation', icon: Trophy, action: () => navigate('/contests') },
    { id: 'dashboard', label: 'Dashboard', category: 'Navigation', icon: Zap, action: () => navigate('/dashboard') },
    { id: 'profile', label: 'My Profile', category: 'Navigation', icon: User, action: () => navigate('/profile') },
    { id: 'submissions', label: 'My Submissions', category: 'Navigation', icon: Code2, action: () => navigate('/submissions') },
    { id: 'certificates', label: 'My Certificates', category: 'Navigation', icon: Award, action: () => navigate('/certificates') },
    { id: 'notifications', label: 'Notifications', category: 'Navigation', icon: Zap, action: () => navigate('/notifications') },
  ];

  const orgCommands: Command[] = [
    { id: 'create-contest', label: 'Create Contest', category: 'Actions', icon: Trophy, action: () => navigate('/organizer/contests/create'), shortcut: '⌘ N' },
    { id: 'problem-bank', label: 'Problem Bank', category: 'Organizer', icon: Code2, action: () => navigate('/organizer/problems') },
    { id: 'organizer-dash', label: 'Organizer Dashboard', category: 'Organizer', icon: BarChart3, action: () => navigate('/organizer') },
  ];

  const adminCommands: Command[] = [
    { id: 'admin-users', label: 'Manage Users', category: 'Admin', icon: Users, action: () => navigate('/admin/users') },
    { id: 'admin-approvals', label: 'Contest Approvals', category: 'Admin', icon: Trophy, action: () => navigate('/admin/contests') },
    { id: 'admin-analytics', label: 'Platform Analytics', category: 'Admin', icon: BarChart3, action: () => navigate('/admin/analytics') },
    { id: 'admin-settings', label: 'Admin Dashboard', category: 'Admin', icon: Settings, action: () => navigate('/admin') },
  ];

  const all = [
    ...baseCommands,
    ...(user?.role === 'ORGANIZER' || user?.role === 'ADMIN' ? orgCommands : []),
    ...(user?.role === 'ADMIN' ? adminCommands : []),
  ];

  const filtered = query
    ? all.filter(c => c.label.toLowerCase().includes(query.toLowerCase()) || c.category.toLowerCase().includes(query.toLowerCase()))
    : all;

  useEffect(() => { if (isOpen) { setQuery(''); setSelected(0); setTimeout(() => inputRef.current?.focus(), 50); } }, [isOpen]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); setSelected(s => Math.min(s + 1, filtered.length - 1)); }
      if (e.key === 'ArrowUp') { e.preventDefault(); setSelected(s => Math.max(s - 1, 0)); }
      if (e.key === 'Enter' && filtered[selected]) { filtered[selected].action(); onClose(); }
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, [isOpen, filtered, selected, onClose]);

  if (!isOpen) return null;

  const categories = [...new Set(filtered.map(c => c.category))];

  return ReactDOM.createPortal(
    <div style={{ position: 'fixed', inset: 0, zIndex: 9999 }}>
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }} onClick={onClose} />
      <div className="animate-scale-in" style={{
        position: 'absolute', top: '15%', left: '50%', transform: 'translateX(-50%)',
        width: '100%', maxWidth: 560,
        background: '#111827', border: '1px solid rgba(99,102,241,0.25)', borderRadius: 20,
        boxShadow: '0 24px 80px rgba(0,0,0,0.6)', overflow: 'hidden',
      }}>
        {/* Search */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 18px', borderBottom: '1px solid rgba(99,102,241,0.12)' }}>
          <Search size={18} style={{ color: '#6366F1', flexShrink: 0 }} />
          <input ref={inputRef} value={query} onChange={e => { setQuery(e.target.value); setSelected(0); }}
            placeholder="Search commands, pages..."
            style={{ flex: 1, background: 'none', border: 'none', outline: 'none', color: '#F8FAFC', fontSize: '0.95rem', fontFamily: 'inherit' }} />
          <kbd style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 6, padding: '2px 6px', fontSize: '0.7rem', color: '#64748B' }}>ESC</kbd>
        </div>

        {/* Results */}
        <div style={{ maxHeight: 360, overflowY: 'auto', padding: '8px 0' }}>
          {filtered.length === 0 ? (
            <p style={{ color: '#475569', textAlign: 'center', padding: '24px', fontSize: '0.875rem' }}>No results for "{query}"</p>
          ) : categories.map(cat => {
            const items = filtered.filter(c => c.category === cat);
            let idx = filtered.indexOf(items[0]);
            return (
              <div key={cat}>
                <p style={{ color: '#334155', fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', padding: '8px 18px 4px' }}>{cat}</p>
                {items.map(cmd => {
                  const i = idx++;
                  const isSelected = i === selected;
                  return (
                    <div key={cmd.id}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 12, padding: '10px 18px', cursor: 'pointer',
                        background: isSelected ? 'rgba(99,102,241,0.12)' : 'transparent',
                        borderLeft: isSelected ? '2px solid #6366F1' : '2px solid transparent',
                        transition: 'all 0.1s',
                      }}
                      onMouseEnter={() => setSelected(i)}
                      onClick={() => { cmd.action(); onClose(); }}>
                      <div style={{ width: 30, height: 30, borderRadius: 8, background: isSelected ? 'rgba(99,102,241,0.2)' : 'rgba(51,65,85,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <cmd.icon size={14} style={{ color: isSelected ? '#a5b4fc' : '#64748B' }} />
                      </div>
                      <span style={{ flex: 1, color: isSelected ? '#F8FAFC' : '#94A3B8', fontSize: '0.875rem', fontWeight: isSelected ? 600 : 400 }}>{cmd.label}</span>
                      {cmd.shortcut && <kbd style={{ background: 'rgba(51,65,85,0.5)', border: '1px solid #334155', borderRadius: 5, padding: '1px 5px', fontSize: '0.7rem', color: '#64748B' }}>{cmd.shortcut}</kbd>}
                      {isSelected && <ChevronRight size={13} style={{ color: '#6366F1' }} />}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>

        <div style={{ padding: '8px 18px', borderTop: '1px solid rgba(99,102,241,0.1)', display: 'flex', gap: 16 }}>
          {[['↑↓', 'Navigate'], ['↵', 'Select'], ['ESC', 'Close']].map(([key, label]) => (
            <span key={key} style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#334155', fontSize: '0.7rem' }}>
              <kbd style={{ background: 'rgba(51,65,85,0.5)', border: '1px solid #334155', borderRadius: 4, padding: '1px 5px', color: '#64748B' }}>{key}</kbd>{label}
            </span>
          ))}
        </div>
      </div>
    </div>,
    document.body
  );
}
