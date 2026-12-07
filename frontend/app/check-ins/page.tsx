'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { Modal } from '@/components/ui/Modal';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';
import { AppLayout } from '@/components/layout/AppLayout';
import { checkInsAPI, fellowsAPI, cohortsAPI } from '@/lib/api';
import { day, trackLabel, words } from '@/lib/labels';
import {
  Badge,
  Button,
  DataTable,
  EmptyState,
  LineChart,
  Metric,
  PageHeader,
  Section,
  Select,
  Tabs,
  TextField,
} from '@/components/mentorled';
import type {
  CheckIn,
  CheckInAnalysisData,
  CheckInAnalysisResponse,
  Fellow,
  Cohort,
} from '@/types';

type Tone = 'success' | 'info' | 'warning' | 'danger' | 'neutral';

const PROGRAMME_WEEKS = 12;

/** Risk from a check-in's risk contribution, in words: On track, Watch, At risk; Critical stays explicit. */
function riskFor(score?: number | null): { label: string; tone: Tone } {
  if (!score) return { label: 'Not analyzed', tone: 'neutral' };
  if (score < 0.2) return { label: 'On track', tone: 'success' };
  if (score < 0.4) return { label: 'Watch', tone: 'warning' };
  if (score < 0.6) return { label: 'At risk', tone: 'danger' };
  return { label: 'Critical', tone: 'danger' };
}

const SELF_TONE: Record<string, Tone> = { exceeded: 'success', met: 'neutral', below: 'warning', struggling: 'danger' };
const SELF_LABEL: Record<string, string> = {
  exceeded: 'Exceeded expectations',
  met: 'Met expectations',
  below: 'Below expectations',
  struggling: 'Struggling',
};
const COLLAB_TONE: Record<string, Tone> = { great: 'success', good: 'neutral', okay: 'warning', poor: 'danger' };

const Muted = ({ children }: { children: React.ReactNode }) => <span className="text-sm text-fg3">{children}</span>;

function StateBadge({ value, tones, labels }: { value?: string | null; tones: Record<string, Tone>; labels?: Record<string, string> }) {
  if (!value) return <Muted>–</Muted>;
  return (
    <Badge tone={tones[value] || 'neutral'} dot>
      {labels?.[value] || words(value)}
    </Badge>
  );
}

function RiskBadge({ score }: { score?: number | null }) {
  const r = riskFor(score);
  return (
    <Badge tone={r.tone} dot>
      {r.label}
    </Badge>
  );
}

