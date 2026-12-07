'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { analyticsAPI, challengesAPI, cohortsAPI } from '@/lib/api';
import type { Cohort, ChallengeAnalytics } from '@/types';
import { TRACK_LABEL, day, sourceLabel, trackLabel, words } from '@/lib/labels';
import {
  AnimatedIcon,
  BarList,
  Button,
  DataTable,
  DonutChart,
  EmptyState,
  LineChart,
  Metric,
  PageHeader,
  ProgressBar,
  Section,
  Select,
  StatusBadge,
  Tabs,
} from '@/components/mentorled';
import { RISK_LABEL, RISK_ORDER, RISK_TONE } from '@/components/risk/RiskLevel';

interface AnalyticsDashboard {
  applicants: {
    total: number;
    by_status: Record<string, number>;
    by_role: Record<string, number>;
    by_source: Record<string, number>;
  };
  fellows: {
    total: number;
    by_status: Record<string, number>;
    by_risk_level: Record<string, number>;
    average_milestone_1: number;
    average_milestone_2: number;
  };
  evaluations: {
    total: number;
    by_outcome: Record<string, number>;
    average_score: number;
    average_confidence: number;
    human_review_rate: number;
  };
  risk_assessments: {
    total_assessments: number;
    by_risk_level: Record<string, number>;
  };
  ai_usage: {
    total_ai_calls_30d: number;
    total_cost_30d_usd: number;
    average_cost_per_call: number;
  };
  generated_at: string;
}

interface ConversionFunnel {
  applied: number;
  screening: number;
  eligible: number;
  microship_submitted: number;
  microship_evaluated: number;
  accepted: number;
  not_eligible: number;
  conversion_rate: number;
}

interface AIPerformance {
  total_evaluations: number;
  confidence_distribution: {
    'high (>= 80%)': number;
    'medium (60-79%)': number;
    'low (< 60%)': number;
  };
  human_override_count: number;
  human_override_rate: number;
}

interface TrendData {
  applications_by_day: Array<{ date: string; count: number }>;
  evaluations_by_day: Array<{ date: string; count: number }>;
  submissions_by_day: Array<{ date: string; count: number }>;
}

interface CohortComparison {
  cohorts: Array<{
    id: string;
    name: string;
    status: string;
    applicant_count: number;
    fellow_count: number;
    accepted_count: number;
    conversion_rate: number;
    average_eval_score: number;
  }>;
}

type TabKey = 'overview' | 'pipeline' | 'fellows' | 'challenges' | 'ai';

const TABS: { id: TabKey; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'pipeline', label: 'Pipeline' },
  { id: 'fellows', label: 'Fellows & Risk' },
  { id: 'challenges', label: 'Challenges' },
  { id: 'ai', label: 'AI Performance' },
];

/** Track names as words, used by the CSV export too. */
const ROLE_LABELS: Record<string, string> = TRACK_LABEL;

const OUTCOME_TONE: Record<string, 'success' | 'warning' | 'neutral'> = {
  progress: 'success',
  borderline: 'warning',
  do_not_progress: 'neutral',
};

const CONFIDENCE_LABEL: Record<string, string> = {
  'high (>= 80%)': 'High (80% and over)',
  'medium (60-79%)': 'Medium (60 to 79%)',
  'low (< 60%)': 'Low (under 60%)',
};

const COHORT_STATUS: Record<string, string> = {
  active: 'active',
  completed: 'completed',
  planning: 'draft',
  applications_open: 'applied',
  microship: 'microship',
};

/** Rows of a stored-value → count map, in words, largest first. */
const toItems = (m: Record<string, number> | undefined, label: (k: string) => string = words) =>
  Object.entries(m || {})
    .map(([k, v]) => ({ label: label(k), value: v }))
    .sort((a, b) => b.value - a.value);

const sumOf = (m?: Record<string, number>) => Object.values(m || {}).reduce((a, b) => a + b, 0);

