import { useState, useMemo } from 'react';

interface PaginationOptions { initialPage?: number; pageSize?: number }

/**
 * usePagination — manages pagination state and slice calculation.
 *
 * @example
 * const { page, pageSize, totalPages, paginate, setPage } = usePagination({ pageSize: 20 });
 */
export function usePagination<T>(items: T[], options: PaginationOptions = {}) {
  const { initialPage = 1, pageSize = 20 } = options;
  const [page, setPage] = useState(initialPage);

  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));

  const paginated = useMemo(() => {
    const start = (page - 1) * pageSize;
    return items.slice(start, start + pageSize);
  }, [items, page, pageSize]);

  const goToPage = (p: number) => setPage(Math.min(Math.max(1, p), totalPages));
  const nextPage = () => goToPage(page + 1);
  const prevPage = () => goToPage(page - 1);

  return { page, pageSize, totalPages, paginated, setPage: goToPage, nextPage, prevPage, total: items.length };
}
