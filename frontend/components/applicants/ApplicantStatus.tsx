'use client';

import React from 'react';
import { StatusBadge } from '@/components/mentorled';
import { words } from '@/lib/labels';

/**
 * Applicant pipeline statuses mapped onto the Mentorled StatusBadge tones,
 * always shown with a word ("Microship pending", never `microship_pending`).
 */
const STATUS_TONE: Record<string, string> = {
  applied: 'applied',
  screening: 'screening',
  eligible: 'eligible',
  not_eligible: 'not_eligible',
  microship_pending: 'microship',
  microship_submitted: 'submitted',
  microship_evaluated: 'reviewed',
  microship_completed: 'reviewed',
  accepted: 'accepted',
  rejected: 'rejected',
  withdrawn: 'draft',
};

export function ApplicantStatus({ status }: { status?: string | null }) {
  if (!status) return null;
  return <StatusBadge status={STATUS_TONE[status] || status} label={words(status)} />;
}

/** Microship evaluation outcomes: progress / borderline / do_not_progress. */
const OUTCOME_TONE: Record<string, string> = {
  progress: 'accepted',
  borderline: 'pending',
  do_not_progress: 'not_selected',
};

export function OutcomeStatus({ outcome }: { outcome?: string | null }) {
  if (!outcome) return null;
  return <StatusBadge status={OUTCOME_TONE[outcome] || outcome} label={words(outcome)} />;
}
