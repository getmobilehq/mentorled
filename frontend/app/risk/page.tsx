'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { Modal } from '@/components/ui/Modal';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { AppLayout } from '@/components/layout/AppLayout';
import { riskAPI, cohortsAPI, aiAPI } from '@/lib/api';
import type { Cohort, RiskAssessmentDetail, RiskSignals, RiskConcern, RiskAlert } from '@/types';
import { day, trackLabel, words } from '@/lib/labels';
import {
  AnimatedIcon,
  Badge,
  Banner,
  Button,
  Chip,
  DataTable,
  Delta,
  DonutChart,
  EmptyState,
  IconButton,
  LineChart,
  Metric,
  PageHeader,
  ScoreBar,
  Section,
  Select,
  TextField,
  Timeline,
} from '@/components/mentorled';
import { RISK_BANDS, RISK_LABEL, RISK_ORDER, RISK_TONE, RiskBadge, followUp, riskLabel } from '@/components/risk/RiskLevel';

// Signal display configuration (weights from the scoring rule)
const SIGNAL_CONFIG: Record<keyof RiskSignals, { label: string; weight: string }> = {
  attendance_score: { label: 'Attendance', weight: '20%' },
  check_in_sentiment: { label: 'Sentiment', weight: '15%' },
  check_in_completeness: { label: 'Check-in completeness', weight: '10%' },
  sprint_delivery: { label: 'Sprint delivery', weight: '25%' },
  evidence_submission: { label: 'Evidence', weight: '15%' },
  mentor_flags: { label: 'Mentor flags', weight: '10%' },
  trend: { label: 'Trend', weight: '5%' },
};

const ALERT_LABEL: Record<string, string> = {
  high_absences: 'High absences',
  low_attendance: 'Low attendance',
  low_sentiment: 'Low sentiment',
  persistent_risk: 'Persistent risk',
  low_energy: 'Low energy',
};

const SEVERITY: Record<string, { tone: 'danger' | 'warning' | 'neutral'; label: string }> = {
  critical: { tone: 'danger', label: 'Critical' },
  high: { tone: 'warning', label: 'High' },
  medium: { tone: 'neutral', label: 'Medium' },
};

const ACTION_OPTIONS = [
  { value: '', label: 'Select an action' },
  { value: 'continue_monitoring', label: 'Continue monitoring' },
  { value: 'scheduled_1_on_1', label: 'Scheduled a 1-on-1' },
  { value: 'issued_warning', label: 'Issued a warning' },
  { value: 'final_warning', label: 'Issued a final warning' },
  { value: 'immediate_intervention', label: 'Immediate intervention' },
  { value: 'referred_to_mentor', label: 'Referred to mentor' },
  { value: 'no_action_needed', label: 'No action needed' },
];
const ACTION_LABEL: Record<string, string> = Object.fromEntries(ACTION_OPTIONS.filter((o) => o.value).map((o) => [o.value, o.label]));
const actionLabel = (a?: string | null) => (a ? ACTION_LABEL[a] || words(a) : '');

const TIMELINE_TONE: Record<string, 'success' | 'warning' | 'danger'> = {
  on_track: 'success',
  monitor: 'warning',
  at_risk: 'danger',
  critical: 'danger',
};

interface RiskDashboardFellow {
  id: string;
  name: string;
  email?: string;
  role: string;
  team_id?: string | null;
  team_name?: string | null;
  risk_level: string;
  risk_score: number;
  signals: RiskSignals;
  concerns: RiskConcern[];
  recommended_action?: string;
  warnings_count: number;
}

interface RiskDashboardData {
  summary: {
    on_track: number;
    monitor: number;
    at_risk: number;
    critical: number;
  };
  fellows: RiskDashboardFellow[];
}

type Filter = 'all' | 'on_track' | 'monitor' | 'at_risk' | 'critical';

/** The two weakest signals, as the reason a fellow is flagged. */
function weakestSignals(signals?: RiskSignals) {
  if (!signals) return [];
  return Object.entries(signals)
    .sort(([, a], [, b]) => (a as number) - (b as number))
    .slice(0, 2)
    .map(([key, val]) => `${SIGNAL_CONFIG[key as keyof RiskSignals]?.label || words(key)} ${Math.round((val as number) * 100)}%`);
}

