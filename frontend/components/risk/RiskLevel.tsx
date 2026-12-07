'use client';

import React from 'react';
import { Badge, StatusBadge } from '@/components/mentorled';
import { words } from '@/lib/labels';

/*
 * Risk shown in words, per the design system: On track, Watch, At risk.
 * The backend's `monitor` reads as "Watch"; `critical` stays an explicit word in the danger tone.
 */

export type RiskTone = 'success' | 'warning' | 'danger' | 'neutral';

export const RISK_ORDER = ['on_track', 'monitor', 'at_risk', 'critical'] as const;

export const RISK_LABEL: Record<string, string> = {
  on_track: 'On track',
  monitor: 'Watch',
  at_risk: 'At risk',
  critical: 'Critical',
};

export const RISK_TONE: Record<string, RiskTone> = {
  on_track: 'success',
  monitor: 'warning',
  at_risk: 'danger',
  critical: 'danger',
};

export const riskLabel = (level?: string | null) => (level ? RISK_LABEL[level] || words(level) : 'Not assessed');

export function RiskBadge({ level }: { level?: string | null }) {
  if (!level) return <span style={{ color: 'var(--fg3)' }}>Not assessed</span>;
  if (level === 'monitor') return <StatusBadge status="watch" />;
  if (level === 'on_track' || level === 'at_risk') return <StatusBadge status={level} />;
  return (
    <Badge tone={RISK_TONE[level] || 'neutral'} dot>
      {riskLabel(level)}
    </Badge>
  );
}

/** Who follows up, from the action the risk rule recommends. */
export const FOLLOW_UP: Record<string, string> = {
  immediate_review: 'Programme team reviews this week',
  final_warning: 'Programme team issues a final warning',
  mentor_intervention: 'Team mentor steps in',
  check_in_required: 'Team mentor checks in',
  continue_monitoring: 'No follow-up needed',
};

export const followUp = (action?: string | null) => (action ? FOLLOW_UP[action] || words(action) : 'Not set');

/** The rule that sets the level (backend `risk_service.py`). */
export const RISK_BANDS: Array<{ level: string; range: string }> = [
  { level: 'on_track', range: '70 to 100' },
  { level: 'monitor', range: '50 to 69' },
  { level: 'at_risk', range: '30 to 49' },
  { level: 'critical', range: 'under 30' },
];
