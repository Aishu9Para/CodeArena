import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Props {
  page: number;
  totalPages: number;
  onPageChange: (p: number) => void;
}

export default function Pagination({ page, totalPages, onPageChange }: Props) {
  if (totalPages <= 1) return null;

  const pages: (number | '...')[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (page > 3) pages.push('...');
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) pages.push(i);
    if (page < totalPages - 2) pages.push('...');
    pages.push(totalPages);
  }

  const btnBase = 'w-9 h-9 flex items-center justify-center rounded-xl text-sm font-medium transition-all duration-150';

  return (
    <div className="flex items-center justify-center gap-1.5 mt-8">
      <button onClick={() => onPageChange(page - 1)} disabled={page === 1}
        className={`${btnBase} text-[#94A3B8] hover:text-white hover:bg-[rgba(99,102,241,0.15)] disabled:opacity-25 disabled:cursor-not-allowed`}>
        <ChevronLeft size={15} />
      </button>

      {pages.map((p, i) => (
        <button key={i} onClick={() => typeof p === 'number' && onPageChange(p)} disabled={p === '...'}
          className={`${btnBase} ${
            p === page
              ? 'bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] text-white shadow-[0_2px_8px_rgba(99,102,241,0.4)]'
              : p === '...'
              ? 'text-[#475569] cursor-default'
              : 'text-[#94A3B8] hover:text-white hover:bg-[rgba(99,102,241,0.12)] border border-transparent hover:border-[rgba(99,102,241,0.2)]'
          }`}>
          {p}
        </button>
      ))}

      <button onClick={() => onPageChange(page + 1)} disabled={page === totalPages}
        className={`${btnBase} text-[#94A3B8] hover:text-white hover:bg-[rgba(99,102,241,0.15)] disabled:opacity-25 disabled:cursor-not-allowed`}>
        <ChevronRight size={15} />
      </button>
    </div>
  );
}
