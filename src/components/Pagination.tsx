import type { FC } from 'react';
import { Pagination as BootstrapPagination } from 'react-bootstrap';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const pageNumbers = (current: number, total: number): (number | '...')[] => {
  const pages = new Set([1, total, current - 2, current - 1, current, current + 1, current + 2]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const result: (number | '...')[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) result.push('...');
    result.push(p);
  });
  return result;
};

export const Pagination: FC<PaginationProps> = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;

  return (
    <BootstrapPagination className="dict-pagination">
      <BootstrapPagination.Prev onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1} />
      {pageNumbers(currentPage, totalPages).map((p, i) =>
        p === '...' ? (
          <BootstrapPagination.Ellipsis key={`e${i}`} disabled />
        ) : (
          <BootstrapPagination.Item key={p} active={p === currentPage} onClick={() => onPageChange(p)}>
            {p}
          </BootstrapPagination.Item>
        ),
      )}
      <BootstrapPagination.Next onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages} />
    </BootstrapPagination>
  );
};
