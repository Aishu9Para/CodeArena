import { ContestStatus, Difficulty, SubmissionStatus } from '../types';
import { format, formatDistanceToNow } from 'date-fns';

export function formatDate(date: string | Date, fmt = 'MMM d, yyyy') {
  return format(new Date(date), fmt);
}

export function formatDateTime(date: string | Date) {
  return format(new Date(date), 'MMM d, yyyy HH:mm');
}

export function timeAgo(date: string | Date) {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export function getContestStatusBadge(status: ContestStatus): { label: string; cls: string } {
  const map: Record<ContestStatus, { label: string; cls: string }> = {
    DRAFT:            { label: 'Draft',            cls: 'badge-gray'   },
    PENDING_APPROVAL: { label: 'Pending',           cls: 'badge-yellow' },
    APPROVED:         { label: 'Approved',          cls: 'badge-blue'   },
    REJECTED:         { label: 'Rejected',          cls: 'badge-red'    },
    UPCOMING:         { label: 'Upcoming',          cls: 'badge-blue'   },
    RUNNING:          { label: 'Live',              cls: 'badge-green'  },
    COMPLETED:        { label: 'Completed',         cls: 'badge-purple' },
    CANCELLED:        { label: 'Cancelled',         cls: 'badge-gray'   },
  };
  return map[status] || { label: status, cls: 'badge-gray' };
}

export function getDifficultyBadge(d: Difficulty): { label: string; cls: string } {
  const map: Record<Difficulty, { label: string; cls: string }> = {
    EASY:   { label: 'Easy',   cls: 'badge-green'  },
    MEDIUM: { label: 'Medium', cls: 'badge-yellow' },
    HARD:   { label: 'Hard',   cls: 'badge-red'    },
  };
  return map[d];
}

export function getSubmissionStatusBadge(s: SubmissionStatus): { label: string; cls: string } {
  const map: Record<SubmissionStatus, { label: string; cls: string }> = {
    PENDING:             { label: 'Pending',   cls: 'badge-gray'   },
    ACCEPTED:            { label: 'Accepted',  cls: 'badge-green'  },
    WRONG_ANSWER:        { label: 'WA',        cls: 'badge-red'    },
    TIME_LIMIT_EXCEEDED: { label: 'TLE',       cls: 'badge-yellow' },
    COMPILATION_ERROR:   { label: 'CE',        cls: 'badge-red'    },
    RUNTIME_ERROR:       { label: 'RE',        cls: 'badge-red'    },
    PARTIAL:             { label: 'Partial',   cls: 'badge-blue'   },
  };
  return map[s];
}

export function getContestActiveStatus(contest: { startTime: string; endTime: string; status: ContestStatus }) {
  const now = Date.now();
  const start = new Date(contest.startTime).getTime();
  const end = new Date(contest.endTime).getTime();
  if (now < start) return 'UPCOMING';
  if (now >= start && now <= end) return 'RUNNING';
  return 'COMPLETED';
}

export function exportToCSV(headers: string[], rows: (string | number)[][], filename: string) {
  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export function getRankSuffix(rank: number): string {
  if (rank === 1) return '🥇';
  if (rank === 2) return '🥈';
  if (rank === 3) return '🥉';
  return `#${rank}`;
}
