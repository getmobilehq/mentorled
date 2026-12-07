'use client';

import React, { useEffect, useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';
import { ConfirmDelete } from '@/components/ui/ConfirmDelete';
import { AppLayout } from '@/components/layout/AppLayout';
import { cohortsAPI, applicantsAPI, fellowsAPI } from '@/lib/api';
import { day, words } from '@/lib/labels';
import {
  AnimatedIcon,
  Banner,
  Button,
  EmptyState,
  Icon,
  IconButton,
  Metric,
  PageHeader,
  Section,
  StatusBadge,
  TextField,
  WeekTrack,
} from '@/components/mentorled';
import type { Cohort, Applicant, Fellow } from '@/types';

/** Cohort status → the StatusBadge state that carries its tone. The label is always the word. */
const STATUS_BADGE: Record<string, string> = {
  planning: 'draft',
  applications_open: 'screening',
  microship: 'microship',
  active: 'active',
  completed: 'completed',
};

const STATUS_TRANSITIONS: Record<string, { next: string; label: string; icon: string }> = {
  planning: { next: 'applications_open', label: 'Open Applications', icon: 'arrow-right' },
  applications_open: { next: 'microship', label: 'Start Microship', icon: 'arrow-right' },
  microship: { next: 'active', label: 'Activate Cohort', icon: 'arrow-right' },
  active: { next: 'completed', label: 'Complete Cohort', icon: 'arrow-right' },
};

const PROGRAMME_WEEKS = 12;

function cohortWeeks(c: Cohort) {
  const start = new Date(c.start_date + 'T00:00:00').getTime();
  const end = new Date(c.end_date + 'T00:00:00').getTime();
  const total = Math.max(1, Math.round((end - start) / (7 * 86400000))) || PROGRAMME_WEEKS;
  const current = Math.floor((Date.now() - start) / (7 * 86400000)) + 1;
  return { total, current: Math.max(1, Math.min(total, current)) };
}

const plural = (n: number, one: string, many = one + 's') => `${n.toLocaleString('en-GB')} ${n === 1 ? one : many}`;

export default function CohortsPage() {
  const { toast } = useToast();
  const [cohorts, setCohorts] = useState<Cohort[]>([]);
  const [loading, setLoading] = useState(true);
  const [applicantCounts, setApplicantCounts] = useState<Record<string, number>>({});
  const [fellowCounts, setFellowCounts] = useState<Record<string, number>>({});

  // Graduate modal
  const [graduateModalOpen, setGraduateModalOpen] = useState(false);
  const [graduatingCohort, setGraduatingCohort] = useState<Cohort | null>(null);
  const [graduating, setGraduating] = useState(false);
  const [graduateThresholds, setGraduateThresholds] = useState({
    distinction_threshold: 3.5,
    pass_threshold: 2.5,
  });
  const [graduateResult, setGraduateResult] = useState<any>(null);

  // Delete confirmation
  const [deletingCohort, setDeletingCohort] = useState<Cohort | null>(null);

  // Create/Edit modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCohort, setEditingCohort] = useState<Cohort | null>(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    start_date: '',
    end_date: '',
    target_size: 100,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [cohortsRes, applicantsRes, fellowsRes] = await Promise.all([
        cohortsAPI.list(),
        applicantsAPI.list(),
        fellowsAPI.list(),
      ]);
      setCohorts(cohortsRes.data);

      // Compute per-cohort counts
      const appCounts: Record<string, number> = {};
      (applicantsRes.data as Applicant[]).forEach(a => {
        appCounts[a.cohort_id] = (appCounts[a.cohort_id] || 0) + 1;
      });
      setApplicantCounts(appCounts);

      const felCounts: Record<string, number> = {};
      (fellowsRes.data as Fellow[]).forEach(f => {
        felCounts[f.cohort_id] = (felCounts[f.cohort_id] || 0) + 1;
      });
      setFellowCounts(felCounts);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({ name: '', start_date: '', end_date: '', target_size: 100 });
    setEditingCohort(null);
  };

  const handleEdit = (cohort: Cohort) => {
    setEditingCohort(cohort);
    setFormData({
      name: cohort.name,
      start_date: cohort.start_date,
      end_date: cohort.end_date,
      target_size: cohort.target_size || 100,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingCohort) {
        await cohortsAPI.update(editingCohort.id, formData);
      } else {
        await cohortsAPI.create(formData);
      }
      setModalOpen(false);
      resetForm();
      await fetchData();
    } catch (error: any) {
      const detail = error.response?.data?.detail;
      toast(detail || 'Failed to save cohort.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (cohortId: string, newStatus: string) => {
    try {
      await cohortsAPI.updateStatus(cohortId, newStatus);
      await fetchData();
    } catch (error: any) {
      const detail = error.response?.data?.detail;
      toast(detail || 'Failed to update status.', 'error');
    }
  };

  const handleGraduate = async () => {
    if (!graduatingCohort) return;
    setGraduating(true);
    try {
      const res = await cohortsAPI.graduate(graduatingCohort.id, graduateThresholds);
      setGraduateResult(res.data);
      await fetchData();
    } catch (error: any) {
      const detail = error.response?.data?.detail;
      toast(detail || 'Failed to graduate cohort.', 'error');
    } finally {
      setGraduating(false);
    }
  };

  const openGraduate = (cohort: Cohort) => {
    setGraduatingCohort(cohort);
    setGraduateResult(null);
    setGraduateThresholds({ distinction_threshold: 3.5, pass_threshold: 2.5 });
    setGraduateModalOpen(true);
  };

  const stats = {
    total: cohorts.length,
    planning: cohorts.filter(c => c.status === 'planning').length,
    active: cohorts.filter(c => c.status === 'active' || c.status === 'applications_open' || c.status === 'microship').length,
    completed: cohorts.filter(c => c.status === 'completed').length,
  };

  const running = cohorts.filter(c => c.status === 'active');

  return (
    <AppLayout>
      {loading ? (
        <PageSkeleton />
      ) : (
        <>
          <PageHeader
            title="Cohorts"
            description="Plan each cohort, move it through its stages and graduate its fellows."
            actions={
              <Button variant="primary" iconLeft="plus" onClick={() => { resetForm(); setModalOpen(true); }}>
                Create Cohort
              </Button>
            }
          />

          {/* Headline numbers */}
          {cohorts.length > 0 && (
            <div className="ml-grid" style={{ ['--min' as string]: '200px' }}>
              <Metric label="Cohorts" value={stats.total} note="Across every stage" />
              {stats.planning > 0 && <Metric label="Planning" value={stats.planning} note="Not yet open to applicants" />}
              <Metric label="In progress" value={stats.active} note="Applications open, microship or active" />
              <Metric label="Completed" value={stats.completed} note="Graduated cohorts" />
            </div>
          )}

          {/* Where each running cohort is in its weeks */}
          {running.length > 0 && (
            <Section title="Running cohorts" description="Where each active cohort is in its programme weeks">
              <div className="ml-stack">
                {running.map(c => {
                  const w = cohortWeeks(c);
                  return (
                    <div key={c.id} className="ml-stack" style={{ gap: 8 }}>
                      <div className="ml-cell-row" style={{ justifyContent: 'space-between' }}>
                        <span className="ml-cell">
                          <b>{c.name}</b>
                          <small>
                            Week <span className="ml-num">{w.current}</span> of <span className="ml-num">{w.total}</span> · {plural(fellowCounts[c.id] || 0, 'fellow')}
                          </small>
                        </span>
                        <Button size="sm" variant="secondary" iconLeft="flag" onClick={() => openGraduate(c)}>
                          Graduate
                        </Button>
                      </div>
                      <WeekTrack
                        weeks={Array.from({ length: w.total }, () => ({}))}
                        current={w.current}
                        label={`${c.name} programme weeks`}
                      />
                    </div>
                  );
                })}
              </div>
            </Section>
          )}

          {/* Cohort Cards */}
          {cohorts.length === 0 ? (
            <Section>
              <EmptyState
                icon="calendar"
                title="No cohorts yet"
                action={
                  <Button variant="secondary" iconLeft="plus" onClick={() => { resetForm(); setModalOpen(true); }}>
                    Create Cohort
                  </Button>
                }
              >
                Create a cohort to open applications and start screening.
              </EmptyState>
            </Section>
          ) : (
            <div className="ml-grid" style={{ ['--min' as string]: '300px' }}>
              {cohorts.map(cohort => {
                const transition = STATUS_TRANSITIONS[cohort.status];
                const appCount = applicantCounts[cohort.id] || 0;
                const felCount = fellowCounts[cohort.id] || 0;

                return (
                  <Section
                    key={cohort.id}
                    title={cohort.name}
                    description={
                      <StatusBadge status={STATUS_BADGE[cohort.status] || cohort.status} label={words(cohort.status)} />
                    }
                    action={
                      <div className="ml-cell-row">
                        <IconButton icon="pen" label={`Edit ${cohort.name}`} size="sm" onClick={() => handleEdit(cohort)} />
                        <IconButton
                          icon="trash"
                          label={`Delete ${cohort.name}`}
                          size="sm"
                          onClick={(e) => { e.stopPropagation(); setDeletingCohort(cohort); }}
                        />
                      </div>
                    }
                  >
                    <div className="ml-stack" style={{ gap: 12 }}>
                      <div className="space-y-2 text-sm text-fg2">
                        <div className="flex items-center gap-2">
                          <Icon name="calendar" size={16} />
                          <span className="ml-num">
                            {day(cohort.start_date + 'T00:00:00')} to {day(cohort.end_date + 'T00:00:00')}
                          </span>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="flex items-center gap-2">
                            <Icon name="users" size={16} />
                            {plural(appCount, 'applicant')}
                          </span>
                          <span className="flex items-center gap-2">
                            <Icon name="user" size={16} />
                            {plural(felCount, 'fellow')}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Icon name="target" size={16} />
                          <span>Target size <span className="ml-num">{cohort.target_size}</span></span>
                        </div>
                      </div>

                      {(transition || cohort.status === 'active') && (
                        <div className="flex gap-2 border-t border-line pt-3">
                          {cohort.status === 'active' && (
                            <Button size="sm" variant="secondary" iconLeft="flag" onClick={() => openGraduate(cohort)}>
                              Graduate
                            </Button>
                          )}
                          {transition && cohort.status !== 'active' && (
                            <Button
                              size="sm"
                              variant="secondary"
                              iconRight={transition.icon}
                              className="app-cta"
                              onClick={() => handleStatusChange(cohort.id, transition.next)}
                            >
                              {transition.label}
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  </Section>
                );
              })}
            </div>
          )}

          {/* Graduate Modal */}
          <Modal
            open={graduateModalOpen}
            onOpenChange={setGraduateModalOpen}
            title={graduatingCohort ? `Graduate ${graduatingCohort.name}` : 'Graduate Cohort'}
            description={graduateResult ? undefined : 'Grade every active fellow by final score and mark the cohort completed.'}
            footer={
              graduateResult ? (
                <Button variant="primary" onClick={() => setGraduateModalOpen(false)}>Done</Button>
              ) : (
                <>
                  <Button variant="ghost" onClick={() => setGraduateModalOpen(false)}>Cancel</Button>
                  <Button variant="primary" onClick={handleGraduate} disabled={graduating} loading={graduating}>
                    Graduate Cohort
                  </Button>
                </>
              )
            }
          >
            {graduatingCohort && (
              graduateResult ? (
                <div className="ml-stack">
                  <Banner tone="success" title={<span className="flex items-center gap-2"><AnimatedIcon name="check" size={16} label="Done" />{graduateResult.message}</span>} />
                  <div className="ml-grid" style={{ ['--min' as string]: '140px' }}>
                    <Metric label="Graduated" value={graduateResult.graduated} />
                    <Metric label="With distinction" value={graduateResult.graduated_with_distinction} />
                    <Metric label="Did not graduate" value={graduateResult.did_not_graduate} />
                  </div>
                </div>
              ) : (
                <div className="ml-stack">
                  <div className="ml-grid" style={{ ['--min' as string]: '180px' }}>
                    <TextField
                      label="Distinction threshold"
                      type="number"
                      step="0.1"
                      min="0"
                      max="5"
                      value={graduateThresholds.distinction_threshold}
                      onChange={(e) => setGraduateThresholds(prev => ({ ...prev, distinction_threshold: parseFloat(e.target.value) || 0 }))}
                      help="A final score at or above this graduates with distinction"
                    />
                    <TextField
                      label="Pass threshold"
                      type="number"
                      step="0.1"
                      min="0"
                      max="5"
                      value={graduateThresholds.pass_threshold}
                      onChange={(e) => setGraduateThresholds(prev => ({ ...prev, pass_threshold: parseFloat(e.target.value) || 0 }))}
                      help="A final score at or above this graduates"
                    />
                  </div>
                  <Banner tone="warning" title="This cannot be undone">
                    Fellows with a final score below the pass threshold will be marked as did not graduate.
                  </Banner>
                </div>
              )
            )}
          </Modal>

          {/* Delete Confirmation */}
          <ConfirmDelete
            open={!!deletingCohort}
            onOpenChange={(o) => { if (!o) setDeletingCohort(null); }}
            entity="cohort"
            name={deletingCohort?.name}
            details="Only empty cohorts can be deleted. If it still has applicants, fellows or teams, remove or move them first."
            onConfirm={() => cohortsAPI.delete(deletingCohort!.id)}
            onDeleted={() => {
              toast(`Cohort "${deletingCohort?.name}" deleted.`, 'success');
              setDeletingCohort(null);
              fetchData();
            }}
          />

          {/* Create/Edit Modal */}
          <Modal
            open={modalOpen}
            onOpenChange={(open) => { setModalOpen(open); if (!open) resetForm(); }}
            title={editingCohort ? 'Edit Cohort' : 'Create Cohort'}
            footer={
              <>
                <Button type="button" variant="ghost" onClick={() => { setModalOpen(false); resetForm(); }}>
                  Cancel
                </Button>
                <Button type="submit" form="cohort-form" variant="primary" disabled={saving} loading={saving}>
                  {editingCohort ? 'Save Changes' : 'Create Cohort'}
                </Button>
              </>
            }
          >
            <form id="cohort-form" onSubmit={handleSave} className="ml-stack">
              <TextField
                label="Name"
                type="text"
                required
                value={formData.name}
                onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="For example, Cohort 5 · Q1 2026"
              />

              <div className="ml-grid" style={{ ['--min' as string]: '180px' }}>
                <TextField
                  label="Start date"
                  type="date"
                  required
                  value={formData.start_date}
                  onChange={e => setFormData(prev => ({ ...prev, start_date: e.target.value }))}
                />
                <TextField
                  label="End date"
                  type="date"
                  required
                  value={formData.end_date}
                  onChange={e => setFormData(prev => ({ ...prev, end_date: e.target.value }))}
                />
              </div>

              <TextField
                label="Target size"
                type="number"
                min={1}
                max={1000}
                value={formData.target_size}
                onChange={e => setFormData(prev => ({ ...prev, target_size: parseInt(e.target.value) || 100 }))}
              />
            </form>
          </Modal>
        </>
      )}
    </AppLayout>
  );
}