/** A daily series for LineChart: day numbers on the axis, the range in the description. */
function DailyTrend({ data, name }: { data: Array<{ date: string; count: number }>; name: string }) {
  const dates = data.map((d) => new Date(d.date + 'T00:00:00'));
  return (
    <LineChart
      labels={dates.map((d, i) => (i === 0 || d.getDate() === 1 ? d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : String(d.getDate())))}
      series={[{ name, values: data.map((d) => d.count) }]}
      height={180}
      ticks={4}
      label={`${name} per day`}
    />
  );
}

const range = (data: Array<{ date: string }>) =>
  data.length ? `${day(data[0].date + 'T00:00:00')} to ${day(data[data.length - 1].date + 'T00:00:00')}` : undefined;

const pct = (n: number, digits = 1) => `${Number(n || 0).toFixed(digits)}%`;

export default function AnalyticsPage() {
  const [dashboard, setDashboard] = useState<AnalyticsDashboard | null>(null);
  const [funnel, setFunnel] = useState<ConversionFunnel | null>(null);
  const [aiPerformance, setAIPerformance] = useState<AIPerformance | null>(null);
  const [trends, setTrends] = useState<TrendData | null>(null);
  const [cohortComparison, setCohortComparison] = useState<CohortComparison | null>(null);
  const [challengeAnalytics, setChallengeAnalytics] = useState<ChallengeAnalytics | null>(null);
  const [cohorts, setCohorts] = useState<Cohort[]>([]);
  const [selectedCohortId, setSelectedCohortId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const fetchAnalytics = useCallback(async (cohortId?: string) => {
    try {
      const [dashboardRes, funnelRes, aiPerfRes, trendsRes, comparisonRes, challengeRes, cohortsRes] = await Promise.all([
        analyticsAPI.getDashboard(cohortId).catch(() => null),
        analyticsAPI.getConversionFunnel(cohortId).catch(() => null),
        analyticsAPI.getAIPerformance(cohortId).catch(() => null),
        analyticsAPI.getTrends(cohortId).catch(() => null),
        analyticsAPI.getCohortComparison().catch(() => null),
        challengesAPI.getAnalytics(cohortId).catch(() => null),
        cohortsAPI.list().catch(() => null),
      ]);

      if (dashboardRes) setDashboard(dashboardRes.data);
      if (funnelRes) setFunnel(funnelRes.data);
      if (aiPerfRes) setAIPerformance(aiPerfRes.data);
      if (trendsRes) setTrends(trendsRes.data);
      if (comparisonRes) setCohortComparison(comparisonRes.data);
      if (challengeRes) setChallengeAnalytics(challengeRes.data);
      if (cohortsRes) setCohorts(cohortsRes.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics(selectedCohortId || undefined);
  }, [selectedCohortId, fetchAnalytics]);

  const handleExportCSV = useCallback(() => {
    const rows: string[][] = [];
    rows.push(['MentorLed Analytics Report']);
    rows.push(['Generated', new Date().toLocaleString()]);
    if (selectedCohortId) {
      const cohort = cohorts.find(c => c.id === selectedCohortId);
      rows.push(['Cohort', cohort?.name || selectedCohortId]);
    }
    rows.push([]);

    if (dashboard) {
      rows.push(['--- Summary ---']);
      rows.push(['Metric', 'Value']);
      rows.push(['Total Applicants', String(dashboard.applicants.total)]);
      rows.push(['Total Fellows', String(dashboard.fellows.total)]);
      rows.push(['AI Evaluations', String(dashboard.evaluations.total)]);
      rows.push(['AI Cost (30d)', `$${dashboard.ai_usage.total_cost_30d_usd.toFixed(2)}`]);
      rows.push(['Avg Eval Score', dashboard.evaluations.average_score.toFixed(1)]);
      rows.push(['Avg Confidence', `${(dashboard.evaluations.average_confidence * 100).toFixed(1)}%`]);
      rows.push(['Human Review Rate', `${dashboard.evaluations.human_review_rate.toFixed(1)}%`]);
      rows.push([]);

      rows.push(['--- Applicants by Role ---']);
      rows.push(['Role', 'Count']);
      Object.entries(dashboard.applicants.by_role).forEach(([role, count]) => {
        rows.push([ROLE_LABELS[role] || role, String(count)]);
      });
      rows.push([]);

      rows.push(['--- Applicants by Status ---']);
      rows.push(['Status', 'Count']);
      Object.entries(dashboard.applicants.by_status).forEach(([status, count]) => {
        rows.push([status.replace(/_/g, ' '), String(count)]);
      });
      rows.push([]);

      rows.push(['--- Fellows by Risk Level ---']);
      rows.push(['Risk Level', 'Count']);
      Object.entries(dashboard.fellows.by_risk_level).forEach(([level, count]) => {
        rows.push([level.replace(/_/g, ' '), String(count)]);
      });
      rows.push([]);
    }

    if (funnel) {
      rows.push(['--- Conversion Funnel ---']);
      rows.push(['Stage', 'Count']);
      rows.push(['Applied', String(funnel.applied)]);
      rows.push(['Screening', String(funnel.screening)]);
      rows.push(['Eligible', String(funnel.eligible)]);
      rows.push(['Microship Submitted', String(funnel.microship_submitted)]);
      rows.push(['Microship Evaluated', String(funnel.microship_evaluated)]);
      rows.push(['Accepted', String(funnel.accepted)]);
      rows.push(['Not Eligible', String(funnel.not_eligible)]);
      rows.push(['Conversion Rate', `${funnel.conversion_rate.toFixed(1)}%`]);
      rows.push([]);
    }

    if (challengeAnalytics) {
      rows.push(['--- Challenge Analytics ---']);
      rows.push(['Metric', 'Value']);
      rows.push(['Total Challenges', String(challengeAnalytics.total_challenges)]);
      rows.push(['Total Submissions', String(challengeAnalytics.total_submissions)]);
      rows.push(['Pass Rate', `${challengeAnalytics.pass_rate}%`]);
      rows.push(['Avg Score', String(challengeAnalytics.average_score.toFixed(2))]);
      rows.push(['On-Time Rate', `${challengeAnalytics.on_time_rate}%`]);
      rows.push([]);

      if (challengeAnalytics.per_challenge.length > 0) {
        rows.push(['--- Per Challenge ---']);
        rows.push(['Title', 'Role', 'Submissions', 'Evaluated', 'Avg Score', 'Pass Rate']);
        challengeAnalytics.per_challenge.forEach(c => {
          rows.push([c.title, c.role_type, String(c.submission_count), String(c.evaluated_count), c.average_score.toFixed(2), `${c.pass_rate}%`]);
        });
        rows.push([]);
      }
    }

    const csvContent = rows.map(r => r.map(cell => `"${cell}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mentorled-analytics-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [dashboard, funnel, challengeAnalytics, cohorts, selectedCohortId]);

  /** Export keeps the download icon moving while the file is prepared. */
  const exportCsv = useCallback(() => {
    if (exporting) return;
    setExporting(true);
    window.setTimeout(() => {
      try {
        handleExportCSV();
      } finally {
        window.setTimeout(() => setExporting(false), 900);
      }
    }, 50);
  }, [exporting, handleExportCSV]);

  if (loading) {
    return (
      <AppLayout>
        <PageSkeleton />
      </AppLayout>
    );
  }

  type CohortRow = CohortComparison['cohorts'][number];
  type ChallengeRow = ChallengeAnalytics['per_challenge'][number];

  const num = (key: string, label: string) => ({
    key,
    label,
    sortable: true,
    align: 'right' as const,
    render: (r: any) => <span className="ml-num">{Number(r[key] || 0).toLocaleString('en-GB')}</span>,
  });

  const cohortColumns = [
    { key: 'name', label: 'Cohort', sortable: true, render: (c: CohortRow) => <b style={{ fontWeight: 600 }}>{c.name}</b> },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (c: CohortRow) => <StatusBadge status={COHORT_STATUS[c.status] || c.status} label={words(c.status)} />,
      export: (c: CohortRow) => words(c.status),
    },
    num('applicant_count', 'Applicants'),
    num('fellow_count', 'Fellows'),
    num('accepted_count', 'Accepted'),
    {
      key: 'conversion_rate',
      label: 'Conversion',
      sortable: true,
      align: 'right' as const,
      render: (c: CohortRow) => <span className="ml-num">{c.conversion_rate}%</span>,
      export: (c: CohortRow) => `${c.conversion_rate}%`,
    },
    {
      key: 'average_eval_score',
      label: 'Average score',
      sortable: true,
      align: 'right' as const,
      render: (c: CohortRow) => (c.average_eval_score ? <span className="ml-num">{c.average_eval_score}</span> : <span style={{ color: 'var(--fg3)' }}>Not scored</span>),
    },
  ];

  const challengeColumns = [
    { key: 'title', label: 'Challenge', sortable: true, render: (c: ChallengeRow) => <b style={{ fontWeight: 600 }}>{c.title}</b> },
    { key: 'role_type', label: 'Track', sortable: true, render: (c: ChallengeRow) => trackLabel(c.role_type), export: (c: ChallengeRow) => trackLabel(c.role_type) },
    num('submission_count', 'Submissions'),
    num('evaluated_count', 'Evaluated'),
    {
      key: 'average_score',
      label: 'Average score',
      sortable: true,
      align: 'right' as const,
      render: (c: ChallengeRow) => <span className="ml-num">{c.average_score.toFixed(2)} / 4</span>,
      export: (c: ChallengeRow) => c.average_score.toFixed(2),
    },
    {
      key: 'pass_rate',
      label: 'Pass rate',
      sortable: true,
      width: 180,
      render: (c: ChallengeRow) => <ProgressBar value={c.pass_rate} size="sm" name={`${c.title} pass rate`} valueLabel={`${c.pass_rate}%`} />,
      export: (c: ChallengeRow) => `${c.pass_rate}%`,
    },
  ];

  const funnelStages = funnel
    ? [
        { label: 'Applied', value: funnel.applied },
        { label: 'Screening', value: funnel.screening },
        { label: 'Eligible', value: funnel.eligible },
        { label: 'Microship submitted', value: funnel.microship_submitted },
        { label: 'Microship evaluated', value: funnel.microship_evaluated },
        { label: 'Accepted', value: funnel.accepted },
      ]
    : [];

  const cost30 = dashboard?.ai_usage.total_cost_30d_usd || 0;

  return (
    <AppLayout>
      <PageHeader
        title="Analytics"
        description="How applicants move through each cohort, and how fellows are doing."
        meta={dashboard ? `Updated ${new Date(dashboard.generated_at).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}` : undefined}
        actions={
          <>
            <div style={{ minWidth: 220 }}>
              <Select
                aria-label="Cohort"
                value={selectedCohortId}
                onChange={(e) => { setSelectedCohortId(e.target.value); setLoading(true); }}
                options={[{ value: '', label: 'All cohorts' }, ...cohorts.map(c => ({ value: c.id, label: c.name }))]}
              />
            </div>
            <Button variant="secondary" onClick={exportCsv} aria-busy={exporting || undefined}>
              <span className="ml-cell-row" style={{ gap: 8 }}>
                <AnimatedIcon name="download" size={18} play={exporting} label={exporting ? 'Preparing export' : undefined} />
                Export CSV
              </span>
            </Button>
          </>
        }
      />

      <Tabs tabs={TABS} active={activeTab} onChange={(id) => setActiveTab(id as TabKey)} label="Analytics views" />

      {/* Tab: Overview */}
      {activeTab === 'overview' && (
        <>
          <div className="ml-grid" style={{ ['--min' as string]: '180px' }}>
            <Metric label="Applicants" value={dashboard?.applicants.total || 0} />
            <Metric label="Fellows" value={dashboard?.fellows.total || 0} />
            <Metric
              label="Conversion"
              value={Number((funnel?.conversion_rate || 0).toFixed(1))}
              unit="%"
              note={funnel ? `${funnel.accepted.toLocaleString('en-GB')} of ${funnel.applied.toLocaleString('en-GB')} accepted` : undefined}
            />
            {dashboard && dashboard.evaluations.total > 0 ? <Metric label="Evaluations" value={dashboard.evaluations.total} /> : null}
            {cost30 > 0 ? <Metric label="Evaluation cost" value={`$${cost30.toFixed(2)}`} note="Last 30 days" /> : null}
            {challengeAnalytics && challengeAnalytics.total_challenges > 0 ? <Metric label="Challenges" value={challengeAnalytics.total_challenges} /> : null}
          </div>

          {trends && trends.applications_by_day.length > 0 && (
            <Section title="Applications" description={`Per day, ${range(trends.applications_by_day)}`}>
              <DailyTrend data={trends.applications_by_day} name="Applications" />
            </Section>
          )}

          {dashboard && (
            <div className="ml-grid" style={{ ['--min' as string]: '340px' }}>
              <Section title="Applicants by track" description={`${sumOf(dashboard.applicants.by_role).toLocaleString('en-GB')} applicants`}>
                {Object.keys(dashboard.applicants.by_role).length ? (
                  <BarList items={toItems(dashboard.applicants.by_role, (k) => ROLE_LABELS[k] || trackLabel(k))} label="Applicants by track" />
                ) : (
                  <EmptyState icon="users" title="No applicants yet">Applicants are counted here by track once they apply.</EmptyState>
                )}
              </Section>
              <Section title="Applicants by source" description="Where each application came from">
                {Object.keys(dashboard.applicants.by_source).length ? (
                  <BarList items={toItems(dashboard.applicants.by_source, sourceLabel)} label="Applicants by source" />
                ) : (
                  <EmptyState icon="users" title="No sources recorded">Sources appear once applications are imported or submitted.</EmptyState>
                )}
              </Section>
            </div>
          )}

          {cohortComparison && cohortComparison.cohorts.length > 0 && (
            <DataTable
              title="Cohort comparison"
              columns={cohortColumns}
              rows={cohortComparison.cohorts}
              search={false}
              exportName="cohort-comparison"
            />
          )}
        </>
      )}

      {/* Tab: Pipeline */}
      {activeTab === 'pipeline' && (
        <>
          {funnel && (
            <Section title="Conversion funnel" description={`Overall conversion ${funnel.conversion_rate.toFixed(1)}%. Each stage shows its share of the stage before.`}>
              <div className="ml-grid" style={{ ['--min' as string]: '150px' }}>
                {funnelStages.map((stage, idx, arr) => (
                  <Metric
                    key={stage.label}
                    label={stage.label}
                    value={stage.value}
                    note={idx > 0 && arr[idx - 1].value > 0 ? `${((stage.value / arr[idx - 1].value) * 100).toFixed(0)}% of ${arr[idx - 1].label.toLowerCase()}` : idx === 0 ? 'Every application' : undefined}
                  />
                ))}
              </div>
            </Section>
          )}

          {dashboard && (
            <div className="ml-grid" style={{ ['--min' as string]: '340px' }}>
              <Section title="Applicants by status" description="Every applicant, by current status">
                {Object.keys(dashboard.applicants.by_status).length ? (
                  <BarList items={toItems(dashboard.applicants.by_status)} label="Applicants by status" />
                ) : (
                  <EmptyState icon="users" title="No applicant data">Statuses appear once applicants are screened.</EmptyState>
                )}
              </Section>
              {Object.keys(dashboard.evaluations.by_outcome).length > 0 && (
                <Section title="Evaluation outcomes" description={`${sumOf(dashboard.evaluations.by_outcome).toLocaleString('en-GB')} evaluations`}>
                  <DonutChart
                    segments={Object.entries(dashboard.evaluations.by_outcome).map(([outcome, count]) => ({
                      label: words(outcome),
                      value: count,
                      tone: OUTCOME_TONE[outcome] || 'neutral',
                    }))}
                    centerLabel="evaluated"
                    label="Evaluation outcomes"
                  />
                </Section>
              )}
            </div>
          )}
        </>
      )}

      {/* Tab: Fellows & Risk */}
      {activeTab === 'fellows' && dashboard && (
        <>
          <div className="ml-grid" style={{ ['--min' as string]: '200px' }}>
            <Metric label="Fellows" value={dashboard.fellows.total} />
            <Metric label="Average milestone 1" value={dashboard.fellows.average_milestone_1 ? dashboard.fellows.average_milestone_1.toFixed(1) : 'Not scored'} />
            <Metric label="Average milestone 2" value={dashboard.fellows.average_milestone_2 ? dashboard.fellows.average_milestone_2.toFixed(1) : 'Not scored'} />
          </div>

          <div className="ml-grid" style={{ ['--min' as string]: '340px' }}>
            <Section title="Fellows by status" description="Every fellow, by current status">
              {Object.keys(dashboard.fellows.by_status).length ? (
                <BarList items={toItems(dashboard.fellows.by_status)} label="Fellows by status" />
              ) : (
                <EmptyState icon="users" title="No fellow data">Fellows appear once applicants are accepted.</EmptyState>
              )}
            </Section>
            <Section title="Risk levels" description="Fellows by their latest risk level">
              {sumOf(dashboard.fellows.by_risk_level) > 0 ? (
                <DonutChart
                  segments={RISK_ORDER.map((level) => ({
                    label: RISK_LABEL[level],
                    value: dashboard.fellows.by_risk_level[level] || 0,
                    tone: level === 'critical' ? 'ink' : RISK_TONE[level],
                  }))}
                  centerLabel="fellows"
                  label="Fellows by risk level"
                />
              ) : (
                <EmptyState icon="shield" title="No risk assessments yet">Run an assessment from the Risk page to see levels here.</EmptyState>
              )}
            </Section>
          </div>

          <Section title="Risk assessments" description={`${dashboard.risk_assessments.total_assessments.toLocaleString('en-GB')} assessments recorded, by level`}>
            {dashboard.risk_assessments.total_assessments > 0 ? (
              <BarList
                items={RISK_ORDER.map((level) => ({ label: RISK_LABEL[level], value: dashboard.risk_assessments.by_risk_level[level] || 0 }))}
                label="Risk assessments by level"
              />
            ) : (
              <EmptyState icon="shield" title="No assessments recorded">Assessments are recorded each week from the Risk page.</EmptyState>
            )}
          </Section>
        </>
      )}

      {/* Tab: Challenges */}
      {activeTab === 'challenges' && (
        challengeAnalytics ? (
          <>
            <div className="ml-grid" style={{ ['--min' as string]: '160px' }}>
              <Metric label="Challenges" value={challengeAnalytics.total_challenges} />
              <Metric label="Submissions" value={challengeAnalytics.total_submissions} />
              <Metric label="Evaluated" value={challengeAnalytics.total_evaluated} />
              <Metric label="Waiting for evaluation" value={challengeAnalytics.pending_evaluation} />
              <Metric label="Average score" value={challengeAnalytics.average_score.toFixed(2)} unit=" / 4" />
              <Metric label="On time" value={challengeAnalytics.on_time_rate} unit="%" />
            </div>

            <div className="ml-grid" style={{ ['--min' as string]: '340px' }}>
              <Section title="Outcomes" description="Share of evaluated submissions">
                {challengeAnalytics.total_evaluated > 0 ? (
                  <DonutChart
                    segments={[
                      { label: 'Pass', value: challengeAnalytics.pass_rate, tone: 'success' },
                      { label: 'Borderline', value: challengeAnalytics.borderline_rate, tone: 'warning' },
                      { label: 'Fail', value: challengeAnalytics.fail_rate, tone: 'neutral' },
                    ]}
                    centerValue={`${challengeAnalytics.pass_rate}%`}
                    centerLabel="pass"
                    label="Challenge outcomes"
                  />
                ) : (
                  <EmptyState icon="target" title="Nothing evaluated yet">Outcomes appear once submissions are evaluated.</EmptyState>
                )}
              </Section>
              {challengeAnalytics.submissions_by_day && challengeAnalytics.submissions_by_day.length > 0 && (
                <Section title="Submissions" description={`Per day, ${range(challengeAnalytics.submissions_by_day)}`}>
                  <DailyTrend data={challengeAnalytics.submissions_by_day} name="Submissions" />
                </Section>
              )}
            </div>

            {challengeAnalytics.per_challenge.length > 0 && (
              <DataTable
                title="By challenge"
                columns={challengeColumns}
                rows={challengeAnalytics.per_challenge}
                rowKey="challenge_id"
                searchPlaceholder="Search challenges"
                searchKeys={['title', 'role_type']}
                exportName="challenge-analytics"
              />
            )}
          </>
        ) : (
          <Section>
            <EmptyState icon="flag" title="No challenge data">
              Challenge numbers appear once a challenge is created and applicants submit to it.
            </EmptyState>
          </Section>
        )
      )}

      {/* Tab: AI Performance */}
      {activeTab === 'ai' && (
        aiPerformance && dashboard ? (
          <>
            <div className="ml-grid" style={{ ['--min' as string]: '180px' }}>
              <Metric label="Evaluations" value={aiPerformance.total_evaluations} />
              <Metric label="Average score" value={dashboard.evaluations.average_score.toFixed(1)} unit=" / 100" />
              <Metric label="Average confidence" value={(dashboard.evaluations.average_confidence * 100).toFixed(1)} unit="%" />
              <Metric label="Sent for human review" value={dashboard.evaluations.human_review_rate.toFixed(1)} unit="%" />
              <Metric
                label="Overridden by a person"
                value={aiPerformance.human_override_rate.toFixed(1)}
                unit="%"
                note={`${aiPerformance.human_override_count.toLocaleString('en-GB')} ${aiPerformance.human_override_count === 1 ? 'decision' : 'decisions'}`}
              />
            </div>

            <div className="ml-grid" style={{ ['--min' as string]: '340px' }}>
              <Section title="Confidence" description="Evaluations by how confident the suggestion was">
                <BarList
                  items={Object.entries(aiPerformance.confidence_distribution).map(([level, count]) => ({
                    label: CONFIDENCE_LABEL[level] || level,
                    value: count,
                  }))}
                  label="Evaluations by confidence"
                />
              </Section>
              <Section title="Usage and cost" description="Last 30 days">
                <div className="ml-stack" style={{ gap: 12 }}>
                  {[
                    { label: 'Model calls', value: dashboard.ai_usage.total_ai_calls_30d.toLocaleString('en-GB') },
                    { label: 'Total cost', value: `$${dashboard.ai_usage.total_cost_30d_usd.toFixed(2)}` },
                    { label: 'Average cost per call', value: `$${dashboard.ai_usage.average_cost_per_call.toFixed(4)}` },
                  ].map((item) => (
                    <div key={item.label} className="ml-cell-row" style={{ justifyContent: 'space-between', width: '100%', fontSize: 14 }}>
                      <span style={{ color: 'var(--fg2)' }}>{item.label}</span>
                      <b className="ml-num" style={{ color: 'var(--fg1)', fontWeight: 600 }}>{item.value}</b>
                    </div>
                  ))}
                </div>
              </Section>
            </div>

            {trends && trends.evaluations_by_day.length > 0 && (
              <Section title="Evaluations" description={`Per day, ${range(trends.evaluations_by_day)}`}>
                <DailyTrend data={trends.evaluations_by_day} name="Evaluations" />
              </Section>
            )}
          </>
        ) : (
          <Section>
            <EmptyState icon="zap" title="No evaluation data">
              Numbers appear here once applications or submissions are evaluated.
            </EmptyState>
          </Section>
        )
      )}
    </AppLayout>
  );
}
