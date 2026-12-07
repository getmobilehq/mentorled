'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { Modal } from '@/components/ui/Modal';
import { AppLayout } from '@/components/layout/AppLayout';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';
import { fellowsAPI, sprintsAPI, meetingsAPI, attendanceAPI, checkInsAPI, cohortsAPI, teamsAPI, peerFeedbackAPI, certificatesAPI } from '@/lib/api';
import type { Fellow, Sprint, SprintObjective, Meeting, Attendance, CheckIn, Cohort, Team } from '@/types';
import { day, trackLabel, words } from '@/lib/labels';
import {
  Agenda,
  AnimatedIcon,
  Badge,
  Button,
  Checkbox,
  DataTable,
  Delta,
  EmptyState,
  Icon,
  Metric,
  PageHeader,
  ProgressBar,
  ScoreBar,
  Section,
  Select,
  SprintHeader,
  StatusBadge,
  SubmissionLink,
  TextField,
  WeekReport,
  WeekTrack,
} from '@/components/mentorled';

type Tone = 'success' | 'info' | 'warning' | 'danger' | 'neutral';

const OBJECTIVE_TONE: Record<string, Tone> = { done: 'success', in_progress: 'info', not_done: 'danger' };
const ATTENDANCE_TONE: Record<string, Tone> = { present: 'success', late: 'warning', very_late: 'warning', absent: 'danger', approved_absence: 'neutral' };
const SELF_ASSESSMENT = [
  { value: 'on_track', label: 'On track' },
  { value: 'slightly_behind', label: 'Slightly behind' },
  { value: 'behind', label: 'Behind' },
  { value: 'significantly_behind', label: 'Significantly behind' },
];

const isoDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const time = (d: Date) => d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
const shortDay = (d: Date) => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

function Textarea({ label, rows = 2, ...rest }: { label: string } & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = React.useId();
  return (
    <div className="ml-field">
      <label className="ml-field__label" htmlFor={id}>{label}</label>
      <textarea id={id} rows={rows} className="ml-input" {...rest} />
    </div>
  );
}

