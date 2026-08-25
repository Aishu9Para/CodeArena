import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LucideIcon, ChevronLeft, ChevronRight, LogOut, Code2, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Avatar from './ui/Avatar';

interface NavItem { to: string; label: string; icon: LucideIcon; badge?: number }

interface Props {
  items: NavItem[];
  title?: string;
}

export default function AppSidebar({ items, title }: Props) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/'); };
  const w = collapsed ? 68 : 240;

  const SidebarContent = () => (
    <div style={{
      width: w, minHeight: '100vh', height: '100%',
      background: '#111827',
      borderRight: '1px solid rgba(99,102,241,0.12)',
      display: 'flex', flexDirection: 'column',
      transition: 'width 0.25s cubic-bezier(0.4,0,0.2,1)',
      overflow: 'hidden', flexShrink: 0, position: 'relative',
    }}>
      {/* Logo + toggle */}
      <div style={{
        height: 64, display: 'flex', alignItems: 'center',
        padding: collapsed ? '0 16px' : '0 16px',
        borderBottom: '1px solid rgba(99,102,241,0.1)',
        justifyContent: 'space-between',
        flexShrink: 0,
      }}>
        {!collapsed && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, overflow: 'hidden' }}>
            <div style={{ width: 32, height: 32, borderRadius: 10, background: 'linear-gradient(135deg,#6366F1,#8B5CF6)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Code2 size={16} color="#fff" />
            </div>
            <span style={{ fontWeight: 800, fontSize: '1rem', letterSpacing: '-0.02em', background: 'linear-gradient(135deg, #6366F1, #8B5CF6, #06B6D4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', whiteSpace: 'nowrap' }}>
              CodeArena
            </span>
          </div>
        )}
        {collapsed && (
          <div style={{ width: 32, height: 32, borderRadius: 10, background: 'linear-gradient(135deg,#6366F1,#8B5CF6)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto' }}>
            <Code2 size={16} color="#fff" />
          </div>
        )}
        {!collapsed && (
          <button onClick={() => setCollapsed(true)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#475569', padding: 4, borderRadius: 6 }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = '#a5b4fc'}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = '#475569'}>
            <ChevronLeft size={16} />
          </button>
        )}
        {collapsed && (
          <button onClick={() => setCollapsed(false)} style={{ position: 'absolute', right: -10, top: 72, background: '#1E293B', border: '1px solid rgba(99,102,241,0.2)', borderRadius: '50%', width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#a5b4fc', zIndex: 10 }}>
            <ChevronRight size={11} />
          </button>
        )}
      </div>

      {/* Nav items */}
      <nav style={{ flex: 1, padding: '12px 10px', overflowY: 'auto', overflowX: 'hidden' }}>
        {title && !collapsed && (
          <p style={{ color: '#334155', fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', padding: '0 6px 8px', whiteSpace: 'nowrap' }}>{title}</p>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {items.map(item => (
            <NavLink key={item.to} to={item.to} end
              style={{ textDecoration: 'none' }}
              title={collapsed ? item.label : undefined}>
              {({ isActive }) => (
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: collapsed ? '10px 0' : '9px 10px',
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  borderRadius: 12,
                  background: isActive ? 'linear-gradient(135deg, rgba(99,102,241,0.18), rgba(139,92,246,0.1))' : 'transparent',
                  border: isActive ? '1px solid rgba(99,102,241,0.28)' : '1px solid transparent',
                  boxShadow: isActive ? '0 2px 8px rgba(99,102,241,0.12)' : undefined,
                  color: isActive ? '#a5b4fc' : '#64748B',
                  fontSize: '0.875rem', fontWeight: 500,
                  cursor: 'pointer', transition: 'all 0.15s',
                  position: 'relative', overflow: 'hidden', whiteSpace: 'nowrap',
                }}
                  onMouseEnter={e => { if (!isActive) { (e.currentTarget as HTMLElement).style.background = 'rgba(99,102,241,0.08)'; (e.currentTarget as HTMLElement).style.color = '#fff'; } }}
                  onMouseLeave={e => { if (!isActive) { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = '#64748B'; } }}>
                  {isActive && !collapsed && (
                    <span style={{ position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)', width: 3, height: '60%', background: 'linear-gradient(180deg,#6366F1,#8B5CF6)', borderRadius: '0 2px 2px 0' }} />
                  )}
                  <item.icon size={16} style={{ color: isActive ? '#6366F1' : 'inherit', flexShrink: 0 }} />
                  {!collapsed && <span style={{ flex: 1 }}>{item.label}</span>}
                  {!collapsed && item.badge !== undefined && item.badge > 0 && (
                    <span style={{ background: 'linear-gradient(135deg,#6366F1,#8B5CF6)', color: '#fff', fontSize: '0.65rem', fontWeight: 700, padding: '2px 6px', borderRadius: 99, minWidth: 18, textAlign: 'center' }}>
                      {item.badge > 99 ? '99+' : item.badge}
                    </span>
                  )}
                </div>
              )}
            </NavLink>
          ))}
        </div>
      </nav>

      {/* User section */}
      {user && (
        <div style={{ padding: '12px 10px', borderTop: '1px solid rgba(99,102,241,0.1)', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: collapsed ? '8px 0' : '8px 10px', justifyContent: collapsed ? 'center' : 'flex-start' }}>
            <Avatar name={user.name} size="sm" shape="square" style={{ flexShrink: 0 } as React.CSSProperties} />
            {!collapsed && (
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ color: '#F8FAFC', fontSize: '0.8rem', fontWeight: 600, truncate: true, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.name}</p>
                <p style={{ color: '#475569', fontSize: '0.7rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.email}</p>
              </div>
            )}
            {!collapsed && (
              <button onClick={handleLogout} title="Sign out"
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#475569', padding: 4, borderRadius: 6, flexShrink: 0 }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = '#f87171'}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = '#475569'}>
                <LogOut size={15} />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop */}
      <div className="hidden lg:block" style={{ flexShrink: 0 }}>
        <SidebarContent />
      </div>

      {/* Mobile toggle */}
      <button className="lg:hidden"
        onClick={() => setMobileOpen(true)}
        style={{ position: 'fixed', bottom: 20, left: 20, zIndex: 50, width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg,#6366F1,#8B5CF6)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 16px rgba(99,102,241,0.4)' }}>
        <Menu size={20} color="#fff" />
      </button>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 99 }}>
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }} onClick={() => setMobileOpen(false)} />
          <div style={{ position: 'absolute', top: 0, left: 0, bottom: 0, zIndex: 100 }}>
            <div style={{ position: 'relative' }}>
              <SidebarContent />
              <button onClick={() => setMobileOpen(false)} style={{ position: 'absolute', top: 16, right: -36, background: '#1E293B', border: '1px solid rgba(99,102,241,0.2)', borderRadius: '50%', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#94A3B8' }}>
                <X size={14} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
