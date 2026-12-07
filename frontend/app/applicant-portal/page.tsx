'use client';

import React, { useEffect, useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';
import { applicantsAPI, challengesAPI } from '@/lib/api';
import { day, trackLabel } from '@/lib/labels';
import {
  Banner,
  Button,
  EmptyState,
  Icon,
  PageHeader,
  Section,
  Select,
  StatusBadge,
  SubmissionLink,
  TextField,
  Timeline,
} from '@/components/mentorled';

interface Submission {
  id: string;
  challenge_ref: string | null;
  submission_url: string | null;
  submission_type: string | null;
  submitted_at: string | null;
  on_time: boolean | null;
}

interface MyApplication {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  cohort_name: string | null;
  applied_at: string | null;
  github_url?: string | null;
  portfolio_url?: string | null;
  linkedin_url?: string | null;
  submissions: Submission[];
}

interface Challenge {
  id: string;
  title: string;
  description: string;
  requirements: string[];
  role_type: string;
  submission_types: string[];
  deadline: string;
  sequence_number?: number | null;
  total_in_track?: number | null;
  duration_hours?: number | null;
}

/** Applicant-facing status: [StatusBadge status, label] */
const STATUS_BADGE: Record<string, [string, string]> = {
  applied: ['applied', 'Applied'],
  screening: ['screening', 'In screening'],
  eligible: ['eligible', 'Eligible'],
  not_eligible: ['not_eligible', 'Not eligible'],
  microship_pending: ['pending', 'Challenge pending'],
  microship_submitted: ['submitted', 'Challenge submitted'],
  microship_evaluated: ['reviewed', 'Challenge evaluated'],
  microship_completed: ['reviewed', 'Challenge evaluated'],
  accepted: ['accepted', 'Accepted'],
  rejected: ['not_selected', 'Not selected'],
  withdrawn: ['withdrawn', 'Withdrawn'],
};

const SUBMISSION_TYPE_LABEL: Record<string, string> = {
  github: 'GitHub',
  figma: 'Figma',
  document: 'Document',
  other: 'Other',
};
const typeLabel = (t?: string | null) => (t ? SUBMISSION_TYPE_LABEL[t] || t.charAt(0).toUpperCase() + t.slice(1) : '');

const dateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

function ChallengeCard({
  challenge,
  submitted,
  onSubmitted,
}: {
  challenge: Challenge;
  submitted?: Submission;
  onSubmitted: () => void;
}) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState('');
  const [type, setType] = useState(challenge.submission_types[0] || 'github');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);

  const deadlinePassed = challenge.deadline && new Date(challenge.deadline) < new Date();

  const submit = async () => {
    if (!url.trim()) {
      toast('Please enter a submission link', 'error');
      return;
    }
    setBusy(true);
    try {
      await challengesAPI.submit(challenge.id, { submission_url: url, submission_type: type, notes });
      toast('Submission received', 'success');
      onSubmitted();
    } catch (err: any) {
      toast(err.response?.data?.detail || 'Submission failed', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className="app-card app-card--pad flex flex-col gap-4">
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {challenge.sequence_number && challenge.total_in_track ? (
            <div className="ml-kicker">
              Challenge {challenge.sequence_number} of {challenge.total_in_track}
            </div>
          ) : null}
          <h3 className="app-card__title">{challenge.title}</h3>
        </div>
        {submitted ? (
          <StatusBadge status="submitted" />
        ) : deadlinePassed ? (
          <StatusBadge status="closed" label="Closed" />
        ) : (
          <StatusBadge status="active" label="Open" />
        )}
      </header>

      <p className="m-0 whitespace-pre-line text-sm text-fg2">{challenge.description}</p>

      {challenge.requirements?.length > 0 && (
        <div className="ml-eval__block">
          <h4>Requirements</h4>
          <ul className="m-0 list-disc space-y-1 pl-5 text-sm text-fg2">
            {challenge.requirements.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-4 text-sm text-fg3">
        <span className="inline-flex items-center gap-1">
          <Icon name="clock" size={16} />
          Due <span className="ml-num">{dateTime(challenge.deadline)}</span>
        </span>
        {challenge.duration_hours && <span>About {challenge.duration_hours} hours of work</span>}
      </div>

      {submitted ? (
        <div className="flex flex-col gap-2">
          <p className="m-0 text-sm text-fg2">You submitted this challenge{submitted.submitted_at ? ` on ${day(submitted.submitted_at)}` : ''}.</p>
          {submitted.submission_url && <SubmissionLink url={submitted.submission_url} />}
        </div>
      ) : deadlinePassed ? (
        <p className="m-0 text-sm text-fg3">The deadline for this challenge has passed.</p>
      ) : !open ? (
        <div>
          <Button variant="secondary" iconLeft="upload" onClick={() => setOpen(true)}>
            Submit Work
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-4 border-t border-line pt-4">
          <Select label="Submission type" value={type} onChange={(e) => setType(e.target.value)}>
            {challenge.submission_types.map((t) => (
              <option key={t} value={t}>
                {typeLabel(t)}
              </option>
            ))}
          </Select>
          <TextField
            label="Submission link"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://github.com/you/repo"
            help="Make sure reviewers can open the link without asking for access."
          />
          <div className="ml-field">
            <label className="ml-field__label" htmlFor={`notes-${challenge.id}`}>
              Notes (optional)
            </label>
            <textarea id={`notes-${challenge.id}`} className="ml-input" value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} />
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={submit} loading={busy}>
              Submit
            </Button>
          </div>
        </div>
      )}
    </article>
  );
}

export default function ApplicantPortalPage() {
  const [app, setApp] = useState<MyApplication | null>(null);
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const [appRes, chRes] = await Promise.all([
        applicantsAPI.me(),
        challengesAPI.myChallenges().catch(() => ({ data: [] })),
      ]);
      setApp(appRes.data);
      setChallenges(chRes.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Could not load your application.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const submittedByChallenge = new Map<string, Submission>();
  app?.submissions.forEach((s) => { if (s.challenge_ref) submittedByChallenge.set(s.challenge_ref, s); });

  const badge = app ? STATUS_BADGE[app.status] || [app.status, app.status.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase())] : null;

  const timeline = app
    ? [
        ...(app.applied_at
          ? [{ title: 'You applied', time: day(app.applied_at), body: `${trackLabel(app.role)}${app.cohort_name ? ` · ${app.cohort_name}` : ''}`, icon: 'file' }]
          : []),
        ...app.submissions
          .filter((s) => s.submitted_at)
          .sort((a, b) => new Date(a.submitted_at!).getTime() - new Date(b.submitted_at!).getTime())
          .map((s) => {
            const ch = s.challenge_ref ? challenges.find((c) => c.id === s.challenge_ref) : undefined;
            return {
              title: ch ? `You submitted ${ch.title}` : 'You submitted a challenge',
              time: day(s.submitted_at),
              body: s.submission_url ? <SubmissionLink url={s.submission_url} compact /> : undefined,
              meta: s.on_time === false ? 'Submitted after the deadline' : s.on_time ? 'Submitted on time' : undefined,
              icon: 'upload',
              tone: s.on_time === false ? ('warning' as const) : undefined,
            };
          }),
      ]
    : [];

  return (
    <AppLayout>
      <PageHeader title="My Application" description="Track your status and submit your challenges." />

      {loading ? (
        <PageSkeleton />
      ) : error ? (
        <Banner tone="danger" title="Your application could not be loaded">
          {error}
        </Banner>
      ) : app ? (
        <>
          {app.status === 'accepted' && (
            <Banner tone="success" title="You've been accepted">
              Congratulations. Your fellow portal will be available shortly.
            </Banner>
          )}

          <Section
            title={app.name}
            description={`${trackLabel(app.role)} · ${app.cohort_name || 'Cohort'}`}
            action={badge ? <StatusBadge status={badge[0]} label={badge[1]} /> : null}
          >
            {timeline.length ? (
              <Timeline items={timeline} />
            ) : (
              <p className="m-0 text-sm text-fg3">Your application history will appear here.</p>
            )}
          </Section>

          <Section title="Your Challenges" description="Submit a link to your work before each deadline">
            {challenges.length === 0 ? (
              <EmptyState icon="flag" title="No challenges are open for you">
                We&apos;ll notify you when one is assigned.
              </EmptyState>
            ) : (
              <div className="ml-grid" style={{ ['--min' as string]: '340px' }}>
                {challenges.map((c) => (
                  <ChallengeCard key={c.id} challenge={c} submitted={submittedByChallenge.get(c.id)} onSubmitted={load} />
                ))}
              </div>
            )}
          </Section>
        </>
      ) : null}
    </AppLayout>
  );
}
