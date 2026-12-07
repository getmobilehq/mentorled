'use client';

import React from 'react';

/* Skeletons on the Mentorled `bg-muted` fill with the system's slow fade. */

export const Skeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span aria-hidden="true" className={`ml-skel ${className}`} style={{ height: undefined }} />
);

export const TableSkeleton: React.FC<{ rows?: number; columns?: number }> = ({ rows = 5, columns = 6 }) => (
  <div className="app-card overflow-hidden" aria-busy="true" aria-label="Loading">
    <div className="grid gap-4 px-4 py-3" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)`, background: 'var(--bg-muted)' }}>
      {Array.from({ length: columns }).map((_, i) => (
        <Skeleton key={i} className="h-3 w-2/3" />
      ))}
    </div>
    {Array.from({ length: rows }).map((_, r) => (
      <div key={r} className="grid gap-4 px-4 py-4" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)`, borderTop: '1px solid var(--border-soft)' }}>
        {Array.from({ length: columns }).map((_, c) => (
          <Skeleton key={c} className={`h-3 ${c === 0 ? 'w-4/5' : 'w-1/2'}`} />
        ))}
      </div>
    ))}
  </div>
);

export const CardSkeleton: React.FC = () => (
  <div className="app-card app-card--pad space-y-4" aria-hidden="true">
    <Skeleton className="h-5 w-1/3" />
    <Skeleton className="h-3 w-full" />
    <Skeleton className="h-3 w-5/6" />
    <div className="flex gap-2">
      <Skeleton className="h-8 w-20" />
      <Skeleton className="h-8 w-20" />
    </div>
  </div>
);

export const StatCardSkeleton: React.FC = () => (
  <div className="ml-metric space-y-3" aria-hidden="true">
    <Skeleton className="h-3 w-24" />
    <Skeleton className="h-8 w-16" />
    <Skeleton className="h-3 w-32" />
  </div>
);

export const PageSkeleton: React.FC = () => (
  <div className="ml-stack" aria-busy="true" aria-label="Loading">
    <div className="space-y-2">
      <Skeleton className="h-7 w-64" />
      <Skeleton className="h-4 w-96 max-w-full" />
    </div>
    <div className="ml-grid" style={{ ['--min' as string]: '220px' }}>
      {Array.from({ length: 3 }).map((_, i) => (
        <StatCardSkeleton key={i} />
      ))}
    </div>
    <div className="app-card app-card--pad space-y-4">
      <Skeleton className="h-5 w-48" />
      {Array.from({ length: 5 }).map((_, i) => (
        <Skeleton key={i} className="h-3 w-full" />
      ))}
    </div>
  </div>
);
