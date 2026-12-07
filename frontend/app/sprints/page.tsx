'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { Modal } from '@/components/ui/Modal';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { AppLayout } from '@/components/layout/AppLayout';
import { useToast } from '@/components/ui/Toast';
import {
  teamsAPI, sprintsAPI, meetingsAPI, attendanceAPI, retrospectivesAPI, cohortsAPI, fellowsAPI, aiAPI,
} from '@/lib/api';
import type {
  Team, Sprint, SprintObjective, Meeting, Retrospective,
  TeamAttendanceSummary, Cohort, Fellow,
  ObjectiveStatus, EvidenceType,
} from '@/types';
import { trackLabel, words } from '@/lib/labels';
import {
  AnimatedIcon,
  Agenda,
  Avatar,
  AvatarGroup,
  Badge,
  Banner,
  BarChart,
  BarList,
  Button,
  DataTable,
  DonutChart,
  EmptyState,
  Icon,
  IconButton,
  LineChart,
  Metric,
  PageHeader,
  ProgressBar,
  Section,
  Select,
  SprintCard,
  SprintHeader,
  SprintSteps,
  StatusBadge,
  SubmissionLink,
  Tabs,
  TextField,
} from '@/components/mentorled';

type Tone = 'success' | 'info' | 'warning' | 'danger' | 'neutral';

const OBJECTIVE_STATUS_LABELS: Record<string, string> = {
  not_started: 'Not started',
  in_progress: 'In progress',
  done: 'Done',
  not_done: 'Not done',
};

const OBJECTIVE_TONE: Record<string, Tone> = {
  not_started: 'neutral',
  in_progress: 'info',
  done: 'success',
  not_done: 'danger',
};

const MEETING_TYPE_LABELS: Record<string, string> = {
  sprint_planning: 'Sprint Planning',
  standup: 'Standup',
  sprint_review: 'Sprint Review',
  sprint_retrospective: 'Sprint Retrospective',
};

const ATTENDANCE_TONE: Record<string, Tone> = {
  present: 'success',
  late: 'warning',
  very_late: 'danger',
  absent: 'danger',
  approved_absence: 'info',
};

const EVIDENCE_LABEL: Record<string, string> = {
  github: 'GitHub',
  figma: 'Figma',
  deployment: 'Deployment',
  video: 'Video',
  document: 'Document',
};

const pad2 = (n: number) => String(n).padStart(2, '0');

/** Sprint status as a StatusBadge: pending reads as upcoming. */
function SprintStatus({ status }: { status: string }) {
  return <StatusBadge status={status === 'pending' ? 'upcoming' : status} label={words(status)} />;
}

function MeetingStatus({ meeting }: { meeting: { status: string; is_locked?: boolean } }) {
  if (meeting.is_locked && meeting.status === 'scheduled') return <Badge tone="neutral" dot>Locked</Badge>;
  const tone: Tone = meeting.status === 'completed' ? 'neutral' : meeting.status === 'active' ? 'success' : meeting.status === 'unlocked' ? 'info' : 'neutral';
  return <Badge tone={tone} dot>{words(meeting.status)}</Badge>;
}

/** An outbound link styled as a link button. */
function ExtLink({ href, children, onClick }: { href: string; children: React.ReactNode; onClick?: React.MouseEventHandler<HTMLAnchorElement> }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="ml-btn ml-btn--link ml-btn--sm" onClick={onClick}>
      <span>{children}</span>
      <Icon name="external" size={16} />
    </a>
  );
}

function Loading({ label }: { label: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-8 text-sm" style={{ color: 'var(--fg3)' }}>
      <AnimatedIcon name="loader" size={18} label={label} />
      {label}
    </div>
  );
}

function ListBlock({ title, items }: { title: string; items?: string[] }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="ml-eval__block">
      <h4>{title}</h4>
      <ul className="space-y-1 text-sm" style={{ color: 'var(--fg2)', paddingLeft: 18, listStyle: 'disc', margin: 0 }}>
        {items.map((item, i) => <li key={i}>{item}</li>)}
      </ul>
    </div>
  );
}

type RetroField = 'what_worked' | 'what_didnt_work' | 'what_to_improve';
const RETRO_COLUMNS: Array<{ field: RetroField; title: string; description: string; placeholder: string }> = [
  { field: 'what_worked', title: 'What Worked', description: 'Keep doing these', placeholder: 'Something that went well' },
  { field: 'what_didnt_work', title: "What Didn't Work", description: 'Stop or change these', placeholder: 'Something that needs to change' },
  { field: 'what_to_improve', title: 'What to Improve', description: 'Try these next sprint', placeholder: 'An improvement to try' },
];

