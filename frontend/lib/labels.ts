/*
 * Stored values shown as words, per the design system: "Project Management",
 * "Not eligible", never `project_manager` or `not_eligible`.
 */

export const TRACK_LABEL: Record<string, string> = {
  product_manager: 'Product Management',
  product_designer: 'Product Design',
  frontend: 'Frontend',
  backend: 'Backend',
  qa: 'QA / Testing',
  project_manager: 'Project Management',
};

export const STATUS_LABEL: Record<string, string> = {
  applied: 'Applied',
  screening: 'Screening',
  eligible: 'Eligible',
  not_eligible: 'Not eligible',
  microship_pending: 'Microship pending',
  microship_submitted: 'Microship submitted',
  microship_completed: 'Microship completed',
  accepted: 'Accepted',
  rejected: 'Rejected',
  withdrawn: 'Withdrawn',
  planning: 'Planning',
  applications_open: 'Applications open',
  microship: 'Microship',
  active: 'Active',
  completed: 'Completed',
  on_track: 'On track',
  monitor: 'Watch',
  at_risk: 'At risk',
  critical: 'Critical',
  warning: 'Warning',
  final_warning: 'Final warning',
  removed: 'Removed',
  graduated: 'Graduated',
  graduated_distinction: 'Graduated with distinction',
  did_not_graduate: 'Did not graduate',
  progress: 'Progress',
  borderline: 'Borderline',
  do_not_progress: 'Not progressing',
};

/** Any stored value as words: "final_warning" → "Final warning". */
export function words(value?: string | null): string {
  if (!value) return '';
  return STATUS_LABEL[value] || TRACK_LABEL[value] || value.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
}

export const trackLabel = (t?: string | null) => (t ? TRACK_LABEL[t] || words(t) : 'Unassigned');

/** "27 Nov 2026" */
export function day(iso?: string | null): string {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

/** Where an application came from, as words: "wea_2025_batch1" → "WEA 2025 · Batch 1". */
export function sourceLabel(source?: string | null): string {
  if (!source) return 'Not recorded';
  const s = source.toLowerCase();
  const batch = s.match(/^wea_(\d{4})_batch_?(\d+)$/);
  if (batch) return `WEA ${batch[1]} · Batch ${batch[2]}`;
  if (s.startsWith('mentorled_2')) return 'Mentorled 2.0 master list';
  if (s.includes('univelcity')) return 'Univelcity alumni form';
  return words(source.replace(/\bwea\b/gi, 'WEA'));
}
