import { LucideIcon } from 'lucide-react';

interface Props {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export default function EmptyState({ icon: Icon, title, description, action }: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
      {Icon && (
        <div className="relative mb-6">
          <div className="w-20 h-20 rounded-2xl flex items-center justify-center relative"
            style={{
              background: 'linear-gradient(135deg, rgba(99,102,241,0.12), rgba(139,92,246,0.08))',
              border: '1px solid rgba(99,102,241,0.2)',
              boxShadow: '0 8px 24px rgba(99,102,241,0.15)',
            }}>
            <Icon size={32} className="text-[#6366F1] opacity-80" />
          </div>
          {/* Glow */}
          <div className="absolute inset-0 rounded-2xl opacity-30 blur-xl"
            style={{ background: 'rgba(99,102,241,0.3)' }} />
        </div>
      )}
      <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
      {description && (
        <p className="text-[#94A3B8] text-sm max-w-xs leading-relaxed mb-6">{description}</p>
      )}
      {action}
    </div>
  );
}
