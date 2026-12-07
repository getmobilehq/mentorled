'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useToast } from '@/components/ui/Toast';
import { ConfirmDelete } from '@/components/ui/ConfirmDelete';
import { Modal } from '@/components/ui/Modal';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { AppLayout } from '@/components/layout/AppLayout';
import { challengesAPI, cohortsAPI, trackConfigsAPI, microshipAPI } from '@/lib/api';
import { day, trackLabel, words } from '@/lib/labels';
import {
  AnimatedIcon,
  Badge,
  Banner,
  BarChart,
  Button,
  Checkbox,
  Chip,
  DataTable,
  EmptyState,
  EvaluationResult,
  Icon,
  IconButton,
  Metric,
  PageHeader,
  ProgressBar,
  Section,
  Select,
  Skeleton,
  StatusBadge,
  SubmissionLink,
  Tabs,
  TextField,
} from '@/components/mentorled';
import type { Challenge, ChallengeSubmission, ChallengeAnalytics, Cohort, TrackConfig, TrackSummary } from '@/types';

/** Track names as words; "all" is a challenge open to every track. */
const roleLabel = (role: string) => (role === 'all' ? 'All tracks' : trackLabel(role));

const ROLE_TYPES = ['frontend', 'backend', 'product_designer', 'product_manager', 'qa'] as const;

const DURATION_OPTIONS = [
  { value: 6, label: '6 hours' },
  { value: 12, label: '12 hours' },
  { value: 24, label: '24 hours' },
  { value: 36, label: '36 hours' },
  { value: 48, label: '48 hours' },
];

const SUBMISSION_TYPE_LABEL: Record<string, string> = {
  github: 'GitHub',
  figma: 'Figma',
  document: 'Document',
  other: 'Other',
};
const typeLabel = (t?: string | null) => (t ? SUBMISSION_TYPE_LABEL[t] || words(t) : '');

/** Evaluation outcome → StatusBadge status + label (matches the dashboard). */
const OUTCOME_CONFIG: Record<string, { label: string; status: string }> = {
  progress: { label: 'Progress', status: 'accepted' },
  borderline: { label: 'Borderline', status: 'pending' },
  do_not_progress: { label: 'Not progressing', status: 'not_selected' },
};

const SCORE_LABELS: Record<string, string> = {
  technical_execution: 'Technical execution',
  execution_discipline: 'Execution discipline',
  professional_behavior: 'Professional behaviour',
  instruction_following: 'Instruction following',
};

const EVIDENCE_LABELS: Record<string, string> = {
  technical: 'Technical',
  execution: 'Execution',
  professional: 'Professional',
  instructions: 'Instructions',
};

const dateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export default function ChallengesPage() {
  const { toast } = useToast();
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [cohorts, setCohorts] = useState<Cohort[]>([]);
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState<ChallengeAnalytics | null>(null);
  const [filter, setFilter] = useState<'all' | 'active' | 'draft' | 'closed' | 'archived'>('all');

  // View mode
  const [viewMode, setViewMode] = useState<'list' | 'track'>('list');
  const [selectedCohortId, setSelectedCohortId] = useState<string>('');
  const [trackSummary, setTrackSummary] = useState<TrackSummary[]>([]);
  const [loadingTracks, setLoadingTracks] = useState(false);

  // Delete confirmation
  const [deletingChallenge, setDeletingChallenge] = useState<Challenge | null>(null);

  // Create/Edit modal
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [editingChallenge, setEditingChallenge] = useState<Challenge | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    requirements: [''],
    role_type: 'all',
    submission_types: ['github'],
    deadline: '',
    cohort_id: '',
    auto_evaluate: false,
    duration_hours: '' as string | number,
    sequence_number: null as number | null,
    track_config_id: '' as string,
  });
  const [formPreFilled, setFormPreFilled] = useState(false);
  const [generating, setGenerating] = useState(false);

  // Configure tracks modal
  const [configureOpen, setConfigureOpen] = useState(false);
  const [trackConfigs, setTrackConfigs] = useState<TrackConfig[]>([]);
  const [configFormData, setConfigFormData] = useState<Record<string, number>>({});
  const [savingConfig, setSavingConfig] = useState(false);

  // Submissions modal
  const [submissionsOpen, setSubmissionsOpen] = useState(false);
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);
  const [submissions, setSubmissions] = useState<ChallengeSubmission[]>([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);

  // Evaluation state
  const [evaluatingId, setEvaluatingId] = useState<string | null>(null);
  const [bulkEvaluating, setBulkEvaluating] = useState(false);
  const [bulkProgress, setBulkProgress] = useState<{ done: number; total: number } | null>(null);
  const [selectedEvaluation, setSelectedEvaluation] = useState<ChallengeSubmission | null>(null);

  // Copy feedback
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // CSV export in progress
  const [exporting, setExporting] = useState(false);

  // Deadline countdown: text plus a StatusBadge status by urgency
  // (warning inside 48 hours, danger once the deadline has passed)
  const [countdowns, setCountdowns] = useState<Record<string, { text: string; status: string }>>({});

  const computeCountdowns = useCallback((challengeList: Challenge[]) => {
    const now = new Date();
    const result: Record<string, { text: string; status: string }> = {};
    for (const c of challengeList) {
      if (c.status !== 'active' || !c.deadline) continue;
      const deadline = new Date(c.deadline);
      const diffMs = deadline.getTime() - now.getTime();
      if (diffMs <= 0) {
        result[c.id] = { text: 'Deadline passed', status: 'late' };
      } else {
        const hours = Math.floor(diffMs / (1000 * 60 * 60));
        const days = Math.floor(hours / 24);
        if (hours > 48) {
          result[c.id] = { text: `${days} days left`, status: 'upcoming' };
        } else {
          result[c.id] = { text: `${hours} hour${hours === 1 ? '' : 's'} left`, status: 'due' };
        }
      }
    }
    setCountdowns(result);
  }, []);

  useEffect(() => {
    fetchData();
  }, []);

  // Update countdowns every 60 seconds
  useEffect(() => {
    computeCountdowns(challenges);
    const interval = setInterval(() => computeCountdowns(challenges), 60000);
    return () => clearInterval(interval);
  }, [challenges, computeCountdowns]);

  useEffect(() => {
    if (selectedCohortId && viewMode === 'track') {
      fetchTrackSummary();
    }
  }, [selectedCohortId, viewMode]);

  const fetchData = async () => {
    try {
      const [challengesRes, cohortsRes, analyticsRes] = await Promise.all([
        challengesAPI.list(),
        cohortsAPI.list(),
        challengesAPI.getAnalytics(),
      ]);
      setChallenges(challengesRes.data);
      setAnalytics(analyticsRes.data);
      const cohortsList = cohortsRes.data;
      setCohorts(cohortsList);
      if (cohortsList.length > 0 && !selectedCohortId) {
        setSelectedCohortId(cohortsList[0].id);
      }
    } catch (error) {
      console.error('Error fetching challenges:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTrackSummary = async () => {
    if (!selectedCohortId) return;
    setLoadingTracks(true);
    try {
      const res = await trackConfigsAPI.getCohortSummary(selectedCohortId);
      setTrackSummary(res.data);
    } catch (error) {
      console.error('Error fetching track summary:', error);
    } finally {
      setLoadingTracks(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const payload: any = {
        title: formData.title,
        description: formData.description,
        cohort_id: formData.cohort_id || null,
        requirements: formData.requirements.filter(r => r.trim()),
        role_type: formData.role_type,
        submission_types: formData.submission_types,
        deadline: formData.deadline,
      };
      payload.auto_evaluate = formData.auto_evaluate;
      if (formData.duration_hours) {
        payload.duration_hours = Number(formData.duration_hours);
      }
      if (formData.sequence_number !== null) {
        payload.sequence_number = formData.sequence_number;
      }
      if (formData.track_config_id) {
        payload.track_config_id = formData.track_config_id;
      }
      if (editingChallenge) {
        await challengesAPI.update(editingChallenge.id, payload);
      } else {
        await challengesAPI.create(payload);
      }
      setCreateOpen(false);
      resetCreateForm();
      await fetchData();
      if (viewMode === 'track') await fetchTrackSummary();
    } catch (error: any) {
      const detail = error.response?.data?.detail;
      toast(detail || 'Failed to create challenge.', 'error');
    } finally {
      setCreating(false);
    }
  };

  const resetCreateForm = () => {
    setFormData({
      title: '',
      description: '',
      requirements: [''],
      role_type: 'all',
      submission_types: ['github'],
      deadline: '',
      cohort_id: '',
      auto_evaluate: false,
      duration_hours: '',
      sequence_number: null,
      track_config_id: '',
    });
    setFormPreFilled(false);
    setEditingChallenge(null);
  };

  const handleStatusChange = async (challengeId: string, newStatus: string) => {
    try {
      await challengesAPI.updateStatus(challengeId, newStatus);
      await fetchData();
      if (viewMode === 'track') await fetchTrackSummary();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const handleEdit = (challenge: Challenge) => {
    setEditingChallenge(challenge);
    setFormData({
      title: challenge.title,
      description: challenge.description,
      requirements: challenge.requirements.length > 0 ? [...challenge.requirements] : [''],
      role_type: challenge.role_type,
      submission_types: [...challenge.submission_types],
      deadline: challenge.deadline ? challenge.deadline.slice(0, 16) : '',
      cohort_id: challenge.cohort_id || '',
      auto_evaluate: challenge.auto_evaluate || false,
      duration_hours: challenge.duration_hours || '',
      sequence_number: challenge.sequence_number ?? null,
      track_config_id: challenge.track_config_id || '',
    });
    setFormPreFilled(!!challenge.track_config_id);
    setCreateOpen(true);
  };

  const handleCopyLink = (shareToken: string, challengeId: string) => {
    const url = `${window.location.origin}/submit/${shareToken}`;
    navigator.clipboard.writeText(url);
    setCopiedId(challengeId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleViewSubmissions = async (challenge: Challenge | { id: string; title: string }) => {
    setSelectedChallenge(challenge as Challenge);
    setSubmissionsOpen(true);
    setLoadingSubmissions(true);
    try {
      const res = await challengesAPI.getSubmissions(challenge.id);
      setSubmissions(res.data);
    } catch (error) {
      console.error('Error fetching submissions:', error);
    } finally {
      setLoadingSubmissions(false);
    }
  };

  // Evaluation handlers
  const handleEvaluateSubmission = async (submissionId: string) => {
    setEvaluatingId(submissionId);
    try {
      await microshipAPI.evaluateSubmission(submissionId);
      // Refresh submissions to get updated evaluation data
      if (selectedChallenge) {
        const res = await challengesAPI.getSubmissions(selectedChallenge.id);
        setSubmissions(res.data);
      }
    } catch (error: any) {
      const detail = error.response?.data?.detail;
      toast(detail || 'Evaluation failed. Please try again.', 'error');
    } finally {
      setEvaluatingId(null);
    }
  };

  const handleBulkEvaluate = async () => {
    if (!selectedChallenge) return;
    const unevaluated = submissions.filter(s => !s.has_evaluation);
    if (unevaluated.length === 0) return;

    setBulkEvaluating(true);
    setBulkProgress({ done: 0, total: unevaluated.length });

    for (let i = 0; i < unevaluated.length; i++) {
      try {
        await microshipAPI.evaluateSubmission(unevaluated[i].id);
        setBulkProgress({ done: i + 1, total: unevaluated.length });
      } catch (error) {
        console.error(`Failed to evaluate submission ${unevaluated[i].id}:`, error);
        setBulkProgress({ done: i + 1, total: unevaluated.length });
      }
    }

    // Refresh all submissions
    try {
      const res = await challengesAPI.getSubmissions(selectedChallenge.id);
      setSubmissions(res.data);
    } catch (error) {
      console.error('Error refreshing submissions:', error);
    }

    setBulkEvaluating(false);
    setBulkProgress(null);
  };

  // CSV export for submissions
  const handleExportCSV = () => {
    if (submissions.length === 0) return;
    setExporting(true);
    // let the download icon show while the file is prepared
    setTimeout(() => {
      try {
        exportSubmissionsCSV();
      } finally {
        setTimeout(() => setExporting(false), 600);
      }
    }, 50);
  };

  const exportSubmissionsCSV = () => {
    if (submissions.length === 0) return;
    const headers = ['Name', 'Email', 'Submission URL', 'Type', 'Submitted At', 'On Time', 'Score', 'Outcome'];
    const rows = submissions.map(sub => [
      sub.applicant_name,
      sub.applicant_email,
      sub.submission_url || '',
      sub.submission_type || '',
      sub.submitted_at ? new Date(sub.submitted_at).toISOString() : '',
      sub.on_time ? 'Yes' : 'No',
      sub.evaluation?.weighted_score != null ? sub.evaluation.weighted_score.toFixed(2) : '',
      sub.evaluation?.outcome || 'Pending',
    ]);
    const csv = [headers, ...rows].map(row =>
      row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')
    ).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `submissions-${selectedChallenge?.title?.replace(/\s+/g, '-').toLowerCase() || 'export'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const addRequirement = () => {
    setFormData(prev => ({
      ...prev,
      requirements: [...prev.requirements, ''],
    }));
  };

  const removeRequirement = (index: number) => {
    setFormData(prev => ({
      ...prev,
      requirements: prev.requirements.filter((_, i) => i !== index),
    }));
  };

  const updateRequirement = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      requirements: prev.requirements.map((r, i) => (i === index ? value : r)),
    }));
  };

  const toggleSubmissionType = (type: string) => {
    setFormData(prev => ({
      ...prev,
      submission_types: prev.submission_types.includes(type)
        ? prev.submission_types.filter(t => t !== type)
        : [...prev.submission_types, type],
    }));
  };

  // Open create modal from a track slot
  const openCreateFromSlot = (track: TrackSummary, sequenceNum: number) => {
    setFormData({
      title: '',
      description: '',
      requirements: [''],
      role_type: track.role_type,
      submission_types: ['github'],
      deadline: '',
      cohort_id: track.cohort_id,
      auto_evaluate: false,
      duration_hours: '',
      sequence_number: sequenceNum,
      track_config_id: track.id,
    });
    setFormPreFilled(true);
    setCreateOpen(true);
  };

  // Draft content (generate title, description and requirements)
  const handleAIAssist = async () => {
    if (formData.role_type === 'all') {
      toast('Choose a track before drafting content.', 'warning');
      return;
    }
    setGenerating(true);
    try {
      // Find the track to get total_in_track
      let totalInTrack: number | null = null;
      if (formPreFilled) {
        const track = trackSummary.find(t => t.id === formData.track_config_id);
        if (track) totalInTrack = track.total_challenges;
      }

      const res = await challengesAPI.generateContent({
        role_type: formData.role_type,
        duration_hours: formData.duration_hours ? Number(formData.duration_hours) : null,
        sequence_number: formData.sequence_number,
        total_in_track: totalInTrack,
        track_config_id: formData.track_config_id || null,
        existing_title: formData.title || undefined,
        existing_description: formData.description || undefined,
      });

      const { title, description, requirements } = res.data;
      setFormData(prev => ({
        ...prev,
        title: title || prev.title,
        description: description || prev.description,
        requirements: requirements && requirements.length > 0 ? requirements : prev.requirements,
      }));
    } catch (error: any) {
      const detail = error.response?.data?.detail;
      toast(detail || 'The draft could not be generated. Try again or fill in the fields yourself.', 'error');
    } finally {
      setGenerating(false);
    }
  };

  // Configure Tracks
  const openConfigureTracks = async () => {
    if (!selectedCohortId) return;
    try {
      const res = await trackConfigsAPI.list(selectedCohortId);
      const configs: TrackConfig[] = res.data;
      setTrackConfigs(configs);

      // Build form data: role_type -> total_challenges
      const data: Record<string, number> = {};
      for (const cfg of configs) {
        data[cfg.role_type] = cfg.total_challenges;
      }
      setConfigFormData(data);
      setConfigureOpen(true);
    } catch (error) {
      console.error('Error loading track configs:', error);
    }
  };

  const handleSaveTrackConfigs = async () => {
    if (!selectedCohortId) return;
    setSavingConfig(true);
    try {
      // For each role type in the form
      for (const role of ROLE_TYPES) {
        const value = configFormData[role];
        const existing = trackConfigs.find(tc => tc.role_type === role);

        if (value && value > 0) {
          if (existing) {
            // Update
            if (existing.total_challenges !== value) {
              await trackConfigsAPI.update(existing.id, { total_challenges: value });
            }
          } else {
            // Create
            await trackConfigsAPI.create({
              cohort_id: selectedCohortId,
              role_type: role,
              total_challenges: value,
            });
          }
        } else if (!value || value === 0) {
          if (existing && existing.challenges_created === 0) {
            await trackConfigsAPI.delete(existing.id);
          }
        }
      }

      setConfigureOpen(false);
      await fetchTrackSummary();
    } catch (error: any) {
      const detail = error.response?.data?.detail;
      toast(detail || 'Failed to save track configuration.', 'error');
    } finally {
      setSavingConfig(false);
    }
  };

  // Filter challenges
  const filtered = challenges.filter(c => {
    if (filter === 'all') return true;
    return c.status === filter;
  });

  // Stats
  const stats = {
    total: challenges.length,
    active: challenges.filter(c => c.status === 'active').length,
    draft: challenges.filter(c => c.status === 'draft').length,
    closed: challenges.filter(c => c.status === 'closed').length,
  };

  const isDeadlinePast = (deadline: string) => new Date(deadline) < new Date();

  const deadlineMeta = (challenge: { id: string; deadline: string; status: string }) => (
    <span className="inline-flex flex-wrap items-center gap-2">
      <Icon name="clock" size={16} />
      <span>
        Deadline <span className="ml-num">{dateTime(challenge.deadline)}</span>
        {!countdowns[challenge.id] && challenge.status !== 'active' && isDeadlinePast(challenge.deadline) ? ' (passed)' : ''}
      </span>
      {countdowns[challenge.id] && (
        <StatusBadge status={countdowns[challenge.id].status} label={countdowns[challenge.id].text} />
      )}
    </span>
  );

  const copyButton = (shareToken: string, id: string) => (
    <Button size="sm" variant="secondary" iconLeft={copiedId === id ? 'check' : 'link'} onClick={() => handleCopyLink(shareToken, id)}>
      {copiedId === id ? 'Copied' : 'Copy Link'}
    </Button>
  );

  const submissionColumns = [
    {
      key: 'applicant_name',
      label: 'Applicant',
      sortable: true,
      render: (sub: ChallengeSubmission) => (
        <span className="ml-cell">
          <b>{sub.applicant_name}</b>
          <small>{sub.applicant_email}</small>
        </span>
      ),
    },
    {
      key: 'submission_url',
      label: 'Submission',
      render: (sub: ChallengeSubmission) =>
        sub.submission_url ? (
          <SubmissionLink url={sub.submission_url} compact />
        ) : (
          <span className="text-sm text-fg3">{typeLabel(sub.submission_type) || 'Not supplied'}</span>
        ),
      export: false as const,
    },
    {
      key: 'submitted_at',
      label: 'Submitted',
      sortable: true,
      render: (sub: ChallengeSubmission) => (
        <span className="ml-cell-row">
          <span className="ml-num">{sub.submitted_at ? day(sub.submitted_at) : 'Not recorded'}</span>
          {sub.on_time ? <StatusBadge status="submitted" label="On time" /> : <StatusBadge status="late" />}
        </span>
      ),
    },
    {
      key: 'outcome',
      label: 'Evaluation',
      sortable: true,
      sortValue: (sub: ChallengeSubmission) => sub.evaluation?.weighted_score ?? -1,
      render: (sub: ChallengeSubmission) => {
        const cfg = sub.evaluation?.outcome ? OUTCOME_CONFIG[sub.evaluation.outcome] : null;
        return cfg ? (
          <span className="ml-cell-row">
            <StatusBadge status={cfg.status} label={cfg.label} />
            {sub.evaluation?.weighted_score != null && (
              <span className="ml-num text-sm">{sub.evaluation.weighted_score.toFixed(2)} / 4</span>
            )}
          </span>
        ) : (
          <StatusBadge status="pending" label="Awaiting evaluation" />
        );
      },
    },
    {
      key: 'actions',
      label: 'Actions',
      actions: true,
      align: 'right' as const,
      export: false as const,
      render: (sub: ChallengeSubmission) => {
        const isEvaluating = evaluatingId === sub.id;
        return (
          <span className="ml-cell-row" style={{ justifyContent: 'flex-end' }}>
            {!sub.has_evaluation ? (
              <Button
                size="sm"
                variant="secondary"
                iconLeft="zap"
                loading={isEvaluating}
                disabled={bulkEvaluating}
                onClick={() => handleEvaluateSubmission(sub.id)}
              >
                Evaluate
              </Button>
            ) : (
              <>
                <Button size="sm" variant="secondary" iconLeft="chart" onClick={() => setSelectedEvaluation(sub)}>
                  View
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  iconLeft="repeat"
                  loading={isEvaluating}
                  disabled={bulkEvaluating}
                  onClick={() => handleEvaluateSubmission(sub.id)}
                  title="Re-evaluate"
                >
                  Re-evaluate
                </Button>
              </>
            )}
          </span>
        );
      },
    },
  ];

  const unevaluatedCount = submissions.filter((s) => !s.has_evaluation).length;

  return (
    <AppLayout>
      {loading ? (
        <PageSkeleton />
      ) : (
        <>
          <PageHeader
            title="Challenges"
            description="Create and manage Microship challenges, and share each one's link with applicants."
            actions={
              <>
                <Button variant="secondary" iconLeft="settings" onClick={openConfigureTracks}>
                  Configure Tracks
                </Button>
                <Button variant="primary" iconLeft="plus" onClick={() => { resetCreateForm(); setCreateOpen(true); }}>
                  Create Challenge
                </Button>
              </>
            }
          />

          {/* Work that is waiting */}
          {analytics && analytics.pending_evaluation > 0 && (
            <Banner tone="info" title={`${analytics.pending_evaluation} submission${analytics.pending_evaluation === 1 ? ' is' : 's are'} waiting for an evaluation`}>
              Open a challenge&apos;s submissions to evaluate them.
            </Banner>
          )}

          {/* Headline numbers */}
          <div className="ml-grid" style={{ ['--min' as string]: '180px' }}>
            <Metric
              label="Challenges"
              value={stats.total}
              note={`${stats.active} active · ${stats.draft} draft · ${stats.closed} closed`}
            />
            {analytics && analytics.total_submissions > 0 && (
              <>
                <Metric label="Submissions" value={analytics.total_submissions} />
                <Metric
                  label="Evaluated"
                  value={analytics.total_evaluated}
                  note={`of ${analytics.total_submissions} submissions`}
                >
                  <ProgressBar value={analytics.total_evaluated} max={analytics.total_submissions} size="sm" name="Submissions evaluated" />
                </Metric>
                <Metric label="Average score" value={analytics.average_score.toFixed(2)} unit=" / 4" />
                <Metric label="Pass rate" value={analytics.pass_rate} unit="%" />
                <Metric label="On time" value={analytics.on_time_rate} unit="%" />
              </>
            )}
          </div>

          {/* Submission timeline */}
          {analytics && analytics.submissions_by_day && analytics.submissions_by_day.some((d) => d.count > 0) && (
            <Section title="Submission activity" description="Submissions received each day over the last 14 days">
              <BarChart
                data={analytics.submissions_by_day.map((d) => ({
                  label: new Date(d.date + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
                  value: d.count,
                }))}
                height={160}
                ticks={3}
                label="Submissions per day, last 14 days"
              />
            </Section>
          )}

          {/* Controls */}
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-wrap items-end gap-4">
              <Select
                label="Cohort"
                value={selectedCohortId}
                onChange={(e) => setSelectedCohortId(e.target.value)}
                options={cohorts.map((c) => ({ value: c.id, label: c.name }))}
              />
              <Tabs
                label="View"
                tabs={[
                  { id: 'list', label: 'List' },
                  { id: 'track', label: 'By Track' },
                ]}
                active={viewMode}
                onChange={(id) => setViewMode(id as 'list' | 'track')}
              />
            </div>

            {viewMode === 'list' && (
              <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
                {(['all', 'active', 'draft', 'closed', 'archived'] as const).map((f) => (
                  <Chip key={f} selected={filter === f} onClick={() => setFilter(f)}>
                    {f === 'all' ? `All (${stats.total})` : words(f)}
                  </Chip>
                ))}
              </div>
            )}
          </div>

          {/* By Track view */}
          {viewMode === 'track' && (
            <>
              {loadingTracks ? (
                <Section>
                  <Skeleton lines={4} />
                </Section>
              ) : trackSummary.length === 0 ? (
                <Section>
                  <EmptyState
                    icon="layers"
                    title="No tracks configured"
                    action={
                      <Button variant="secondary" iconLeft="settings" onClick={openConfigureTracks}>
                        Configure Tracks
                      </Button>
                    }
                  >
                    Set how many challenges each track has in this cohort, then create them slot by slot.
                  </EmptyState>
                </Section>
              ) : (
                trackSummary.map((track) => {
                  const progress = track.total_challenges > 0
                    ? Math.round((track.challenges_created / track.total_challenges) * 100)
                    : 0;

                  const slots: Array<typeof track.challenges[number] | null> = [];
                  for (let i = 1; i <= track.total_challenges; i++) {
                    const challenge = track.challenges.find((c) => c.sequence_number === i);
                    slots.push(challenge || null);
                  }

                  return (
                    <Section
                      key={track.id}
                      title={`${roleLabel(track.role_type)} track`}
                      description={`${track.challenges_created} of ${track.total_challenges} challenges created`}
                    >
                      <div className="flex flex-col gap-4">
                        <ProgressBar
                          value={progress}
                          size="sm"
                          label="Challenges created"
                          valueLabel={`${progress}%`}
                          name={`${roleLabel(track.role_type)} track progress`}
                        />

                        <ol className="m-0 flex list-none flex-col gap-2 p-0">
                          {slots.map((challenge, idx) => {
                            const seqNum = idx + 1;
                            if (challenge) {
                              const fullChallenge = challenges.find((c) => c.id === challenge.id);
                              return (
                                <li
                                  key={challenge.id}
                                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line px-4 py-3"
                                >
                                  <div className="flex min-w-0 flex-wrap items-center gap-3">
                                    <span className="ml-num text-sm text-fg3">#{seqNum}</span>
                                    <span className="truncate font-medium text-fg1">{challenge.title}</span>
                                    <StatusBadge status={challenge.status} label={words(challenge.status)} />
                                    {challenge.duration_hours && (
                                      <span className="text-sm text-fg3">{challenge.duration_hours} hours</span>
                                    )}
                                  </div>
                                  <div className="flex flex-shrink-0 flex-wrap items-center gap-2">
                                    {copyButton(challenge.share_token, challenge.id)}
                                    {fullChallenge && (
                                      <Button size="sm" variant="secondary" iconLeft="pen" onClick={() => handleEdit(fullChallenge)}>
                                        Edit
                                      </Button>
                                    )}
                                    <Button size="sm" variant="secondary" iconLeft="eye" onClick={() => handleViewSubmissions(challenge)}>
                                      Submissions
                                    </Button>
                                    {challenge.status === 'draft' && (
                                      <Button size="sm" variant="secondary" iconLeft="play" onClick={() => handleStatusChange(challenge.id, 'active')}>
                                        Activate
                                      </Button>
                                    )}
                                    {challenge.status === 'active' && (
                                      <Button size="sm" variant="secondary" iconLeft="x-circle" onClick={() => handleStatusChange(challenge.id, 'closed')}>
                                        Close
                                      </Button>
                                    )}
                                    {fullChallenge && (
                                      <IconButton
                                        icon="trash"
                                        size="sm"
                                        label={`Delete ${fullChallenge.title}`}
                                        title="Delete challenge"
                                        onClick={(e) => { e.stopPropagation(); setDeletingChallenge(fullChallenge); }}
                                      />
                                    )}
                                  </div>
                                </li>
                              );
                            }
                            return (
                              <li
                                key={`empty-${track.id}-${seqNum}`}
                                className="flex items-center justify-between gap-3 rounded-lg border border-dashed border-line px-4 py-3"
                              >
                                <div className="flex items-center gap-3">
                                  <span className="ml-num text-sm text-fg3">#{seqNum}</span>
                                  <span className="text-sm text-fg3">Empty slot</span>
                                </div>
                                <Button size="sm" variant="secondary" iconLeft="plus" onClick={() => openCreateFromSlot(track, seqNum)}>
                                  Create
                                </Button>
                              </li>
                            );
                          })}
                        </ol>
                      </div>
                    </Section>
                  );
                })
              )}
            </>
          )}

          {/* List view */}
          {viewMode === 'list' && (
            <>
              {filtered.length === 0 ? (
                <Section>
                  <EmptyState icon="flag" title={filter === 'all' ? 'No challenges' : `No ${words(filter).toLowerCase()} challenges`}>
                    {filter === 'all' ? 'Create a challenge to get started.' : 'Choose another status to see more challenges.'}
                  </EmptyState>
                </Section>
              ) : (
                <div className="ml-stack">
                  {filtered.map((challenge) => {
                    const cs = analytics?.per_challenge.find((p) => p.challenge_id === challenge.id);
                    return (
                      <article key={challenge.id} className="app-card app-card--pad flex flex-col gap-3">
                        <header className="flex flex-wrap items-center gap-2">
                          <h3 className="app-card__title mr-1 min-w-0 truncate">
                            {challenge.sequence_number && challenge.total_in_track ? (
                              <span className="ml-num text-fg3">#{challenge.sequence_number} </span>
                            ) : null}
                            {challenge.title}
                          </h3>
                          <StatusBadge status={challenge.status} label={words(challenge.status)} />
                          <Badge tone="neutral">{roleLabel(challenge.role_type)}</Badge>
                          {challenge.sequence_number && challenge.total_in_track && (
                            <Badge tone="neutral" mono>
                              {challenge.sequence_number} of {challenge.total_in_track}
                            </Badge>
                          )}
                          {challenge.duration_hours && <Badge tone="neutral">{challenge.duration_hours} hours</Badge>}
                          {challenge.auto_evaluate && <Badge tone="neutral">Evaluated automatically</Badge>}
                        </header>

                        <p className="m-0 line-clamp-2 text-sm text-fg2">{challenge.description}</p>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-fg3">
                          {deadlineMeta(challenge)}
                          {challenge.submission_types.length > 0 && (
                            <span>Accepts {challenge.submission_types.map(typeLabel).join(', ')}</span>
                          )}
                        </div>

                        {cs && cs.submission_count > 0 && (
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-fg3">
                            <span><span className="ml-num text-fg1">{cs.submission_count}</span> submission{cs.submission_count !== 1 ? 's' : ''}</span>
                            <span><span className="ml-num text-fg1">{cs.evaluated_count}</span> evaluated</span>
                            {cs.evaluated_count > 0 && (
                              <>
                                <span>Average <span className="ml-num text-fg1">{cs.average_score.toFixed(2)} / 4</span></span>
                                <span><span className="ml-num text-fg1">{cs.pass_rate}%</span> passed</span>
                              </>
                            )}
                          </div>
                        )}

                        <footer className="mt-1 flex flex-wrap items-center gap-2 border-t border-line pt-4">
                          {copyButton(challenge.share_token, challenge.id)}
                          <Button size="sm" variant="secondary" iconLeft="pen" onClick={() => handleEdit(challenge)}>
                            Edit
                          </Button>
                          <Button size="sm" variant="secondary" iconLeft="eye" onClick={() => handleViewSubmissions(challenge)}>
                            Submissions
                          </Button>
                          {challenge.status === 'draft' && (
                            <Button size="sm" variant="secondary" iconLeft="play" onClick={() => handleStatusChange(challenge.id, 'active')}>
                              Activate
                            </Button>
                          )}
                          {challenge.status === 'active' && (
                            <Button size="sm" variant="secondary" iconLeft="x-circle" onClick={() => handleStatusChange(challenge.id, 'closed')}>
                              Close
                            </Button>
                          )}
                          {(challenge.status === 'closed' || challenge.status === 'draft') && (
                            <Button size="sm" variant="secondary" iconLeft="folder" onClick={() => handleStatusChange(challenge.id, 'archived')}>
                              Archive
                            </Button>
                          )}
                          <IconButton
                            icon="trash"
                            size="sm"
                            className="ml-auto"
                            label={`Delete ${challenge.title}`}
                            title="Delete challenge"
                            onClick={(e) => { e.stopPropagation(); setDeletingChallenge(challenge); }}
                          />
                        </footer>
                      </article>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* Delete Confirmation */}
          <ConfirmDelete
            open={!!deletingChallenge}
            onOpenChange={(o) => { if (!o) setDeletingChallenge(null); }}
            entity="challenge"
            name={deletingChallenge?.title}
            details={(() => {
              const n = deletingChallenge
                ? analytics?.per_challenge.find(p => p.challenge_id === deletingChallenge.id)?.submission_count ?? 0
                : 0;
              return n > 0
                ? `Its ${n} existing submission${n === 1 ? ' is' : 's are'} kept but will no longer be linked to this challenge. The public submission link will stop working.`
                : 'Any existing submissions are kept but will no longer be linked to this challenge. The public submission link will stop working.';
            })()}
            onConfirm={() => challengesAPI.delete(deletingChallenge!.id)}
            onDeleted={() => {
              toast(`Challenge "${deletingChallenge?.title}" deleted.`, 'success');
              setDeletingChallenge(null);
              fetchData();
              if (viewMode === 'track') fetchTrackSummary();
            }}
          />

          {/* Create / Edit Challenge Modal */}
          <Modal
            open={createOpen}
            onOpenChange={(open) => { setCreateOpen(open); if (!open) resetCreateForm(); }}
            title={editingChallenge ? 'Edit Challenge' : 'Create Challenge'}
            size="lg"
            footer={
              <>
                <Button type="button" variant="ghost" onClick={() => { setCreateOpen(false); resetCreateForm(); }}>
                  Cancel
                </Button>
                <Button type="submit" form="challenge-form" variant="primary" loading={creating}>
                  {editingChallenge ? 'Save Changes' : 'Create Challenge'}
                </Button>
              </>
            }
          >
            <form id="challenge-form" onSubmit={handleCreate} className="flex flex-col gap-5">
              {formPreFilled && (
                <Banner tone="info" title={`${roleLabel(formData.role_type)} track, slot #${formData.sequence_number}`}>
                  Cohort, track and sequence are filled in for you.
                </Banner>
              )}

              {/* Draft content */}
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line px-4 py-3">
                  <span className="text-sm text-fg2">
                    Draft the title, description and requirements from the track and duration.
                  </span>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    iconLeft="zap"
                    onClick={handleAIAssist}
                    loading={generating}
                    disabled={formData.role_type === 'all'}
                  >
                    Draft Content
                  </Button>
                </div>
                {formData.role_type === 'all' && (
                  <p className="m-0 text-xs text-fg3">Choose a track below to draft content.</p>
                )}
              </div>

              <TextField
                label="Title"
                required
                value={formData.title}
                onChange={e => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="e.g. Backend API Challenge"
              />

              <div className="ml-field">
                <label className="ml-field__label" htmlFor="challenge-description">Description</label>
                <textarea
                  id="challenge-description"
                  className="ml-input"
                  required
                  rows={4}
                  value={formData.description}
                  onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe the challenge in detail"
                />
              </div>

              <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
                <legend className="ml-field__label mb-1">Requirements</legend>
                {formData.requirements.map((req, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <div className="flex-1">
                      <TextField
                        aria-label={`Requirement ${index + 1}`}
                        value={req}
                        onChange={e => updateRequirement(index, e.target.value)}
                        placeholder={`Requirement ${index + 1}`}
                      />
                    </div>
                    {formData.requirements.length > 1 && (
                      <IconButton icon="x" size="sm" label={`Remove requirement ${index + 1}`} onClick={() => removeRequirement(index)} />
                    )}
                  </div>
                ))}
                <div>
                  <Button type="button" variant="link" size="sm" iconLeft="plus" onClick={addRequirement}>
                    Add Requirement
                  </Button>
                </div>
              </fieldset>

              <div className="ml-grid" style={{ ['--min' as string]: '220px' }}>
                <Select
                  label="Track"
                  value={formData.role_type}
                  onChange={e => setFormData(prev => ({ ...prev, role_type: e.target.value }))}
                  disabled={formPreFilled || !!editingChallenge}
                >
                  <option value="all">All tracks</option>
                  {ROLE_TYPES.map(r => (
                    <option key={r} value={r}>{roleLabel(r)}</option>
                  ))}
                </Select>

                <Select
                  label="Duration"
                  value={formData.duration_hours}
                  onChange={e => setFormData(prev => ({
                    ...prev,
                    duration_hours: e.target.value === '' ? '' : Number(e.target.value),
                  }))}
                >
                  <option value="">No duration set</option>
                  {DURATION_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </Select>

                <TextField
                  label="Deadline"
                  type="datetime-local"
                  required
                  value={formData.deadline}
                  onChange={e => setFormData(prev => ({ ...prev, deadline: e.target.value }))}
                />

                <Select
                  label="Cohort"
                  value={formData.cohort_id}
                  onChange={e => setFormData(prev => ({ ...prev, cohort_id: e.target.value }))}
                  disabled={formPreFilled || !!editingChallenge}
                  help="Required before applicants can submit"
                >
                  <option value="">Select a cohort</option>
                  {cohorts.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </Select>

                {formPreFilled && formData.sequence_number !== null && (
                  <TextField label="Sequence number" value={`#${formData.sequence_number}`} disabled />
                )}
              </div>

              <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
                <legend className="ml-field__label mb-1">Accepted submission types</legend>
                <div className="flex flex-wrap gap-4">
                  {['github', 'figma', 'document', 'other'].map(type => (
                    <Checkbox
                      key={type}
                      label={typeLabel(type)}
                      checked={formData.submission_types.includes(type)}
                      onChange={() => toggleSubmissionType(type)}
                    />
                  ))}
                </div>
              </fieldset>

              <div className="flex flex-col gap-1 rounded-lg border border-line px-4 py-3">
                <Checkbox
                  id="auto_evaluate"
                  label="Evaluate submissions automatically"
                  checked={formData.auto_evaluate}
                  onChange={e => setFormData(prev => ({ ...prev, auto_evaluate: e.target.checked }))}
                />
                <p className="m-0 text-xs text-fg3">
                  Each submission is evaluated as soon as an applicant sends it in. A person still makes every decision.
                </p>
              </div>
            </form>
          </Modal>

          {/* Configure Tracks Modal */}
          <Modal
            open={configureOpen}
            onOpenChange={setConfigureOpen}
            title="Configure Challenge Tracks"
            description="Set the number of challenges for each track in this cohort."
            size="lg"
            footer={
              <>
                <Button variant="ghost" onClick={() => setConfigureOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" onClick={handleSaveTrackConfigs} loading={savingConfig}>
                  Save Configuration
                </Button>
              </>
            }
          >
            <ul className="m-0 flex list-none flex-col gap-2 p-0">
              {ROLE_TYPES.map(role => {
                const existing = trackConfigs.find(tc => tc.role_type === role);
                return (
                  <li key={role} className="flex items-center justify-between gap-4 rounded-lg border border-line px-4 py-3">
                    <span className="ml-cell">
                      <b>{roleLabel(role)}</b>
                      {existing && existing.challenges_created > 0 ? (
                        <small>
                          {existing.challenges_created} challenge{existing.challenges_created !== 1 ? 's' : ''} created
                        </small>
                      ) : null}
                    </span>
                    <div style={{ width: 96 }}>
                      <TextField
                        type="number"
                        aria-label={`Challenges in the ${roleLabel(role)} track`}
                        min={existing ? existing.challenges_created : 0}
                        max={20}
                        value={configFormData[role] || ''}
                        onChange={e => setConfigFormData(prev => ({
                          ...prev,
                          [role]: e.target.value ? parseInt(e.target.value) : 0,
                        }))}
                        placeholder="0"
                        className="text-center"
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </Modal>

          {/* Submissions Modal */}
          <Modal
            open={submissionsOpen}
            onOpenChange={setSubmissionsOpen}
            title="Submissions"
            description={selectedChallenge?.title}
            size="xl"
          >
            <div className="flex flex-col gap-4">
              {!loadingSubmissions && unevaluatedCount > 0 && (
                <Banner
                  tone="warning"
                  title={`${unevaluatedCount} submission${unevaluatedCount !== 1 ? 's are' : ' is'} waiting for an evaluation`}
                  action={
                    <Button size="sm" variant="primary" iconLeft="zap" onClick={handleBulkEvaluate} loading={bulkEvaluating}>
                      {bulkEvaluating && bulkProgress ? `Evaluating ${bulkProgress.done} of ${bulkProgress.total}` : 'Evaluate All'}
                    </Button>
                  }
                >
                  Evaluations are suggestions. A person makes every decision.
                </Banner>
              )}

              <DataTable
                columns={submissionColumns}
                rows={submissions}
                searchPlaceholder="Search applicants"
                searchKeys={['applicant_name', 'applicant_email']}
                loading={loadingSubmissions}
                pageSize={8}
                toolbar={
                  submissions.length > 0 ? (
                    <Button size="sm" variant="secondary" onClick={handleExportCSV} disabled={exporting}>
                      {exporting ? <AnimatedIcon name="download" size={16} label="Preparing export" /> : <Icon name="download" size={16} />}
                      Export CSV
                    </Button>
                  ) : undefined
                }
                empty={
                  <EmptyState icon="users" title="No submissions yet">
                    Share the challenge link to start receiving submissions.
                  </EmptyState>
                }
              />
            </div>
          </Modal>

          {/* Evaluation Detail Modal */}
          <Modal
            open={!!selectedEvaluation}
            onOpenChange={(open) => { if (!open) setSelectedEvaluation(null); }}
            title="Evaluation"
            description={selectedEvaluation ? `${selectedEvaluation.applicant_name} · ${selectedEvaluation.applicant_email}` : undefined}
            size="lg"
            footer={
              <Button variant="ghost" onClick={() => setSelectedEvaluation(null)}>
                Close
              </Button>
            }
          >
            {selectedEvaluation?.evaluation && (() => {
              const eval_ = selectedEvaluation.evaluation;
              const outcomeConfig = OUTCOME_CONFIG[eval_.outcome] || { label: words(eval_.outcome), status: 'pending' };

              return (
                <div className="flex flex-col gap-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <StatusBadge status={outcomeConfig.status} label={outcomeConfig.label} />
                    {selectedEvaluation.submitted_at && (
                      <span className="ml-num text-sm text-fg3">
                        Submitted {day(selectedEvaluation.submitted_at)}
                        {selectedEvaluation.on_time ? ' · on time' : ' · late'}
                      </span>
                    )}
                  </div>

                  {selectedEvaluation.submission_url && <SubmissionLink url={selectedEvaluation.submission_url} />}

                  <EvaluationResult
                    score={Number(eval_.weighted_score.toFixed(2))}
                    max={4}
                    criteria={Object.entries(eval_.scores).map(([key, score]) => ({
                      label: SCORE_LABELS[key] || words(key),
                      value: score as number,
                      max: 4,
                    }))}
                    reasoning={eval_.reasoning ? <span className="whitespace-pre-wrap">{eval_.reasoning}</span> : undefined}
                    recommendation={outcomeConfig.label}
                    confidence={Math.round(eval_.confidence * 100)}
                  >
                    {eval_.disqualifiers && eval_.disqualifiers.length > 0 && (
                      <Banner tone="danger" title="Disqualifiers">
                        <ul className="m-0 list-disc space-y-1 pl-5">
                          {eval_.disqualifiers.map((d, i) => (
                            <li key={i}>{d}</li>
                          ))}
                        </ul>
                      </Banner>
                    )}

                    <div className="ml-grid" style={{ ['--min' as string]: '240px' }}>
                      <div className="ml-eval__block">
                        <h4>Strengths</h4>
                        {eval_.strengths.length > 0 ? (
                          <ul className="m-0 flex list-none flex-col gap-2 p-0 text-sm text-fg2">
                            {eval_.strengths.map((s, i) => (
                              <li key={i} className="flex items-start gap-2">
                                <Icon name="check-circle" size={16} className="mt-0.5 flex-shrink-0 text-fg3" />
                                {s}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p>None noted</p>
                        )}
                      </div>
                      <div className="ml-eval__block">
                        <h4>Concerns</h4>
                        {eval_.concerns.length > 0 ? (
                          <ul className="m-0 flex list-none flex-col gap-2 p-0 text-sm text-fg2">
                            {eval_.concerns.map((c, i) => (
                              <li key={i} className="flex items-start gap-2">
                                <Icon name="alert" size={16} className="mt-0.5 flex-shrink-0 text-fg3" />
                                {c}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p>None noted</p>
                        )}
                      </div>
                    </div>

                    {eval_.evidence && Object.keys(eval_.evidence).length > 0 && (
                      <div className="ml-eval__block">
                        <h4>Evidence</h4>
                        <dl className="m-0 flex flex-col gap-2">
                          {Object.entries(eval_.evidence).map(([key, text]) => (
                            <div key={key} className="rounded-lg border border-line px-3 py-2">
                              <dt className="text-xs font-semibold text-fg3">{EVIDENCE_LABELS[key] || words(key)}</dt>
                              <dd className="m-0 mt-0.5 text-sm text-fg2">{text as string}</dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    )}
                  </EvaluationResult>
                </div>
              );
            })()}
          </Modal>
        </>
      )}
    </AppLayout>
  );
}
