import React from 'react';

/*
 * Table primitives on Mentorled tokens: a muted header band, hairline row dividers,
 * a sunken row hover. For new tables with search, sort and CSV export prefer
 * `DataTable` from '@/components/mentorled'.
 */

export const Table: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className="app-table-wrap">
    <table className={`app-table ${className}`}>{children}</table>
  </div>
);

export const TableHeader: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <thead className={className}>{children}</thead>
);

export const TableBody: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <tbody className={className}>{children}</tbody>
);

export const TableRow: React.FC<{ children: React.ReactNode; className?: string; onClick?: () => void }> = ({ children, className = '', onClick }) => (
  <tr className={`${onClick ? 'is-clickable' : ''} ${className}`} onClick={onClick}>
    {children}
  </tr>
);

export const TableHead: React.FC<{ children?: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <th className={className}>{children}</th>
);

export const TableCell: React.FC<{ children?: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <td className={className}>{children}</td>
);
