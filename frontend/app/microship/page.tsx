'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { Modal } from '@/components/ui/Modal';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { AppLayout } from '@/components/layout/AppLayout';
import { useToast } from '@/components/ui/Toast';
import { microshipAPI, applicantsAPI, cohortsAPI } from '@/lib/api';
import { day, trackLabel, words } from '@/lib/labels';
import { OutcomeStatus } from '@/components/applicants/ApplicantStatus';
import { MicroshipEvaluation } from '@/components/applicants/MicroshipEvaluation';
import {
  Button,
  Chip,
  DataTable,
  EmptyState,
  Metric,
  PageHeader,
  Select,
  StatusBadge,
  SubmissionLink,
  Timeline,
} from '@/components/mentorled';
import type {
  MicroshipSubmission,
  MicroshipEvaluationResponse,
  Applicant,
  Cohort,
} from '@/types';

type Row = MicroshipSubmission & { name: string; email: string };

const SUBMISSION_TYPE: Record<string, string> = {
  github: 'GitHub',
  figma: 'Figma',
  document: 'Document',
  other: 'Other',
};

const dateTime = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Not recorded';

export default function MicroshipPage() {
  const { toast, confirm } = useToast();
  const [submissions, setSubmissions] = useState<MicroshipSubmission[]>([]);
  const [applicants, setApplicants] = useState<{ [key: string]: Applicant }>({});
  const [cohorts, setCohorts] = useState<Cohort[]>([]);
  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState<string | null>(null);
  const [selectedEvaluation, setSelectedEvaluation] = useState<MicroshipEvaluationResponse | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'evaluated'>('all');
  const [selectedCohortId, setSelectedCohortId] = useState<string>('');
  const [bulkEvaluating, setBulkEvaluating] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState<MicroshipSubmission | null>(null);

  useEffect(() => {
    cohortsAPI.list().then(res => setCohorts(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    try {
      const [submissionsRes, applicantsRes] = await Promise.all([
        microshipAPI.listSubmissions(),
        applicantsAPI.list(),
      ]);

      setSubmissions(submissionsRes.data);

      const applicantsMap: { [key: string]: Applicant } = {};
      applicantsRes.data.forEach((applicant: Applicant) => {
        applicantsMap[applicant.id] = applicant;
      });
      setApplicants(applicantsMap);
    } catch (error) {
      console.error('Error fetching submissions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEvaluate = async (submissionId: string) => {
    setEvaluating(submissionId);
    try {
      const response = await microshipAPI.evaluateSubmission(submissionId);
      setSelectedEvaluation(response.data);
      setModalOpen(true);
      await fetchSubmissions();
    } catch (error) {
      console.error('Error evaluating submission:', error);
      toast('Failed to evaluate submission. Please try again.', 'error');
    } finally {
      setEvaluating(null);
    }
  };

  const handleBulkEvaluate = async () => {
    const pending = submissions.filter(s => !s.raw_analysis);
    if (pending.length === 0) return;

    confirm(`Evaluate ${pending.length} pending submissions? This may take a while. Each one gets a suggested outcome; a person still makes the final decision.`, async () => {
      setBulkEvaluating(true);
      try {
        const result = await microshipAPI.evaluateBulk();
        const data = result.data;
        toast(`Bulk evaluation complete: ${data.evaluated} evaluated, ${data.errors} errors.`, 'success');
        await fetchSubmissions();
      } catch (error) {
        console.error('Error bulk evaluating:', error);
        toast('Failed to start bulk evaluation.', 'error');
      } finally {
        setBulkEvaluating(false);
      }
    });
  };

  const handleViewDetail = (submission: MicroshipSubmission) => {
    setSelectedSubmission(submission);
    setDetailModalOpen(true);
  };

  // Filter submissions; the table's own search covers applicant name and email
  const filteredSubmissions = useMemo<Row[]>(() => {
    let filtered = submissions;

    if (filter === 'pending') filtered = filtered.filter(s => !s.raw_analysis);
    if (filter === 'evaluated') filtered = filtered.filter(s => s.raw_analysis);

    if (selectedCohortId) {
      filtered = filtered.filter(s => {
        const app = applicants[s.applicant_id];
        return app && app.cohort_id === selectedCohortId;
      });
    }

    return filtered.map(s => ({
      ...s,
      name: applicants[s.applicant_id]?.name || '',
      email: applicants[s.applicant_id]?.email || '',
    }));
  }, [submissions, filter, selectedCohortId, applicants]);

  // Stats
  const stats = useMemo(() => ({
    total: submissions.length,
    pending: submissions.filter(s => !s.raw_analysis).length,
    evaluated: submissions.filter(s => s.raw_analysis).length,
    progress: submissions.filter(s => s.raw_analysis?.outcome === 'progress').length,
    borderline: submissions.filter(s => s.raw_analysis?.outcome === 'borderline').length,
    doNotProgress: submissions.filter(s => s.raw_analysis?.outcome === 'do_not_progress').length,
  }), [submissions]);

  const columns = [
    {
      key: 'name',
      label: 'Applicant',
      sortable: true,
      render: (r: Row) => (
        <span className="ml-cell">
          <b>{r.name || 'Unknown applicant'}</b>
          {r.email ? <small>{r.email}</small> : null}
        </span>
      ),
      export: (r: Row) => (r.email ? `${r.name} <${r.email}>` : r.name),
    },
    {
      key: 'role',
      label: 'Track',
      sortable: true,
      sortValue: (r: Row) => trackLabel(applicants[r.applicant_id]?.role),
      render: (r: Row) => trackLabel(applicants[r.applicant_id]?.role),
      export: (r: Row) => trackLabel(applicants[r.applicant_id]?.role),
    },
    {
      key: 'submission_url',
      label: 'Submission',
      render: (r: Row) =>
        r.submission_url ? (
          <span onClick={(e) => e.stopPropagation()}>
            <SubmissionLink url={r.submission_url} compact />
          </span>
        ) : (
          <span style={{ color: 'var(--fg3)' }}>{r.submission_type ? SUBMISSION_TYPE[r.submission_type] || words(r.submission_type) : 'Not supplied'}</span>
        ),
      export: (r: Row) => r.submission_url || '',
    },
    {
      key: 'submitted_at',
      label: 'Submitted',
      sortable: true,
      render: (r: Row) =>
        r.submitted_at ? (
          <span className="ml-cell-row">
            <span className="ml-num">{day(r.submitted_at)}</span>
            {r.on_time === false ? <StatusBadge status="late" /> : r.on_time === true ? <StatusBadge status="submitted" label="On time" /> : null}
          </span>
        ) : (
          <span style={{ color: 'var(--fg3)' }}>Not submitted</span>
        ),
      export: (r: Row) => (r.submitted_at ? `${day(r.submitted_at)}${r.on_time === false ? ' (late)' : ''}` : ''),
    },
    {
      key: 'outcome',
      label: 'Evaluation',
      sortable: true,
      sortValue: (r: Row) => r.raw_analysis?.weighted_score ?? -1,
      render: (r: Row) =>
        r.raw_analysis ? (
          <span className="ml-cell-row">
            <OutcomeStatus outcome={r.raw_analysis.outcome} />
            <span className="ml-num text-sm">{r.raw_analysis.weighted_score.toFixed(2)} / 4</span>
          </span>
        ) : (
          <StatusBadge status="pending" label="Awaiting evaluation" />
        ),
      export: (r: Row) => (r.raw_analysis ? `${words(r.raw_analysis.outcome)} ${r.raw_analysis.weighted_score.toFixed(2)}` : 'Awaiting evaluation'),
    },
    {
      label: 'Actions',
      actions: true,
      align: 'right' as const,
      export: false as const,
      render: (r: Row) => (
        <span onClick={(e) => e.stopPropagation()}>
          <Button
            size="sm"
            variant="secondary"
            iconLeft={r.raw_analysis ? 'repeat' : 'zap'}
            loading={evaluating === r.id}
            disabled={evaluating === r.id}
            onClick={() => handleEvaluate(r.id)}
          >
            {r.raw_analysis ? 'Re-evaluate' : 'Evaluate'}
          </Button>
        </span>
      ),
    },
  ];

  if (loading) {
    return (
      <AppLayout>
        <PageSkeleton />
      </AppLayout>
    );
  }

  const detailApp = selectedSubmission ? applicants[selectedSubmission.applicant_id] : undefined;
  const detailEval = selectedSubmission?.raw_analysis;

  return (
    <AppLayout>
      <PageHeader
        title="Microship"
        description="Review each microship challenge submission and see who is ready to progress."
        actions={
          stats.pending > 0 ? (
            <Button iconLeft="zap" onClick={handleBulkEvaluate} loading={bulkEvaluating} disabled={bulkEvaluating}>
              Evaluate {stats.pending} Pending
            </Button>
          ) : undefined
        }
      />

      <div className="ml-grid" style={{ ['--min' as string]: '160px' }}>
        <Metric label="Total" value={stats.total} />
        <Metric label="Pending" value={stats.pending} note="Not yet evaluated" />
        <Metric label="Evaluated" value={stats.evaluated} />
        <Metric label="Progress" value={stats.progress} />
        <Metric label="Borderline" value={stats.borderline} note="Decide one at a time" />
        <Metric label="Not progressing" value={stats.doNotProgress} />
      </div>

      <DataTable
        title="Submissions"
        columns={columns}
        rows={filteredSubmissions}
        searchPlaceholder="Search by applicant name or email"
        searchKeys={['name', 'email']}
        exportName="microship-submissions"
        onRowClick={(r: Row) => handleViewDetail(r)}
        toolbar={
          <Select aria-label="Cohort" value={selectedCohortId} onChange={(e) => setSelectedCohortId(e.target.value)} style={{ width: 'auto' }}>
            <option value="">All cohorts</option>
            {cohorts.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </Select>
        }
        filters={
          <>
            <Chip selected={filter === 'all'} onClick={() => setFilter('all')}>
              All <span className="ml-num">{stats.total}</span>
            </Chip>
            <Chip selected={filter === 'pending'} onClick={() => setFilter('pending')}>
              Pending <span className="ml-num">{stats.pending}</span>
            </Chip>
            <Chip selected={filter === 'evaluated'} onClick={() => setFilter('evaluated')}>
              Evaluated <span className="ml-num">{stats.evaluated}</span>
            </Chip>
          </>
        }
        empty={
          <EmptyState icon="file" title="No submissions">
            {filter === 'pending'
              ? 'All submissions have been evaluated.'
              : filter === 'evaluated'
              ? 'No submissions have been evaluated yet.'
              : 'Microship submissions appear here as applicants send them in.'}
          </EmptyState>
        }
      />

      {/* Submission Detail Modal */}
      <Modal
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
        title={detailApp?.name || 'Submission Details'}
        description={detailApp ? `${detailApp.email} · ${trackLabel(detailApp.role)}` : undefined}
        size="lg"
        footer={
          <Button variant="ghost" onClick={() => setDetailModalOpen(false)}>
            Close
          </Button>
        }
      >
        {selectedSubmission && (
          <div className="ml-stack" style={{ gap: 20 }}>
            <div className="flex flex-wrap items-center gap-3">
              {detailEval ? <OutcomeStatus outcome={detailEval.outcome} /> : <StatusBadge status="pending" label="Awaiting evaluation" />}
              {selectedSubmission.on_time === false && <StatusBadge status="late" />}
            </div>

            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt style={{ color: 'var(--fg3)' }}>Submission type</dt>
                <dd className="font-medium">
                  {selectedSubmission.submission_type ? SUBMISSION_TYPE[selectedSubmission.submission_type] || words(selectedSubmission.submission_type) : 'Not recorded'}
                </dd>
              </div>
              <div>
                <dt style={{ color: 'var(--fg3)' }}>On time</dt>
                <dd className="font-medium">
                  {selectedSubmission.on_time === true ? 'Yes' : selectedSubmission.on_time === false ? 'No, late' : 'Not recorded'}
                </dd>
              </div>
              <div>
                <dt style={{ color: 'var(--fg3)' }}>Submitted</dt>
                <dd className="ml-num">{dateTime(selectedSubmission.submitted_at)}</dd>
              </div>
              <div>
                <dt style={{ color: 'var(--fg3)' }}>Deadline</dt>
                <dd className="ml-num">{dateTime(selectedSubmission.deadline)}</dd>
              </div>
            </dl>

            {selectedSubmission.submission_url && (
              <div className="ml-eval__block">
                <h4>Submission</h4>
                <div className="ml-sublinks">
                  <SubmissionLink url={selectedSubmission.submission_url} />
                </div>
              </div>
            )}

            {selectedSubmission.communication_log && selectedSubmission.communication_log.length > 0 && (
              <div className="ml-eval__block">
                <h4>Communication log</h4>
                <Timeline
                  items={selectedSubmission.communication_log.map((entry) => ({
                    title: words(entry.type),
                    time: dateTime(entry.timestamp),
                    body: entry.content,
                    icon: 'message',
                  }))}
                />
              </div>
            )}

            {detailEval && <MicroshipEvaluation evaluation={detailEval} />}
          </div>
        )}
      </Modal>

      {/* Evaluation Results Modal (from evaluate button) */}
      <Modal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={selectedEvaluation ? selectedEvaluation.applicant_name : 'Evaluation'}
        description={selectedEvaluation ? `Evaluated ${dateTime(selectedEvaluation.evaluated_at)}` : undefined}
        size="lg"
        footer={
          <Button variant="ghost" onClick={() => setModalOpen(false)}>
            Close
          </Button>
        }
      >
        {selectedEvaluation && (
          <div className="ml-stack" style={{ gap: 20 }}>
            <div>
              <OutcomeStatus outcome={selectedEvaluation.evaluation.outcome} />
            </div>
            <MicroshipEvaluation evaluation={selectedEvaluation.evaluation} />
          </div>
        )}
      </Modal>
    </AppLayout>
  );
}
