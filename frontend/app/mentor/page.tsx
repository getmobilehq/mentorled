'use client';

import React, { useEffect, useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { mentorsAPI, mentorNotesAPI } from '@/lib/api';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/Toast';
import { day, trackLabel, words } from '@/lib/labels';
import {
  Button,
  DataTable,
  EmptyState,
  IconButton,
  MentorCard,
  Metric,
  PageHeader,
  ProgressBar,
  Section,
  Select,
  TextField,
  Timeline,
} from '@/components/mentorled';
import { RiskBadge, riskLabel } from '@/components/risk/RiskLevel';

interface MentorProfile {
  id: string;
  email: string;
  name: string;
  stack: string;
  capacity: number;
  status: string;
  teams: { id: string; name: string; status: string }[];
}

interface TeamHealth {
  team_id: string;
  team_name: string;
  sprint_delivery: number;
  active_sprint: number | null;
  total_sprints: number;
  completed_sprints: number;
  avg_attendance: number;
  at_risk_count: number;
  fellow_count: number;
  fellows: {
    id: string;
    name: string;
    email: string;
    role: string;
    status: string;
    risk_level: string | null;
    risk_score: number | null;
    warnings_count: number;
    mentor_flags: number;
    attendance_score: number;
    milestone_1: number | null;
    milestone_2: number | null;
    milestone_3: number | null;
    final_score: number | null;
  }[];
}

export default function MentorPage() {
  const [mentor, setMentor] = useState<MentorProfile | null>(null);
  const [teamHealth, setTeamHealth] = useState<Record<string, TeamHealth>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [flagging, setFlagging] = useState<string | null>(null);
  const { toast } = useToast();

  // Notes state
  const [notes, setNotes] = useState<any[]>([]);
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [selectedFellowForNote, setSelectedFellowForNote] = useState<{ id: string; name: string } | null>(null);
  const [noteForm, setNoteForm] = useState({
    content: '',
    action_items: [''],
    mood: '',
    next_meeting_date: '',
  });
  const [savingNote, setSavingNote] = useState(false);
  const [viewingNotes, setViewingNotes] = useState<string | null>(null);
  const [fellowNotes, setFellowNotes] = useState<any[]>([]);

  useEffect(() => {
    fetchMentorProfile();
  }, []);

  const fetchMentorProfile = async () => {
    try {
      const res = await mentorsAPI.getMe();
      const mentorData = res.data as MentorProfile;
      setMentor(mentorData);

      // Fetch health for each team
      const healthPromises = mentorData.teams.map(async (team) => {
        try {
          const healthRes = await mentorsAPI.getTeamHealth(team.id);
          return [team.id, healthRes.data] as [string, TeamHealth];
        } catch {
          return null;
        }
      });

      const results = await Promise.all(healthPromises);
      const healthMap: Record<string, TeamHealth> = {};
      for (const result of results) {
        if (result) healthMap[result[0]] = result[1];
      }
      setTeamHealth(healthMap);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Could not load mentor dashboard.');
    } finally {
      setLoading(false);
    }
  };

  const handleFlag = async (fellowId: string) => {
    setFlagging(fellowId);
    try {
      await mentorsAPI.flagFellow(fellowId);
      // Refresh team health data
      if (mentor) {
        for (const team of mentor.teams) {
          try {
            const healthRes = await mentorsAPI.getTeamHealth(team.id);
            setTeamHealth(prev => ({ ...prev, [team.id]: healthRes.data }));
          } catch {}
        }
      }
    } catch (err: any) {
      toast(err.response?.data?.detail || 'Failed to flag fellow.', 'error');
    } finally {
      setFlagging(null);
    }
  };

  // Fetch notes for mentor on load
  useEffect(() => {
    if (mentor) {
      mentorNotesAPI.getMy().then(r => setNotes(r.data)).catch(() => {});
    }
  }, [mentor]);

  const handleOpenNoteModal = (fellowId: string, fellowName: string) => {
    setSelectedFellowForNote({ id: fellowId, name: fellowName });
    setNoteForm({ content: '', action_items: [''], mood: '', next_meeting_date: '' });
    setNoteModalOpen(true);
  };

  const handleSaveNote = async () => {
    if (!selectedFellowForNote) return;
    setSavingNote(true);
    try {
      await mentorNotesAPI.create({
        fellow_id: selectedFellowForNote.id,
        content: noteForm.content,
        action_items: noteForm.action_items.filter(a => a.trim()),
        mood: noteForm.mood || undefined,
        next_meeting_date: noteForm.next_meeting_date || undefined,
      });
      setNoteModalOpen(false);
      const res = await mentorNotesAPI.getMy();
      setNotes(res.data);
      toast('Note saved.', 'success');
    } catch (err: any) {
      toast(err.response?.data?.detail || 'Failed to save note.', 'error');
    } finally {
      setSavingNote(false);
    }
  };

  const handleViewFellowNotes = async (fellowId: string) => {
    setViewingNotes(fellowId);
    try {
      const res = await mentorNotesAPI.getForFellow(fellowId);
      setFellowNotes(res.data);
    } catch {
      setFellowNotes([]);
    }
  };


  if (loading) {
    return (
      <AppLayout>
        <PageSkeleton />
      </AppLayout>
    );
  }

  if (error || !mentor) {
    return (
      <AppLayout>
        <PageHeader title="Mentor Dashboard" />
        <Section>
          <EmptyState icon="alert" title="Dashboard unavailable">
            {error || 'No mentor profile found.'}
          </EmptyState>
        </Section>
      </AppLayout>
    );
  }

  type Fellow = TeamHealth['fellows'][number];
  const fellowColumns = [
    {
      key: 'name',
      label: 'Fellow',
      sortable: true,
      render: (f: Fellow) => (
        <span className="ml-cell">
          <b>{f.name}</b>
          <small>{f.email}</small>
        </span>
      ),
    },
    { key: 'role', label: 'Track', sortable: true, render: (f: Fellow) => trackLabel(f.role), export: (f: Fellow) => trackLabel(f.role) },
    {
      key: 'risk_level',
      label: 'Risk',
      sortable: true,
      render: (f: Fellow) => <RiskBadge level={f.risk_level} />,
      export: (f: Fellow) => riskLabel(f.risk_level),
    },
    {
      key: 'attendance_score',
      label: 'Attendance',
      sortable: true,
      align: 'right' as const,
      render: (f: Fellow) => <span className="ml-num">{f.attendance_score}%</span>,
    },
    { key: 'warnings_count', label: 'Warnings', sortable: true, align: 'right' as const, render: (f: Fellow) => <span className="ml-num">{f.warnings_count}</span> },
    { key: 'mentor_flags', label: 'Flags', sortable: true, align: 'right' as const, render: (f: Fellow) => <span className="ml-num">{f.mentor_flags}</span> },
    {
      label: '',
      actions: true,
      align: 'right' as const,
      export: false as const,
      render: (f: Fellow) => (
        <span className="ml-cell-row" style={{ justifyContent: 'flex-end' }}>
          <Button size="sm" variant="ghost" iconLeft="pen" onClick={() => handleOpenNoteModal(f.id, f.name)}>
            Add Note
          </Button>
          <Button size="sm" variant="ghost" iconLeft="file" onClick={() => handleViewFellowNotes(f.id)}>
            Notes
          </Button>
          <Button size="sm" variant="secondary" iconLeft="flag" loading={flagging === f.id} onClick={() => handleFlag(f.id)}>
            Flag
          </Button>
        </span>
      ),
    },
  ];

  const noteMeta = (note: any) =>
    [note.mood ? `Mood: ${words(note.mood).toLowerCase()}` : null, note.next_meeting_date ? `Next meeting ${day(note.next_meeting_date)}` : null]
      .filter(Boolean)
      .join(' · ') || undefined;

  const noteBody = (note: any, clamp = false) => (
    <>
      <span className={clamp ? 'line-clamp-2' : undefined} style={clamp ? undefined : { display: 'block' }}>
        {note.content}
      </span>
      {note.action_items && note.action_items.length > 0 ? (
        <span style={{ display: 'block', marginTop: 6 }}>
          <b style={{ color: 'var(--fg1)', fontWeight: 600 }}>Action items: </b>
          {note.action_items.join('; ')}
        </span>
      ) : null}
    </>
  );

  return (
    <AppLayout>
      <PageHeader
        title="Mentor Dashboard"
        description={`Welcome, ${mentor.name}. You mentor ${mentor.teams.length} ${mentor.teams.length === 1 ? 'team' : 'teams'}.`}
        meta={`${mentor.stack} · ${notes.length} 1-on-1 ${notes.length === 1 ? 'note' : 'notes'}`}
      />

      <div className="ml-grid" style={{ ['--min' as string]: '280px' }}>
        <MentorCard
          name={mentor.name}
          role={`${mentor.stack} mentor`}
          meta={`${mentor.email} · capacity ${mentor.capacity} · ${words(mentor.status).toLowerCase()}`}
          skills={mentor.teams.map(t => t.name)}
        />
      </div>

      {/* Team health */}
      {mentor.teams.map(team => {
        const health = teamHealth[team.id];
        if (!health) return null;

        return (
          <div key={team.id} className="ml-stack">
            <div>
              <h2 className="ml-section__title" style={{ fontSize: 18, lineHeight: '26px' }}>{team.name}</h2>
              <p className="ml-section__desc">
                {health.fellow_count} {health.fellow_count === 1 ? 'fellow' : 'fellows'}
                {health.active_sprint ? ` · sprint ${health.active_sprint} active` : ' · no sprint active'}
              </p>
            </div>

            <div className="ml-grid" style={{ ['--min' as string]: '200px' }}>
              <Metric label="Sprint delivery" value={health.sprint_delivery} unit="%" note={`${health.completed_sprints} of ${health.total_sprints} sprints completed`}>
                <ProgressBar value={health.sprint_delivery} size="sm" name={`${team.name} sprint delivery`} />
              </Metric>
              <Metric label="Average attendance" value={health.avg_attendance} unit="%">
                <ProgressBar value={health.avg_attendance} size="sm" name={`${team.name} average attendance`} />
              </Metric>
              <Metric label="At risk" value={health.at_risk_count} note={`of ${health.fellow_count} fellows`} />
              <Metric
                label="Active sprint"
                value={health.active_sprint ? `Sprint ${health.active_sprint}` : 'None'}
                note={`${health.total_sprints} sprints planned`}
              />
            </div>

            <DataTable
              title={`${team.name} fellows`}
              columns={fellowColumns}
              rows={health.fellows}
              searchPlaceholder="Search by name or email"
              searchKeys={['name', 'email', 'role']}
              exportName={`${team.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-fellows`}
              empty={
                <EmptyState icon="users" title="No fellows on this team">
                  Fellows appear here once they are assigned to {team.name}.
                </EmptyState>
              }
            />
          </div>
        );
      })}

      {/* Recent notes */}
      <Section
        title="Your 1-on-1 Notes"
        description={notes.length > 8 ? `The 8 latest of ${notes.length}` : `${notes.length} ${notes.length === 1 ? 'note' : 'notes'}`}
      >
        {notes.length === 0 ? (
          <EmptyState icon="file" title="No notes yet">
            Use Add Note next to a fellow to record a 1-on-1.
          </EmptyState>
        ) : (
          <Timeline
            items={notes.slice(0, 8).map((note: any) => ({
              title: note.fellow_name,
              time: day(note.created_at),
              icon: 'message',
              body: noteBody(note, true),
              meta: noteMeta(note),
            }))}
          />
        )}
      </Section>

      {/* Fellow notes history */}
      {viewingNotes && (
        <Modal
          open={!!viewingNotes}
          onOpenChange={() => setViewingNotes(null)}
          title="Fellow Notes"
          description="Every 1-on-1 note recorded for this fellow"
          size="lg"
          footer={<Button variant="ghost" onClick={() => setViewingNotes(null)}>Close</Button>}
        >
          {fellowNotes.length === 0 ? (
            <EmptyState icon="file" title="No notes yet">
              No 1-on-1 notes have been recorded for this fellow.
            </EmptyState>
          ) : (
            <Timeline
              items={fellowNotes.map((note: any) => ({
                title: `1-on-1 on ${day(note.created_at)}`,
                time: note.next_meeting_date ? `Next ${day(note.next_meeting_date)}` : undefined,
                icon: 'message',
                body: noteBody(note),
                meta: note.mood ? `Mood: ${words(note.mood).toLowerCase()}` : undefined,
              }))}
            />
          )}
        </Modal>
      )}

      {/* Create note */}
      <Modal
        open={noteModalOpen}
        onOpenChange={setNoteModalOpen}
        title="Add 1-on-1 Note"
        description={selectedFellowForNote?.name || undefined}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setNoteModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSaveNote} loading={savingNote} disabled={!noteForm.content.trim()}>
              Save Note
            </Button>
          </>
        }
      >
        <div className="ml-stack" style={{ gap: 20 }}>
          <div className="ml-field">
            <label className="ml-field__label" htmlFor="note-content">Meeting notes (required)</label>
            <textarea
              id="note-content"
              className="ml-input"
              rows={4}
              value={noteForm.content}
              onChange={e => setNoteForm(prev => ({ ...prev, content: e.target.value }))}
              placeholder="What you discussed in this 1-on-1"
            />
          </div>

          <div className="ml-field">
            <span className="ml-field__label">Action items</span>
            <div className="ml-stack" style={{ gap: 8 }}>
              {noteForm.action_items.map((item, i) => (
                <div key={i} className="ml-cell-row" style={{ flexWrap: 'nowrap', width: '100%' }}>
                  <div style={{ flex: 1 }}>
                    <TextField
                      aria-label={`Action item ${i + 1}`}
                      value={item}
                      onChange={e => {
                        const updated = [...noteForm.action_items];
                        updated[i] = e.target.value;
                        setNoteForm(prev => ({ ...prev, action_items: updated }));
                      }}
                      placeholder="Action item"
                    />
                  </div>
                  {noteForm.action_items.length > 1 && (
                    <IconButton
                      icon="x"
                      size="sm"
                      label={`Remove action item ${i + 1}`}
                      onClick={() => setNoteForm(prev => ({ ...prev, action_items: prev.action_items.filter((_, idx) => idx !== i) }))}
                    />
                  )}
                </div>
              ))}
              <div>
                <Button
                  variant="link"
                  size="sm"
                  iconLeft="plus"
                  onClick={() => setNoteForm(prev => ({ ...prev, action_items: [...prev.action_items, ''] }))}
                >
                  Add Action Item
                </Button>
              </div>
            </div>
          </div>

          <div className="ml-grid" style={{ ['--min' as string]: '200px' }}>
            <Select
              label="Mood"
              value={noteForm.mood}
              onChange={e => setNoteForm(prev => ({ ...prev, mood: e.target.value }))}
              options={[
                { value: '', label: 'Select a mood' },
                { value: 'positive', label: 'Positive' },
                { value: 'neutral', label: 'Neutral' },
                { value: 'concerned', label: 'Concerned' },
                { value: 'struggling', label: 'Struggling' },
              ]}
            />
            <TextField
              label="Next meeting date"
              type="date"
              value={noteForm.next_meeting_date}
              onChange={e => setNoteForm(prev => ({ ...prev, next_meeting_date: e.target.value }))}
            />
          </div>
        </div>
      </Modal>
    </AppLayout>
  );
}
