'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { Modal } from '@/components/ui/Modal';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { AppLayout } from '@/components/layout/AppLayout';
import { useToast } from '@/components/ui/Toast';
import { ConfirmDelete, apiErrorMessage } from '@/components/ui/ConfirmDelete';
import { fellowsAPI, deliveryAPI, checkInsAPI, riskAPI, cohortsAPI, attendanceAPI, teamsAPI } from '@/lib/api';
import { day, trackLabel, words } from '@/lib/labels';
import {
  AnimatedIcon,
  Badge,
  Banner,
  Button,
  DataTable,
  EmptyState,
  IconButton,
  LineChart,
  Metric,
  PageHeader,
  ScoreBar,
  SearchField,
  Section,
  Select,
  TextField,
  Timeline,
} from '@/components/mentorled';
import type { Fellow, RiskAssessment, Cohort, CheckIn, RiskAssessmentDetail, Team, Attendance } from '@/types';

type Tone = 'success' | 'info' | 'warning' | 'danger' | 'neutral';

const FELLOW_STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'on_track', label: 'On track' },
  { value: 'monitor', label: 'Watch' },
  { value: 'at_risk', label: 'At risk' },
  { value: 'critical', label: 'Critical' },
  { value: 'warning', label: 'Warning' },
  { value: 'final_warning', label: 'Final warning' },
  { value: 'removed', label: 'Removed' },
  { value: 'graduated', label: 'Graduated' },
  { value: 'graduated_distinction', label: 'Graduated with distinction' },
  { value: 'did_not_graduate', label: 'Did not graduate' },
];

/** Fellow status → state tone. The word always comes from `words()`. */
const STATUS_TONE: Record<string, Tone> = {
  active: 'success',
  on_track: 'success',
  monitor: 'warning',
  at_risk: 'danger',
  critical: 'danger',
  warning: 'warning',
  final_warning: 'danger',
  removed: 'neutral',
  graduated: 'success',
  graduated_distinction: 'success',
  did_not_graduate: 'neutral',
};

/** Risk is three levels in words: On track, Watch, At risk. Critical stays explicit. */
const RISK_TONE: Record<string, Tone> = { on_track: 'success', monitor: 'warning', at_risk: 'danger', critical: 'danger' };

const ATTENDANCE_TONE: Record<string, Tone> = { present: 'success', late: 'warning', very_late: 'warning', absent: 'danger' };

function StateBadge({ value, tones }: { value?: string | null; tones: Record<string, Tone> }) {
  if (!value) return null;
  return (
    <Badge tone={tones[value] || 'neutral'} dot>
      {words(value)}
    </Badge>
  );
}

const Muted = ({ children }: { children: React.ReactNode }) => <span className="text-sm text-fg3">{children}</span>;

const pct = (v?: number | null) => (v != null && v !== 0 ? <span className="ml-num">{v}%</span> : <Muted>–</Muted>);

const MILESTONE_FIELDS = [
  { key: 'milestone_1_score', label: 'Milestone 1 score (%)' },
  { key: 'milestone_2_score', label: 'Milestone 2 score (%)' },
  { key: 'milestone_3_score', label: 'Milestone 3 score (%)' },
  { key: 'final_score', label: 'Final score (0 to 5)' },
];

