import { NavLink } from 'react-router-dom';
import { LucideIcon } from 'lucide-react';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
}

interface Props {
  items: NavItem[];
  title?: string;
}

export default function Sidebar({ items, title }: Props) {
  return (
    <aside className="w-60 flex-shrink-0 hidden lg:block">
      <div className="sticky top-24">
        {title && (
          <p className="text-[#64748B] text-xs font-bold uppercase tracking-widest mb-4 px-3">
            {title}
          </p>
        )}
        <nav className="space-y-1">
          {items.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group relative ${
                  isActive
                    ? 'text-[#a5b4fc] bg-gradient-to-r from-[rgba(99,102,241,0.2)] to-[rgba(139,92,246,0.1)] border border-[rgba(99,102,241,0.3)] shadow-[0_2px_8px_rgba(99,102,241,0.15)]'
                    : 'text-[#94A3B8] hover:text-white hover:bg-[rgba(99,102,241,0.08)]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-gradient-to-b from-[#6366F1] to-[#8B5CF6] rounded-r-full" />
                  )}
                  <item.icon
                    size={16}
                    className={`flex-shrink-0 transition-colors ${isActive ? 'text-[#6366F1]' : 'text-[#64748B] group-hover:text-[#a5b4fc]'}`}
                  />
                  <span className="flex-1">{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white text-xs font-bold px-1.5 py-0.5 rounded-full min-w-5 text-center shadow-sm">
                      {item.badge > 99 ? '99+' : item.badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>
    </aside>
  );
}
