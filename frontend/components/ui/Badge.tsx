'use client';

import React from 'react';
import { Badge as MlBadge } from '@/components/mentorled';

type Variant = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'secondary';

interface BadgeProps {
  children: React.ReactNode;
  variant?: Variant;
  className?: string;
  dot?: boolean;
}

const TONE = {
  default: 'neutral',
  secondary: 'neutral',
  success: 'success',
  warning: 'warning',
  danger: 'danger',
  info: 'info',
} as const;

/** Mentorled Badge. Every state carries a word; the dot marks a status. */
export const Badge: React.FC<BadgeProps> = ({ children, variant = 'default', className = '', dot }) => (
  <MlBadge tone={TONE[variant]} dot={dot ?? variant !== 'default'} className={className}>
    {children}
  </MlBadge>
);

/** Shows a stored value as words: "not_eligible" → "Not eligible". */
export const humanize = (value?: string | null) =>
  value ? value.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase()) : '';

// Helper function to get badge variant based on status
export const getStatusBadgeVariant = (status: string): Variant => {
  const statusMap: Record<string, Variant> = {
    applied: 'default',
    screening: 'info',
    microship_pending: 'warning',
    microship_submitted: 'info',
    microship_completed: 'info',
    microship_evaluated: 'info',
    eligible: 'info',
    shortlisted: 'info',
    not_eligible: 'default',
    accepted: 'success',
    rejected: 'danger',
    withdrawn: 'default',
    // Cohort statuses
    planning: 'default',
    applications_open: 'info',
    microship: 'warning',
    active: 'success',
    completed: 'default',
    // Eligibility
    borderline: 'warning',
    ineligible: 'default',
    // Outcomes
    progress: 'success',
    retry: 'warning',
    fail: 'danger',
    do_not_progress: 'default',
    // Fellow statuses
    on_track: 'success',
    monitor: 'warning',
    watch: 'warning',
    at_risk: 'danger',
    critical: 'danger',
    warning: 'warning',
    final_warning: 'danger',
    removed: 'default',
    graduated: 'success',
    graduated_distinction: 'success',
    did_not_graduate: 'default',
    // Challenge statuses
    draft: 'default',
    closed: 'default',
    archived: 'default',
  };
  return statusMap[status] || 'default';
};