export default function FellowsPage() {
  const { toast } = useToast();
  const [fellows, setFellows] = useState<Fellow[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFellow, setSelectedFellow] = useState<Fellow | null>(null);
  const [riskAssessment, setRiskAssessment] = useState<RiskAssessment | null>(null);
  const [assessingRisk, setAssessingRisk] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Cohort filter + search
  const [cohorts, setCohorts] = useState<Cohort[]>([]);
  const [selectedCohortId, setSelectedCohortId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');

  // Teams lookup
  const [teams, setTeams] = useState<Team[]>([]);

  // Milestone modal
  const [milestoneModalOpen, setMilestoneModalOpen] = useState(false);
  const [milestoneFellow, setMilestoneFellow] = useState<Fellow | null>(null);
  const [milestoneForm, setMilestoneForm] = useState({
    milestone_1_score: '',
    milestone_2_score: '',
    milestone_3_score: '',
    final_score: '',
  });
  const [savingMilestones, setSavingMilestones] = useState(false);

  // Detail modal
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [detailFellow, setDetailFellow] = useState<Fellow | null>(null);
  const [fellowCheckIns, setFellowCheckIns] = useState<CheckIn[]>([]);
  const [fellowRiskHistory, setFellowRiskHistory] = useState<RiskAssessmentDetail[]>([]);
  const [fellowAttendance, setFellowAttendance] = useState<Attendance[]>([]);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // Edit modal
  const [editFellow, setEditFellow] = useState<Fellow | null>(null);
  const [editForm, setEditForm] = useState({
    status: '',
    team_id: '',
    milestone_1_score: '',
    milestone_2_score: '',
    milestone_3_score: '',
    final_score: '',
  });
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  // Delete
  const [deleteFellow, setDeleteFellow] = useState<Fellow | null>(null);

  useEffect(() => {
    fetchCohorts();
    fetchTeams();
  }, []);

  useEffect(() => {
    fetchFellows();
  }, [selectedCohortId]);

  const fetchCohorts = async () => {
    try {
      const response = await cohortsAPI.list();
      setCohorts(response.data);
    } catch (error) {
      console.error('Error fetching cohorts:', error);
    }
  };

  const fetchTeams = async () => {
    try {
      const response = await teamsAPI.list();
      setTeams(response.data);
    } catch (error) {
      console.error('Error fetching teams:', error);
    }
  };

  const fetchFellows = async () => {
    try {
      const response = await fellowsAPI.list(selectedCohortId || undefined);
      setFellows(response.data);
    } catch (error) {
      console.error('Error fetching fellows:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAssessRisk = async (fellow: Fellow) => {
    setAssessingRisk(fellow.id);
    try {
      const response = await deliveryAPI.assessRisk(fellow.id);
      setRiskAssessment(response.data);
      setSelectedFellow(fellow);
      setModalOpen(true);
      await fetchFellows();
    } catch (error) {
      console.error('Error assessing risk:', error);
      toast('Failed to assess risk. Please try again.', 'error');
    } finally {
      setAssessingRisk(null);
    }
  };

  const handleViewDetail = async (fellow: Fellow) => {
    setDetailFellow(fellow);
    setDetailModalOpen(true);
    setLoadingDetail(true);

    try {
      const [checkInsRes, riskRes, attRes] = await Promise.all([
        checkInsAPI.getFellowCheckIns(fellow.id).catch(() => ({ data: [] })),
        riskAPI.getFellowHistory(fellow.id).catch(() => ({ data: [] })),
        attendanceAPI.getFellowHistory(fellow.id).catch(() => ({ data: [] })),
      ]);
      setFellowCheckIns(checkInsRes.data);
      setFellowRiskHistory(riskRes.data);
      setFellowAttendance(attRes.data);
    } catch (error) {
      console.error('Error fetching fellow details:', error);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleOpenMilestones = (fellow: Fellow, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setMilestoneFellow(fellow);
    setMilestoneForm({
      milestone_1_score: fellow.milestone_1_score?.toString() || '',
      milestone_2_score: fellow.milestone_2_score?.toString() || '',
      milestone_3_score: fellow.milestone_3_score?.toString() || '',
      final_score: fellow.final_score?.toString() || '',
    });
    setMilestoneModalOpen(true);
  };

  const handleSaveMilestones = async () => {
    if (!milestoneFellow) return;
    setSavingMilestones(true);
    try {
      const data: Record<string, number> = {};
      if (milestoneForm.milestone_1_score) data.milestone_1_score = parseFloat(milestoneForm.milestone_1_score);
      if (milestoneForm.milestone_2_score) data.milestone_2_score = parseFloat(milestoneForm.milestone_2_score);
      if (milestoneForm.milestone_3_score) data.milestone_3_score = parseFloat(milestoneForm.milestone_3_score);
      if (milestoneForm.final_score) data.final_score = parseFloat(milestoneForm.final_score);
      await fellowsAPI.updateMilestones(milestoneFellow.id, data);
      setMilestoneModalOpen(false);
      await fetchFellows();
    } catch (error) {
      console.error('Error saving milestones:', error);
      toast('Failed to save milestones.', 'error');
    } finally {
      setSavingMilestones(false);
    }
  };

  const handleOpenEdit = (fellow: Fellow, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setEditFellow(fellow);
    setEditForm({
      status: fellow.status,
      team_id: fellow.team_id || '',
      milestone_1_score: fellow.milestone_1_score?.toString() ?? '',
      milestone_2_score: fellow.milestone_2_score?.toString() ?? '',
      milestone_3_score: fellow.milestone_3_score?.toString() ?? '',
      final_score: fellow.final_score?.toString() ?? '',
    });
    setEditError(null);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editFellow) return;
    const toNum = (v: string) => (v.trim() === '' ? null : parseFloat(v));
    const data = {
      status: editForm.status,
      team_id: editForm.team_id || null,
      milestone_1_score: toNum(editForm.milestone_1_score),
      milestone_2_score: toNum(editForm.milestone_2_score),
      milestone_3_score: toNum(editForm.milestone_3_score),
      final_score: toNum(editForm.final_score),
    };
    setSavingEdit(true);
    setEditError(null);
    try {
      await fellowsAPI.update(editFellow.id, data);
      toast(`Updated ${editFellow.name}`, 'success');
      setEditFellow(null);
      await fetchFellows();
    } catch (err) {
      setEditError(apiErrorMessage(err, 'Could not update fellow.'));
    } finally {
      setSavingEdit(false);
    }
  };

  const editTeams = useMemo(
    () => (editFellow ? teams.filter(t => t.cohort_id === editFellow.cohort_id) : []),
    [teams, editFellow]
  );

  // Filtered fellows
  const filteredFellows = useMemo(() => {
    return fellows.filter(f => {
      if (searchQuery && !f.name?.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [fellows, searchQuery]);

  // Calculate stats
  const stats = {
    total: fellows.length,
    active: fellows.filter(f => f.status === 'active').length,
    at_risk: fellows.filter(f => ['at_risk', 'critical', 'warning', 'final_warning'].includes(f.status)).length,
    completed: fellows.filter(f => ['graduated', 'graduated_distinction'].includes(f.status)).length,
  };

  const riskStats = {
    on_track: fellows.filter(f => f.current_risk_level === 'on_track').length,
    monitor: fellows.filter(f => f.current_risk_level === 'monitor').length,
    at_risk: fellows.filter(f => f.current_risk_level === 'at_risk').length,
    critical: fellows.filter(f => f.current_risk_level === 'critical').length,
  };

  if (loading) {
    return (
      <AppLayout>
        <PageSkeleton />
      </AppLayout>
    );
  }

  const teamName = (id?: string) => (id ? teams.find(t => t.id === id)?.name || 'Team' : null);
  const selectedCohort = cohorts.find(c => c.id === selectedCohortId);
  const assessed = riskStats.on_track + riskStats.monitor + riskStats.at_risk + riskStats.critical;

  const columns = [
    {
      key: 'name',
      label: 'Fellow',
      sortable: true,
      render: (f: Fellow) => (
        <span className="ml-cell">
          <b>{f.name}</b>
          {f.email ? <small>{f.email}</small> : null}
        </span>
      ),
    },
    { key: 'role', label: 'Track', sortable: true, render: (f: Fellow) => trackLabel(f.role), export: (f: Fellow) => trackLabel(f.role) },
    {
      key: 'team_id',
      label: 'Team',
      sortable: true,
      sortValue: (f: Fellow) => teamName(f.team_id) || '',
      render: (f: Fellow) => teamName(f.team_id) || <Muted>No team</Muted>,
      export: (f: Fellow) => teamName(f.team_id) || '',
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (f: Fellow) => <StateBadge value={f.status} tones={STATUS_TONE} />,
      export: (f: Fellow) => words(f.status),
    },
    {
      key: 'current_risk_level',
      label: 'Risk',
      sortable: true,
      render: (f: Fellow) =>
        f.current_risk_level ? <StateBadge value={f.current_risk_level} tones={RISK_TONE} /> : <Muted>Not assessed</Muted>,
      export: (f: Fellow) => (f.current_risk_level ? words(f.current_risk_level) : 'Not assessed'),
    },
    {
      key: 'warnings_count',
      label: 'Warnings',
      sortable: true,
      align: 'right' as const,
      render: (f: Fellow) =>
        f.warnings_count && f.warnings_count > 0 ? (
          <Badge tone="warning" dot>
            {f.warnings_count} {f.warnings_count === 1 ? 'warning' : 'warnings'}
          </Badge>
        ) : (
          <Muted>None</Muted>
        ),
    },
    { key: 'milestone_1_score', label: 'M1', sortable: true, align: 'right' as const, render: (f: Fellow) => pct(f.milestone_1_score) },
    { key: 'milestone_2_score', label: 'M2', sortable: true, align: 'right' as const, render: (f: Fellow) => pct(f.milestone_2_score) },
    { key: 'milestone_3_score', label: 'M3', sortable: true, align: 'right' as const, render: (f: Fellow) => pct(f.milestone_3_score) },
    {
      key: 'final_score',
      label: 'Final',
      sortable: true,
      align: 'right' as const,
      render: (f: Fellow) => (f.final_score != null ? <span className="ml-num">{f.final_score.toFixed(1)}</span> : <Muted>–</Muted>),
    },
    {
      label: 'Actions',
      actions: true,
      align: 'right' as const,
      export: false as const,
      render: (f: Fellow) => (
        <div className="ml-cell-row" style={{ justifyContent: 'flex-end' }} onClick={(e) => e.stopPropagation()}>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => handleAssessRisk(f)}
            disabled={assessingRisk === f.id}
            loading={assessingRisk === f.id}
          >
            Assess Risk
          </Button>
          <IconButton icon="eye" label={`View ${f.name}`} size="sm" onClick={() => handleViewDetail(f)} />
          <IconButton icon="target" label={`Record milestones for ${f.name}`} size="sm" onClick={(e) => handleOpenMilestones(f, e)} />
          <IconButton icon="pen" label={`Edit ${f.name}`} size="sm" onClick={(e) => handleOpenEdit(f, e)} />
          <IconButton
            icon="trash"
            label={`Delete ${f.name}`}
            size="sm"
            onClick={(e) => { e.stopPropagation(); setDeleteFellow(f); }}
          />
        </div>
      ),
    },
  ];

  // Detail: risk score by week, weeks on the axis, weeks without an assessment left blank
  const riskByWeek = (() => {
    if (fellowRiskHistory.length < 2) return null;
    const last = Math.max(12, ...fellowRiskHistory.map(a => a.week || 0));
    const values: Array<number | null> = Array.from({ length: last }, () => null);
    fellowRiskHistory.forEach(a => {
      if (a.week >= 1) values[a.week - 1] = Math.round(a.risk_score * 100) / 100;
    });
    return { labels: values.map((_, i) => `W${i + 1}`), values };
  })();

  return (
    <AppLayout>
      <PageHeader
        title="Fellows"
        description="Follow each fellow's progress, record milestones and assess who needs support."
        meta={selectedCohort ? selectedCohort.name : 'All cohorts'}
      />

      {/* Headline numbers */}
      <div className="ml-grid" style={{ ['--min' as string]: '200px' }}>
        <Metric label="Fellows" value={stats.total} note={selectedCohort ? `In ${selectedCohort.name}` : 'Across every cohort'} />
        <Metric label="Active" value={stats.active} note="Currently on the programme" />
        <Metric label="Needs attention" value={stats.at_risk} note="At risk, critical or on a warning" />
        <Metric label="Graduated" value={stats.completed} note="Including with distinction" />
      </div>

      {/* Risk levels */}
      <Section
        title="Risk levels"
        description={
          assessed > 0
            ? `${assessed.toLocaleString('en-GB')} of ${stats.total.toLocaleString('en-GB')} fellows have a risk assessment. Assess Risk updates a fellow's level.`
            : 'No fellow has a risk assessment yet. Use Assess Risk on a fellow to set their level.'
        }
      >
        <div className="ml-grid" style={{ ['--min' as string]: '160px' }}>
          <Metric label="On track" value={riskStats.on_track} />
          <Metric label="Watch" value={riskStats.monitor} />
          <Metric label="At risk" value={riskStats.at_risk} />
          {riskStats.critical > 0 && <Metric label="Critical" value={riskStats.critical} />}
        </div>
      </Section>

      {/* Fellows table */}
      <DataTable
        title="All fellows"
        columns={columns}
        rows={filteredFellows}
        search={false}
        exportName="fellows"
        onRowClick={(f: Fellow) => handleViewDetail(f)}
        toolbar={
          <>
            <SearchField
              placeholder="Search by name"
              label="Search fellows by name"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Select aria-label="Cohort" value={selectedCohortId} onChange={(e) => setSelectedCohortId(e.target.value)}>
              <option value="">All cohorts</option>
              {cohorts.map(cohort => (
                <option key={cohort.id} value={cohort.id}>{cohort.name}</option>
              ))}
            </Select>
          </>
        }
        empty={
          <EmptyState icon="users" title={searchQuery ? 'No fellows match your search' : 'No fellows yet'}>
            {searchQuery ? 'Try a different name or clear the search.' : 'Fellows appear here once applicants are accepted.'}
          </EmptyState>
        }
      />

      {/* Risk Assessment Modal */}
      <Modal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title="Risk Assessment"
        description={selectedFellow ? `${selectedFellow.name} · ${trackLabel(selectedFellow.role)}` : undefined}
        size="lg"
        footer={<Button variant="secondary" onClick={() => setModalOpen(false)}>Close</Button>}
      >
        {selectedFellow && riskAssessment && (
          <div className="ml-stack">
            <Metric
              label="Risk score"
              value={(riskAssessment.risk_score * 100).toFixed(1)}
              unit=" / 100"
              note={`Assessed ${new Date(riskAssessment.assessed_at).toLocaleString('en-GB')}`}
              delta={<StateBadge value={riskAssessment.risk_level} tones={RISK_TONE} />}
            />

            {riskAssessment.signals && (
              <Section title="Signals" description="Each signal as a share of a healthy score">
                <div className="ml-stack" style={{ gap: 12 }}>
                  {Object.entries(riskAssessment.signals).map(([key, value]) => (
                    <ScoreBar key={key} label={words(key)} value={Math.round((value as number) * 100)} max={100} />
                  ))}
                </div>
              </Section>
            )}

            {riskAssessment.concerns && riskAssessment.concerns.length > 0 && (
              <Section title="Concerns">
                <ul className="list-disc space-y-1 pl-5 text-sm text-fg2">
                  {riskAssessment.concerns.map((concern: { description: string }, idx: number) => (
                    <li key={idx}>{concern.description}</li>
                  ))}
                </ul>
              </Section>
            )}

            <Banner tone="info" title="Suggested action">
              {words(riskAssessment.recommended_action)}. A person decides what happens next.
            </Banner>
          </div>
        )}
      </Modal>

      {/* Milestone Recording Modal */}
      <Modal
        open={milestoneModalOpen}
        onOpenChange={setMilestoneModalOpen}
        title="Record Milestones"
        description={milestoneFellow ? `${milestoneFellow.name} · ${trackLabel(milestoneFellow.role)}` : undefined}
        footer={
          <>
            <Button variant="ghost" onClick={() => setMilestoneModalOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleSaveMilestones} disabled={savingMilestones} loading={savingMilestones}>
              Save Milestones
            </Button>
          </>
        }
      >
        {milestoneFellow && (
          <div className="ml-grid" style={{ ['--min' as string]: '180px' }}>
            {MILESTONE_FIELDS.map(({ key, label }) => (
              <TextField
                key={key}
                label={label}
                type="number"
                step="0.1"
                min="0"
                max={key === 'final_score' ? 5 : 100}
                value={(milestoneForm as any)[key]}
                onChange={(e) => setMilestoneForm(prev => ({ ...prev, [key]: e.target.value }))}
                placeholder={key === 'final_score' ? '0.0 to 5.0' : '0 to 100'}
              />
            ))}
          </div>
        )}
      </Modal>

      {/* Fellow Detail Modal */}
      <Modal
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
        title={detailFellow ? detailFellow.name : 'Fellow'}
        description={detailFellow ? [detailFellow.email, trackLabel(detailFellow.role), teamName(detailFellow.team_id)].filter(Boolean).join(' · ') : undefined}
        size="lg"
        footer={<Button variant="secondary" onClick={() => setDetailModalOpen(false)}>Close</Button>}
      >
        {loadingDetail ? (
          <div className="flex items-center justify-center gap-2 py-8 text-sm text-fg2">
            <AnimatedIcon name="loader" size={18} label="Loading" />
            Loading details
          </div>
        ) : detailFellow ? (
          <div className="ml-stack">
            <div className="ml-cell-row">
              <StateBadge value={detailFellow.status} tones={STATUS_TONE} />
              {detailFellow.current_risk_level ? (
                <StateBadge value={detailFellow.current_risk_level} tones={RISK_TONE} />
              ) : (
                <Badge tone="neutral">Risk not assessed</Badge>
              )}
            </div>

            {/* Milestone Scores */}
            <Section
              title="Milestones"
              description="Milestone scores out of 100; the final score is out of 5"
              action={
                <Button size="sm" variant="secondary" iconLeft="target" onClick={() => handleOpenMilestones(detailFellow)}>
                  Record Milestones
                </Button>
              }
            >
              <div className="ml-grid" style={{ ['--min' as string]: '110px' }}>
                {[
                  { label: 'M1', value: detailFellow.milestone_1_score, isPct: true },
                  { label: 'M2', value: detailFellow.milestone_2_score, isPct: true },
                  { label: 'M3', value: detailFellow.milestone_3_score, isPct: true },
                  { label: 'Final', value: detailFellow.final_score, isPct: false },
                ].map(({ label, value, isPct }) => (
                  <Metric
                    key={label}
                    label={label}
                    value={value != null ? (isPct ? value : value.toFixed(1)) : '–'}
                    unit={value != null ? (isPct ? '%' : ' / 5') : undefined}
                  />
                ))}
                <Metric label="Warnings" value={detailFellow.warnings_count || 0} />
              </div>
            </Section>

            {/* Risk History */}
            <Section title="Risk history" description="One assessment per week">
              {fellowRiskHistory.length === 0 ? (
                <EmptyState icon="shield" title="No risk assessments yet">
                  Use Assess Risk on this fellow to record the first one.
                </EmptyState>
              ) : (
                <div className="ml-stack">
                  {riskByWeek && (
                    <LineChart
                      labels={riskByWeek.labels}
                      series={[{ name: 'Risk score', values: riskByWeek.values }]}
                      min={0}
                      max={1}
                      ticks={4}
                      height={150}
                      label="Risk score by week"
                    />
                  )}
                  <Timeline
                    items={fellowRiskHistory.map((a) => ({
                      title: `Week ${a.week} · ${words(a.risk_level)}`,
                      time: a.assessed_at ? day(a.assessed_at) : undefined,
                      body: `Risk score ${a.risk_score.toFixed(2)}${a.recommended_action ? ` · suggested action: ${words(a.recommended_action).toLowerCase()}` : ''}`,
                      meta: a.action_taken ? `Action taken: ${words(a.action_taken)}` : undefined,
                      icon: 'shield',
                      tone: RISK_TONE[a.risk_level] || 'neutral',
                    }))}
                  />
                </div>
              )}
            </Section>

            {/* Attendance History */}
            <Section title="Attendance" description="The twelve most recent meetings">
              {fellowAttendance.length === 0 ? (
                <EmptyState icon="calendar" title="No attendance records yet">
                  Attendance appears once this fellow&apos;s team meetings are recorded.
                </EmptyState>
              ) : (
                <div className="ml-stack">
                  {(() => {
                    const total = fellowAttendance.length;
                    const present = fellowAttendance.filter(a => a.status === 'present').length;
                    const late = fellowAttendance.filter(a => a.status === 'late').length;
                    const veryLate = fellowAttendance.filter(a => a.status === 'very_late').length;
                    const absent = fellowAttendance.filter(a => a.status === 'absent').length;
                    const scoreMap: Record<string, number> = { present: 1.0, late: 0.8, very_late: 0.5, absent: 0.0, approved_absence: 0.7 };
                    const avgScore = total > 0 ? fellowAttendance.reduce((sum, a) => sum + (scoreMap[a.status] ?? 0.5), 0) / total : 0;
                    return (
                      <div className="ml-grid" style={{ ['--min' as string]: '110px' }}>
                        <Metric label="Present" value={present} />
                        <Metric label="Late" value={late} />
                        <Metric label="Very late" value={veryLate} />
                        <Metric label="Absent" value={absent} />
                        <Metric label="Score" value={Number((avgScore * 100).toFixed(0))} unit="%" />
                      </div>
                    );
                  })()}
                  <ul className="divide-y divide-line rounded-lg border border-line">
                    {fellowAttendance.slice(0, 12).map((att) => (
                      <li key={att.id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                        <span className="ml-cell">
                          <b>{att.meeting_type ? words(att.meeting_type) : 'Meeting'}</b>
                          {att.scheduled_at ? <small className="ml-num">{day(att.scheduled_at)}</small> : null}
                        </span>
                        <Badge tone={ATTENDANCE_TONE[att.status] || 'neutral'} dot>
                          {words(att.status)}
                          {att.minutes_late ? ` (${att.minutes_late} min)` : ''}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </Section>

            {/* Check-in History */}
            <Section title="Check-ins" description="The eight most recent">
              {fellowCheckIns.length === 0 ? (
                <EmptyState icon="activity" title="No check-ins yet">
                  Check-ins appear here once this fellow submits one.
                </EmptyState>
              ) : (
                <Timeline
                  items={fellowCheckIns.slice(0, 8).map((checkIn) => ({
                    title: `Week ${checkIn.week} check-in`,
                    time: day(checkIn.submitted_at),
                    icon: 'activity',
                    body: [
                      checkIn.energy_level !== undefined ? `Energy ${checkIn.energy_level} / 10` : null,
                      checkIn.sentiment_score !== undefined && checkIn.sentiment_score !== null ? `Sentiment ${checkIn.sentiment_score.toFixed(2)}` : null,
                      checkIn.self_assessment ? `Self-assessment: ${words(checkIn.self_assessment).toLowerCase()}` : null,
                    ].filter(Boolean).join(' · ') || undefined,
                  }))}
                />
              )}
            </Section>
          </div>
        ) : null}
      </Modal>

      {/* Edit Fellow Modal */}
      <Modal
        open={!!editFellow}
        onOpenChange={(o) => { if (!o && !savingEdit) setEditFellow(null); }}
        title="Edit Fellow"
        description={
          editFellow
            ? `${editFellow.name} · ${trackLabel(editFellow.role)} · ${cohorts.find(c => c.id === editFellow.cohort_id)?.name || 'Unknown cohort'}`
            : undefined
        }
        footer={
          <>
            <Button type="button" variant="ghost" onClick={() => setEditFellow(null)} disabled={savingEdit}>
              Cancel
            </Button>
            <Button type="submit" form="fellow-edit-form" variant="primary" disabled={savingEdit} loading={savingEdit}>
              Save Changes
            </Button>
          </>
        }
      >
        {editFellow && (
          <form id="fellow-edit-form" onSubmit={handleSaveEdit} className="ml-stack">
            <div className="ml-grid" style={{ ['--min' as string]: '200px' }}>
              <Select
                id="fellow-status"
                label="Status"
                value={editForm.status}
                onChange={(e) => setEditForm(prev => ({ ...prev, status: e.target.value }))}
              >
                {!FELLOW_STATUS_OPTIONS.some(o => o.value === editForm.status) && editForm.status && (
                  <option value={editForm.status}>{words(editForm.status)}</option>
                )}
                {FELLOW_STATUS_OPTIONS.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </Select>
              <Select
                id="fellow-team"
                label="Team"
                value={editForm.team_id}
                onChange={(e) => setEditForm(prev => ({ ...prev, team_id: e.target.value }))}
                help={editTeams.length === 0 ? 'No teams in this cohort yet.' : undefined}
              >
                <option value="">No team</option>
                {editTeams.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </Select>
            </div>
            <div className="ml-grid" style={{ ['--min' as string]: '180px' }}>
              {MILESTONE_FIELDS.map(({ key, label }) => (
                <TextField
                  key={key}
                  id={`fellow-${key}`}
                  label={label}
                  type="number"
                  step="0.1"
                  min="0"
                  max={key === 'final_score' ? 5 : 100}
                  value={(editForm as Record<string, string>)[key]}
                  onChange={(e) => setEditForm(prev => ({ ...prev, [key]: e.target.value }))}
                  placeholder={key === 'final_score' ? '0.0 to 5.0' : '0 to 100'}
                />
              ))}
            </div>
            <p className="text-sm text-fg3">Leave a score blank to clear it.</p>
            {editError && <Banner tone="danger" title="The fellow was not updated">{editError}</Banner>}
          </form>
        )}
      </Modal>

      <ConfirmDelete
        open={!!deleteFellow}
        onOpenChange={(o) => { if (!o) setDeleteFellow(null); }}
        entity="fellow"
        name={deleteFellow?.name}
        details="The applicant record is kept."
        onConfirm={() => fellowsAPI.delete(deleteFellow!.id)}
        onDeleted={() => {
          toast(`Deleted ${deleteFellow?.name ?? 'fellow'}`, 'success');
          setDeleteFellow(null);
          fetchFellows();
        }}
      />
    </AppLayout>
  );
}