export default function PortalPage() {
  const { toast } = useToast();
  const [fellow, setFellow] = useState<Fellow | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Context data
  const [cohort, setCohort] = useState<Cohort | null>(null);
  const [team, setTeam] = useState<Team | null>(null);

  // Sprint data
  const [allSprints, setAllSprints] = useState<Sprint[]>([]);
  const [activeSprint, setActiveSprint] = useState<Sprint | null>(null);
  const [objectives, setObjectives] = useState<SprintObjective[]>([]);

  // Meetings
  const [upcomingMeetings, setUpcomingMeetings] = useState<Meeting[]>([]);
  const [joiningMeeting, setJoiningMeeting] = useState<string | null>(null);

  // Attendance
  const [attendance, setAttendance] = useState<Attendance[]>([]);

  // Check-ins
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [checkInModalOpen, setCheckInModalOpen] = useState(false);
  const [submittingCheckIn, setSubmittingCheckIn] = useState(false);
  const [checkInForm, setCheckInForm] = useState({
    accomplishments: '',
    next_focus: '',
    blockers: '',
    needs_help: '',
    self_assessment: 'on_track',
    collaboration_rating: 8,
    energy_level: 7,
  });
  const [checkInSaved, setCheckInSaved] = useState(0);

  // Peer feedback
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [receivedFeedback, setReceivedFeedback] = useState<any[]>([]);
  const [feedbackSummary, setFeedbackSummary] = useState<any>(null);
  const [submittingFeedback, setSubmittingFeedback] = useState(false);
  const [feedbackSaved, setFeedbackSaved] = useState(0);
  const [feedbackForm, setFeedbackForm] = useState({
    receiver_id: '',
    strengths: '',
    areas_to_improve: '',
    collaboration_rating: 8,
    communication_rating: 8,
    technical_rating: 8,
    overall_rating: 8,
    anonymous: true,
  });

  // Certificate
  const [downloadingCert, setDownloadingCert] = useState(false);

  useEffect(() => {
    fetchFellowProfile();
  }, []);

  const fetchFellowProfile = async () => {
    try {
      const res = await fellowsAPI.getMe();
      const fellowData = res.data;
      setFellow(fellowData);

      const promises: Promise<any>[] = [];

      // Fetch cohort context
      if (fellowData.cohort_id) {
        promises.push(
          cohortsAPI.get(fellowData.cohort_id).then(r => setCohort(r.data)).catch(() => {})
        );
      }

      if (fellowData.team_id) {
        // Fetch team info
        promises.push(
          teamsAPI.get(fellowData.team_id).then(r => setTeam(r.data)).catch(() => {})
        );
        // Fetch all sprints for delivery rate + find active
        promises.push(
          sprintsAPI.list(fellowData.team_id).then(r => {
            const sprints = r.data as Sprint[];
            setAllSprints(sprints);
            const active = sprints.find(s => s.status === 'active') || sprints[0];
            setActiveSprint(active || null);
            if (active) {
              return sprintsAPI.getObjectives(active.id).then(or => setObjectives(or.data));
            }
          }).catch(() => {})
        );
        promises.push(
          meetingsAPI.upcoming(fellowData.team_id, 7).then(r => setUpcomingMeetings(r.data)).catch(() => {})
        );
      }

      promises.push(
        attendanceAPI.getFellowHistory(fellowData.id).then(r => setAttendance(r.data)).catch(() => {}),
        checkInsAPI.getFellowCheckIns(fellowData.id).then(r => setCheckIns(r.data)).catch(() => {}),
        peerFeedbackAPI.received(fellowData.id).then(r => setReceivedFeedback(r.data)).catch(() => {}),
        peerFeedbackAPI.summary(fellowData.id).then(r => setFeedbackSummary(r.data)).catch(() => {}),
      );

      await Promise.all(promises);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Could not load your portal. Your account may not be linked to a fellow profile.');
    } finally {
      setLoading(false);
    }
  };

  // --- Computed Metrics ---

  const currentWeek = useMemo(() => {
    if (!fellow) return 1;
    return checkIns.length > 0 ? Math.max(...checkIns.map(c => c.week)) + 1 : 1;
  }, [fellow, checkIns]);

  const hasCheckedInThisWeek = useMemo(() => {
    return checkIns.some(c => c.week === currentWeek);
  }, [checkIns, currentWeek]);

  const programWeeks = useMemo(() => {
    if (!cohort) return { current: currentWeek, total: 12 };
    const start = new Date(cohort.start_date);
    const end = new Date(cohort.end_date);
    const total = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (7 * 86400000)));
    const elapsed = Math.ceil((Date.now() - start.getTime()) / (7 * 86400000));
    return { current: Math.max(1, Math.min(elapsed, total)), total };
  }, [cohort, currentWeek]);

  const scoreMap: Record<string, number> = { present: 1.0, late: 0.8, very_late: 0.5, absent: 0.0, approved_absence: 0.7 };

  const attendanceScore = useMemo(() => {
    if (attendance.length === 0) return null;
    const total = attendance.reduce((sum, a) => sum + (scoreMap[a.status] ?? 0.5), 0);
    return total / attendance.length;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attendance]);

  const attendanceDetail = useMemo(() => {
    const onTime = attendance.filter(a => a.status === 'present').length;
    return { onTime, total: attendance.length };
  }, [attendance]);

  const deliveryRate = useMemo(() => {
    if (!allSprints.length) return null;
    const completed = allSprints.reduce((s, sp) => s + (sp.completed_objectives || 0), 0);
    const total = allSprints.reduce((s, sp) => s + (sp.objective_count || 0), 0);
    return total > 0 ? { completed, total, pct: Math.round((completed / total) * 100) } : null;
  }, [allSprints]);

  const checkInCompletion = useMemo(() => {
    const expected = Math.max(1, programWeeks.current - 1);
    const submitted = checkIns.length;
    return {
      submitted,
      expected: Math.max(expected, submitted),
      pct: expected > 0 ? Math.round((submitted / expected) * 100) : 100,
    };
  }, [checkIns, programWeeks]);

  const sprintDaysRemaining = useMemo(() => {
    if (!activeSprint) return null;
    const end = new Date(activeSprint.end_date);
    const diff = Math.ceil((end.getTime() - Date.now()) / 86400000);
    return Math.max(0, diff);
  }, [activeSprint]);

  const teamProgress = useMemo(() => {
    if (!activeSprint) return null;
    const done = activeSprint.completed_objectives || 0;
    const total = activeSprint.objective_count || objectives.length;
    return { done, total, pct: total > 0 ? Math.round((done / total) * 100) : 0 };
  }, [activeSprint, objectives]);

  const overallStatus = useMemo(() => {
    const scores: number[] = [];
    if (attendanceScore !== null) scores.push(attendanceScore * 100);
    if (deliveryRate) scores.push(deliveryRate.pct);
    if (checkInCompletion) scores.push(checkInCompletion.pct);
    const avg = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 100;
    if (avg >= 70) return { status: 'on_track', label: 'On track' };
    if (avg >= 50) return { status: 'watch', label: 'Watch' };
    return { status: 'at_risk', label: 'At risk' };
  }, [attendanceScore, deliveryRate, checkInCompletion]);

  // Objectives assigned to this fellow that are done but missing evidence
  const pendingEvidence = useMemo(() => {
    if (!fellow) return [];
    return objectives.filter(
      obj => obj.owner_fellow_id === fellow.id && obj.status === 'done' && !obj.evidence_url
    );
  }, [objectives, fellow]);

  // Attendance per programme week (needs the cohort start date)
  const weeklyAttendance = useMemo(() => {
    const byWeek: Record<number, number[]> = {};
    if (!cohort) return byWeek;
    const start = new Date(cohort.start_date).getTime();
    attendance.forEach(a => {
      if (!a.scheduled_at) return;
      const w = Math.floor((new Date(a.scheduled_at).getTime() - start) / (7 * 86400000)) + 1;
      if (w < 1) return;
      (byWeek[w] = byWeek[w] || []).push(scoreMap[a.status] ?? 0.5);
    });
    return byWeek;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attendance, cohort]);

  const weekPct = (w: number) => {
    const list = weeklyAttendance[w];
    return list && list.length ? Math.round((list.reduce((a, b) => a + b, 0) / list.length) * 100) : null;
  };

  const weeks = useMemo(() => {
    const checkedWeeks = new Set(checkIns.map(c => c.week));
    return Array.from({ length: programWeeks.total }, (_, i) => {
      const n = i + 1;
      if (n > programWeeks.current) return {};
      const v = weekPct(n);
      const flag = n < programWeeks.current && !checkedWeeks.has(n) ? 'no check-in' : undefined;
      return { value: v ?? undefined, flag };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [programWeeks, weeklyAttendance, checkIns]);

  const thisWeekAttendance = weekPct(programWeeks.current);
  const lastWeekAttendance = programWeeks.current > 1 ? weekPct(programWeeks.current - 1) : null;

  const sortedCheckIns = useMemo(() => [...checkIns].sort((a, b) => b.week - a.week), [checkIns]);
  const latestCheckIn = sortedCheckIns[0];
  const previousCheckIn = sortedCheckIns[1];

  const todayKey = isoDay(new Date());
  const todaysMeetings = upcomingMeetings.filter(m => isoDay(new Date(m.scheduled_at)) === todayKey);
  const laterMeetings = upcomingMeetings.filter(m => isoDay(new Date(m.scheduled_at)) !== todayKey).slice(0, 6);

  // --- Handlers ---

  const handleJoinMeeting = async (meetingId: string) => {
    if (!fellow) return;
    setJoiningMeeting(meetingId);
    try {
      const res = await meetingsAPI.join(meetingId, fellow.id);
      if (res.data.meeting_link) {
        window.open(res.data.meeting_link, '_blank');
      }
      const attRes = await attendanceAPI.getFellowHistory(fellow.id);
      setAttendance(attRes.data);
    } catch (err: any) {
      toast(err.response?.data?.detail || 'Could not join meeting.', 'error');
    } finally {
      setJoiningMeeting(null);
    }
  };

  const handleSubmitCheckIn = async () => {
    if (!fellow) return;
    setSubmittingCheckIn(true);
    try {
      await checkInsAPI.create({
        fellow_id: fellow.id,
        week: currentWeek,
        ...checkInForm,
      });
      setCheckInModalOpen(false);
      setCheckInForm({
        accomplishments: '',
        next_focus: '',
        blockers: '',
        needs_help: '',
        self_assessment: 'on_track',
        collaboration_rating: 8,
        energy_level: 7,
      });
      const res = await checkInsAPI.getFellowCheckIns(fellow.id);
      setCheckIns(res.data);
      setCheckInSaved(n => n + 1);
      toast('Check-in submitted successfully.', 'success');
    } catch (err: any) {
      toast(err.response?.data?.detail || 'Failed to submit check-in.', 'error');
    } finally {
      setSubmittingCheckIn(false);
    }
  };

  const handleSubmitFeedback = async () => {
    if (!fellow) return;
    setSubmittingFeedback(true);
    try {
      await peerFeedbackAPI.submit({
        giver_id: fellow.id,
        receiver_id: feedbackForm.receiver_id,
        sprint_id: activeSprint?.id,
        strengths: feedbackForm.strengths,
        areas_to_improve: feedbackForm.areas_to_improve,
        collaboration_rating: feedbackForm.collaboration_rating,
        communication_rating: feedbackForm.communication_rating,
        technical_rating: feedbackForm.technical_rating,
        overall_rating: feedbackForm.overall_rating,
        anonymous: feedbackForm.anonymous,
      });
      setFeedbackModalOpen(false);
      setFeedbackForm({
        receiver_id: '', strengths: '', areas_to_improve: '',
        collaboration_rating: 8, communication_rating: 8,
        technical_rating: 8, overall_rating: 8, anonymous: true,
      });
      setFeedbackSaved(n => n + 1);
      toast('Peer feedback submitted.', 'success');
    } catch (err: any) {
      toast(err.response?.data?.detail || 'Failed to submit feedback.', 'error');
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const handleDownloadCertificate = async () => {
    if (!fellow) return;
    setDownloadingCert(true);
    try {
      const res = await certificatesAPI.download(fellow.id);
      const blob = new Blob([res.data], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `certificate-${fellow.name || 'fellow'}.html`;
      a.click();
      URL.revokeObjectURL(url);
      toast('Certificate downloaded.', 'success');
    } catch (err: any) {
      toast(err.response?.data?.detail || 'Certificate not available yet.', 'error');
    } finally {
      setDownloadingCert(false);
    }
  };

  // --- Render ---

  if (loading) {
    return (
      <AppLayout>
        <PageSkeleton />
      </AppLayout>
    );
  }

  if (error || !fellow) {
    return (
      <AppLayout>
        <PageHeader title="Your Portal" />
        <Section>
          <EmptyState icon="alert" title="Portal unavailable">
            {error || 'No fellow profile found.'}
          </EmptyState>
        </Section>
      </AppLayout>
    );
  }

  const meetingItem = (meeting: Meeting, withDay: boolean) => {
    const scheduledAt = new Date(meeting.scheduled_at);
    const isUnlocked = meeting.status === 'unlocked' || meeting.status === 'active';
    const isLive = meeting.status === 'active';
    const daysUntil = Math.ceil((scheduledAt.getTime() - Date.now()) / 86400000);
    const meta = [
      withDay ? shortDay(scheduledAt) : null,
      `${meeting.duration_minutes} min`,
      !isUnlocked && daysUntil > 0 ? `Unlocks in ${daysUntil} day${daysUntil !== 1 ? 's' : ''}` : null,
    ].filter(Boolean).join(' · ');
    return {
      time: time(scheduledAt),
      title: words(meeting.meeting_type),
      meta: (
        <span className="ml-cell-row">
          {isLive ? <Badge tone="danger" dot>Live</Badge> : null}
          <span>{meta}</span>
        </span>
      ),
      tone: (isLive ? 'danger' : isUnlocked ? 'info' : 'neutral') as Tone,
      action: isUnlocked ? (
        <Button
          size="sm"
          variant="secondary"
          iconLeft="play"
          onClick={() => handleJoinMeeting(meeting.id)}
          disabled={joiningMeeting === meeting.id}
          loading={joiningMeeting === meeting.id}
        >
          Join
        </Button>
      ) : undefined,
    };
  };

  const attendanceCounts = {
    total: attendance.length,
    present: attendance.filter(a => a.status === 'present').length,
    late: attendance.filter(a => a.status === 'late' || a.status === 'very_late').length,
    absent: attendance.filter(a => a.status === 'absent').length,
  };

  const attendanceDelta =
    thisWeekAttendance != null && lastWeekAttendance != null ? (
      <Delta
        value={`${thisWeekAttendance - lastWeekAttendance >= 0 ? '+' : ''}${thisWeekAttendance - lastWeekAttendance}`}
        dir={thisWeekAttendance === lastWeekAttendance ? 'flat' : thisWeekAttendance > lastWeekAttendance ? 'up' : 'down'}
        label={`against week ${programWeeks.current - 1}`}
      />
    ) : undefined;

  const energyDelta =
    latestCheckIn?.energy_level != null && previousCheckIn?.energy_level != null
      ? `${latestCheckIn.energy_level - previousCheckIn.energy_level >= 0 ? '+' : ''}${latestCheckIn.energy_level - previousCheckIn.energy_level}`
      : undefined;

  const isGraduate = fellow.status === 'graduated' || fellow.status === 'graduated_distinction';

  const teammateIds = objectives
    .filter(o => o.owner_fellow_id && o.owner_fellow_id !== fellow?.id)
    .reduce((acc: string[], o) => (acc.includes(o.owner_fellow_id!) ? acc : [...acc, o.owner_fellow_id!]), []);

  return (
    <AppLayout>
      <PageHeader
        title={`Week ${programWeeks.current} of ${programWeeks.total}`}
        description={`Welcome, ${fellow.name}. ${activeSprint?.goal ? `This sprint: ${activeSprint.goal}` : 'Here is where you are this week.'}`}
        meta={
          <>
            <StatusBadge status={overallStatus.status} label={overallStatus.label} />
            <span>
              {[`${trackLabel(fellow.role)} fellow`, cohort?.name, team?.name, activeSprint ? `Sprint ${activeSprint.sprint_number}` : null]
                .filter(Boolean)
                .join(' · ')}
            </span>
          </>
        }
        actions={
          !hasCheckedInThisWeek ? (
            <Button variant="primary" iconLeft="activity" onClick={() => setCheckInModalOpen(true)}>
              Submit Week {currentWeek} Check-in
            </Button>
          ) : (
            <span className="ml-cell-row">
              {checkInSaved ? <AnimatedIcon key={checkInSaved} name="check" size={18} label="Check-in saved" /> : null}
              <StatusBadge status="submitted" label={`Week ${currentWeek} submitted`} />
            </span>
          )
        }
      />

      {/* Where you are in the programme */}
      <Section
        title={`Your ${programWeeks.total} weeks`}
        description={cohort ? 'Your attendance in each week. A flagged week is missing a check-in.' : 'Week-by-week attendance appears once your cohort dates are set.'}
      >
        <WeekTrack weeks={weeks} current={programWeeks.current} />
      </Section>

      {/* This week's numbers */}
      <div className="ml-grid" style={{ ['--min' as string]: '200px' }}>
        <Metric
          label="Attendance"
          value={attendanceScore !== null ? Math.round(attendanceScore * 100) : '–'}
          unit={attendanceScore !== null ? '%' : undefined}
          delta={attendanceDelta}
          note={`${attendanceDetail.onTime} of ${attendanceDetail.total} meetings on time`}
        >
          {attendanceScore !== null ? <ProgressBar value={attendanceScore * 100} size="sm" name="Attendance score" /> : null}
        </Metric>
        <Metric
          label="Sprint delivery"
          value={deliveryRate ? deliveryRate.pct : '–'}
          unit={deliveryRate ? '%' : undefined}
          note={deliveryRate ? `${deliveryRate.completed} of ${deliveryRate.total} objectives completed` : 'No objectives yet'}
        >
          {deliveryRate ? <ProgressBar value={deliveryRate.pct} size="sm" name="Sprint delivery" /> : null}
        </Metric>
        <Metric
          label="Check-ins"
          value={`${checkInCompletion.submitted} of ${checkInCompletion.expected}`}
          note={
            checkInCompletion.pct >= 100
              ? 'All submitted on time'
              : `${checkInCompletion.expected - checkInCompletion.submitted} check-in${checkInCompletion.expected - checkInCompletion.submitted !== 1 ? 's' : ''} behind`
          }
        />
        {activeSprint && teamProgress ? (
          <Metric
            label={`Sprint ${activeSprint.sprint_number}`}
            value={`${teamProgress.done} of ${teamProgress.total}`}
            note={sprintDaysRemaining === 0 ? 'Ends today' : `${sprintDaysRemaining} day${sprintDaysRemaining !== 1 ? 's' : ''} left`}
          >
            <ProgressBar value={teamProgress.pct} size="sm" name="Team progress" />
          </Metric>
        ) : null}
      </div>

      {/* Today and what is due */}
      <div className="ml-grid" style={{ ['--min' as string]: '340px' }}>
        <Section
          title="Today"
          description={new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
        >
          <Agenda items={todaysMeetings.map(m => meetingItem(m, false))} empty="No meetings today." />
        </Section>
        <Section title="Due this week" description="What needs you before the week closes" flush>
          {!hasCheckedInThisWeek || pendingEvidence.length > 0 ? (
            <div className="ml-todo">
              {!hasCheckedInThisWeek && (
                <div className="ml-todo__row">
                  <b>
                    <Icon name="activity" size={18} />
                  </b>
                  <span>Your week {currentWeek} check-in is due</span>
                  <Button size="sm" variant="secondary" onClick={() => setCheckInModalOpen(true)}>
                    Start Check-in
                  </Button>
                </div>
              )}
              {pendingEvidence.map(obj => (
                <div className="ml-todo__row" key={obj.id}>
                  <b>
                    <Icon name="file" size={18} />
                  </b>
                  <span>Add evidence for: {obj.description}</span>
                  <Badge tone="warning" dot>Evidence needed</Badge>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon="check-circle" title="Nothing is due">
              Your check-in is in and every objective you finished has evidence.
            </EmptyState>
          )}
        </Section>
      </div>

      {/* Sprint and coming up */}
      <div className="ml-grid" style={{ ['--min' as string]: '340px' }}>
        <Section
          title={activeSprint ? `Sprint ${activeSprint.sprint_number}` : 'Current sprint'}
          description={activeSprint ? `${day(activeSprint.start_date)} to ${day(activeSprint.end_date)}` : undefined}
          action={
            sprintDaysRemaining !== null ? (
              <Badge tone={sprintDaysRemaining > 5 ? 'success' : sprintDaysRemaining > 1 ? 'warning' : 'danger'} dot>
                {sprintDaysRemaining === 0 ? 'Ends today' : `${sprintDaysRemaining} day${sprintDaysRemaining !== 1 ? 's' : ''} left`}
              </Badge>
            ) : undefined
          }
        >
          {activeSprint ? (
            <div className="ml-stack" style={{ gap: 16 }}>
              {activeSprint.goal || teamProgress ? (
                <SprintHeader
                  kicker="Sprint goal"
                  title={activeSprint.goal || `Sprint ${activeSprint.sprint_number}`}
                  progress={teamProgress ? teamProgress.pct : undefined}
                  progressLabel={teamProgress ? `${teamProgress.done} / ${teamProgress.total} objectives` : undefined}
                />
              ) : null}
              {objectives.length === 0 ? (
                <p className="text-sm text-fg3">No objectives set yet.</p>
              ) : (
                <ul className="divide-y divide-line">
                  {objectives.map(obj => {
                    const isOwner = fellow && obj.owner_fellow_id === fellow.id;
                    return (
                      <li key={obj.id} className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0">
                        <p className="text-sm text-fg1">{obj.description}</p>
                        <div className="ml-cell-row" style={{ flexWrap: 'wrap' }}>
                          <Badge tone={OBJECTIVE_TONE[obj.status] || 'neutral'} dot>{words(obj.status)}</Badge>
                          {isOwner && <Badge>You</Badge>}
                          {obj.owner_role && !isOwner && <span className="text-xs text-fg3">{trackLabel(obj.owner_role)}</span>}
                          {isOwner && obj.status === 'done' && !obj.evidence_url && (
                            <Badge tone="warning" dot>Evidence needed</Badge>
                          )}
                        </div>
                        {obj.evidence_url && <SubmissionLink url={obj.evidence_url} compact />}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          ) : (
            <EmptyState icon="repeat" title="No active sprint">
              Your sprint appears here once your team has been assigned one.
            </EmptyState>
          )}
        </Section>

        <Section title="Coming up" description="Team meetings in the next seven days">
          <Agenda items={laterMeetings.map(m => meetingItem(m, true))} empty="No upcoming meetings this week." />
        </Section>
      </div>

      {/* Latest week report and milestones */}
      <div className="ml-grid" style={{ ['--min' as string]: '340px' }}>
        {latestCheckIn ? (
          <WeekReport
            week={latestCheckIn.week}
            range={`submitted ${day(latestCheckIn.submitted_at)}`}
            status={latestCheckIn.analyzed_at ? 'reviewed' : 'submitted'}
            summary={latestCheckIn.accomplishments || undefined}
            stats={[
              ...(latestCheckIn.energy_level !== undefined
                ? [{ label: 'Energy', value: `${latestCheckIn.energy_level} / 10`, delta: energyDelta }]
                : []),
              ...(latestCheckIn.collaboration_rating != null
                ? [{ label: 'Collaboration', value: `${latestCheckIn.collaboration_rating} / 10` }]
                : []),
              ...(latestCheckIn.self_assessment ? [{ label: 'Self assessment', value: words(latestCheckIn.self_assessment) }] : []),
              ...(latestCheckIn.sentiment_score != null ? [{ label: 'Sentiment', value: latestCheckIn.sentiment_score.toFixed(2) }] : []),
            ]}
          >
            {latestCheckIn.next_focus ? (
              <p className="text-sm text-fg2">
                <b className="text-fg1">Next focus:</b> {latestCheckIn.next_focus}
              </p>
            ) : null}
          </WeekReport>
        ) : (
          <Section title="Latest week">
            <EmptyState icon="activity" title="No check-ins yet">
              Your first weekly report appears here after you submit a check-in.
            </EmptyState>
          </Section>
        )}

        <Section title="Milestones" description="Scores your programme team records at each milestone">
          <div className="ml-grid" style={{ ['--min' as string]: '140px' }}>
            {[
              { label: 'Milestone 1', value: fellow.milestone_1_score, pct: true },
              { label: 'Milestone 2', value: fellow.milestone_2_score, pct: true },
              { label: 'Milestone 3', value: fellow.milestone_3_score, pct: true },
              { label: 'Final score', value: fellow.final_score, pct: false },
            ].map(({ label, value, pct }) => (
              <Metric
                key={label}
                label={label}
                value={value != null ? (pct ? value : value.toFixed(1)) : '–'}
                unit={value != null && pct ? '%' : undefined}
                note={value == null ? 'Not scored yet' : undefined}
              >
                {value != null && pct ? <ProgressBar value={Math.min(value, 100)} size="sm" name={label} /> : null}
              </Metric>
            ))}
          </div>
        </Section>
      </div>

      {/* Check-in history */}
      <Section
        title="Check-in history"
        description="Every weekly check-in you have submitted"
        flush
        action={
          !hasCheckedInThisWeek ? (
            <Button size="sm" variant="secondary" iconLeft="activity" onClick={() => setCheckInModalOpen(true)}>
              Submit Check-in
            </Button>
          ) : (
            <StatusBadge status="submitted" label={`Week ${currentWeek} submitted`} />
          )
        }
      >
        <DataTable
          rows={sortedCheckIns}
          search={false}
          pageSize={6}
          exportName="check-ins"
          columns={[
            {
              key: 'week',
              label: 'Week',
              sortable: true,
              render: (c: CheckIn) => (
                <span className="ml-cell">
                  <b>Week {c.week}</b>
                  <small>{day(c.submitted_at)}</small>
                </span>
              ),
              export: (c: CheckIn) => `Week ${c.week}`,
            },
            { key: 'accomplishments', label: 'Accomplishments', render: (c: CheckIn) => <span className="line-clamp-2 text-sm">{c.accomplishments}</span> },
            {
              key: 'self_assessment',
              label: 'Self assessment',
              render: (c: CheckIn) => words(c.self_assessment),
              export: (c: CheckIn) => words(c.self_assessment),
            },
            {
              key: 'energy_level',
              label: 'Energy',
              align: 'right' as const,
              render: (c: CheckIn) => <span className="ml-num">{c.energy_level != null ? `${c.energy_level} / 10` : '–'}</span>,
            },
            {
              key: 'sentiment_score',
              label: 'Sentiment',
              align: 'right' as const,
              render: (c: CheckIn) => <span className="ml-num">{c.sentiment_score != null ? c.sentiment_score.toFixed(2) : '–'}</span>,
            },
          ]}
          empty={
            <EmptyState icon="activity" title="No check-ins submitted yet">
              Submit your first check-in at the end of the week.
            </EmptyState>
          }
        />
      </Section>

      {/* Attendance record */}
      <Section title="Attendance record" description="Every meeting you were expected at">
        {attendance.length === 0 ? (
          <EmptyState icon="calendar" title="No attendance records yet">
            Attendance is recorded when you join a team meeting.
          </EmptyState>
        ) : (
          <div className="ml-stack" style={{ gap: 16 }}>
            <div className="ml-grid" style={{ ['--min' as string]: '120px' }}>
              <Metric label="Total" value={attendanceCounts.total} />
              <Metric label="Present" value={attendanceCounts.present} />
              <Metric label="Late" value={attendanceCounts.late} />
              <Metric label="Absent" value={attendanceCounts.absent} />
            </div>
            <DataTable
              rows={attendance.slice(0, 12)}
              search={false}
              pageSize={6}
              columns={[
                { key: 'meeting_type', label: 'Meeting', render: (a: Attendance) => words(a.meeting_type) || 'Meeting' },
                {
                  key: 'scheduled_at',
                  label: 'Date',
                  render: (a: Attendance) => <span className="ml-num">{a.scheduled_at ? day(a.scheduled_at) : '–'}</span>,
                },
                {
                  key: 'status',
                  label: 'Status',
                  align: 'right' as const,
                  render: (a: Attendance) => (
                    <Badge tone={ATTENDANCE_TONE[a.status] || 'neutral'} dot>
                      {words(a.status)}
                    </Badge>
                  ),
                },
              ]}
            />
          </div>
        )}
      </Section>

      {/* Peer Feedback */}
      <Section
        title="Peer feedback"
        description="What your teammates say about working with you"
        action={
          <span className="ml-cell-row">
            {feedbackSaved ? <AnimatedIcon key={feedbackSaved} name="check" size={18} label="Feedback sent" /> : null}
            <Button size="sm" variant="secondary" iconLeft="message" onClick={() => setFeedbackModalOpen(true)}>
              Give Feedback
            </Button>
          </span>
        }
      >
        {feedbackSummary && feedbackSummary.total_received > 0 ? (
          <div className="ml-stack" style={{ gap: 16 }}>
            <div className="ml-grid" style={{ ['--min' as string]: '200px' }}>
              {[
                { label: 'Collaboration', value: feedbackSummary.avg_collaboration },
                { label: 'Communication', value: feedbackSummary.avg_communication },
                { label: 'Technical', value: feedbackSummary.avg_technical },
                { label: 'Overall', value: feedbackSummary.avg_overall },
              ].map(({ label, value }) => (
                <ScoreBar key={label} label={label} value={Number((value || 0).toFixed(1))} max={10} />
              ))}
            </div>
            <p className="text-xs text-fg3">{feedbackSummary.total_received} feedback received</p>

            {receivedFeedback.length > 0 && (
              <ul className="divide-y divide-line">
                {receivedFeedback.slice(0, 3).map((fb: any) => (
                  <li key={fb.id} className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-fg1">{fb.anonymous ? 'Anonymous' : fb.giver_name || 'Peer'}</span>
                      <span className="ml-num text-sm text-fg1">{fb.overall_rating} / 10</span>
                    </div>
                    {fb.strengths && (
                      <p className="text-sm text-fg2">
                        <b className="text-fg1">Strengths:</b> {fb.strengths}
                      </p>
                    )}
                    {fb.areas_to_improve && (
                      <p className="text-sm text-fg2">
                        <b className="text-fg1">To improve:</b> {fb.areas_to_improve}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : (
          <EmptyState icon="message" title="No peer feedback received yet">
            Feedback from your teammates appears here after each sprint.
          </EmptyState>
        )}
      </Section>

      {/* Certificate Download */}
      {isGraduate ? (
        <Section
          title={fellow.status === 'graduated_distinction' ? 'Graduated with distinction' : 'Congratulations, graduate'}
          description="Download your completion certificate"
          action={
            <Button variant="secondary" onClick={handleDownloadCertificate} disabled={downloadingCert} iconLeft={downloadingCert ? undefined : 'download'}>
              {downloadingCert ? <AnimatedIcon name="download" size={18} label="Preparing certificate" /> : null}
              Download Certificate
            </Button>
          }
        >
          <StatusBadge status="completed" label={words(fellow.status)} />
        </Section>
      ) : null}

      {/* Peer Feedback Modal */}
      <Modal
        open={feedbackModalOpen}
        onOpenChange={setFeedbackModalOpen}
        title="Give Peer Feedback"
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setFeedbackModalOpen(false)}>Cancel</Button>
            <Button
              variant="primary"
              onClick={handleSubmitFeedback}
              loading={submittingFeedback}
              disabled={submittingFeedback || !feedbackForm.receiver_id || !feedbackForm.strengths.trim()}
            >
              Submit Feedback
            </Button>
          </>
        }
      >
        <div className="ml-stack" style={{ gap: 16 }}>
          <Select
            label="Team member"
            value={feedbackForm.receiver_id}
            onChange={e => setFeedbackForm(prev => ({ ...prev, receiver_id: e.target.value }))}
          >
            <option value="">Select a teammate</option>
            {teammateIds.map(fId => (
              <option key={fId} value={fId}>{fId.slice(0, 8)}</option>
            ))}
          </Select>
          <Textarea
            label="Strengths"
            value={feedbackForm.strengths}
            onChange={e => setFeedbackForm(prev => ({ ...prev, strengths: e.target.value }))}
            placeholder="What does this person do well?"
          />
          <Textarea
            label="Areas to improve"
            value={feedbackForm.areas_to_improve}
            onChange={e => setFeedbackForm(prev => ({ ...prev, areas_to_improve: e.target.value }))}
            placeholder="Constructive suggestions"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {(['collaboration_rating', 'communication_rating', 'technical_rating', 'overall_rating'] as const).map(field => (
              <div key={field} className="ml-field">
                <label className="ml-field__label" htmlFor={`fb-${field}`}>
                  {words(field.replace('_rating', ''))} <span className="ml-num">({feedbackForm[field]} / 10)</span>
                </label>
                <input
                  id={`fb-${field}`}
                  type="range"
                  min="1"
                  max="10"
                  value={feedbackForm[field]}
                  onChange={e => setFeedbackForm(prev => ({ ...prev, [field]: parseInt(e.target.value) }))}
                  className="w-full accent-[var(--fg1)]"
                />
              </div>
            ))}
          </div>
          <Checkbox
            label="Submit anonymously"
            checked={feedbackForm.anonymous}
            onChange={e => setFeedbackForm(prev => ({ ...prev, anonymous: e.target.checked }))}
          />
        </div>
      </Modal>

      {/* Check-in Submission Modal */}
      <Modal
        open={checkInModalOpen}
        onOpenChange={setCheckInModalOpen}
        title={`Week ${currentWeek} Check-in`}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setCheckInModalOpen(false)}>Cancel</Button>
            <Button
              variant="primary"
              onClick={handleSubmitCheckIn}
              loading={submittingCheckIn}
              disabled={submittingCheckIn || !checkInForm.accomplishments.trim()}
            >
              Submit Check-in
            </Button>
          </>
        }
      >
        <div className="ml-stack" style={{ gap: 16 }}>
          <Textarea
            label="What did you accomplish this week?"
            rows={3}
            value={checkInForm.accomplishments}
            onChange={e => setCheckInForm(prev => ({ ...prev, accomplishments: e.target.value }))}
            placeholder="Describe your key accomplishments"
          />
          <Textarea
            label="What will you focus on next week?"
            value={checkInForm.next_focus}
            onChange={e => setCheckInForm(prev => ({ ...prev, next_focus: e.target.value }))}
            placeholder="Your priorities for next week"
          />
          <Textarea
            label="Any blockers?"
            value={checkInForm.blockers}
            onChange={e => setCheckInForm(prev => ({ ...prev, blockers: e.target.value }))}
            placeholder="Anything blocking your progress"
          />
          <Textarea
            label="Do you need help with anything?"
            value={checkInForm.needs_help}
            onChange={e => setCheckInForm(prev => ({ ...prev, needs_help: e.target.value }))}
            placeholder="Resources or support you need"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Select
              label="Self assessment"
              value={checkInForm.self_assessment}
              onChange={e => setCheckInForm(prev => ({ ...prev, self_assessment: e.target.value }))}
              options={SELF_ASSESSMENT}
            />
            <TextField
              label="Energy level (1 to 10)"
              type="number"
              min={1}
              max={10}
              value={checkInForm.energy_level}
              onChange={e => setCheckInForm(prev => ({ ...prev, energy_level: parseInt(e.target.value) || 5 }))}
            />
            <TextField
              label="Collaboration (1 to 10)"
              type="number"
              min={1}
              max={10}
              value={checkInForm.collaboration_rating}
              onChange={e => setCheckInForm(prev => ({ ...prev, collaboration_rating: parseInt(e.target.value) || 5 }))}
            />
          </div>
        </div>
      </Modal>
    </AppLayout>
  );
}
