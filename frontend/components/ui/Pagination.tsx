'use client';

import React from 'react';
import { Pagination as MlPagination } from '@/components/mentorled';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange?: (itemsPerPage: number) => void;
}

/** Mentorled Pagination: a range summary, then previous / page / next. */
export const Pagination: React.FC<PaginationProps> = ({ currentPage, totalPages, totalItems, itemsPerPage, onPageChange, onItemsPerPageChange }) => {
  const first = totalItems ? (currentPage - 1) * itemsPerPage + 1 : 0;
  const last = Math.min(currentPage * itemsPerPage, totalItems);
  const summary = (
    <span className="inline-flex items-center gap-3">
      <span>{totalItems ? `${first}–${last} of ${totalItems.toLocaleString('en-GB')}` : 'No rows'}</span>
      {onItemsPerPageChange && (
        <select
          aria-label="Rows per page"
          value={itemsPerPage}
          onChange={(e) => onItemsPerPageChange(Number(e.target.value))}
          className="ml-input ml-select"
          style={{ width: 'auto', padding: '4px 32px 4px 10px', fontSize: 13, lineHeight: '18px' }}
        >
          {[10, 25, 50, 100].map((n) => (
            <option key={n} value={n}>
              {n} per page
            </option>
          ))}
        </select>
      )}
    </span>
  );
  return <MlPagination page={currentPage} pageCount={Math.max(1, totalPages)} onChange={onPageChange} summary={summary} />;
};
