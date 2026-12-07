'use client';

import React from 'react';
import { EmptyState as MlEmptyState, Button } from '@/components/mentorled';

interface EmptyStateProps {
  /** A Mentorled icon name. Lucide components from older call sites fall back to the default icon. */
  icon?: string | React.ElementType;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

/** An empty panel says why it is empty and, where it can, what to do next. */
export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, description, actionLabel, onAction }) => (
  <MlEmptyState
    icon={typeof icon === 'string' ? icon : 'search'}
    title={title}
    action={actionLabel && onAction ? <Button size="sm" onClick={onAction}>{actionLabel}</Button> : undefined}
  >
    {description}
  </MlEmptyState>
);
