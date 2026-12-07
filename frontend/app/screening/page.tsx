'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { Modal } from '@/components/ui/Modal';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';
import { AppLayout } from '@/components/layout/AppLayout';
import { applicantsAPI, screeningAPI, cohortsAPI, bulkAPI } from '@/lib/api';
import { TRACK_LABEL, day, trackLabel, words } from '@/lib/labels';
import {
  Banner,
  Button,
  Chip,
  DataTable,
  EmptyState,
  EvaluationResult,
  Metric,
  PageHeader,
  Select,
  StatusBadge,
  SubmissionLink,
} from '@/components/mentorled';
import type { Applicant, Evaluation, Cohort, QueueStats } from '@/types';

type StatusFilter = 'all' | 'applied' | 'screening' | 'eligible' | 'not_eligible' | 'accepted' | 'rejected';

/** The screening rule: "eligible" if overall_score >= 65 (backend/app/agents/prompts/screening.py). */
const ELIGIBILITY_THRESHOLD = 65;

/** Applicant status as it reads in the screening queue. */
const QUEUE_STATUS: Record<string, [string, string]> = {
  applied: ['pending', 'Pending'],
  screening: ['in_review', 'In review'],
  eligible: ['eligible', 'Eligible'],
  not_eligible: ['not_eligible', 'Not eligible'],
  accepted: ['accepted', 'Accepted'],
  rejected: ['rejected', 'Rejected'],
};

/** The evaluator's eligibility suggestion (eligible | not_eligible | review). */
const SUGGESTION: Record<string, { status: string; label: string }> = {
  eligible: { status: 'eligible', label: 'Eligible' },
  not_eligible: { status: 'not_eligible', label: 'Not eligible' },
  review: { status: 'in_review', label: 'Needs a closer review' },
};

