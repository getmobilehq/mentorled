'use client';

import React, { useEffect, useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { AppLayout } from '@/components/layout/AppLayout';
import { useToast } from '@/components/ui/Toast';
import { ConfirmDelete } from '@/components/ui/ConfirmDelete';
import { teamsAPI, cohortsAPI, fellowsAPI } from '@/lib/api';
import type { Cohort, Fellow } from '@/types';
import { trackLabel, words } from '@/lib/labels';
import {
  AnimatedIcon,
  Badge,
  Button,
  DataTable,
  EmptyState,
  Icon,
  IconButton,
  Metric,
  PageHeader,
  Section,
  Select,
  StatusBadge,
  SubmissionLink,
  TextField,
} from '@/components/mentorled';

interface TeamData {
  id: string;
  cohort_id: string;
  name: string;
  brief_title?: string | null;
  brief_description?: string | null;
  mentor_name?: string | null;
  mentor_id?: string | null;
  slack_channel?: string | null;
  github_repo?: string | null;
  status: string;
  member_count: number;
  sprint_count: number;
  created_at: string;
}

interface TeamDetail extends TeamData {
  members: Array<{
    id: string;
    name: string;
    email?: string;
    role: string;
    status: string;
  }>;
}

interface MentorOption {
  id: string;
  name: string;
  email: string;
  stack: string;
}

/** Team status in words; forming reads as pending. */
function TeamStatus({ status }: { status: string }) {
  return <StatusBadge status={status === 'forming' ? 'pending' : status} label={words(status)} />;
}

export default function TeamsPage() {
  const { toast, confirm } = useToast();
  const [teams, setTeams] = useState<TeamData[]>([]);
  const [cohorts, setCohorts] = useState<Cohort[]>([]);
  const [selectedCohortId, setSelectedCohortId] = useState<string>('');
  const [loading, setLoading] = useState(true);

  // Create/Edit modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState<TeamData | null>(null);
  const [saving, setSaving] = useState(false);
  const [mentors, setMentors] = useState<MentorOption[]>([]);
  const [form, setForm] = useState({
    name: '',
    brief_title: '',
    brief_description: '',
    mentor_id: '',
    slack_channel: '',
    github_repo: '',
    cohort_id: '',
  });

  // Delete confirmation
  const [deletingTeam, setDeletingTeam] = useState<TeamData | null>(null);

  // Detail modal
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [teamDetail, setTeamDetail] = useState<TeamDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // Assign fellow
  const [allFellows, setAllFellows] = useState<Fellow[]>([]);
  const [assignFellowId, setAssignFellowId] = useState('');
  const [assigning, setAssigning] = useState(false);

  useEffect(() => {
    fetchCohorts();
  }, []);

  useEffect(() => {
    fetchTeams();
  }, [selectedCohortId]);

  const fetchCohorts = async () => {
    try {
      const res = await cohortsAPI.list();
      setCohorts(res.data);
      if (res.data.length > 0) setSelectedCohortId(res.data[0].id);
    } catch (error) {
      console.error('Error fetching cohorts:', error);
    }
  };

  const fetchTeams = async () => {
    setLoading(true);
    try {
      const res = await teamsAPI.list(selectedCohortId || undefined);
      setTeams(res.data);
    } catch (error) {
      console.error('Error fetching teams:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMentors = async () => {
    try {
      const res = await teamsAPI.getMentors();
      setMentors(res.data);
    } catch (error) {
      console.error('Error fetching mentors:', error);
    }
  };

  const handleOpenCreate = () => {
    setEditingTeam(null);
    setForm({
      name: '', brief_title: '', brief_description: '',
      mentor_id: '', slack_channel: '', github_repo: '',
      cohort_id: selectedCohortId,
    });
    fetchMentors();
    setModalOpen(true);
  };

  const handleOpenEdit = (team: TeamData) => {
    setEditingTeam(team);
    setForm({
      name: team.name,
      brief_title: team.brief_title || '',
      brief_description: team.brief_description || '',
      mentor_id: team.mentor_id || '',
      slack_channel: team.slack_channel || '',
      github_repo: team.github_repo || '',
      cohort_id: team.cohort_id,
    });
    fetchMentors();
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.name) return;
    setSaving(true);
    try {
      if (editingTeam) {
        await teamsAPI.update(editingTeam.id, {
          name: form.name,
          brief_title: form.brief_title || null,
          brief_description: form.brief_description || null,
          mentor_id: form.mentor_id || null,
          slack_channel: form.slack_channel || null,
          github_repo: form.github_repo || null,
        });
      } else {
        await teamsAPI.create({
          cohort_id: form.cohort_id || selectedCohortId,
          name: form.name,
          brief_title: form.brief_title || null,
          brief_description: form.brief_description || null,
          mentor_id: form.mentor_id || null,
          slack_channel: form.slack_channel || null,
          github_repo: form.github_repo || null,
        });
      }
      setModalOpen(false);
      await fetchTeams();
    } catch (error) {
      console.error('Error saving team:', error);
      toast('Failed to save team.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleViewTeam = async (team: TeamData) => {
    setDetailModalOpen(true);
    setLoadingDetail(true);
    setAssignFellowId('');
    try {
      const [teamRes, fellowsRes] = await Promise.all([
        teamsAPI.get(team.id),
        fellowsAPI.list(team.cohort_id),
      ]);
      setTeamDetail(teamRes.data);
      setAllFellows(fellowsRes.data);
    } catch (error) {
      console.error('Error fetching team detail:', error);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleAssignFellow = async () => {
    if (!assignFellowId || !teamDetail) return;
    setAssigning(true);
    try {
      await teamsAPI.assignFellow(teamDetail.id, assignFellowId);
      // Refresh detail
      const teamRes = await teamsAPI.get(teamDetail.id);
      setTeamDetail(teamRes.data);
      setAssignFellowId('');
      await fetchTeams();
    } catch (error) {
      console.error('Error assigning fellow:', error);
      toast('Failed to assign fellow.', 'error');
    } finally {
      setAssigning(false);
    }
  };

  const handleRemoveFellow = async (fellowId: string) => {
    if (!teamDetail) return;
    confirm('Remove this fellow from the team?', async () => {
      try {
        await teamsAPI.removeFellow(teamDetail.id, fellowId);
        const teamRes = await teamsAPI.get(teamDetail.id);
        setTeamDetail(teamRes.data);
        await fetchTeams();
      } catch (error) {
        console.error('Error removing fellow:', error);
      }
    });
  };

  // Unassigned fellows (not on any team in this team's detail)
  const unassignedFellows = allFellows.filter(
    f => !f.team_id || f.team_id === null
  );

  // Stats
  const totalMembers = teams.reduce((sum, t) => sum + t.member_count, 0);
  const activeTeams = teams.filter(t => t.status === 'active').length;

  if (loading && teams.length === 0) {
    return (
      <AppLayout>
        <PageSkeleton />
      </AppLayout>
    );
  }

  const selectedCohort = cohorts.find(c => c.id === selectedCohortId);

  return (
    <AppLayout>
      <PageHeader
        title="Teams"
        description="Form the product teams for a cohort, give each a brief and a mentor, and assign its fellows."
        meta={selectedCohort ? selectedCohort.name : undefined}
        actions={
          <div className="flex flex-wrap items-end gap-3">
            <Select
              label="Cohort"
              value={selectedCohortId}
              onChange={(e) => setSelectedCohortId(e.target.value)}
            >
              {cohorts.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
            <Button iconLeft="plus" onClick={handleOpenCreate}>Create Team</Button>
          </div>
        }
      />

      {teams.length > 0 && (
        <div className="ml-grid" style={{ ['--min' as string]: '200px' }}>
          <Metric label="Teams" value={teams.length} note={`${activeTeams} active`} />
          <Metric label="Fellows on teams" value={totalMembers} />
          <Metric label="Sprints" value={teams.reduce((sum, t) => sum + t.sprint_count, 0)} note="Across every team in this cohort" />
        </div>
      )}

      {/* Team Cards */}
      {teams.length === 0 ? (
        <Section>
          <EmptyState
            icon="users"
            title="No teams yet"
            action={<Button variant="secondary" iconLeft="plus" onClick={handleOpenCreate}>Create Team</Button>}
          >
            {selectedCohort ? `${selectedCohort.name} has no teams. Create one, then assign fellows to it.` : 'Create a team to get started.'}
          </EmptyState>
        </Section>
      ) : (
        <div className="ml-grid" style={{ ['--min' as string]: '300px' }}>
          {teams.map((team) => (
            <article
              key={team.id}
              role="button"
              tabIndex={0}
              aria-label={`Open ${team.name}`}
              className="ml-card app-card is-clickable flex flex-col gap-4"
              onClick={() => handleViewTeam(team)}
              onKeyDown={(e) => {
                if (e.target !== e.currentTarget) return;
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleViewTeam(team); }
              }}
            >
              <header className="flex items-start justify-between gap-3">
                <div style={{ minWidth: 0 }}>
                  <h3 className="ml-card__title">{team.name}</h3>
                  {team.brief_title && (
                    <p className="text-sm" style={{ margin: '2px 0 0', color: 'var(--fg2)' }}>{team.brief_title}</p>
                  )}
                </div>
                <TeamStatus status={team.status} />
              </header>

              {team.brief_description && (
                <p className="ml-card__text line-clamp-2" style={{ margin: 0 }}>{team.brief_description}</p>
              )}

              <div className="ml-cell-row text-sm" style={{ color: 'var(--fg2)' }}>
                <span><b className="ml-num" style={{ color: 'var(--fg1)' }}>{team.member_count}</b> {team.member_count === 1 ? 'member' : 'members'}</span>
                <span aria-hidden="true">·</span>
                <span><b className="ml-num" style={{ color: 'var(--fg1)' }}>{team.sprint_count}</b> {team.sprint_count === 1 ? 'sprint' : 'sprints'}</span>
              </div>

              <div className="ml-tags">
                <Badge tone="neutral">
                  <Icon name="user" size={14} /> {team.mentor_name || 'No mentor'}
                </Badge>
                {team.slack_channel && (
                  <Badge tone="neutral" mono>
                    <Icon name="message" size={14} /> {team.slack_channel}
                  </Badge>
                )}
                {team.github_repo && (
                  <Badge tone="neutral">
                    <Icon name="code" size={14} /> Repository
                  </Badge>
                )}
              </div>

              <footer className="mt-auto flex items-center justify-end gap-1" style={{ borderTop: '1px solid var(--border-soft)', paddingTop: 'var(--space-3)' }}>
                <IconButton
                  icon="pen"
                  size="sm"
                  label={`Edit ${team.name}`}
                  onClick={(e) => { e.stopPropagation(); handleOpenEdit(team); }}
                  onKeyDown={(e) => e.stopPropagation()}
                />
                <IconButton
                  icon="trash"
                  size="sm"
                  label={`Delete ${team.name}`}
                  onClick={(e) => { e.stopPropagation(); setDeletingTeam(team); }}
                  onKeyDown={(e) => e.stopPropagation()}
                />
              </footer>
            </article>
          ))}
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDelete
        open={!!deletingTeam}
        onOpenChange={(o) => { if (!o) setDeletingTeam(null); }}
        entity="team"
        name={deletingTeam?.name}
        details={
          deletingTeam
            ? `Its ${deletingTeam.member_count} fellow${deletingTeam.member_count === 1 ? '' : 's'} will be unassigned (not deleted). The team's ${deletingTeam.sprint_count} sprint${deletingTeam.sprint_count === 1 ? '' : 's'} and their meetings will be deleted.`
            : undefined
        }
        onConfirm={() => teamsAPI.delete(deletingTeam!.id)}
        onDeleted={() => {
          toast(`Team "${deletingTeam?.name}" deleted.`, 'success');
          setDeletingTeam(null);
          fetchTeams();
        }}
      />

      {/* Create/Edit Modal */}
      <Modal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={editingTeam ? 'Edit Team' : 'Create Team'}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} loading={saving} disabled={!form.name}>
              {editingTeam ? 'Save Changes' : 'Create Team'}
            </Button>
          </>
        }
      >
        <div className="ml-stack" style={{ gap: 'var(--space-4)' }}>
          <TextField
            label="Team name"
            required
            value={form.name}
            onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
            placeholder="For example, Team Alpha"
          />

          <div className="ml-grid" style={{ ['--min' as string]: '220px' }}>
            <TextField
              label="Brief title"
              value={form.brief_title}
              onChange={(e) => setForm(prev => ({ ...prev, brief_title: e.target.value }))}
              placeholder="Project title"
            />
            <Select
              label="Mentor"
              value={form.mentor_id}
              onChange={(e) => setForm(prev => ({ ...prev, mentor_id: e.target.value }))}
            >
              <option value="">No mentor assigned</option>
              {mentors.map(m => (
                <option key={m.id} value={m.id}>{m.name} ({m.stack})</option>
              ))}
            </Select>
          </div>

          <div className="ml-field">
            <label className="ml-field__label" htmlFor="team-brief-description">Brief description</label>
            <textarea
              id="team-brief-description"
              className="ml-input"
              rows={3}
              value={form.brief_description}
              onChange={(e) => setForm(prev => ({ ...prev, brief_description: e.target.value }))}
              placeholder="What is this team working on?"
            />
          </div>

          <div className="ml-grid" style={{ ['--min' as string]: '220px' }}>
            <TextField
              label="Slack channel"
              value={form.slack_channel}
              onChange={(e) => setForm(prev => ({ ...prev, slack_channel: e.target.value }))}
              placeholder="#team-alpha"
            />
            <TextField
              label="GitHub repository"
              type="url"
              value={form.github_repo}
              onChange={(e) => setForm(prev => ({ ...prev, github_repo: e.target.value }))}
              placeholder="https://github.com/org/repo"
            />
          </div>

          {!editingTeam && (
            <Select
              label="Cohort"
              value={form.cohort_id}
              onChange={(e) => setForm(prev => ({ ...prev, cohort_id: e.target.value }))}
            >
              {cohorts.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
          )}
        </div>
      </Modal>

      {/* Team Detail Modal */}
      <Modal
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
        title={teamDetail ? teamDetail.name : 'Team'}
        size="lg"
        footer={<Button variant="secondary" onClick={() => setDetailModalOpen(false)}>Close</Button>}
      >
        {loadingDetail ? (
          <div className="flex items-center justify-center gap-2 py-8 text-sm" style={{ color: 'var(--fg3)' }}>
            <AnimatedIcon name="loader" size={18} label="Loading team" />
            Loading team
          </div>
        ) : teamDetail ? (
          <div className="ml-stack">
            {/* Overview */}
            <div className="ml-stack" style={{ gap: 'var(--space-3)' }}>
              <div className="flex items-start justify-between gap-3">
                <div style={{ minWidth: 0 }}>
                  {teamDetail.brief_title && <p className="text-sm" style={{ margin: 0, color: 'var(--fg1)', fontWeight: 500 }}>{teamDetail.brief_title}</p>}
                  {teamDetail.brief_description && (
                    <p className="text-sm" style={{ margin: '4px 0 0', color: 'var(--fg2)' }}>{teamDetail.brief_description}</p>
                  )}
                </div>
                <TeamStatus status={teamDetail.status} />
              </div>
              <div className="ml-tags">
                <Badge tone="neutral"><Icon name="user" size={14} /> {teamDetail.mentor_name ? `Mentor: ${teamDetail.mentor_name}` : 'No mentor'}</Badge>
                {teamDetail.slack_channel && <Badge tone="neutral" mono><Icon name="message" size={14} /> {teamDetail.slack_channel}</Badge>}
                <Badge tone="neutral" mono>{teamDetail.sprint_count} {teamDetail.sprint_count === 1 ? 'sprint' : 'sprints'}</Badge>
              </div>
              {teamDetail.github_repo && <SubmissionLink url={teamDetail.github_repo} title="Team repository" />}
            </div>

            {/* Members */}
            <Section title="Members" description={`${teamDetail.members.length} ${teamDetail.members.length === 1 ? 'fellow' : 'fellows'}`} flush={teamDetail.members.length > 0}>
              {teamDetail.members.length === 0 ? (
                <EmptyState icon="users" title="No members yet">
                  Assign fellows from this cohort below.
                </EmptyState>
              ) : (
                <DataTable
                  rows={teamDetail.members}
                  search={false}
                  pageSize={20}
                  columns={[
                    {
                      key: 'name',
                      label: 'Name',
                      sortable: true,
                      render: (m: TeamDetail['members'][number]) => (
                        <span className="ml-cell">
                          <b>{m.name}</b>
                          {m.email ? <small>{m.email}</small> : null}
                        </span>
                      ),
                    },
                    { key: 'role', label: 'Track', sortable: true, render: (m: TeamDetail['members'][number]) => trackLabel(m.role) },
                    { key: 'status', label: 'Status', sortable: true, render: (m: TeamDetail['members'][number]) => <StatusBadge status={m.status} label={words(m.status)} /> },
                    {
                      key: 'actions',
                      label: 'Actions',
                      actions: true,
                      align: 'right' as const,
                      export: false as const,
                      render: (m: TeamDetail['members'][number]) => (
                        <IconButton icon="minus" size="sm" label={`Remove ${m.name} from the team`} onClick={() => handleRemoveFellow(m.id)} />
                      ),
                    },
                  ]}
                />
              )}
            </Section>

            {/* Assign Fellow */}
            {unassignedFellows.length > 0 && (
              <Section title="Assign Fellow" description={`${unassignedFellows.length} ${unassignedFellows.length === 1 ? 'fellow in this cohort is' : 'fellows in this cohort are'} not on a team`}>
                <div className="flex flex-wrap items-end gap-2">
                  <div style={{ flex: 1, minWidth: 220 }}>
                    <Select
                      label="Fellow"
                      value={assignFellowId}
                      onChange={(e) => setAssignFellowId(e.target.value)}
                    >
                      <option value="">Select a fellow</option>
                      {unassignedFellows.map(f => (
                        <option key={f.id} value={f.id}>
                          {f.name} ({trackLabel(f.role)})
                        </option>
                      ))}
                    </Select>
                  </div>
                  <Button
                    variant="secondary"
                    iconLeft="plus"
                    disabled={!assignFellowId}
                    loading={assigning}
                    onClick={handleAssignFellow}
                  >
                    Assign
                  </Button>
                </div>
              </Section>
            )}
          </div>
        ) : null}
      </Modal>
    </AppLayout>
  );
}
