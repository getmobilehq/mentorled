'use client';

import React, { Suspense, useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { SearchInput } from '@/components/ui/SearchInput';
import { FilterDropdown } from '@/components/ui/FilterDropdown';
import { Modal } from '@/components/ui/Modal';
import { AppLayout } from '@/components/layout/AppLayout';
import { ConfirmDelete, apiErrorMessage } from '@/components/ui/ConfirmDelete';
import { useToast } from '@/components/ui/Toast';
import { applicantsAPI, cohortsAPI } from '@/lib/api';
import { TRACK_LABEL, day, sourceLabel, trackLabel, words } from '@/lib/labels';
import { ApplicantStatus } from '@/components/applicants/ApplicantStatus';
import {
  AnimatedIcon,
  Banner,
  Button,
  Checkbox,
  DataTable,
  EmptyState,
  IconButton,
  Metric,
  PageHeader,
  Select,
  StatusBadge,
  SubmissionLink,
  TextField,
  Timeline,
} from '@/components/mentorled';
import type { Applicant, ApplicantJourney, JourneyEventType, Cohort, ApplicantRole, ApplicantStatus as ApplicantStatusValue } from '@/types';

type ApplicantForm = {
  cohort_id: string;
  name: string;
  email: string;
  role: ApplicantRole;
  status: ApplicantStatusValue;
  portfolio_url: string;
  github_url: string;
  linkedin_url: string;
  project_description: string;
  time_commitment: boolean;
};

const EMPTY_FORM: ApplicantForm = {
  cohort_id: '',
  name: '',
  email: '',
  role: 'frontend',
  status: 'applied',
  portfolio_url: '',
  github_url: '',
  linkedin_url: '',
  project_description: '',
  time_commitment: false,
};

const JOURNEY_EVENT: Record<JourneyEventType, { icon: string; tone?: 'success' | 'info' | 'warning' | 'danger' | 'neutral' }> = {
  applied: { icon: 'file' },
  evaluation: { icon: 'zap', tone: 'info' },
  submission: { icon: 'upload' },
  decision: { icon: 'check' },
  fellow_started: { icon: 'flag', tone: 'success' },
};

const RISK_STATUS: Record<string, string> = { on_track: 'on_track', monitor: 'watch', at_risk: 'at_risk', critical: 'at_risk' };

const dateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

function ApplicantsPageContent() {
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(() => searchParams?.get('search') || '');
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [cohorts, setCohorts] = useState<Cohort[]>([]);
  const [selectedCohort, setSelectedCohort] = useState<string>('');
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');

  // Follow the top-bar search when it navigates here with a new ?search=
  const searchParam = searchParams?.get('search') || '';
  useEffect(() => {
    if (searchParam) setSearchQuery(searchParam);
  }, [searchParam]);

  useEffect(() => {
    fetchApplicants();
    fetchCohorts();
  }, []);

  const fetchCohorts = async () => {
    try {
      const response = await cohortsAPI.list();
      setCohorts(response.data);
    } catch (error) {
      console.error('Error fetching cohorts:', error);
    }
  };

  const fetchApplicants = async () => {
    try {
      const response = await applicantsAPI.list();
      setApplicants(response.data);
    } catch (error) {
      console.error('Error fetching applicants:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filter and search logic
  const filteredApplicants = useMemo(() => {
    let filtered = [...applicants];

    if (searchQuery) {
      filtered = filtered.filter(
        (app) =>
          app.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          app.email.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    if (selectedStatuses.length > 0) {
      filtered = filtered.filter((app) => selectedStatuses.includes(app.status));
    }
    if (selectedRoles.length > 0) {
      filtered = filtered.filter((app) => selectedRoles.includes(app.role));
    }
    if (selectedCohort) {
      filtered = filtered.filter((app) => app.cohort_id === selectedCohort);
    }
    if (dateFrom) {
      filtered = filtered.filter((app) => new Date(app.applied_at) >= new Date(dateFrom));
    }
    if (dateTo) {
      const toDate = new Date(dateTo);
      toDate.setHours(23, 59, 59, 999);
      filtered = filtered.filter((app) => new Date(app.applied_at) <= toDate);
    }

    return filtered;
  }, [applicants, searchQuery, selectedStatuses, selectedRoles, selectedCohort, dateFrom, dateTo]);

  const statusOptions = [
    'applied',
    'screening',
    'eligible',
    'not_eligible',
    'microship_pending',
    'microship_submitted',
    'microship_evaluated',
    'accepted',
    'rejected',
    'withdrawn',
  ].map((value) => ({ value, label: words(value) }));

  const roleOptions = Object.entries(TRACK_LABEL).map(([value, label]) => ({ value, label }));

  // Create / edit modal state
  const [formOpen, setFormOpen] = useState(false);
  const [editingApplicant, setEditingApplicant] = useState<Applicant | null>(null);
  const [form, setForm] = useState<ApplicantForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Delete state
  const [deleteTarget, setDeleteTarget] = useState<Applicant | null>(null);

  const setField = <K extends keyof ApplicantForm>(key: K, value: ApplicantForm[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const openCreate = () => {
    setEditingApplicant(null);
    setForm({ ...EMPTY_FORM, cohort_id: selectedCohort || cohorts[0]?.id || '' });
    setFormError(null);
    setFormOpen(true);
  };

  const openEdit = (applicant: Applicant) => {
    setEditingApplicant(applicant);
    setForm({
      cohort_id: applicant.cohort_id,
      name: applicant.name,
      email: applicant.email,
      role: applicant.role,
      status: applicant.status,
      portfolio_url: applicant.portfolio_url || '',
      github_url: applicant.github_url || '',
      linkedin_url: applicant.linkedin_url || '',
      project_description: applicant.project_description || '',
      time_commitment: !!applicant.time_commitment,
    });
    setFormError(null);
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const optional = {
      portfolio_url: form.portfolio_url.trim() || null,
      github_url: form.github_url.trim() || null,
      linkedin_url: form.linkedin_url.trim() || null,
      project_description: form.project_description.trim() || null,
      time_commitment: form.time_commitment,
    };
    if (!editingApplicant) {
      if (!form.cohort_id || !form.name.trim() || !form.email.trim()) {
        setFormError('Cohort, name and email are required.');
        return;
      }
    }
    setSaving(true);
    try {
      if (editingApplicant) {
        await applicantsAPI.update(editingApplicant.id, { ...optional, status: form.status });
        toast(`Updated ${editingApplicant.name}`, 'success');
      } else {
        await applicantsAPI.create({
          cohort_id: form.cohort_id,
          name: form.name.trim(),
          email: form.email.trim(),
          role: form.role,
          ...optional,
        });
        toast(`Added ${form.name.trim()}`, 'success');
      }
      setFormOpen(false);
      await fetchApplicants();
    } catch (err) {
      setFormError(apiErrorMessage(err, editingApplicant ? 'Could not update applicant.' : 'Could not create applicant.'));
    } finally {
      setSaving(false);
    }
  };

  // Journey modal state
  const [journeyOpen, setJourneyOpen] = useState(false);
  const [journey, setJourney] = useState<ApplicantJourney | null>(null);
  const [loadingJourney, setLoadingJourney] = useState(false);

  const handleViewJourney = async (applicantId: string) => {
    setJourneyOpen(true);
    setLoadingJourney(true);
    setJourney(null);
    try {
      const res = await applicantsAPI.getJourney(applicantId);
      setJourney(res.data);
    } catch (error) {
      console.error('Error fetching journey:', error);
    } finally {
      setLoadingJourney(false);
    }
  };

  const cohortName = (id: string) => cohorts.find((c) => c.id === id)?.name || '';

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
      render: (a: Applicant) => <ApplicantStatus status={a.status} />,
      export: (a: Applicant) => words(a.status),
    },
    {
      key: 'source',
      label: 'Source',
      sortable: true,
      render: (a: Applicant) => (a.source ? sourceLabel(a.source) : <span style={{ color: 'var(--fg3)' }}>Not recorded</span>),
      export: (a: Applicant) => (a.source ? sourceLabel(a.source) : ''),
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
          <span className="ml-cell-row" onClick={(e) => e.stopPropagation()}>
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
      render: (a: Applicant) => (
        <span className="ml-cell-row" style={{ justifyContent: 'flex-end' }} onClick={(e) => e.stopPropagation()}>
          <Button size="sm" variant="secondary" iconLeft="eye" onClick={() => handleViewJourney(a.id)}>
            Journey
          </Button>
          <IconButton icon="pen" label={`Edit ${a.name}`} size="sm" onClick={() => openEdit(a)} />
          <IconButton icon="trash" label={`Delete ${a.name}`} size="sm" onClick={() => setDeleteTarget(a)} />
        </span>
      ),
    },
  ];

  const count = (s: string) => applicants.filter((a) => a.status === s).length;

  return (
    <AppLayout>
      <PageHeader
        title="Applicants"
        description="View and manage everyone who has applied, across every cohort."
        meta={loading ? undefined : `${filteredApplicants.length.toLocaleString('en-GB')} of ${applicants.length.toLocaleString('en-GB')} applicants`}
        actions={
          <Button iconLeft="plus" onClick={openCreate}>
            Add Applicant
          </Button>
        }
      />

      {!loading && (
        <div className="ml-grid" style={{ ['--min' as string]: '200px' }}>
          <Metric label="Total" value={applicants.length} />
          <Metric label="Applied" value={count('applied')} note="Waiting to be screened" />
          <Metric label="Accepted" value={count('accepted')} />
          <Metric label="Rejected" value={count('rejected')} />
        </div>
      )}

      <DataTable
        title="All applicants"
        columns={columns}
        rows={filteredApplicants}
        loading={loading}
        search={false}
        pageSize={itemsPerPage}
        exportName="applicants"
        onRowClick={(a: Applicant) => handleViewJourney(a.id)}
        toolbar={
          <>
            <SearchInput value={searchQuery} onChange={setSearchQuery} placeholder="Search by name or email" />
            <select
              aria-label="Rows per page"
              value={itemsPerPage}
              onChange={(e) => setItemsPerPage(Number(e.target.value))}
              className="ml-input ml-select"
              style={{ width: 'auto' }}
            >
              {[10, 25, 50, 100].map((n) => (
                <option key={n} value={n}>
                  {n} per page
                </option>
              ))}
            </select>
          </>
        }
        filters={
          <div className="flex flex-wrap items-end gap-3">
            <FilterDropdown label="Status" options={statusOptions} selected={selectedStatuses} onChange={setSelectedStatuses} />
            <FilterDropdown label="Track" options={roleOptions} selected={selectedRoles} onChange={setSelectedRoles} />
            <Select aria-label="Cohort" value={selectedCohort} onChange={(e) => setSelectedCohort(e.target.value)} style={{ width: 'auto' }}>
              <option value="">All cohorts</option>
              {cohorts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
            <TextField label="Applied from" type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
            <TextField label="Applied to" type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
          </div>
        }
        empty={
          applicants.length === 0 ? (
            <EmptyState icon="users" title="No applicants yet" action={<Button size="sm" variant="secondary" iconLeft="plus" onClick={openCreate}>Add Applicant</Button>}>
              Applicants appear here when they apply or when you add them.
            </EmptyState>
          ) : (
            <EmptyState icon="search" title="No applicants match">
              Try a different search or clear the filters.
            </EmptyState>
          )
        }
      />

      {/* Journey Modal */}
      <Modal
        open={journeyOpen}
        onOpenChange={setJourneyOpen}
        title={journey ? journey.applicant.name : 'Applicant Journey'}
        description={journey ? `${journey.applicant.email} · ${trackLabel(journey.applicant.role)}` : undefined}
        size="lg"
        footer={
          <Button variant="ghost" onClick={() => setJourneyOpen(false)}>
            Close
          </Button>
        }
      >
        {loadingJourney ? (
          <div className="flex items-center justify-center gap-2 py-8" style={{ color: 'var(--fg3)' }}>
            <AnimatedIcon name="loader" size={18} />
            Loading journey
          </div>
        ) : journey ? (
          <div className="ml-stack" style={{ gap: 20 }}>
            <div className="flex flex-wrap items-center gap-3">
              <ApplicantStatus status={journey.applicant.status} />
              {journey.applicant.applied_at && (
                <span className="ml-num text-sm" style={{ color: 'var(--fg3)' }}>
                  Applied {day(journey.applicant.applied_at)}
                </span>
              )}
            </div>

            {journey.fellow && (
              <div className="ml-eval__block">
                <h4>Fellow status</h4>
                <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                  <div>
                    <dt style={{ color: 'var(--fg3)' }}>Status</dt>
                    <dd className="font-medium">{words(journey.fellow.status)}</dd>
                  </div>
                  {journey.fellow.microship_score != null && (
                    <div>
                      <dt style={{ color: 'var(--fg3)' }}>Microship</dt>
                      <dd className="ml-num font-medium">{journey.fellow.microship_score}</dd>
                    </div>
                  )}
                  {journey.fellow.milestone_1_score != null && (
                    <div>
                      <dt style={{ color: 'var(--fg3)' }}>Milestone 1</dt>
                      <dd className="ml-num font-medium">{journey.fellow.milestone_1_score}</dd>
                    </div>
                  )}
                  {journey.fellow.current_risk_level && (
                    <div>
                      <dt style={{ color: 'var(--fg3)' }}>Risk</dt>
                      <dd>
                        <StatusBadge
                          status={RISK_STATUS[journey.fellow.current_risk_level] || journey.fellow.current_risk_level}
                          label={journey.fellow.current_risk_level === 'critical' ? 'Critical' : undefined}
                        />
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            )}

            {journey.timeline.length === 0 ? (
              <EmptyState icon="file" title="No journey events yet">
                Events appear here as the applicant moves through screening and the microship.
              </EmptyState>
            ) : (
              <Timeline
                items={journey.timeline.map((event) => {
                  const cfg = JOURNEY_EVENT[event.type] || JOURNEY_EVENT.applied;
                  const md = event.metadata;
                  let meta: React.ReactNode = undefined;
                  if (md && event.type === 'evaluation' && md.overall_score != null) {
                    meta = `Score ${md.overall_score}${md.confidence != null ? ` · ${Math.round(md.confidence * 100)}% confidence` : ''}`;
                  } else if (md && event.type === 'decision' && md.made_by_name) {
                    meta = `By ${md.made_by_name}${md.ai_assisted ? ' · assisted evaluation' : ''}`;
                  }
                  return {
                    title: event.title,
                    time: dateTime(event.date),
                    icon: cfg.icon,
                    tone: cfg.tone,
                    body: (
                      <>
                        {event.description}
                        {md && event.type === 'submission' && md.submission_url && (
                          <span className="mt-2 block">
                            <SubmissionLink url={md.submission_url} />
                          </span>
                        )}
                      </>
                    ),
                    meta,
                  };
                })}
              />
            )}
          </div>
        ) : (
          <Banner tone="danger" title="Journey could not be loaded">
            Check that the backend is running, then open the journey again.
          </Banner>
        )}
      </Modal>

      {/* Create / Edit Applicant Modal */}
      <Modal
        open={formOpen}
        onOpenChange={(o) => {
          if (!saving) setFormOpen(o);
        }}
        title={editingApplicant ? `Edit Applicant` : 'Add Applicant'}
        description={editingApplicant ? editingApplicant.name : undefined}
        size="lg"
        footer={
          <>
            <Button type="button" variant="ghost" onClick={() => setFormOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" form="applicant-form" loading={saving} disabled={saving}>
              {editingApplicant ? 'Save Changes' : 'Add Applicant'}
            </Button>
          </>
        }
      >
        <form id="applicant-form" onSubmit={handleSave} className="ml-stack" style={{ gap: 16 }}>
          {editingApplicant ? (
            <div className="ml-eval__block">
              <span className="ml-cell">
                <b>{editingApplicant.name}</b>
                <small>{editingApplicant.email}</small>
              </span>
              <p className="mt-1 text-sm" style={{ color: 'var(--fg2)' }}>
                {trackLabel(editingApplicant.role)} · {cohortName(editingApplicant.cohort_id) || 'Unknown cohort'}
              </p>
              <p className="mt-1 text-sm" style={{ color: 'var(--fg3)' }}>
                Name, email, track and cohort can&apos;t be changed.
              </p>
            </div>
          ) : (
            <>
              <Select label="Cohort" id="applicant-cohort" required value={form.cohort_id} onChange={(e) => setField('cohort_id', e.target.value)}>
                <option value="" disabled>
                  Select a cohort
                </option>
                {cohorts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <TextField label="Name" id="applicant-name" required value={form.name} onChange={(e) => setField('name', e.target.value)} />
                <TextField label="Email" id="applicant-email" type="email" required value={form.email} onChange={(e) => setField('email', e.target.value)} />
              </div>
              <Select
                label="Track"
                id="applicant-role"
                value={form.role}
                onChange={(e) => setField('role', e.target.value as ApplicantRole)}
                options={roleOptions}
              />
            </>
          )}

          {editingApplicant && (
            <Select
              label="Status"
              id="applicant-status"
              value={form.status}
              onChange={(e) => setField('status', e.target.value as ApplicantStatusValue)}
              options={statusOptions}
            />
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <TextField
              label="Portfolio URL"
              id="applicant-portfolio"
              type="url"
              value={form.portfolio_url}
              onChange={(e) => setField('portfolio_url', e.target.value)}
              placeholder="https://"
            />
            <TextField
              label="GitHub URL"
              id="applicant-github"
              type="url"
              value={form.github_url}
              onChange={(e) => setField('github_url', e.target.value)}
              placeholder="https://github.com/"
            />
            <TextField
              label="LinkedIn URL"
              id="applicant-linkedin"
              type="url"
              value={form.linkedin_url}
              onChange={(e) => setField('linkedin_url', e.target.value)}
              placeholder="https://linkedin.com/in/"
            />
          </div>

          <div className="ml-field">
            <label htmlFor="applicant-project" className="ml-field__label">
              Project description
            </label>
            <textarea
              id="applicant-project"
              rows={3}
              className="ml-input"
              value={form.project_description}
              onChange={(e) => setField('project_description', e.target.value)}
            />
          </div>

          <Checkbox
            label="Can commit the required time"
            checked={form.time_commitment}
            onChange={(e) => setField('time_commitment', e.target.checked)}
          />

          {formError && (
            <Banner tone="danger" title="Not saved">
              {formError}
            </Banner>
          )}
        </form>
      </Modal>

      <ConfirmDelete
        open={!!deleteTarget}
        onOpenChange={(o) => {
          if (!o) setDeleteTarget(null);
        }}
        entity="applicant"
        name={deleteTarget?.name}
        details="Their evaluations and submissions will also be deleted."
        onConfirm={() => applicantsAPI.delete(deleteTarget!.id)}
        onDeleted={() => {
          toast(`Deleted ${deleteTarget?.name ?? 'applicant'}`, 'success');
          setDeleteTarget(null);
          fetchApplicants();
        }}
      />
    </AppLayout>
  );
}

export default function ApplicantsPage() {
  return (
    <Suspense fallback={null}>
      <ApplicantsPageContent />
    </Suspense>
  );
}