export default function ScreeningPage() {
  const { toast, confirm } = useToast();
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [cohorts, setCohorts] = useState<Cohort[]>([]);
  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState<string | null>(null);
  const [selectedEvaluation, setSelectedEvaluation] = useState<Evaluation | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCohortId, setSelectedCohortId] = useState<string>('');
  const [selectedRole, setSelectedRole] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [batchEvaluating, setBatchEvaluating] = useState(false);
  const [deciding, setDeciding] = useState<boolean | null>(null);
  const [queueStats, setQueueStats] = useState<QueueStats | null>(null);

  useEffect(() => {
    cohortsAPI.list().then(res => setCohorts(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    fetchApplicants();
    fetchQueueStats();
  }, [selectedCohortId]);

  const fetchApplicants = async () => {
    try {
      const response = await applicantsAPI.list(selectedCohortId || undefined);
      setApplicants(response.data);
    } catch (error) {
      console.error('Error fetching applicants:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchQueueStats = async () => {
    try {
      const response = await screeningAPI.getQueue();
      setQueueStats(response.data);
    } catch (error) {
      console.error('Error fetching queue stats:', error);
    }
  };

  const handleEvaluate = async (applicantId: string) => {
    setEvaluating(applicantId);
    try {
      const response = await screeningAPI.evaluateApplication(applicantId);
      setSelectedEvaluation(response.data);
      setModalOpen(true);
      await fetchApplicants();
      await fetchQueueStats();
    } catch (error) {
      console.error('Error evaluating applicant:', error);
      toast('Failed to evaluate applicant. Please try again.', 'error');
    } finally {
      setEvaluating(null);
    }
  };

  const handleApprove = async (approved: boolean) => {
    if (!selectedEvaluation) return;

    setDeciding(approved);
    try {
      await screeningAPI.approveEvaluation(
        selectedEvaluation.evaluation_id,
        approved
      );
      setModalOpen(false);
      setSelectedEvaluation(null);
      await fetchApplicants();
      await fetchQueueStats();
    } catch (error) {
      console.error('Error approving evaluation:', error);
      toast('Failed to save decision. Please try again.', 'error');
    } finally {
      setDeciding(null);
    }
  };

  const handleBatchEvaluate = async () => {
    const pending = applicants.filter(a => a.status === 'applied');
    if (pending.length === 0) return;

    confirm(`Evaluate ${pending.length} pending applications? Each one gets a suggested decision; a person still makes the final decision.`, async () => {
      setBatchEvaluating(true);
      try {
        const ids = pending.map(a => a.id);
        await bulkAPI.evaluateApplications(ids);
        toast(`Batch evaluation started for ${ids.length} applicants.`, 'success');
        await fetchApplicants();
        await fetchQueueStats();
      } catch (error) {
        console.error('Error batch evaluating:', error);
        toast('Failed to start batch evaluation.', 'error');
      } finally {
        setBatchEvaluating(false);
      }
    });
  };

  // Status and role filters; the table's own search covers name and email
  const filteredApplicants = useMemo(() => {
    let filtered = applicants;

    if (statusFilter !== 'all') {
      filtered = filtered.filter(a => a.status === statusFilter);
    }

    if (selectedRole) {
      filtered = filtered.filter(a => a.role === selectedRole);
    }

    return filtered;
  }, [applicants, statusFilter, selectedRole]);

  // Stats
  const stats = useMemo(() => ({
    pending: applicants.filter(a => a.status === 'applied').length,
    screening: applicants.filter(a => a.status === 'screening').length,
    eligible: applicants.filter(a => a.status === 'eligible').length,
    notEligible: applicants.filter(a => a.status === 'not_eligible').length,
    accepted: applicants.filter(a => a.status === 'accepted').length,
    rejected: applicants.filter(a => a.status === 'rejected').length,
  }), [applicants]);

  const STATUS_FILTERS: { label: string; value: StatusFilter; count: number }[] = [
    { label: 'All', value: 'all', count: applicants.length },
    { label: 'Pending', value: 'applied', count: stats.pending },
    { label: 'In review', value: 'screening', count: stats.screening },
    { label: 'Eligible', value: 'eligible', count: stats.eligible },
    { label: 'Not eligible', value: 'not_eligible', count: stats.notEligible },
    { label: 'Accepted', value: 'accepted', count: stats.accepted },
    { label: 'Rejected', value: 'rejected', count: stats.rejected },
  ];

  const ROLES = [{ label: 'All tracks', value: '' }, ...Object.entries(TRACK_LABEL).map(([value, label]) => ({ value, label }))];

  const evaluatedApplicant = selectedEvaluation ? applicants.find(a => a.id === selectedEvaluation.applicant_id) : undefined;

  if (loading) {
    return (
      <AppLayout>
        <PageSkeleton />
      </AppLayout>
    );
  }

  const columns = [
    {
      key: 'name',
      label: 'Applicant',
      sortable: true,
      render: (a: Applicant) => (
        <span className="ml-cell">
          <b>{a.name}</b>
          <small>{a.email}</small>
        </span>
      ),
      export: (a: Applicant) => `${a.name} <${a.email}>`,
    },
    { key: 'role', label: 'Track', sortable: true, render: (a: Applicant) => trackLabel(a.role), export: (a: Applicant) => trackLabel(a.role) },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (a: Applicant) => {
        const s = QUEUE_STATUS[a.status];
        return <StatusBadge status={s ? s[0] : a.status} label={s ? s[1] : words(a.status)} />;
      },
      export: (a: Applicant) => (QUEUE_STATUS[a.status]?.[1] || words(a.status)),
    },
    {
      key: 'applied_at',
      label: 'Applied',
      sortable: true,
      render: (a: Applicant) => <span className="ml-num">{day(a.applied_at)}</span>,
      export: (a: Applicant) => day(a.applied_at),
    },
    {
      key: 'links',
      label: 'Submissions',
      render: (a: Applicant) =>
        a.portfolio_url || a.github_url ? (
          <span className="ml-cell-row">
            {a.portfolio_url && <SubmissionLink url={a.portfolio_url} compact />}
            {a.github_url && <SubmissionLink url={a.github_url} compact />}
          </span>
        ) : (
          <span style={{ color: 'var(--fg3)' }}>None</span>
        ),
      export: (a: Applicant) => [a.portfolio_url, a.github_url].filter(Boolean).join(' '),
    },
    {
      label: 'Actions',
      actions: true,
      align: 'right' as const,
      export: false as const,
      render: (a: Applicant) => {
        const canEvaluate = a.status === 'applied' || a.status === 'screening';
        return canEvaluate ? (
          <Button
            size="sm"
            variant="secondary"
            iconLeft="zap"
            loading={evaluating === a.id}
            disabled={evaluating === a.id}
            onClick={() => handleEvaluate(a.id)}
          >
            Evaluate
          </Button>
        ) : null;
      },
    },
  ];

  const suggestion = selectedEvaluation ? SUGGESTION[selectedEvaluation.eligibility || selectedEvaluation.outcome || ''] : undefined;
  const suggestsEligible = suggestion?.status === 'eligible';
  const suggestsNotEligible = suggestion?.status === 'not_eligible';
  const score = selectedEvaluation ? Number(selectedEvaluation.overall_score ?? selectedEvaluation.weighted_score ?? 0) : 0;

  return (
    <AppLayout>
      <PageHeader
        title="Screening"
        description="Review each application and decide who moves to the challenge stage."
        meta={queueStats ? `${queueStats.total_in_queue.toLocaleString('en-GB')} in the queue · ${queueStats.requires_review.toLocaleString('en-GB')} need a closer review` : undefined}
        actions={
          stats.pending > 0 ? (
            <Button iconLeft="zap" onClick={handleBatchEvaluate} loading={batchEvaluating} disabled={batchEvaluating}>
              Evaluate {stats.pending} Pending
            </Button>
          ) : undefined
        }
      />

      <div className="ml-grid" style={{ ['--min' as string]: '160px' }}>
        <Metric label="Pending" value={stats.pending} note="Not yet evaluated" />
        <Metric label="In review" value={stats.screening} note="Evaluated, waiting for a decision" />
        <Metric label="Eligible" value={stats.eligible} />
        <Metric label="Not eligible" value={stats.notEligible} />
        <Metric label="Accepted" value={stats.accepted} />
        <Metric label="Rejected" value={stats.rejected} />
      </div>

      <DataTable
        title="Applicants"
        columns={columns}
        rows={filteredApplicants}
        searchPlaceholder="Search by name or email"
        searchKeys={['name', 'email']}
        exportName="screening"
        toolbar={
          <>
            <Select aria-label="Cohort" value={selectedCohortId} onChange={(e) => setSelectedCohortId(e.target.value)} style={{ width: 'auto' }}>
              <option value="">All cohorts</option>
              {cohorts.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
            <Select aria-label="Track" value={selectedRole} onChange={(e) => setSelectedRole(e.target.value)} options={ROLES} style={{ width: 'auto' }} />
          </>
        }
        filters={STATUS_FILTERS.map(sf => (
          <Chip key={sf.value} selected={statusFilter === sf.value} onClick={() => setStatusFilter(sf.value)}>
            {sf.label} <span className="ml-num">{sf.count}</span>
          </Chip>
        ))}
        empty={
          <EmptyState icon="search" title="No applicants found">
            Try a different search, track or status.
          </EmptyState>
        }
      />

      {/* Screening decision dialog */}
      <Modal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={evaluatedApplicant ? evaluatedApplicant.name : 'Evaluation'}
        description={
          evaluatedApplicant
            ? `${trackLabel(evaluatedApplicant.role)} · applied ${day(evaluatedApplicant.applied_at)}`
            : undefined
        }
        size="lg"
        footer={
          selectedEvaluation ? (
            <>
              <Button variant="ghost" onClick={() => setModalOpen(false)} disabled={deciding !== null}>
                Decide Later
              </Button>
              {suggestsEligible ? (
                <>
                  <Button variant="secondary" onClick={() => handleApprove(false)} loading={deciding === false} disabled={deciding !== null}>
                    Mark Not Eligible
                  </Button>
                  <Button variant="primary" iconLeft="check" onClick={() => handleApprove(true)} loading={deciding === true} disabled={deciding !== null}>
                    Confirm Eligible
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="secondary" onClick={() => handleApprove(true)} loading={deciding === true} disabled={deciding !== null}>
                    Mark Eligible
                  </Button>
                  <Button
                    variant={suggestsNotEligible ? 'primary' : 'secondary'}
                    onClick={() => handleApprove(false)}
                    loading={deciding === false}
                    disabled={deciding !== null}
                  >
                    {suggestsNotEligible ? 'Confirm Not Eligible' : 'Mark Not Eligible'}
                  </Button>
                </>
              )}
            </>
          ) : undefined
        }
      >
        {selectedEvaluation && (
          <EvaluationResult
            score={Math.round(score * 100) / 100}
            max={100}
            threshold={ELIGIBILITY_THRESHOLD}
            outcome={suggestion?.status as never}
            criteria={Object.entries(selectedEvaluation.scores || {})
              .filter(([, v]) => typeof v === 'number')
              .map(([key, value]) => ({ label: words(key), value: Number(value), max: 100 }))}
            reasoning={selectedEvaluation.reasoning}
            recommendation={suggestion?.label || words(selectedEvaluation.recommended_action)}
            confidence={Math.round((selectedEvaluation.confidence || 0) * 100)}
            evaluator="Assisted evaluation"
          >
            {selectedEvaluation.requires_human_review && (
              <Banner tone="warning" title="Low confidence">
                The evaluator was not confident in this result. Read the application before deciding.
              </Banner>
            )}
            {selectedEvaluation.strengths && selectedEvaluation.strengths.length > 0 && (
              <div className="ml-eval__block">
                <h4>Strengths</h4>
                <ul className="list-disc space-y-1 pl-5 text-sm">
                  {selectedEvaluation.strengths.map((strength, idx) => (
                    <li key={idx}>{strength}</li>
                  ))}
                </ul>
              </div>
            )}
            {selectedEvaluation.concerns && selectedEvaluation.concerns.length > 0 && (
              <div className="ml-eval__block">
                <h4>Concerns</h4>
                <ul className="list-disc space-y-1 pl-5 text-sm">
                  {selectedEvaluation.concerns.map((concern, idx) => (
                    <li key={idx}>{concern}</li>
                  ))}
                </ul>
              </div>
            )}
            {selectedEvaluation.flags && selectedEvaluation.flags.length > 0 && (
              <div className="ml-eval__block">
                <h4>Flags</h4>
                <ul className="list-disc space-y-1 pl-5 text-sm">
                  {selectedEvaluation.flags.map((flag, idx) => (
                    <li key={idx}>{flag}</li>
                  ))}
                </ul>
              </div>
            )}
            {evaluatedApplicant && (evaluatedApplicant.portfolio_url || evaluatedApplicant.github_url) && (
              <div className="ml-eval__block">
                <h4>Submissions</h4>
                <div className="ml-sublinks">
                  {evaluatedApplicant.portfolio_url && <SubmissionLink url={evaluatedApplicant.portfolio_url} />}
                  {evaluatedApplicant.github_url && <SubmissionLink url={evaluatedApplicant.github_url} />}
                </div>
              </div>
            )}
            {selectedEvaluation.recommended_action && (
              <p className="text-sm" style={{ color: 'var(--fg3)' }}>
                Recommended next step: {words(selectedEvaluation.recommended_action)}
              </p>
            )}
          </EvaluationResult>
        )}
      </Modal>
    </AppLayout>
  );
}