export default function RiskDashboardPage() {
  const [dashboardData, setDashboardData] = useState<RiskDashboardData | null>(null);
  const [cohorts, setCohorts] = useState<Cohort[]>([]);
  const [selectedCohortId, setSelectedCohortId] = useState<string>('');
  const [currentWeek, setCurrentWeek] = useState<number>(3);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>('all');

  // Detail modal
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedFellow, setSelectedFellow] = useState<RiskDashboardFellow | null>(null);
  const [fellowRiskHistory, setFellowRiskHistory] = useState<RiskAssessmentDetail[]>([]);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [selectedAction, setSelectedAction] = useState<string>('');
  const [recordingAction, setRecordingAction] = useState(false);
  const [assessing, setAssessing] = useState(false);
  const [assessResult, setAssessResult] = useState<string | null>(null);
  const [alerts, setAlerts] = useState<RiskAlert[]>([]);
  const [alertsDismissed, setAlertsDismissed] = useState<Set<string>>(new Set());
  const [prediction, setPrediction] = useState<any>(null);
  const [predicting, setPredicting] = useState(false);

  useEffect(() => {
    fetchCohorts();
  }, []);

  useEffect(() => {
    if (selectedCohortId) {
      fetchDashboard();
      fetchAlerts();
    }
  }, [selectedCohortId, currentWeek]);

  const fetchCohorts = async () => {
    try {
      const res = await cohortsAPI.list();
      setCohorts(res.data);
      if (res.data.length > 0) setSelectedCohortId(res.data[0].id);
    } catch (error) {
      console.error('Error fetching cohorts:', error);
    }
  };

  const fetchDashboard = async () => {
    if (!selectedCohortId) return;
    setLoading(true);
    try {
      const res = await riskAPI.getDashboard(selectedCohortId, currentWeek);
      setDashboardData(res.data);
    } catch (error) {
      console.error('Error fetching risk dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAlerts = async () => {
    if (!selectedCohortId) return;
    try {
      const res = await riskAPI.getAlerts(selectedCohortId);
      setAlerts(res.data);
      setAlertsDismissed(new Set());
    } catch (error) {
      console.error('Error fetching alerts:', error);
    }
  };

  const dismissAlert = (key: string) => {
    setAlertsDismissed(prev => new Set([...prev, key]));
  };

  const handleViewFellow = async (fellow: RiskDashboardFellow) => {
    setSelectedFellow(fellow);
    setDetailModalOpen(true);
    setLoadingDetail(true);
    setSelectedAction('');
    setPrediction(null);
    try {
      const [historyRes, predRes] = await Promise.all([
        riskAPI.getFellowHistory(fellow.id),
        aiAPI.predictRisk(fellow.id).catch(() => null),
      ]);
      setFellowRiskHistory(historyRes.data);
      if (predRes) setPrediction(predRes.data);
    } catch (error) {
      console.error('Error fetching risk history:', error);
      setFellowRiskHistory([]);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handlePredictRisk = async (fellowId: string) => {
    setPredicting(true);
    try {
      const res = await aiAPI.predictRisk(fellowId);
      setPrediction(res.data);
    } catch (err: any) {
      console.error('Error predicting risk:', err);
    } finally {
      setPredicting(false);
    }
  };

  const handleRecordAction = async () => {
    if (!selectedAction || fellowRiskHistory.length === 0) return;
    setRecordingAction(true);
    try {
      await riskAPI.recordAction(fellowRiskHistory[0].id, selectedAction);
      const res = await riskAPI.getFellowHistory(selectedFellow!.id);
      setFellowRiskHistory(res.data);
      setSelectedAction('');
    } catch (error) {
      console.error('Error recording action:', error);
    } finally {
      setRecordingAction(false);
    }
  };

  const handleAssessAll = async () => {
    if (!selectedCohortId) return;
    setAssessing(true);
    setAssessResult(null);
    try {
      const res = await riskAPI.assessBulk(selectedCohortId, currentWeek);
      const data = res.data;
      setAssessResult(
        `Assessed ${data.assessed} fellows: ${data.summary.on_track} on track, ${data.summary.monitor} on watch, ${data.summary.at_risk} at risk, ${data.summary.critical} critical${data.errors > 0 ? ` (${data.errors} errors)` : ''}`
      );
      await fetchDashboard();
    } catch (error) {
      console.error('Error assessing all:', error);
      setAssessResult('Bulk assessment failed. Check console for details.');
    } finally {
      setAssessing(false);
    }
  };

  const filteredFellows = useMemo(() => {
    if (!dashboardData) return [];
    const sorted = [...dashboardData.fellows].sort((a, b) => a.risk_score - b.risk_score);
    if (filter === 'all') return sorted;
    return sorted.filter(f => f.risk_level === filter);
  }, [dashboardData, filter]);

  const totalFellows = dashboardData?.fellows.length || 0;
  const visibleAlerts = alerts.filter(a => !alertsDismissed.has(`${a.fellow_id}-${a.alert_type}`));
  const cohortName = cohorts.find(c => c.id === selectedCohortId)?.name;

  if (loading && !dashboardData) {
    return (
      <AppLayout>
        <PageSkeleton />
      </AppLayout>
    );
  }

  const columns = [
    {
      key: 'name',
      label: 'Fellow',
      sortable: true,
      render: (f: RiskDashboardFellow) => (
        <span className="ml-cell">
          <b>{f.name}</b>
          <small>{trackLabel(f.role)}{f.team_name ? ` · ${f.team_name}` : ''}</small>
        </span>
      ),
      export: (f: RiskDashboardFellow) => f.name,
    },
    { key: 'team_name', label: 'Team', sortable: true, render: (f: RiskDashboardFellow) => f.team_name || 'No team' },
    {
      key: 'risk_level',
      label: 'Level',
      sortable: true,
      sortValue: (f: RiskDashboardFellow) => RISK_ORDER.indexOf(f.risk_level as (typeof RISK_ORDER)[number]),
      render: (f: RiskDashboardFellow) => <RiskBadge level={f.risk_level} />,
      export: (f: RiskDashboardFellow) => riskLabel(f.risk_level),
    },
    {
      key: 'risk_score',
      label: 'Score',
      sortable: true,
      align: 'right' as const,
      render: (f: RiskDashboardFellow) => <span className="ml-num">{Math.round(f.risk_score * 100)} / 100</span>,
      export: (f: RiskDashboardFellow) => Math.round(f.risk_score * 100),
    },
    {
      key: 'reason',
      label: 'Weakest signals',
      render: (f: RiskDashboardFellow) => <span style={{ color: 'var(--fg2)' }}>{weakestSignals(f.signals).join(', ') || 'Not scored'}</span>,
      export: (f: RiskDashboardFellow) => weakestSignals(f.signals).join('; '),
    },
    {
      key: 'recommended_action',
      label: 'Who follows up',
      sortable: true,
      render: (f: RiskDashboardFellow) => followUp(f.recommended_action),
      export: (f: RiskDashboardFellow) => followUp(f.recommended_action),
    },
    {
      label: '',
      actions: true,
      align: 'right' as const,
      export: false as const,
      render: (f: RiskDashboardFellow) => (
        <Button
          size="sm"
          variant="secondary"
          iconLeft="eye"
          onClick={(e) => {
            e.stopPropagation();
            handleViewFellow(f);
          }}
        >
          View
        </Button>
      ),
    },
  ];

  const latest = fellowRiskHistory[0];
  const history = [...fellowRiskHistory].reverse();

  return (
    <AppLayout>
      <PageHeader
        title="Risk"
        description="Fellows who may not finish, why, and who is following up."
        meta={cohortName ? `${cohortName} · week ${currentWeek} of 12` : undefined}
        actions={
          <>
            <Button variant="secondary" onClick={fetchDashboard} disabled={loading} className="app-refresh">
              <span className="ml-cell-row" style={{ gap: 8 }}>
                <AnimatedIcon name="refresh" size={18} play={loading} />
                Refresh
              </span>
            </Button>
            <Button iconLeft="target" onClick={handleAssessAll} loading={assessing} disabled={!selectedCohortId}>
              Assess All
            </Button>
          </>
        }
      />

      <div className="ml-cell-row" style={{ gap: 16, alignItems: 'flex-end' }}>
        <div style={{ minWidth: 240 }}>
          <Select
            label="Cohort"
            value={selectedCohortId}
            onChange={(e) => setSelectedCohortId(e.target.value)}
            options={cohorts.map(c => ({ value: c.id, label: c.name }))}
          />
        </div>
        <div style={{ width: 120 }}>
          <TextField
            label="Week"
            type="number"
            min={1}
            max={12}
            value={currentWeek}
            onChange={(e) => setCurrentWeek(parseInt(e.target.value) || 1)}
          />
        </div>
      </div>

      {assessResult && (
        <Banner
          tone={assessResult.includes('failed') ? 'danger' : 'success'}
          title={assessResult.includes('failed') ? 'Assessment did not finish' : 'Assessment complete'}
          onClose={() => setAssessResult(null)}
        >
          {assessResult}
        </Banner>
      )}

      {/* Lead with the work that is waiting: pattern alerts */}
      {alerts.length > 0 && (
        <Section
          title="Needs attention"
          description={`${visibleAlerts.length} pattern ${visibleAlerts.length === 1 ? 'alert' : 'alerts'}, most serious first. Each one states the reason and the next step.`}
          flush
        >
          {visibleAlerts.length === 0 ? (
            <EmptyState icon="check-circle" title="All alerts dismissed">
              Alerts return the next time this cohort is loaded.
            </EmptyState>
          ) : (
            <div>
              {visibleAlerts.map((alert) => {
                const key = `${alert.fellow_id}-${alert.alert_type}`;
                const sev = SEVERITY[alert.severity] || SEVERITY.medium;
                return (
                  <div className="ml-flag" key={key}>
                    <Badge tone={sev.tone} dot>{sev.label}</Badge>
                    <div className="ml-flag__body">
                      <b>{alert.fellow_name}</b> · {ALERT_LABEL[alert.alert_type] || words(alert.alert_type)}: {alert.message}
                      {alert.recommended_action ? <small>Next step: {alert.recommended_action}</small> : null}
                    </div>
                    <IconButton icon="x" label={`Dismiss alert for ${alert.fellow_name}`} size="sm" onClick={() => dismissAlert(key)} />
                  </div>
                );
              })}
            </div>
          )}
        </Section>
      )}

      {dashboardData && (
        <>
          {/* Headline numbers */}
          <div className="ml-grid" style={{ ['--min' as string]: '200px' }}>
            {RISK_ORDER.map((level) => {
              const count = dashboardData.summary[level];
              const pct = totalFellows > 0 ? Math.round((count / totalFellows) * 100) : 0;
              return <Metric key={level} label={RISK_LABEL[level]} value={count} note={`${pct}% of ${totalFellows} fellows`} />;
            })}
          </div>

          {/* Distribution beside the rule that sets the level */}
          <div className="ml-grid" style={{ ['--min' as string]: '340px' }}>
            <Section title="Risk distribution" description={`${totalFellows} fellows assessed for week ${currentWeek}`}>
              {totalFellows > 0 ? (
                <DonutChart
                  segments={RISK_ORDER.map((level) => ({
                    label: RISK_LABEL[level],
                    value: dashboardData.summary[level],
                    tone: level === 'critical' ? 'ink' : RISK_TONE[level],
                  }))}
                  centerLabel="fellows"
                  label="Fellows by risk level"
                />
              ) : (
                <EmptyState icon="users" title="No fellows assessed">
                  Use Assess All to score every fellow in this cohort.
                </EmptyState>
              )}
            </Section>
            <Section title="How the level is set" description="Seven signals, weighted, give a score out of 100. A higher score is better.">
              <div className="ml-stack" style={{ gap: 16 }}>
                <div className="ml-stack" style={{ gap: 8 }}>
                  {RISK_BANDS.map((b) => (
                    <div key={b.level} className="ml-cell-row" style={{ justifyContent: 'space-between', width: '100%' }}>
                      <RiskBadge level={b.level} />
                      <span className="ml-num" style={{ color: 'var(--fg2)' }}>Score {b.range}</span>
                    </div>
                  ))}
                </div>
                <p style={{ margin: 0, fontSize: 13, lineHeight: '18px', color: 'var(--fg3)' }}>
                  Weights: {Object.values(SIGNAL_CONFIG).map((s) => `${s.label.toLowerCase()} ${s.weight}`).join(', ')}.
                </p>
              </div>
            </Section>
          </div>

          {/* Fellows */}
          <DataTable
            title="Fellows"
            columns={columns}
            rows={filteredFellows}
            searchPlaceholder="Search by name or team"
            searchKeys={['name', 'team_name', 'role']}
            exportName="risk-fellows"
            onRowClick={handleViewFellow}
            loading={loading}
            filters={(['all', ...RISK_ORDER] as Filter[]).map((f) => (
              <Chip key={f} selected={filter === f} onClick={() => setFilter(f)}>
                {f === 'all' ? 'All' : RISK_LABEL[f]} ({f === 'all' ? totalFellows : dashboardData.summary[f]})
              </Chip>
            ))}
            empty={
              <EmptyState icon="users" title="No fellows">
                {filter === 'all' ? 'No fellows found in this cohort.' : `No fellows are ${RISK_LABEL[filter].toLowerCase()}.`}
              </EmptyState>
            }
          />
        </>
      )}

      {/* Detail Modal */}
      <Modal
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
        title={selectedFellow ? selectedFellow.name : 'Risk Detail'}
        description={selectedFellow ? `${trackLabel(selectedFellow.role)}${selectedFellow.team_name ? ` · ${selectedFellow.team_name}` : ''}` : undefined}
        size="lg"
        footer={<Button variant="ghost" onClick={() => setDetailModalOpen(false)}>Close</Button>}
      >
        {loadingDetail ? (
          <div className="ml-cell-row" style={{ padding: '24px 0', color: 'var(--fg2)' }}>
            <AnimatedIcon name="loader" size={18} label="Loading" />
            Loading risk details
          </div>
        ) : selectedFellow ? (
          <div className="ml-stack" style={{ gap: 24 }}>
            {/* Level and score */}
            <div className="ml-cell-row" style={{ gap: 12 }}>
              <RiskBadge level={selectedFellow.risk_level} />
              <span className="ml-num" style={{ fontSize: 20, fontWeight: 600, color: 'var(--fg1)' }}>
                {Math.round(selectedFellow.risk_score * 100)}
                <span style={{ fontSize: 13, color: 'var(--fg3)' }}> / 100</span>
              </span>
              {selectedFellow.warnings_count > 0 ? (
                <Badge tone="warning">{selectedFellow.warnings_count} {selectedFellow.warnings_count === 1 ? 'warning' : 'warnings'}</Badge>
              ) : null}
            </div>

            {/* Prediction */}
            <div className="ml-eval__block">
              <div className="ml-cell-row" style={{ justifyContent: 'space-between', width: '100%', marginBottom: 8 }}>
                <h4 style={{ margin: 0 }}>Predicted level</h4>
                <Button size="sm" variant="secondary" iconLeft="zap" loading={predicting} onClick={() => handlePredictRisk(selectedFellow.id)}>
                  {prediction ? 'Predict Again' : 'Predict'}
                </Button>
              </div>
              {prediction ? (
                <div className="ml-stack" style={{ gap: 12 }}>
                  <div className="ml-cell-row" style={{ gap: 12 }}>
                    <RiskBadge level={prediction.predicted_risk_level || 'unknown'} />
                    {prediction.confidence ? (
                      <span className="ml-num" style={{ fontSize: 13, color: 'var(--fg3)' }}>{Math.round(prediction.confidence * 100)}% confidence</span>
                    ) : null}
                    {prediction.trajectory ? (
                      <Delta
                        value={words(prediction.trajectory)}
                        dir={prediction.trajectory === 'improving' ? 'up' : prediction.trajectory === 'declining' ? 'down' : 'flat'}
                        label="trajectory"
                      />
                    ) : null}
                  </div>
                  {prediction.factors && prediction.factors.length > 0 ? (
                    <div className="ml-tags">
                      {prediction.factors.map((f: string, i: number) => (
                        <Badge key={i}>{f}</Badge>
                      ))}
                    </div>
                  ) : null}
                  {prediction.recommendation ? <p>{prediction.recommendation}</p> : null}
                  <p style={{ fontSize: 13, color: 'var(--fg3)' }}>This is a suggestion. A person decides what happens next.</p>
                </div>
              ) : (
                <p>Use Predict to estimate where this fellow is heading over the next weeks.</p>
              )}
            </div>

            {/* Signals */}
            {selectedFellow.signals && (
              <div className="ml-eval__block">
                <h4>Signals</h4>
                <div className="ml-stack" style={{ gap: 12, marginTop: 8 }}>
                  {(Object.keys(SIGNAL_CONFIG) as Array<keyof RiskSignals>).map((key) => {
                    const cfg = SIGNAL_CONFIG[key];
                    const val = selectedFellow.signals?.[key] ?? 0;
                    return <ScoreBar key={key} label={`${cfg.label} (weight ${cfg.weight})`} value={Math.round(val * 100)} />;
                  })}
                </div>
              </div>
            )}

            {/* Concerns */}
            {selectedFellow.concerns && selectedFellow.concerns.length > 0 && (
              <div className="ml-eval__block">
                <h4>Concerns</h4>
                <div className="ml-stack" style={{ gap: 8, marginTop: 8 }}>
                  {selectedFellow.concerns.map((concern, idx) => (
                    <div key={idx} className="ml-cell-row" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}>
                      <Badge tone={concern.severity === 'high' ? 'danger' : 'warning'} dot>{words(concern.severity)}</Badge>
                      <p>
                        <b style={{ color: 'var(--fg1)', fontWeight: 600 }}>{words(concern.type)}.</b> {concern.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Latest assessment: follow-up and action */}
            {latest && (
              <div className="ml-eval__block">
                <h4>Latest assessment, week {latest.week}</h4>
                {latest.recommended_action ? (
                  <p>Who follows up: {followUp(latest.recommended_action)}.</p>
                ) : null}
                {latest.action_taken ? (
                  <div className="ml-cell-row" style={{ marginTop: 8 }}>
                    <AnimatedIcon name="check" size={16} label="Recorded" />
                    <span style={{ fontSize: 14, color: 'var(--fg1)' }}>Action taken: {actionLabel(latest.action_taken)}</span>
                    {latest.actioned_at ? (
                      <span className="ml-num" style={{ fontSize: 12, color: 'var(--fg3)' }}>
                        {new Date(latest.actioned_at).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    ) : null}
                  </div>
                ) : (
                  <div className="ml-cell-row" style={{ alignItems: 'flex-end', gap: 12, marginTop: 12, flexWrap: 'wrap' }}>
                    <div style={{ flex: 1, minWidth: 220 }}>
                      <Select
                        label="Record the action taken"
                        value={selectedAction}
                        onChange={(e) => setSelectedAction(e.target.value)}
                        options={ACTION_OPTIONS}
                      />
                    </div>
                    <Button disabled={!selectedAction} loading={recordingAction} onClick={handleRecordAction}>
                      Record Action
                    </Button>
                  </div>
                )}
              </div>
            )}

            {/* History */}
            <div className="ml-eval__block">
              <h4>Score history</h4>
              {fellowRiskHistory.length === 0 ? (
                <p>No risk assessments have been recorded for this fellow.</p>
              ) : (
                <div className="ml-stack" style={{ gap: 16, marginTop: 8 }}>
                  {history.length > 1 ? (
                    <LineChart
                      labels={history.map((a) => `W${a.week}`)}
                      series={[{ name: 'Score', values: history.map((a) => Math.round(a.risk_score * 100)) }]}
                      max={100}
                      ticks={4}
                      height={150}
                      label="Risk score by week"
                    />
                  ) : null}
                  <Timeline
                    items={fellowRiskHistory.map((a) => ({
                      title: `Week ${a.week}: ${riskLabel(a.risk_level)}`,
                      time: day(a.assessed_at),
                      body: `Score ${Math.round(a.risk_score * 100)} / 100.${a.recommended_action ? ` ${followUp(a.recommended_action)}.` : ''}`,
                      meta: a.action_taken ? `Action taken: ${actionLabel(a.action_taken)}` : undefined,
                      icon: a.action_taken ? 'check' : 'activity',
                      tone: TIMELINE_TONE[a.risk_level],
                    }))}
                  />
                </div>
              )}
            </div>
          </div>
        ) : null}
      </Modal>
    </AppLayout>
  );
}