export default function SprintBoardPage() {
  const { toast } = useToast();

  // Data state
  const [cohorts, setCohorts] = useState<Cohort[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [sprints, setSprints] = useState<Sprint[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedCohortId, setSelectedCohortId] = useState<string>('');
  const [selectedTeamId, setSelectedTeamId] = useState<string>('');
  const [selectedSprintId, setSelectedSprintId] = useState<string>('');

  // Team fellows
  const [teamFellows, setTeamFellows] = useState<Fellow[]>([]);

  // Sprint detail data
  const [objectives, setObjectives] = useState<SprintObjective[]>([]);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [attendanceSummary, setAttendanceSummary] = useState<TeamAttendanceSummary | null>(null);
  const [retrospective, setRetrospective] = useState<Retrospective | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // Upcoming meetings
  const [upcomingMeetings, setUpcomingMeetings] = useState<Meeting[]>([]);
  const [joiningMeeting, setJoiningMeeting] = useState<string | null>(null);
  const [joinResult, setJoinResult] = useState<{ meetingId: string; link: string; status: string } | null>(null);

  // Generate sprints
  const [generating, setGenerating] = useState(false);

  // Absence approval
  const [approvingAbsence, setApprovingAbsence] = useState<string | null>(null);

  // Meeting detail modal
  const [meetingDetailOpen, setMeetingDetailOpen] = useState(false);
  const [meetingDetail, setMeetingDetail] = useState<any>(null);
  const [loadingMeetingDetail, setLoadingMeetingDetail] = useState(false);

  // Tabs
  const [activeTab, setActiveTab] = useState('objectives');

  // Objective modal
  const [objectiveModalOpen, setObjectiveModalOpen] = useState(false);
  const [editingObjective, setEditingObjective] = useState<SprintObjective | null>(null);
  const [objectiveForm, setObjectiveForm] = useState({
    description: '',
    owner_role: '',
    status: 'not_started' as ObjectiveStatus,
    evidence_url: '',
    evidence_type: '' as EvidenceType | '',
  });
  const [savingObjective, setSavingObjective] = useState(false);

  // Retrospective form
  const [retroForm, setRetroForm] = useState({
    what_worked: [''],
    what_didnt_work: [''],
    what_to_improve: [''],
    team_mood: '' as string,
    sprint_rating: 7,
  });
  const [savingRetro, setSavingRetro] = useState(false);

  // Meeting summary / retrospective insights
  const [summarizingMeeting, setSummarizingMeeting] = useState<string | null>(null);
  const [meetingSummary, setMeetingSummary] = useState<any>(null);
  const [generatingInsights, setGeneratingInsights] = useState(false);
  const [retroInsights, setRetroInsights] = useState<any>(null);

  // Sprint goal edit
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalText, setGoalText] = useState('');
  const [savingGoal, setSavingGoal] = useState(false);

  // Load cohorts and teams on mount
  useEffect(() => {
    fetchInitialData();
  }, []);

  // Reload teams when cohort changes
  useEffect(() => {
    fetchTeams();
  }, [selectedCohortId]);

  // Reload sprints, fellows, and upcoming meetings when team changes
  useEffect(() => {
    if (selectedTeamId) {
      fetchSprints();
      fetchTeamFellows();
      fetchUpcomingMeetings();
    } else {
      setSprints([]);
      setSelectedSprintId('');
      setTeamFellows([]);
      setUpcomingMeetings([]);
    }
  }, [selectedTeamId]);

  // Load sprint detail when selected sprint changes
  useEffect(() => {
    if (selectedSprintId) {
      fetchSprintDetail();
    } else {
      setObjectives([]);
      setMeetings([]);
      setAttendanceSummary(null);
      setRetrospective(null);
    }
  }, [selectedSprintId]);

  const fetchInitialData = async () => {
    try {
      const [cohortsRes, teamsRes] = await Promise.all([
        cohortsAPI.list(),
        teamsAPI.list(),
      ]);
      setCohorts(cohortsRes.data);
      setTeams(teamsRes.data);

      // Auto-select first team if available
      if (teamsRes.data.length > 0) {
        setSelectedTeamId(teamsRes.data[0].id);
      }
    } catch (error) {
      console.error('Error fetching initial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTeams = async () => {
    try {
      const res = await teamsAPI.list(selectedCohortId || undefined);
      setTeams(res.data);
      if (res.data.length > 0 && !res.data.find((t: Team) => t.id === selectedTeamId)) {
        setSelectedTeamId(res.data[0].id);
      } else if (res.data.length === 0) {
        setSelectedTeamId('');
      }
    } catch (error) {
      console.error('Error fetching teams:', error);
    }
  };

  const fetchTeamFellows = async () => {
    try {
      const res = await fellowsAPI.list();
      setTeamFellows(res.data.filter((f: Fellow) => f.team_id === selectedTeamId));
    } catch (error) {
      console.error('Error fetching fellows:', error);
    }
  };

  const fetchUpcomingMeetings = async () => {
    try {
      const res = await meetingsAPI.upcoming(selectedTeamId, 7);
      setUpcomingMeetings(res.data);
    } catch (error) {
      console.error('Error fetching upcoming meetings:', error);
      setUpcomingMeetings([]);
    }
  };

  const handleJoinMeeting = async (meetingId: string, fellowId: string) => {
    setJoiningMeeting(meetingId);
    setJoinResult(null);
    try {
      const res = await meetingsAPI.join(meetingId, fellowId);
      setJoinResult({
        meetingId,
        link: res.data.meeting_link,
        status: res.data.status,
      });
      // Refresh upcoming meetings to show updated status
      await fetchUpcomingMeetings();
    } catch (error: any) {
      toast(error.response?.data?.detail || 'Failed to join meeting', 'error');
    } finally {
      setJoiningMeeting(null);
    }
  };

  const handleGenerateSprints = async () => {
    if (!selectedTeamId) return;
    setGenerating(true);
    try {
      await sprintsAPI.generate(selectedTeamId);
      await fetchSprints();
    } catch (error: any) {
      toast(error.response?.data?.detail || 'Failed to generate sprints', 'error');
    } finally {
      setGenerating(false);
    }
  };

  const fetchSprints = async () => {
    try {
      const res = await sprintsAPI.list(selectedTeamId);
      setSprints(res.data);

      // Auto-select active sprint, or first sprint
      const active = res.data.find((s: Sprint) => s.status === 'active');
      const first = res.data[0];
      setSelectedSprintId(active?.id || first?.id || '');
    } catch (error) {
      console.error('Error fetching sprints:', error);
    }
  };

  const fetchSprintDetail = async () => {
    setLoadingDetail(true);
    try {
      const [objRes, meetRes] = await Promise.all([
        sprintsAPI.getObjectives(selectedSprintId),
        meetingsAPI.list(selectedTeamId, selectedSprintId),
      ]);
      setObjectives(objRes.data);
      setMeetings(meetRes.data);

      // Fetch attendance summary for team
      try {
        const attRes = await attendanceAPI.getTeamSummary(selectedTeamId);
        setAttendanceSummary(attRes.data);
      } catch {
        setAttendanceSummary(null);
      }

      // Fetch retrospective (only if sprint is completed)
      const sprint = sprints.find(s => s.id === selectedSprintId);
      if (sprint?.status === 'completed') {
        try {
          const retroRes = await retrospectivesAPI.getForSprint(selectedSprintId);
          setRetrospective(retroRes.data);
        } catch {
          setRetrospective(null);
        }
      } else {
        setRetrospective(null);
      }
    } catch (error) {
      console.error('Error fetching sprint detail:', error);
    } finally {
      setLoadingDetail(false);
    }
  };

  // Selected sprint
  const selectedSprint = useMemo(
    () => sprints.find(s => s.id === selectedSprintId) || null,
    [sprints, selectedSprintId]
  );

  const selectedTeam = useMemo(
    () => teams.find(t => t.id === selectedTeamId) || null,
    [teams, selectedTeamId]
  );

  // Sprint status progression
  const handleSprintStatus = async (sprintId: string, newStatus: string) => {
    try {
      await sprintsAPI.updateStatus(sprintId, newStatus);
      await fetchSprints();
    } catch (error: any) {
      toast(error.response?.data?.detail || 'Failed to update sprint status', 'error');
    }
  };

  // Sprint goal
  const handleSaveGoal = async () => {
    if (!selectedSprintId) return;
    setSavingGoal(true);
    try {
      await sprintsAPI.update(selectedSprintId, { goal: goalText || undefined });
      await fetchSprints();
      setEditingGoal(false);
    } catch (error: any) {
      toast(error.response?.data?.detail || 'Failed to save goal', 'error');
    } finally {
      setSavingGoal(false);
    }
  };

  // Objective CRUD
  const resetObjectiveForm = () => {
    setObjectiveForm({
      description: '', owner_role: '', status: 'not_started',
      evidence_url: '', evidence_type: '',
    });
    setEditingObjective(null);
  };

  const handleEditObjective = (obj: SprintObjective) => {
    setEditingObjective(obj);
    setObjectiveForm({
      description: obj.description,
      owner_role: obj.owner_role || '',
      status: obj.status,
      evidence_url: obj.evidence_url || '',
      evidence_type: (obj.evidence_type || '') as EvidenceType | '',
    });
    setObjectiveModalOpen(true);
  };

  const handleSaveObjective = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingObjective(true);
    try {
      if (editingObjective) {
        await sprintsAPI.updateObjective(editingObjective.id, {
          description: objectiveForm.description,
          status: objectiveForm.status,
          evidence_url: objectiveForm.evidence_url || undefined,
          evidence_type: objectiveForm.evidence_type || undefined,
        });
      } else {
        await sprintsAPI.createObjective({
          sprint_id: selectedSprintId,
          description: objectiveForm.description,
          owner_role: objectiveForm.owner_role || undefined,
        });
      }
      setObjectiveModalOpen(false);
      resetObjectiveForm();
      await fetchSprintDetail();
    } catch (error: any) {
      toast(error.response?.data?.detail || 'Failed to save objective', 'error');
    } finally {
      setSavingObjective(false);
    }
  };

  const handleDeleteObjective = async (id: string) => {
    if (!confirm('Delete this objective?')) return;
    try {
      await sprintsAPI.deleteObjective(id);
      await fetchSprintDetail();
    } catch (error: any) {
      toast(error.response?.data?.detail || 'Failed to delete objective', 'error');
    }
  };

  // Retrospective submission
  const handleSubmitRetro = async () => {
    if (!selectedSprintId) return;
    setSavingRetro(true);
    try {
      await retrospectivesAPI.submit({
        sprint_id: selectedSprintId,
        what_worked: retroForm.what_worked.filter(s => s.trim()),
        what_didnt_work: retroForm.what_didnt_work.filter(s => s.trim()),
        what_to_improve: retroForm.what_to_improve.filter(s => s.trim()),
        team_mood: retroForm.team_mood || undefined,
        sprint_rating: retroForm.sprint_rating,
      });
      await fetchSprintDetail();
      setRetroForm({
        what_worked: [''], what_didnt_work: [''], what_to_improve: [''],
        team_mood: '', sprint_rating: 7,
      });
    } catch (error: any) {
      toast(error.response?.data?.detail || 'Failed to submit retrospective', 'error');
    } finally {
      setSavingRetro(false);
    }
  };

  const updateRetroList = (field: RetroField, index: number, value: string) => {
    setRetroForm(prev => {
      const updated = [...prev[field]];
      updated[index] = value;
      return { ...prev, [field]: updated };
    });
  };

  const addRetroListItem = (field: RetroField) => {
    setRetroForm(prev => ({
      ...prev,
      [field]: [...prev[field], ''],
    }));
  };

  const removeRetroListItem = (field: RetroField, index: number) => {
    setRetroForm(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index),
    }));
  };

  // Approve absence
  const handleApproveAbsence = async (fellowId: string) => {
    // The approve endpoint needs a meeting_id, so we get the fellow's attendance records first.
    setApprovingAbsence(fellowId);
    try {
      const historyRes = await attendanceAPI.getFellowHistory(fellowId);
      const absentRecords = historyRes.data.filter(
        (r: any) => r.status === 'absent' && meetings.some((m: Meeting) => m.id === r.meeting_id)
      );
      if (absentRecords.length === 0) {
        toast('No absent meetings found for this fellow in current sprint.', 'warning');
        return;
      }
      // Approve the most recent absent record
      await attendanceAPI.approveAbsence(absentRecords[0].meeting_id, fellowId);
      // Refresh attendance
      const attRes = await attendanceAPI.getTeamSummary(selectedTeamId);
      setAttendanceSummary(attRes.data);
    } catch (error) {
      console.error('Error approving absence:', error);
      toast('Failed to approve absence.', 'error');
    } finally {
      setApprovingAbsence(null);
    }
  };

  // Date helpers
  const formatDate = (dateStr: string) => {
    return new Date(dateStr + (dateStr.includes('T') ? '' : 'T00:00:00')).toLocaleDateString('en-GB', {
      day: 'numeric', month: 'short',
    });
  };

  const formatTime = (dateStr: string) =>
    new Date(dateStr).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

  const formatDateTime = (dateStr: string) => `${formatDate(dateStr)}, ${formatTime(dateStr)}`;

  const handleViewMeeting = async (meetingId: string) => {
    setMeetingDetailOpen(true);
    setLoadingMeetingDetail(true);
    try {
      const res = await meetingsAPI.get(meetingId);
      setMeetingDetail(res.data);
    } catch (error) {
      console.error('Error fetching meeting detail:', error);
    } finally {
      setLoadingMeetingDetail(false);
    }
  };

  const handleAISummarize = async (meetingId: string) => {
    setSummarizingMeeting(meetingId);
    try {
      const res = await aiAPI.summarizeMeeting(meetingId);
      setMeetingSummary({ meetingId, ...res.data });
      toast('Meeting summary is ready.', 'success');
    } catch (err: any) {
      toast(err.response?.data?.detail || 'Failed to summarize the meeting.', 'error');
    } finally {
      setSummarizingMeeting(null);
    }
  };

  const handleGenerateInsights = async () => {
    if (!retrospective) return;
    setGeneratingInsights(true);
    try {
      const res = await aiAPI.retroInsights(retrospective.id);
      setRetroInsights(res.data);
      toast('Retrospective insights are ready.', 'success');
    } catch (err: any) {
      toast(err.response?.data?.detail || 'Failed to generate insights.', 'error');
    } finally {
      setGeneratingInsights(false);
    }
  };

  const getUnlockCountdown = (unlockTime: string): string => {
    const now = new Date().getTime();
    const unlock = new Date(unlockTime).getTime();
    const diff = unlock - now;
    if (diff <= 0) return 'Unlocking';
    const hours = Math.floor(diff / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    if (hours > 24) return `${Math.floor(hours / 24)}d ${hours % 24}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  if (loading) {
    return (
      <AppLayout>
        <PageSkeleton />
      </AppLayout>
    );
  }

  const totalSprints = sprints.length || 6;
  const activeSprint = sprints.find(s => s.status === 'active');
  const stepCurrent = activeSprint
    ? activeSprint.sprint_number
    : sprints.length > 0 && sprints.every(s => s.status === 'completed')
      ? totalSprints + 1
      : (sprints.find(s => s.status === 'pending')?.sprint_number || 1);
  const counter = (n: number) => `${pad2(n)} / ${pad2(totalSprints)}`;

  const tabs = selectedSprint
    ? [
        { id: 'objectives', label: 'Objectives', count: objectives.length },
        { id: 'meetings', label: 'Meetings', count: meetings.length },
        { id: 'attendance', label: 'Attendance' },
        { id: 'team', label: 'Team', count: teamFellows.length },
        { id: 'analytics', label: 'Analytics' },
        ...(selectedSprint.status === 'completed' ? [{ id: 'retrospective', label: 'Retrospective' }] : []),
      ]
    : [];

  const pct = (score: number) => Math.round(score * 100);

  const renderScore = (score: number, name: string) => (
    <span className="ml-cell-row">
      <ProgressBar value={pct(score)} size="sm" name={name} style={{ width: 72 }} />
      <span className="ml-num">{pct(score)}%</span>
    </span>
  );

  const insights = retroInsights || retrospective?.ai_insights || null;
  const summary = meetingSummary?.meetingId === meetingDetail?.id ? meetingSummary : meetingDetail?.ai_summary || null;

  return (
    <AppLayout>
      <PageHeader
        title="Sprint Board"
        description="Run each team's six sprints: objectives, meetings, attendance and retrospectives."
        actions={
          <div className="flex flex-wrap items-end gap-3">
            <Select
              label="Cohort"
              value={selectedCohortId}
              onChange={(e) => setSelectedCohortId(e.target.value)}
            >
              <option value="">All Cohorts</option>
              {cohorts.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
            <Select
              label="Team"
              value={selectedTeamId}
              onChange={(e) => setSelectedTeamId(e.target.value)}
            >
              <option value="">Select Team</option>
              {teams.map(t => (
                <option key={t.id} value={t.id}>
                  {t.name}{t.mentor_name ? ` (${t.mentor_name})` : ''}
                </option>
              ))}
            </Select>
          </div>
        }
      />

      {/* No team selected */}
      {!selectedTeamId && (
        <Section>
          <EmptyState icon="users" title="No team selected">
            {teams.length === 0
              ? 'There are no teams in this cohort yet. Create one on the Teams page, then come back to plan its sprints.'
              : 'Choose a team above to see its sprint board.'}
          </EmptyState>
        </Section>
      )}

      {/* Team */}
      {selectedTeam && (
        <Section
          title={selectedTeam.name}
          description={
            [selectedTeam.brief_title, selectedTeam.mentor_name ? `Mentor: ${selectedTeam.mentor_name}` : null]
              .filter(Boolean)
              .join(' · ') || undefined
          }
          action={
            <span className="ml-cell-row">
              <StatusBadge status={selectedTeam.status} label={words(selectedTeam.status)} />
              {selectedTeam.github_repo && <SubmissionLink url={selectedTeam.github_repo} compact />}
            </span>
          }
        >
          {teamFellows.length > 0 ? (
            <span className="ml-cell-row">
              <AvatarGroup>
                {teamFellows.slice(0, 8).map(f => <Avatar key={f.id} name={f.name || 'Fellow'} size={28} />)}
              </AvatarGroup>
              <span className="text-sm" style={{ color: 'var(--fg2)' }}>
                {teamFellows.length} {teamFellows.length === 1 ? 'fellow' : 'fellows'} on this team
              </span>
            </span>
          ) : (
            <p className="text-sm" style={{ color: 'var(--fg3)', margin: 0 }}>No fellows are assigned to this team yet.</p>
          )}
        </Section>
      )}

      {/* Upcoming Meetings */}
      {upcomingMeetings.length > 0 && (
        <Section
          title="Upcoming Meetings"
          description="The next seven days"
          action={<Badge tone="neutral" mono>{upcomingMeetings.length}</Badge>}
        >
          <Agenda
            items={upcomingMeetings.map((meeting) => {
              const isToday = new Date(meeting.scheduled_at).toDateString() === new Date().toDateString();
              const isTomorrow = new Date(meeting.scheduled_at).toDateString() === new Date(Date.now() + 86400000).toDateString();
              const dayLabel = isToday ? 'Today' : isTomorrow ? 'Tomorrow' : formatDate(meeting.scheduled_at);
              return {
                title: MEETING_TYPE_LABELS[meeting.meeting_type] || words(meeting.meeting_type),
                time: formatTime(meeting.scheduled_at),
                tone: isToday ? ('info' as const) : ('neutral' as const),
                done: meeting.status === 'completed',
                meta: `${dayLabel} · ${meeting.duration_minutes} min`,
                action: (
                  <span className="ml-cell-row" style={{ flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                    <MeetingStatus meeting={meeting} />
                    {joinResult?.meetingId === meeting.id ? (
                      <>
                        <Badge tone={joinResult.status === 'present' ? 'success' : 'warning'} dot>
                          {joinResult.status === 'present' ? 'On time' : words(joinResult.status)}
                        </Badge>
                        <ExtLink href={joinResult.link}>Open</ExtLink>
                      </>
                    ) : !meeting.is_locked && meeting.status !== 'completed' ? (
                      <>
                        <select
                          className="ml-input ml-select"
                          style={{ width: 'auto', minWidth: 140 }}
                          id={`join-fellow-${meeting.id}`}
                          aria-label="Fellow joining"
                          defaultValue=""
                        >
                          <option value="" disabled>Choose fellow</option>
                          {teamFellows.map(f => (
                            <option key={f.id} value={f.id}>{f.name}</option>
                          ))}
                        </select>
                        <Button
                          size="sm"
                          variant="secondary"
                          loading={joiningMeeting === meeting.id}
                          onClick={() => {
                            const el = document.getElementById(`join-fellow-${meeting.id}`) as HTMLSelectElement;
                            if (!el?.value) { toast('Select a fellow first', 'warning'); return; }
                            handleJoinMeeting(meeting.id, el.value);
                          }}
                        >
                          Join
                        </Button>
                      </>
                    ) : meeting.meeting_link ? (
                      <ExtLink href={meeting.meeting_link}>Link</ExtLink>
                    ) : null}
                  </span>
                ),
              };
            })}
          />
        </Section>
      )}

      {/* Generate Sprints (when team selected but no sprints) */}
      {selectedTeamId && sprints.length === 0 && !loading && (
        <Section>
          <EmptyState
            icon="repeat"
            title="No sprints yet"
            action={
              <Button iconLeft="zap" onClick={handleGenerateSprints} loading={generating}>
                Generate Sprints
              </Button>
            }
          >
            Generate six sprints for this team, each with its planning, standups, review and retrospective.
          </EmptyState>
        </Section>
      )}

      {/* Sprint timeline */}
      {sprints.length > 0 && (
        <Section
          title="Sprints"
          description={
            activeSprint
              ? `Sprint ${activeSprint.sprint_number} of ${totalSprints} is running. Choose a sprint to see its detail.`
              : 'Choose a sprint to see its detail.'
          }
        >
          <div className="ml-stack">
            <SprintSteps
              current={stepCurrent}
              total={totalSprints}
              labels={sprints.map(s => formatDate(s.start_date))}
            />
            <div className="ml-grid" style={{ ['--min' as string]: '200px' }}>
              {sprints.map((sprint) => {
                const isSelected = sprint.id === selectedSprintId;
                const progressPct = sprint.objective_count
                  ? Math.round(((sprint.completed_objectives || 0) / sprint.objective_count) * 100)
                  : 0;
                return (
                  <SprintCard
                    key={sprint.id}
                    role="button"
                    tabIndex={0}
                    aria-pressed={isSelected}
                    aria-label={`Sprint ${sprint.sprint_number}, ${words(sprint.status)}`}
                    className="app-card is-clickable"
                    style={isSelected ? { borderColor: 'var(--fg1)', boxShadow: 'inset 0 0 0 1px var(--fg1)' } : undefined}
                    onClick={() => setSelectedSprintId(sprint.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelectedSprintId(sprint.id); }
                    }}
                    kicker={`${formatDate(sprint.start_date)} – ${formatDate(sprint.end_date)}`}
                    title={`Sprint ${sprint.sprint_number}`}
                    id={counter(sprint.sprint_number)}
                    description={<SprintStatus status={sprint.status} />}
                    progress={progressPct}
                    progressLabel={`${sprint.completed_objectives || 0} / ${sprint.objective_count || 0} objectives`}
                    meta={sprint.completion_score != null ? `Score ${sprint.completion_score}` : undefined}
                  />
                );
              })}
            </div>
          </div>
        </Section>
      )}

      {/* Sprint Detail */}
      {selectedSprint && (
        <>
          <SprintHeader
            kicker={`Sprint ${counter(selectedSprint.sprint_number)} · ${formatDate(selectedSprint.start_date)} – ${formatDate(selectedSprint.end_date)}`}
            title={`Sprint ${selectedSprint.sprint_number}`}
            tags={[
              words(selectedSprint.status),
              `${selectedSprint.completed_objectives || 0} / ${selectedSprint.objective_count || 0} objectives`,
              ...(selectedSprint.completion_score != null ? [`Score ${selectedSprint.completion_score} / 100`] : []),
            ]}
            progress={
              selectedSprint.objective_count
                ? Math.round(((selectedSprint.completed_objectives || 0) / selectedSprint.objective_count) * 100)
                : 0
            }
            progressLabel={`${selectedSprint.completed_objectives || 0} / ${selectedSprint.objective_count || 0} done`}
          />

          {/* Goal and status */}
          <Section
            title="Sprint Goal"
            action={
              <span className="ml-cell-row">
                {selectedSprint.status !== 'completed' && !editingGoal && (
                  <Button
                    size="sm"
                    variant="ghost"
                    iconLeft="pen"
                    onClick={() => { setGoalText(selectedSprint.goal || ''); setEditingGoal(true); }}
                  >
                    Edit Goal
                  </Button>
                )}
                {selectedSprint.status === 'pending' && (
                  <Button size="sm" iconRight="arrow-right" onClick={() => handleSprintStatus(selectedSprint.id, 'active')}>
                    Start Sprint
                  </Button>
                )}
                {selectedSprint.status === 'active' && (
                  <Button size="sm" variant="secondary" iconLeft="check-circle" onClick={() => handleSprintStatus(selectedSprint.id, 'completed')}>
                    Complete Sprint
                  </Button>
                )}
              </span>
            }
          >
            {editingGoal ? (
              <div className="flex flex-wrap items-end gap-2">
                <div style={{ flex: 1, minWidth: 220 }}>
                  <TextField
                    label="Goal"
                    value={goalText}
                    onChange={(e) => setGoalText(e.target.value)}
                    placeholder="What the team will have shipped by the end of this sprint"
                  />
                </div>
                <Button variant="ghost" onClick={() => setEditingGoal(false)}>Cancel</Button>
                <Button variant="secondary" onClick={handleSaveGoal} loading={savingGoal}>Save Goal</Button>
              </div>
            ) : (
              <p className="text-sm" style={{ margin: 0, color: selectedSprint.goal ? 'var(--fg1)' : 'var(--fg3)' }}>
                {selectedSprint.goal || 'No goal set yet.'}
              </p>
            )}
          </Section>

          <Tabs tabs={tabs} active={activeTab} onChange={setActiveTab} label="Sprint detail" />

          {/* Objectives Tab */}
          {activeTab === 'objectives' && (
            <Section
              className="app-fade"
              title="Objectives"
              description="What the team committed to this sprint, with the evidence for each"
              flush
              action={
                selectedSprint.status !== 'completed' ? (
                  <Button size="sm" variant="secondary" iconLeft="plus" onClick={() => { resetObjectiveForm(); setObjectiveModalOpen(true); }}>
                    Add Objective
                  </Button>
                ) : undefined
              }
            >
              <DataTable
                rows={objectives}
                search={false}
                loading={loadingDetail}
                pageSize={20}
                exportName={`sprint-${selectedSprint.sprint_number}-objectives`}
                columns={[
                  { key: 'description', label: 'Objective', sortable: true, render: (o: SprintObjective) => <span style={{ color: 'var(--fg1)', fontWeight: 500 }}>{o.description}</span> },
                  { key: 'owner_role', label: 'Owner', sortable: true, render: (o: SprintObjective) => o.owner_role || <span style={{ color: 'var(--fg3)' }}>Unassigned</span> },
                  {
                    key: 'status',
                    label: 'Status',
                    sortable: true,
                    render: (o: SprintObjective) => <Badge tone={OBJECTIVE_TONE[o.status] || 'neutral'} dot>{OBJECTIVE_STATUS_LABELS[o.status] || words(o.status)}</Badge>,
                    export: (o: SprintObjective) => OBJECTIVE_STATUS_LABELS[o.status] || words(o.status),
                  },
                  {
                    key: 'evidence_url',
                    label: 'Evidence',
                    render: (o: SprintObjective) =>
                      o.evidence_url ? (
                        <span className="ml-cell-row">
                          <SubmissionLink url={o.evidence_url} compact />
                          {o.evidence_type && !['github', 'figma'].includes(o.evidence_type) ? (
                            <span className="text-sm" style={{ color: 'var(--fg3)' }}>{EVIDENCE_LABEL[o.evidence_type] || words(o.evidence_type)}</span>
                          ) : null}
                        </span>
                      ) : (
                        <span style={{ color: 'var(--fg3)' }}>None</span>
                      ),
                  },
                  ...(selectedSprint.status !== 'completed'
                    ? [{
                        key: 'actions',
                        label: 'Actions',
                        actions: true,
                        align: 'right' as const,
                        export: false as const,
                        render: (o: SprintObjective) => (
                          <span className="ml-cell-row" style={{ justifyContent: 'flex-end' }}>
                            <IconButton icon="pen" label="Edit objective" size="sm" onClick={() => handleEditObjective(o)} />
                            <IconButton icon="trash" label="Delete objective" size="sm" onClick={() => handleDeleteObjective(o.id)} />
                          </span>
                        ),
                      }]
                    : []),
                ]}
                empty={
                  <EmptyState icon="target" title="No objectives yet">
                    {selectedSprint.status !== 'completed'
                      ? 'Add the objectives the team commits to, so you can track delivery through the sprint.'
                      : 'No objectives were recorded for this sprint.'}
                  </EmptyState>
                }
              />
            </Section>
          )}

          {/* Meetings Tab */}
          {activeTab === 'meetings' && (
            <Section
              className="app-fade"
              title="Meetings"
              description={`${meetings.filter(m => m.status === 'completed').length} completed, ${meetings.filter(m => m.status === 'scheduled').length} scheduled. Open a meeting to see attendance and its summary.`}
              flush
            >
              <DataTable
                rows={meetings}
                search={false}
                loading={loadingDetail}
                pageSize={20}
                onRowClick={(m: Meeting) => handleViewMeeting(m.id)}
                columns={[
                  {
                    key: 'meeting_type',
                    label: 'Meeting',
                    sortable: true,
                    render: (m: Meeting) => (
                      <span className="ml-cell">
                        <b>{MEETING_TYPE_LABELS[m.meeting_type] || words(m.meeting_type)}</b>
                        <small>{m.duration_minutes} min</small>
                      </span>
                    ),
                    export: (m: Meeting) => MEETING_TYPE_LABELS[m.meeting_type] || words(m.meeting_type),
                  },
                  {
                    key: 'scheduled_at',
                    label: 'When',
                    sortable: true,
                    render: (m: Meeting) => <span className="ml-num">{formatDateTime(m.scheduled_at)}</span>,
                  },
                  {
                    key: 'status',
                    label: 'Status',
                    sortable: true,
                    render: (m: Meeting) => {
                      const isPast = new Date(m.scheduled_at) < new Date();
                      const isLocked = m.is_locked && m.status === 'scheduled';
                      return (
                        <span className="ml-cell-row">
                          <MeetingStatus meeting={m} />
                          {isLocked && !isPast && m.unlock_time ? (
                            <span className="ml-num text-sm" style={{ color: 'var(--fg3)' }}>Unlocks in {getUnlockCountdown(m.unlock_time)}</span>
                          ) : null}
                        </span>
                      );
                    },
                  },
                  {
                    key: 'meeting_link',
                    label: 'Link',
                    align: 'right' as const,
                    export: false as const,
                    render: (m: Meeting) =>
                      m.meeting_link ? (
                        <ExtLink href={m.meeting_link} onClick={(e) => e.stopPropagation()}>Join</ExtLink>
                      ) : null,
                  },
                ]}
                empty={
                  <EmptyState icon="calendar" title="No meetings">
                    No meetings are scheduled for this sprint. Generating sprints creates them.
                  </EmptyState>
                }
              />
            </Section>
          )}

          {/* Attendance Tab */}
          {activeTab === 'attendance' && (
            <Section
              className="app-fade"
              title="Team Attendance"
              description={
                attendanceSummary
                  ? `Team average ${pct(attendanceSummary.team_average)}% across ${attendanceSummary.total_meetings} meetings`
                  : undefined
              }
              flush={!!attendanceSummary}
            >
              {!attendanceSummary ? (
                <EmptyState icon="users" title="No attendance yet">
                  Attendance appears here once fellows join meetings.
                </EmptyState>
              ) : (
                <DataTable
                  rows={attendanceSummary.members}
                  rowKey="fellow_id"
                  search={false}
                  pageSize={20}
                  exportName="team-attendance"
                  columns={[
                    {
                      key: 'fellow_name',
                      label: 'Fellow',
                      sortable: true,
                      render: (m) => (
                        <span className="ml-cell">
                          <b>{m.fellow_name}</b>
                          <small>{trackLabel(m.role)}</small>
                        </span>
                      ),
                    },
                    { key: 'present_count', label: 'Present', sortable: true, align: 'right' as const, render: (m) => <span className="ml-num">{m.present_count}</span> },
                    { key: 'late_count', label: 'Late', sortable: true, align: 'right' as const, render: (m) => <span className="ml-num">{m.late_count}</span> },
                    { key: 'very_late_count', label: 'Very late', sortable: true, align: 'right' as const, render: (m) => <span className="ml-num">{m.very_late_count}</span> },
                    { key: 'absent_count', label: 'Absent', sortable: true, align: 'right' as const, render: (m) => <span className="ml-num">{m.absent_count}</span> },
                    { key: 'approved_absence_count', label: 'Approved', sortable: true, align: 'right' as const, render: (m) => <span className="ml-num">{m.approved_absence_count}</span> },
                    {
                      key: 'attendance_score',
                      label: 'Score',
                      sortable: true,
                      render: (m) => renderScore(m.attendance_score, `${m.fellow_name} attendance`),
                      export: (m) => `${pct(m.attendance_score)}%`,
                    },
                    {
                      key: 'actions',
                      label: 'Actions',
                      actions: true,
                      align: 'right' as const,
                      export: false as const,
                      render: (m) =>
                        m.absent_count > 0 ? (
                          <Button
                            size="sm"
                            variant="secondary"
                            loading={approvingAbsence === m.fellow_id}
                            onClick={() => handleApproveAbsence(m.fellow_id)}
                          >
                            Approve Absence
                          </Button>
                        ) : null,
                    },
                  ]}
                />
              )}
            </Section>
          )}

          {/* Team Tab */}
          {activeTab === 'team' && (
            <Section
              className="app-fade"
              title="Team Members"
              description="Each fellow's attendance and the objectives they own this sprint"
              flush
              action={
                teamFellows.length > 0 ? (
                  <AvatarGroup>
                    {teamFellows.slice(0, 6).map(f => <Avatar key={f.id} name={f.name || 'Fellow'} size={28} />)}
                  </AvatarGroup>
                ) : undefined
              }
            >
              <DataTable
                rows={teamFellows}
                search={false}
                pageSize={20}
                columns={[
                  {
                    key: 'name',
                    label: 'Fellow',
                    sortable: true,
                    render: (f: Fellow) => (
                      <span className="ml-cell">
                        <b>{f.name || 'Unknown'}</b>
                        {f.email ? <small>{f.email}</small> : null}
                      </span>
                    ),
                  },
                  { key: 'role', label: 'Track', sortable: true, render: (f: Fellow) => trackLabel(f.role), export: (f: Fellow) => trackLabel(f.role) },
                  { key: 'status', label: 'Status', sortable: true, render: (f: Fellow) => <StatusBadge status={f.status} label={words(f.status)} /> },
                  {
                    key: 'attendance',
                    label: 'Attendance',
                    render: (f: Fellow) => {
                      const memberAttendance = attendanceSummary?.members.find(m => m.fellow_id === f.id);
                      return memberAttendance
                        ? renderScore(memberAttendance.attendance_score, `${f.name} attendance`)
                        : <span style={{ color: 'var(--fg3)' }}>No data</span>;
                    },
                  },
                  {
                    key: 'objectives',
                    label: 'Objectives Owned',
                    render: (f: Fellow) => {
                      const owned = objectives.filter(o => o.owner_fellow_id === f.id);
                      return owned.length > 0 ? (
                        <div className="space-y-1">
                          {owned.map(obj => (
                            <div key={obj.id} className="ml-cell-row">
                              <Badge tone={OBJECTIVE_TONE[obj.status] || 'neutral'} dot>{OBJECTIVE_STATUS_LABELS[obj.status]}</Badge>
                              <span className="text-sm truncate" style={{ maxWidth: 200, color: 'var(--fg2)' }}>{obj.description}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span style={{ color: 'var(--fg3)' }}>None</span>
                      );
                    },
                  },
                ]}
                empty={
                  <EmptyState icon="users" title="No team members">
                    No fellows are assigned to this team yet. Assign them on the Teams page.
                  </EmptyState>
                }
              />
            </Section>
          )}

          {/* Analytics Tab */}
          {activeTab === 'analytics' && (
            <div className="ml-stack app-fade">
              <Section title="Sprint Completion Scores" description="Out of 100. Sprints that have not finished are left blank.">
                {sprints.filter(s => s.completion_score != null).length === 0 ? (
                  <EmptyState icon="chart" title="No scores yet">
                    A sprint is scored when it is completed.
                  </EmptyState>
                ) : (
                  <LineChart
                    labels={sprints.map(s => `S${pad2(s.sprint_number)}`)}
                    series={[{
                      name: 'Completion score',
                      values: sprints.map(s => (s.status === 'completed' && s.completion_score != null ? s.completion_score : null)),
                    }]}
                    min={0}
                    max={100}
                    height={200}
                    label="Sprint completion scores"
                  />
                )}
              </Section>

              <div className="ml-grid" style={{ ['--min' as string]: '320px' }}>
                <Section title="Objective Status" description={`Sprint ${selectedSprint.sprint_number}`}>
                  {objectives.length === 0 ? (
                    <EmptyState icon="target" title="No objectives in this sprint" />
                  ) : (
                    <DonutChart
                      segments={(['done', 'in_progress', 'not_started', 'not_done'] as const).map(status => ({
                        label: OBJECTIVE_STATUS_LABELS[status],
                        value: objectives.filter(o => o.status === status).length,
                        tone: OBJECTIVE_TONE[status],
                      }))}
                      centerLabel="objectives"
                      label="Objective status"
                    />
                  )}
                </Section>

                <Section title="Team Velocity" description="Objectives completed against planned, per sprint">
                  <BarChart
                    data={sprints.map(s => ({
                      label: `S${pad2(s.sprint_number)}`,
                      value: s.completed_objectives || 0,
                      value2: s.objective_count || 0,
                    }))}
                    series={['Completed', 'Planned']}
                    height={200}
                    label="Team velocity"
                  />
                </Section>
              </div>

              {attendanceSummary && attendanceSummary.members.length > 0 && (
                <Section title="Attendance Overview" description="Across every meeting the team has held">
                  <div className="ml-stack">
                    <div className="ml-grid" style={{ ['--min' as string]: '160px' }}>
                      <Metric label="Team average" value={pct(attendanceSummary.team_average)} unit="%" />
                      <Metric label="Meetings" value={attendanceSummary.total_meetings} />
                      <Metric label="Late arrivals" value={attendanceSummary.members.reduce((sum, m) => sum + m.late_count + m.very_late_count, 0)} />
                      <Metric label="Absences" value={attendanceSummary.members.reduce((sum, m) => sum + m.absent_count, 0)} />
                    </div>
                    <BarList
                      items={[...attendanceSummary.members]
                        .sort((a, b) => b.attendance_score - a.attendance_score)
                        .map(m => ({ label: m.fellow_name, value: pct(m.attendance_score) }))}
                      max={100}
                      format={(n) => `${n}%`}
                      label="Attendance by fellow"
                    />
                  </div>
                </Section>
              )}
            </div>
          )}

          {/* Retrospective Tab */}
          {activeTab === 'retrospective' && selectedSprint.status === 'completed' && (
            <div className="ml-stack app-fade">
              {loadingDetail ? (
                <Section><Loading label="Loading retrospective" /></Section>
              ) : !retrospective ? (
                <>
                  <div className="ml-grid" style={{ ['--min' as string]: '240px' }}>
                    {RETRO_COLUMNS.map(col => (
                      <Section key={col.field} title={col.title} description={col.description}>
                        <div className="space-y-2">
                          {retroForm[col.field].map((item, i) => (
                            <div key={i} className="flex items-center gap-1">
                              <input
                                type="text"
                                className="ml-input"
                                value={item}
                                aria-label={`${col.title} item ${i + 1}`}
                                onChange={(e) => updateRetroList(col.field, i, e.target.value)}
                                placeholder={col.placeholder}
                              />
                              {retroForm[col.field].length > 1 && (
                                <IconButton icon="x" size="sm" label={`Remove item ${i + 1}`} onClick={() => removeRetroListItem(col.field, i)} />
                              )}
                            </div>
                          ))}
                          <Button size="sm" variant="link" iconLeft="plus" onClick={() => addRetroListItem(col.field)}>Add Item</Button>
                        </div>
                      </Section>
                    ))}
                  </div>
                  <Section
                    title={`Submit Sprint ${selectedSprint.sprint_number} Retrospective`}
                    description="Record what the team said in the retrospective meeting. Empty lines are left out."
                  >
                    <div className="ml-grid" style={{ ['--min' as string]: '240px' }}>
                      <Select
                        label="Team mood"
                        value={retroForm.team_mood}
                        onChange={(e) => setRetroForm(prev => ({ ...prev, team_mood: e.target.value }))}
                      >
                        <option value="">Select mood</option>
                        <option value="energized">Energized</option>
                        <option value="positive">Positive</option>
                        <option value="neutral">Neutral</option>
                        <option value="tired">Tired</option>
                        <option value="frustrated">Frustrated</option>
                      </Select>
                      <div className="ml-field">
                        <label className="ml-field__label" htmlFor="sprint-rating">
                          Sprint rating <span className="ml-num">{retroForm.sprint_rating} / 10</span>
                        </label>
                        <input
                          id="sprint-rating"
                          type="range"
                          min="1"
                          max="10"
                          className="w-full"
                          style={{ accentColor: 'var(--fg1)' }}
                          value={retroForm.sprint_rating}
                          onChange={(e) => setRetroForm(prev => ({ ...prev, sprint_rating: parseInt(e.target.value) }))}
                        />
                        <div className="flex justify-between text-xs" style={{ color: 'var(--fg3)' }}>
                          <span>Poor</span>
                          <span>Excellent</span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-6 flex justify-end">
                      <Button onClick={handleSubmitRetro} loading={savingRetro}>Submit Retrospective</Button>
                    </div>
                  </Section>
                </>
              ) : (
                <>
                  <Section
                    title={`Sprint ${selectedSprint.sprint_number} Retrospective`}
                    description={retrospective.submitted_at ? `Submitted ${formatDateTime(retrospective.submitted_at)}` : undefined}
                  >
                    <div className="ml-grid" style={{ ['--min' as string]: '200px' }}>
                      <Metric label="Team mood" value={retrospective.team_mood ? words(retrospective.team_mood) : 'Not recorded'} />
                      <Metric
                        label="Sprint rating"
                        value={retrospective.sprint_rating != null ? retrospective.sprint_rating : 'Not rated'}
                        unit={retrospective.sprint_rating != null ? '/ 10' : undefined}
                      />
                    </div>
                  </Section>
                  <div className="ml-grid" style={{ ['--min' as string]: '240px' }}>
                    {RETRO_COLUMNS.map(col => {
                      const items = retrospective[col.field] || [];
                      return (
                        <Section key={col.field} title={col.title} description={`${items.length} ${items.length === 1 ? 'point' : 'points'}`}>
                          {items.length === 0 ? (
                            <p className="text-sm" style={{ margin: 0, color: 'var(--fg3)' }}>Nothing recorded.</p>
                          ) : (
                            <ul className="space-y-2 text-sm" style={{ margin: 0, paddingLeft: 18, listStyle: 'disc', color: 'var(--fg2)' }}>
                              {items.map((item, i) => <li key={i}>{item}</li>)}
                            </ul>
                          )}
                        </Section>
                      );
                    })}
                  </div>

                  <Section
                    title="Insights"
                    description="Themes and next actions drawn from this retrospective. Read them as a starting point for the team's own discussion."
                    action={
                      <Button size="sm" variant="secondary" iconLeft={generatingInsights ? undefined : 'zap'} onClick={handleGenerateInsights} loading={generatingInsights}>
                        {retroInsights ? 'Regenerate' : 'Generate Insights'}
                      </Button>
                    }
                  >
                    {insights ? (
                      <div className="ml-stack app-fade" style={{ gap: 'var(--space-4)' }}>
                        {insights.summary && (
                          <div className="ml-eval__block">
                            <h4>Summary</h4>
                            <p>{insights.summary}</p>
                          </div>
                        )}
                        {insights.themes && insights.themes.length > 0 && (
                          <div className="ml-eval__block">
                            <h4>Themes</h4>
                            <div className="ml-tags">
                              {insights.themes.map((theme: string, i: number) => <Badge key={i}>{theme}</Badge>)}
                            </div>
                          </div>
                        )}
                        <ListBlock title="Recommended actions" items={retroInsights?.recommended_actions} />
                        {retroInsights?.team_health_assessment && (
                          <div className="ml-eval__block">
                            <h4>Team health</h4>
                            <p>{retroInsights.team_health_assessment}</p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <EmptyState icon="zap" title="No insights yet">
                        Generate insights to pull out the themes and next actions from this retrospective.
                      </EmptyState>
                    )}
                  </Section>
                </>
              )}
            </div>
          )}
        </>
      )}

      {/* Meeting Detail Modal */}
      <Modal
        open={meetingDetailOpen}
        onOpenChange={setMeetingDetailOpen}
        title={meetingDetail ? `${MEETING_TYPE_LABELS[meetingDetail.meeting_type] || words(meetingDetail.meeting_type)}` : 'Meeting'}
        size="lg"
        footer={<Button variant="secondary" onClick={() => setMeetingDetailOpen(false)}>Close</Button>}
      >
        {loadingMeetingDetail ? (
          <Loading label="Loading meeting" />
        ) : meetingDetail ? (
          <div className="ml-stack">
            {/* Meeting info */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="ml-num text-sm" style={{ color: 'var(--fg2)' }}>
                {formatDateTime(meetingDetail.scheduled_at)} · {meetingDetail.duration_minutes} min
              </span>
              <span className="ml-cell-row">
                <MeetingStatus meeting={meetingDetail} />
                {meetingDetail.meeting_link && <ExtLink href={meetingDetail.meeting_link}>Meeting Link</ExtLink>}
              </span>
            </div>

            {/* Unlock info */}
            {meetingDetail.is_locked && meetingDetail.status === 'scheduled' && (
              <Banner tone="warning" title="Meeting locked">
                Unlocks at <span className="ml-num">{formatDateTime(meetingDetail.unlock_time)}</span>
                {new Date(meetingDetail.unlock_time) > new Date() && (
                  <> (in <span className="ml-num">{getUnlockCountdown(meetingDetail.unlock_time)}</span>)</>
                )}
              </Banner>
            )}

            {/* Summary */}
            {meetingDetail.status === 'completed' && (
              <Section
                title="Summary"
                description="Key points and action items from this meeting"
                action={
                  <Button
                    size="sm"
                    variant="secondary"
                    iconLeft={summarizingMeeting === meetingDetail.id ? undefined : 'file'}
                    onClick={() => handleAISummarize(meetingDetail.id)}
                    loading={summarizingMeeting === meetingDetail.id}
                  >
                    {meetingSummary?.meetingId === meetingDetail.id ? 'Summarize Again' : 'Summarize'}
                  </Button>
                }
              >
                {summary && (summary.summary || summary.key_points?.length || summary.action_items?.length) ? (
                  <div className="ml-stack app-fade" style={{ gap: 'var(--space-4)' }}>
                    {summary.summary && (
                      <div className="ml-eval__block">
                        <h4>Summary</h4>
                        <p>{summary.summary}</p>
                      </div>
                    )}
                    <ListBlock title="Key points" items={summary.key_points} />
                    <ListBlock title="Action items" items={summary.action_items} />
                  </div>
                ) : (
                  <p className="text-sm" style={{ margin: 0, color: 'var(--fg3)' }}>
                    No summary yet. Choose Summarize to write one from the meeting record.
                  </p>
                )}
              </Section>
            )}

            {/* Attendance records */}
            <Section
              title="Attendance"
              description={`${meetingDetail.attendance_records?.length || 0} records`}
              flush={!!meetingDetail.attendance_records?.length}
            >
              {(!meetingDetail.attendance_records || meetingDetail.attendance_records.length === 0) ? (
                <EmptyState icon="users" title="No attendance recorded yet">
                  Attendance is recorded as fellows join the meeting.
                </EmptyState>
              ) : (
                <DataTable
                  rows={meetingDetail.attendance_records}
                  search={false}
                  pageSize={20}
                  columns={[
                    {
                      key: 'fellow_id',
                      label: 'Fellow',
                      render: (record: any) => {
                        const fellow = teamFellows.find(f => f.id === record.fellow_id);
                        return <span style={{ color: 'var(--fg1)', fontWeight: 500 }}>{fellow?.name || <span className="ml-num">{record.fellow_id.slice(0, 8)}</span>}</span>;
                      },
                    },
                    {
                      key: 'status',
                      label: 'Status',
                      render: (record: any) => <Badge tone={ATTENDANCE_TONE[record.status] || 'neutral'} dot>{words(record.status)}</Badge>,
                    },
                    {
                      key: 'joined_at',
                      label: 'Joined',
                      render: (record: any) => <span className="ml-num">{record.joined_at ? formatTime(record.joined_at) : '–'}</span>,
                    },
                    {
                      key: 'minutes_late',
                      label: 'Minutes Late',
                      align: 'right' as const,
                      render: (record: any) =>
                        record.minutes_late != null
                          ? (record.minutes_late === 0 ? 'On time' : <span className="ml-num">{record.minutes_late} min</span>)
                          : '–',
                    },
                  ]}
                />
              )}
            </Section>
          </div>
        ) : null}
      </Modal>

      {/* Objective Modal */}
      <Modal
        open={objectiveModalOpen}
        onOpenChange={(open) => { setObjectiveModalOpen(open); if (!open) resetObjectiveForm(); }}
        title={editingObjective ? 'Edit Objective' : 'Add Objective'}
        footer={
          <>
            <Button type="button" variant="ghost" onClick={() => { setObjectiveModalOpen(false); resetObjectiveForm(); }}>
              Cancel
            </Button>
            <Button type="submit" form="objective-form" loading={savingObjective}>
              {editingObjective ? 'Save Changes' : 'Add Objective'}
            </Button>
          </>
        }
      >
        <form id="objective-form" onSubmit={handleSaveObjective} className="ml-stack" style={{ gap: 'var(--space-4)' }}>
          <div className="ml-field">
            <label className="ml-field__label" htmlFor="objective-description">Description</label>
            <textarea
              id="objective-description"
              className="ml-input"
              required
              rows={3}
              value={objectiveForm.description}
              onChange={(e) => setObjectiveForm(prev => ({ ...prev, description: e.target.value }))}
              placeholder="What needs to be accomplished"
            />
          </div>

          {!editingObjective && (
            <TextField
              label="Owner role"
              value={objectiveForm.owner_role}
              onChange={(e) => setObjectiveForm(prev => ({ ...prev, owner_role: e.target.value }))}
              placeholder="For example, Frontend Developer or Designer"
            />
          )}

          {editingObjective && (
            <>
              <Select
                label="Status"
                value={objectiveForm.status}
                onChange={(e) => setObjectiveForm(prev => ({ ...prev, status: e.target.value as ObjectiveStatus }))}
                options={[
                  { value: 'not_started', label: 'Not started' },
                  { value: 'in_progress', label: 'In progress' },
                  { value: 'done', label: 'Done' },
                  { value: 'not_done', label: 'Not done' },
                ]}
              />

              <TextField
                label="Evidence URL"
                type="url"
                value={objectiveForm.evidence_url}
                onChange={(e) => setObjectiveForm(prev => ({ ...prev, evidence_url: e.target.value }))}
                placeholder="https://github.com/…"
                help="A GitHub repository, Figma file, Google Doc or deployment that shows the work."
              />
              {objectiveForm.evidence_url && /^https?:\/\//.test(objectiveForm.evidence_url) ? (
                <SubmissionLink url={objectiveForm.evidence_url} access="unchecked" />
              ) : null}

              <Select
                label="Evidence type"
                value={objectiveForm.evidence_type}
                onChange={(e) => setObjectiveForm(prev => ({ ...prev, evidence_type: e.target.value as EvidenceType | '' }))}
                options={[
                  { value: '', label: 'Select type' },
                  { value: 'github', label: 'GitHub' },
                  { value: 'figma', label: 'Figma' },
                  { value: 'deployment', label: 'Deployment' },
                  { value: 'video', label: 'Video' },
                  { value: 'document', label: 'Document' },
                ]}
              />
            </>
          )}
        </form>
      </Modal>
    </AppLayout>
  );
}
