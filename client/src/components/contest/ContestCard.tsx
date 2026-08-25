import { Link } from 'react-router-dom';
import { Calendar, Clock, Users, Trophy } from 'lucide-react';
import { Contest } from '../../types';
import { getContestStatusBadge, formatDate, formatDuration } from '../../utils/helpers';

interface Props { contest: Contest }

export default function ContestCard({ contest }: Props) {
  const { label, cls } = getContestStatusBadge(contest.status);
  const isLive = contest.status === 'RUNNING';

  return (
    <Link to={`/contests/${contest.id}`}
      className="group relative flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1"
      style={{
        background: 'linear-gradient(145deg, #1a2540, #111827)',
        border: `1px solid ${isLive ? 'rgba(34,197,94,0.3)' : 'rgba(99,102,241,0.15)'}`,
        borderRadius: '20px',
        boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
      }}
    >
      {/* Hover overlay */}
      <div className="absolute inset-0 rounded-[20px] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.06), rgba(139,92,246,0.04))' }} />
      {/* Top glow on hover */}
      <div className="absolute top-0 left-8 right-8 h-px opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(99,102,241,0.6), transparent)' }} />

      {/* Banner */}
      <div className="relative h-40 overflow-hidden"
        style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.15), rgba(6,182,212,0.1))', borderRadius: '19px 19px 0 0' }}>
        {contest.bannerUrl
          ? <img src={contest.bannerUrl} alt={contest.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
          : (
            <div className="w-full h-full flex items-center justify-center relative">
              <div className="absolute inset-0 hero-grid opacity-30" />
              <Trophy size={44} className="text-[rgba(99,102,241,0.35)] relative" />
            </div>
          )
        }
        <div className="absolute inset-0 bg-gradient-to-t from-[#111827]/80 to-transparent" />

        {/* Status badge */}
        <div className="absolute top-3 right-3 flex items-center gap-2">
          {isLive && (
            <span className="flex items-center gap-1.5 badge badge-live text-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E] animate-live" />
              LIVE
            </span>
          )}
          <span className={`badge ${cls}`}>{label}</span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-semibold text-white text-sm mb-1 line-clamp-2 leading-snug group-hover:text-[#a5b4fc] transition-colors duration-200">
          {contest.title}
        </h3>
        <p className="text-[#64748B] text-xs mb-4">by {contest.organizer.name}</p>

        <div className="grid grid-cols-2 gap-2 text-xs text-[#64748B] mt-auto">
          <div className="flex items-center gap-1.5">
            <Calendar size={12} className="text-[#6366F1]" />
            <span>{formatDate(contest.startTime)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock size={12} className="text-[#8B5CF6]" />
            <span>{formatDuration(contest.duration)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Users size={12} className="text-[#06B6D4]" />
            <span>{contest._count?.registrations ?? 0} registered</span>
          </div>
          {contest.prize && (
            <div className="flex items-center gap-1.5">
              <Trophy size={12} className="text-[#F59E0B]" />
              <span className="line-clamp-1">{contest.prize}</span>
            </div>
          )}
        </div>

        <div className="mt-3 pt-3 border-t border-[rgba(99,102,241,0.12)] text-xs text-[#475569]">
          Deadline: {formatDate(contest.registrationDeadline)}
        </div>
      </div>
    </Link>
  );
}