function Textarea({ label, value, onChange, rows = 2, placeholder }: { label: string; value: string; onChange: (v: string) => void; rows?: number; placeholder?: string }) {
  const id = 'ci-' + label.toLowerCase().replace(/\W+/g, '-');
  return (
    <div className="ml-field">
      <label className="ml-field__label" htmlFor={id}>{label}</label>
      <textarea id={id} className="ml-input" rows={rows} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function ListBlock({ title, items }: { title: string; items?: string[] }) {
  if (!items || items.length === 0) return null;
  return (
    <div>
      <h4 className="mb-1 text-sm font-semibold text-fg1">{title}</h4>
      <ul className="list-disc space-y-1 pl-5 text-sm text-fg2">
        {items.map((s, i) => <li key={i}>{s}</li>)}
      </ul>
    </div>
  );
}

/** The analysis of one check-in: numbers, summary, themes and lists. Shared by both dialogs. */
function AnalysisBody({ analysis }: { analysis: CheckInAnalysisData }) {
  return (
    <div className="ml-stack">
      <div className="ml-grid" style={{ ['--min' as string]: '180px' }}>
        <Metric label="Sentiment" value={analysis.sentiment_score.toFixed(2)} note="From -1.0 (negative) to 1.0 (positive)" />
        <Metric label="Risk contribution" value={analysis.risk_contribution.toFixed(2)} delta={<RiskBadge score={analysis.risk_contribution} />} />
      </div>

      {analysis.summary ? (
        <div>
          <h4 className="mb-1 text-sm font-semibold text-fg1">Summary</h4>
          <p className="text-sm text-fg2">{analysis.summary}</p>
        </div>
      ) : null}

      {analysis.themes?.length > 0 && (
        <div>
          <h4 className="mb-1 text-sm font-semibold text-fg1">Themes</h4>
          <div className="flex flex-wrap gap-1">
            {analysis.themes.map((t, i) => (
              <Badge key={i} tone="neutral">{t}</Badge>
            ))}
          </div>
        </div>
      )}

      <ListBlock title="Positive signals" items={analysis.positive_signals} />
      <ListBlock title="Concerns" items={analysis.concerns} />
      <ListBlock title="Blockers identified" items={analysis.blockers_extracted} />
      <ListBlock title="Suggested actions" items={analysis.action_items} />

      <p className="text-sm text-fg3">
        Confidence <span className="ml-num">{(analysis.confidence * 100).toFixed(0)}%</span>. A person decides what happens next.
      </p>
    </div>
  );
}

export default function CheckInsPage() {
  const { toast, confirm } = useToast();
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [fellows, setFellows] = useState<{ [key: string]: Fellow }>({});
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState<string | null>(null);
  const [selectedAnalysis, setSelectedAnalysis] = useState<CheckInAnalysisResponse | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'analyzed' | 'pending'>('all');
  const [weekFilter, setWeekFilter] = useState<number | null>(null);

  // Cohort filter
  const [cohorts, setCohorts] = useState<Cohort[]>([]);
  const [selectedCohortId, setSelectedCohortId] = useState<string>('');

  // Bulk analyze
  const [bulkAnalyzing, setBulkAnalyzing] = useState(false);

  // Detail modal
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedCheckIn, setSelectedCheckIn] = useState<CheckIn | null>(null);
  const [selectedCheckInFellow, setSelectedCheckInFellow] = useState<Fellow | null>(null);

  // Submit check-in modal
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitForm, setSubmitForm] = useState({
    fellow_id: '',
    week: 1,
    accomplishments: '',
    next_focus: '',
    blockers: '',
    needs_help: '',
    self_assessment: '',
    collaboration_rating: '',
    energy_level: 5,
  });

  useEffect(() => {
    fetchCohorts();
  }, []);

  useEffect(() => {
    fetchCheckIns();
  }, [weekFilter, selectedCohortId]);

  const fetchCohorts = async () => {
    try {
      const response = await cohortsAPI.list();
      setCohorts(response.data);
    } catch (error) {
      console.error('Error fetching cohorts:', error);
    }
  };

  const fetchCheckIns = async () => {
    try {
      const [checkInsRes, fellowsRes] = await Promise.all([
        checkInsAPI.list(weekFilter || undefined, selectedCohortId || undefined),
        fellowsAPI.list(selectedCohortId || undefined),
      ]);

      setCheckIns(checkInsRes.data);

      const fellowsMap: { [key: string]: Fellow } = {};
      fellowsRes.data.forEach((fellow: Fellow) => {
        fellowsMap[fellow.id] = fellow;
      });
      setFellows(fellowsMap);
    } catch (error) {
      console.error('Error fetching check-ins:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = async (checkInId: string) => {
    setAnalyzing(checkInId);
    try {
      const response = await checkInsAPI.analyze(checkInId);
      setSelectedAnalysis(response.data);
      setModalOpen(true);
      await fetchCheckIns();
    } catch (error) {
      console.error('Error analyzing check-in:', error);
      toast('Failed to analyze check-in. Please try again.', 'error');
    } finally {
      setAnalyzing(null);
    }
  };

  const handleBulkAnalyze = async () => {
    confirm(`Analyze all ${stats.pending} pending check-ins? This may take a while.`, async () => {
      setBulkAnalyzing(true);
      try {
        const response = await checkInsAPI.analyzeBulk(
          weekFilter || undefined,
          selectedCohortId || undefined
        );
        toast(`Analyzed ${response.data.analyzed} check-ins.${response.data.errors > 0 ? ` ${response.data.errors} errors.` : ''}`, 'success');
        await fetchCheckIns();
      } catch (error) {
        console.error('Error bulk analyzing:', error);
        toast('Bulk analysis failed.', 'error');
      } finally {
        setBulkAnalyzing(false);
      }
    });
  };

  const handleViewCheckIn = (checkIn: CheckIn) => {
    setSelectedCheckIn(checkIn);
    setSelectedCheckInFellow(fellows[checkIn.fellow_id] || null);
    setDetailModalOpen(true);
  };

  const handleSubmitCheckIn = async () => {
    if (!submitForm.fellow_id || !submitForm.week) return;
    setSubmitting(true);
    try {
      await checkInsAPI.create({
        fellow_id: submitForm.fellow_id,
        week: submitForm.week,
        accomplishments: submitForm.accomplishments || null,
        next_focus: submitForm.next_focus || null,
        blockers: submitForm.blockers || null,
        needs_help: submitForm.needs_help || null,
        self_assessment: submitForm.self_assessment || null,
        collaboration_rating: submitForm.collaboration_rating || null,
        energy_level: submitForm.energy_level,
      });
      setSubmitModalOpen(false);
      setSubmitForm({
        fellow_id: '', week: 1, accomplishments: '', next_focus: '',
        blockers: '', needs_help: '', self_assessment: '',
        collaboration_rating: '', energy_level: 5,
      });
      await fetchCheckIns();
    } catch (error) {
      console.error('Error submitting check-in:', error);
      toast('Failed to submit check-in.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Filter check-ins
  const filteredCheckIns = checkIns.filter((checkIn) => {
    if (filter === 'analyzed') return checkIn.analyzed_at;
    if (filter === 'pending') return !checkIn.analyzed_at;
    return true;
  });

  // Calculate stats
  const stats = {
    total: checkIns.length,
    analyzed: checkIns.filter(c => c.analyzed_at).length,
    pending: checkIns.filter(c => !c.analyzed_at).length,
    atRisk: checkIns.filter(c => c.risk_contribution && c.risk_contribution >= 0.6).length,
  };

  // Get unique weeks for filter
  const weeks = Array.from(new Set(checkIns.map(c => c.week))).sort((a, b) => b - a);

  // Calculate weekly sentiment/energy trends
  const weeklyTrends = useMemo(() => {
    const weekMap: Record<number, { sentiments: number[]; energies: number[] }> = {};

    checkIns.forEach(c => {
      if (!weekMap[c.week]) weekMap[c.week] = { sentiments: [], energies: [] };
      if (c.sentiment_score !== undefined && c.sentiment_score !== null) weekMap[c.week].sentiments.push(c.sentiment_score);
      if (c.energy_level !== undefined && c.energy_level !== null) weekMap[c.week].energies.push(c.energy_level);
    });

    return Object.entries(weekMap)
      .map(([week, data]) => ({
        week: parseInt(week),
        avgSentiment: data.sentiments.length ? data.sentiments.reduce((a, b) => a + b, 0) / data.sentiments.length : null,
        avgEnergy: data.energies.length ? data.energies.reduce((a, b) => a + b, 0) / data.energies.length : null,
      }))
      .sort((a, b) => a.week - b.week);
  }, [checkIns]);

  if (loading) {
    return (
      <AppLayout>
        <PageSkeleton />
      </AppLayout>
    );
  }

  // Weeks on the axis; a week with no check-ins (or not yet reached) is left blank
  const trendWeeks = Math.max(PROGRAMME_WEEKS, ...weeklyTrends.map(w => w.week));
  const trendLabels = Array.from({ length: trendWeeks }, (_, i) => `W${i + 1}`);
  const byWeek = (pick: (w: (typeof weeklyTrends)[number]) => number | null) =>
    trendLabels.map((_, i) => {
      const w = weeklyTrends.find(t => t.week === i + 1);
      const v = w ? pick(w) : null;
      return v == null ? null : Math.round(v * 100) / 100;
    });
  const sentimentByWeek = byWeek(w => w.avgSentiment);
  const energyByWeek = byWeek(w => w.avgEnergy);

  const selectedCohort = cohorts.find(c => c.id === selectedCohortId);
  const fellowName = (c: CheckIn) => fellows[c.fellow_id]?.name || 'Unknown';

  const columns = [
    {
      key: 'fellow_id',
      label: 'Fellow',
      sortable: true,
      sortValue: (c: CheckIn) => fellowName(c),
      render: (c: CheckIn) => (
        <span className="ml-cell">
          <b>{fellowName(c)}</b>
          {fellows[c.fellow_id]?.role ? <small>{trackLabel(fellows[c.fellow_id].role)}</small> : null}
        </span>
      ),
      export: (c: CheckIn) => fellowName(c),
    },
    { key: 'week', label: 'Week', sortable: true, render: (c: CheckIn) => <span className="ml-num">Week {c.week}</span> },
    {
      key: 'energy_level',
      label: 'Energy',
      sortable: true,
      align: 'right' as const,
      render: (c: CheckIn) => (c.energy_level ? <span className="ml-num">{c.energy_level} / 10</span> : <Muted>–</Muted>),
    },
    {
      key: 'self_assessment',
      label: 'Self-assessment',
      sortable: true,
      render: (c: CheckIn) => <StateBadge value={c.self_assessment} tones={SELF_TONE} labels={SELF_LABEL} />,
      export: (c: CheckIn) => (c.self_assessment ? SELF_LABEL[c.self_assessment] || words(c.self_assessment) : ''),
    },
    {
      key: 'collaboration_rating',
      label: 'Collaboration',
      sortable: true,
      render: (c: CheckIn) => <StateBadge value={c.collaboration_rating} tones={COLLAB_TONE} />,
      export: (c: CheckIn) => words(c.collaboration_rating),
    },
    {
      key: 'sentiment_score',
      label: 'Sentiment',
      sortable: true,
      align: 'right' as const,
      render: (c: CheckIn) =>
        c.sentiment_score !== undefined && c.sentiment_score !== null ? (
          <span className="ml-num">{c.sentiment_score.toFixed(2)}</span>
        ) : (
          <Muted>–</Muted>
        ),
    },
    {
      key: 'risk_contribution',
      label: 'Risk',
      sortable: true,
      render: (c: CheckIn) => <RiskBadge score={c.risk_contribution} />,
      export: (c: CheckIn) => riskFor(c.risk_contribution).label,
    },
    {
      key: 'submitted_at',
      label: 'Submitted',
      sortable: true,
      render: (c: CheckIn) => <span className="ml-num">{day(c.submitted_at)}</span>,
      export: (c: CheckIn) => day(c.submitted_at),
    },
    {
      label: 'Actions',
      actions: true,
      align: 'right' as const,
      export: false as const,
      render: (c: CheckIn) => (
        <span onClick={(e) => e.stopPropagation()}>
          <Button
            size="sm"
            variant="secondary"
            iconLeft="play"
            onClick={() => handleAnalyze(c.id)}
            disabled={analyzing === c.id}
            loading={analyzing === c.id}
          >
            {c.analyzed_at ? 'Re-analyze' : 'Analyze'}
          </Button>
        </span>
      ),
    },
  ];

  return (
    <AppLayout>
      <PageHeader
        title="Weekly Check-ins"
        description="Read each fellow's weekly check-in and analyze it for sentiment, blockers and risk."
        meta={selectedCohort ? selectedCohort.name : 'All cohorts'}
        actions={
          <Button variant="primary" iconLeft="plus" onClick={() => setSubmitModalOpen(true)}>
            Submit Check-in
          </Button>
        }
      />

      {/* Lead with work that is waiting */}
      {stats.pending > 0 && (
        <Section title="Waiting for you" description="Check-ins that have not been analyzed" flush>
          <div className="ml-todo">
            <div className="ml-todo__row">
              <b>{stats.pending.toLocaleString('en-GB')}</b>
              <span>{stats.pending === 1 ? 'check-in is waiting to be analyzed' : 'check-ins are waiting to be analyzed'}</span>
              <Button size="sm" variant="secondary" iconLeft="zap" onClick={handleBulkAnalyze} disabled={bulkAnalyzing} loading={bulkAnalyzing}>
                Analyze All
              </Button>
            </div>
          </div>
        </Section>
      )}

      {/* Headline numbers */}
      <div className="ml-grid" style={{ ['--min' as string]: '200px' }}>
        <Metric label="Check-ins" value={stats.total} note={weekFilter ? `Week ${weekFilter}` : 'Every week'} />
        <Metric label="Waiting for analysis" value={stats.pending} />
        <Metric label="Analyzed" value={stats.analyzed} />
        <Metric label="Critical risk" value={stats.atRisk} note="Risk contribution of 0.6 or more" />
      </div>

      {/* Sentiment & Energy Trends */}
      {weeklyTrends.length > 1 && (
        <div className="ml-grid" style={{ ['--min' as string]: '340px' }}>
          <Section title="Sentiment by week" description="Average sentiment, from -1.0 (negative) to 1.0 (positive)">
            <LineChart
              labels={trendLabels}
              series={[{ name: 'Average sentiment', values: sentimentByWeek }]}
              min={-1}
              max={1}
              ticks={4}
              height={180}
              label="Average sentiment by week"
            />
          </Section>
          <Section title="Energy by week" description="Average energy level out of 10">
            <LineChart
              labels={trendLabels}
              series={[{ name: 'Average energy', values: energyByWeek }]}
              min={0}
              max={10}
              ticks={5}
              height={180}
              label="Average energy by week"
            />
          </Section>
        </div>
      )}

      {/* Check-ins table */}
      <div className="ml-stack" style={{ gap: 12 }}>
        <Tabs
          label="Analysis status"
          tabs={[
            { id: 'all', label: 'All', count: stats.total },
            { id: 'pending', label: 'Waiting', count: stats.pending },
            { id: 'analyzed', label: 'Analyzed', count: stats.analyzed },
          ]}
          active={filter}
          onChange={(id) => setFilter(id as 'all' | 'analyzed' | 'pending')}
        />
        <DataTable
          title="Check-ins"
          columns={columns}
          rows={filteredCheckIns}
          search={false}
          exportName="check-ins"
          onRowClick={(c: CheckIn) => handleViewCheckIn(c)}
          toolbar={
            <>
              <Select aria-label="Cohort" value={selectedCohortId} onChange={(e) => setSelectedCohortId(e.target.value)}>
                <option value="">All cohorts</option>
                {cohorts.map(cohort => (
                  <option key={cohort.id} value={cohort.id}>{cohort.name}</option>
                ))}
              </Select>
              <Select
                aria-label="Week"
                value={weekFilter || ''}
                onChange={(e) => setWeekFilter(e.target.value ? parseInt(e.target.value) : null)}
              >
                <option value="">All weeks</option>
                {weeks.map(week => (
                  <option key={week} value={week}>Week {week}</option>
                ))}
              </Select>
            </>
          }
          empty={
            <EmptyState icon="activity" title="No check-ins">
              {filter === 'pending'
                ? 'Every check-in has been analyzed.'
                : filter === 'analyzed'
                ? 'No check-ins have been analyzed yet.'
                : 'Check-ins appear here once fellows submit them.'}
            </EmptyState>
          }
        />
      </div>

      {/* Check-in Detail Modal */}
      <Modal
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
        title={selectedCheckIn ? `Week ${selectedCheckIn.week} Check-in` : 'Check-in'}
        description={
          selectedCheckIn
            ? [
                selectedCheckInFellow?.name || 'Unknown',
                selectedCheckInFellow?.role ? trackLabel(selectedCheckInFellow.role) : null,
                `submitted ${new Date(selectedCheckIn.submitted_at).toLocaleString('en-GB')}`,
              ].filter(Boolean).join(' · ')
            : undefined
        }
        size="lg"
        footer={<Button variant="secondary" onClick={() => setDetailModalOpen(false)}>Close</Button>}
      >
        {selectedCheckIn && (
          <div className="ml-stack">
            {/* Quick Stats */}
            <div className="ml-grid" style={{ ['--min' as string]: '160px' }}>
              <Metric label="Energy" value={selectedCheckIn.energy_level || '–'} unit={selectedCheckIn.energy_level ? ' / 10' : undefined} />
              <div className="ml-metric">
                <div className="ml-metric__label">Self-assessment</div>
                <div className="ml-metric__delta"><StateBadge value={selectedCheckIn.self_assessment} tones={SELF_TONE} labels={SELF_LABEL} /></div>
              </div>
              <div className="ml-metric">
                <div className="ml-metric__label">Collaboration</div>
                <div className="ml-metric__delta"><StateBadge value={selectedCheckIn.collaboration_rating} tones={COLLAB_TONE} /></div>
              </div>
            </div>

            {/* Submitted Content */}
            {(selectedCheckIn.accomplishments || selectedCheckIn.next_focus || selectedCheckIn.blockers || selectedCheckIn.needs_help) && (
              <Section title="What they wrote">
                <dl className="ml-stack" style={{ gap: 12 }}>
                  {[
                    ['Accomplishments', selectedCheckIn.accomplishments],
                    ['Next focus', selectedCheckIn.next_focus],
                    ['Blockers', selectedCheckIn.blockers],
                    ['Needs help with', selectedCheckIn.needs_help],
                  ].filter(([, v]) => v).map(([k, v]) => (
                    <div key={k}>
                      <dt className="mb-1 text-sm font-semibold text-fg1">{k}</dt>
                      <dd className="whitespace-pre-line text-sm text-fg2">{v}</dd>
                    </div>
                  ))}
                </dl>
              </Section>
            )}

            {/* Analysis Section */}
            {selectedCheckIn.analysis ? (
              <Section
                title="Analysis"
                description={selectedCheckIn.analyzed_at ? `Analyzed ${new Date(selectedCheckIn.analyzed_at).toLocaleString('en-GB')}` : undefined}
              >
                <AnalysisBody analysis={selectedCheckIn.analysis} />
              </Section>
            ) : (
              <Section title="Analysis">
                <EmptyState
                  icon="zap"
                  title="Not analyzed yet"
                  action={
                    <Button
                      size="sm"
                      variant="secondary"
                      iconLeft="play"
                      onClick={() => {
                        setDetailModalOpen(false);
                        handleAnalyze(selectedCheckIn.id);
                      }}
                      disabled={analyzing === selectedCheckIn.id}
                    >
                      Analyze Now
                    </Button>
                  }
                >
                  Analyze this check-in to see its sentiment, blockers and risk.
                </EmptyState>
              </Section>
            )}
          </div>
        )}
      </Modal>

      {/* Submit Check-in Modal */}
      <Modal
        open={submitModalOpen}
        onOpenChange={setSubmitModalOpen}
        title="Submit Weekly Check-in"
        description="Record a check-in on behalf of a fellow."
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setSubmitModalOpen(false)}>Cancel</Button>
            <Button
              variant="primary"
              onClick={handleSubmitCheckIn}
              disabled={submitting || !submitForm.fellow_id}
              loading={submitting}
            >
              Submit Check-in
            </Button>
          </>
        }
      >
        <div className="ml-stack">
          <div className="ml-grid" style={{ ['--min' as string]: '220px' }}>
            <Select
              label="Fellow"
              required
              value={submitForm.fellow_id}
              onChange={(e) => setSubmitForm(prev => ({ ...prev, fellow_id: e.target.value }))}
            >
              <option value="">Select a fellow</option>
              {Object.values(fellows).map(f => (
                <option key={f.id} value={f.id}>{f.name} ({trackLabel(f.role)})</option>
              ))}
            </Select>
            <TextField
              label="Week"
              type="number"
              required
              min="1"
              max="12"
              value={submitForm.week}
              onChange={(e) => setSubmitForm(prev => ({ ...prev, week: parseInt(e.target.value) || 1 }))}
            />
          </div>

          <Textarea
            label="Accomplishments"
            rows={3}
            placeholder="What did you accomplish this week?"
            value={submitForm.accomplishments}
            onChange={(v) => setSubmitForm(prev => ({ ...prev, accomplishments: v }))}
          />
          <Textarea
            label="Next focus"
            placeholder="What will you focus on next week?"
            value={submitForm.next_focus}
            onChange={(v) => setSubmitForm(prev => ({ ...prev, next_focus: v }))}
          />
          <Textarea
            label="Blockers"
            placeholder="Any blockers or challenges?"
            value={submitForm.blockers}
            onChange={(v) => setSubmitForm(prev => ({ ...prev, blockers: v }))}
          />
          <Textarea
            label="Need help with"
            placeholder="What do you need help with?"
            value={submitForm.needs_help}
            onChange={(v) => setSubmitForm(prev => ({ ...prev, needs_help: v }))}
          />

          <div className="ml-grid" style={{ ['--min' as string]: '200px' }}>
            <Select
              label="Self-assessment"
              value={submitForm.self_assessment}
              onChange={(e) => setSubmitForm(prev => ({ ...prev, self_assessment: e.target.value }))}
            >
              <option value="">Select</option>
              <option value="exceeded">Exceeded expectations</option>
              <option value="met">Met expectations</option>
              <option value="below">Below expectations</option>
              <option value="struggling">Struggling</option>
            </Select>
            <Select
              label="Collaboration"
              value={submitForm.collaboration_rating}
              onChange={(e) => setSubmitForm(prev => ({ ...prev, collaboration_rating: e.target.value }))}
            >
              <option value="">Select</option>
              <option value="great">Great</option>
              <option value="good">Good</option>
              <option value="okay">Okay</option>
              <option value="poor">Poor</option>
            </Select>
            <div className="ml-field">
              <label className="ml-field__label" htmlFor="ci-energy">
                Energy level <span className="ml-num">({submitForm.energy_level} / 10)</span>
              </label>
              <input
                id="ci-energy"
                type="range"
                min="1"
                max="10"
                className="w-full"
                value={submitForm.energy_level}
                onChange={(e) => setSubmitForm(prev => ({ ...prev, energy_level: parseInt(e.target.value) }))}
              />
              <div className="flex justify-between text-xs text-fg3">
                <span>Low</span>
                <span>High</span>
              </div>
            </div>
          </div>
        </div>
      </Modal>

      {/* Analysis Results Modal */}
      <Modal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title="Check-in Analysis"
        description={
          selectedAnalysis
            ? `${selectedAnalysis.fellow_name} · Week ${selectedAnalysis.week} · analyzed ${new Date(selectedAnalysis.analyzed_at).toLocaleString('en-GB')}`
            : undefined
        }
        size="lg"
        footer={<Button variant="secondary" onClick={() => setModalOpen(false)}>Close</Button>}
      >
        {selectedAnalysis && <AnalysisBody analysis={selectedAnalysis.analysis} />}
      </Modal>
    </AppLayout>
  );
}
