'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppLayout } from '@/components/layout/AppLayout';
import { cohortsAPI } from '@/lib/api';
import { day } from '@/lib/labels';
import {
  AnimatedIcon,
  Banner,
  Button,
  Icon,
  Metric,
  PageHeader,
  Section,
  TextField,
} from '@/components/mentorled';

const STEPS = [
  { key: 'cohort', label: 'Cohort Details', icon: 'calendar' },
  { key: 'challenges', label: 'Challenge Planning', icon: 'flag' },
  { key: 'teams', label: 'Team Formation', icon: 'users' },
  { key: 'launch', label: 'Review and Launch', icon: 'zap' },
];

const CHALLENGE_KINDS = [
  { title: 'Screening challenge', text: 'Initial skills assessment for applicants' },
  { title: 'Microship challenge', text: 'In-depth project submission' },
  { title: 'Track challenges', text: 'Role-specific track assignments' },
];

const NEXT_STEPS = [
  'Create challenges on the Challenges page',
  'Import or add applicants through Bulk Operations',
  'Run screening evaluations',
  'Accept fellows and form teams',
  'Activate the cohort to begin the programme',
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);

  // Step 1: Cohort
  const [cohortName, setCohortName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [targetSize, setTargetSize] = useState(30);
  const [cohortCreated, setCohortCreated] = useState(false);
  const [cohortId, setCohortId] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  // Step 2: Challenge planning (guidance only)
  const [challengeNotes, setChallengeNotes] = useState('');

  // Step 3: Team planning
  const [teamSize, setTeamSize] = useState(4);
  const [teamCount, setTeamCount] = useState(0);

  const handleCreateCohort = async () => {
    setError('');
    setCreating(true);
    try {
      const res = await cohortsAPI.create({
        name: cohortName,
        start_date: startDate,
        end_date: endDate,
        target_size: targetSize,
      });
      setCohortId(res.data.id);
      setCohortCreated(true);
      setTeamCount(Math.ceil(targetSize / teamSize));
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Failed to create cohort');
    } finally {
      setCreating(false);
    }
  };

  const canProceed = () => {
    switch (step) {
      case 0: return cohortCreated;
      case 1: return true;
      case 2: return true;
      case 3: return true;
      default: return false;
    }
  };

  return (
    <AppLayout>
      <PageHeader
        title="New Cohort Setup"
        description="Follow the steps to set up a new cohort."
        meta={<span className="ml-num">Step {String(step + 1).padStart(2, '0')} / {String(STEPS.length).padStart(2, '0')}</span>}
      />

      <div className="ml-stack" style={{ maxWidth: 820 }}>
        {/* Progress: a numbered step list; finished steps can be revisited */}
        <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Setup steps">
          {STEPS.map((s, i) => {
            const done = i < step;
            const active = i === step;
            return (
              <li key={s.key}>
                <button
                  type="button"
                  onClick={() => i <= step && setStep(i)}
                  disabled={i > step}
                  aria-current={active ? 'step' : undefined}
                  className={`flex w-full items-center gap-3 rounded-lg border bg-raised px-3 py-2.5 text-left text-sm transition-colors disabled:cursor-default ${
                    active ? 'border-fg1 text-fg1' : done ? 'border-line text-fg1 hover:bg-sunken' : 'border-line text-fg3'
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border text-xs ${
                      done ? 'border-fg1 bg-fg1 text-raised' : active ? 'border-fg1' : 'border-line'
                    }`}
                    aria-hidden="true"
                  >
                    {done ? <Icon name="check" size={14} strokeWidth={2.5} /> : <span className="ml-num">{i + 1}</span>}
                  </span>
                  <span className="font-medium">{s.label}</span>
                  <span className="sr-only">{done ? ' (done)' : active ? ' (current)' : ''}</span>
                </button>
              </li>
            );
          })}
        </ol>

        {/* Step 1: Cohort Details */}
        {step === 0 && (
          <Section title="Cohort details" description="Name the cohort and set its dates. You can change these later." className="app-fade">
            {cohortCreated ? (
              <div className="ml-cell-row" role="status">
                <AnimatedIcon name="check" size={24} label="Cohort created" />
                <span className="ml-cell">
                  <b>Cohort &ldquo;{cohortName}&rdquo; created</b>
                  <small>You can go on to the next step.</small>
                </span>
              </div>
            ) : (
              <div className="ml-stack" style={{ gap: 16 }}>
                <TextField
                  label="Cohort name"
                  type="text"
                  value={cohortName}
                  onChange={(e) => setCohortName(e.target.value)}
                  placeholder="For example, Cohort January 2027"
                  required
                />
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <TextField label="Start date" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
                  <TextField label="End date" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
                </div>
                <TextField
                  label="Target size"
                  type="number"
                  value={targetSize}
                  onChange={(e) => setTargetSize(Number(e.target.value))}
                  min={1}
                  max={500}
                  help="How many fellows you plan to accept"
                />
                {error && <Banner tone="danger">{error}</Banner>}
                <div>
                  <Button
                    variant="primary"
                    onClick={handleCreateCohort}
                    loading={creating}
                    disabled={!cohortName || !startDate || !endDate || creating}
                  >
                    Create Cohort
                  </Button>
                </div>
              </div>
            )}
          </Section>
        )}

        {/* Step 2: Challenge Planning */}
        {step === 1 && (
          <Section
            title="Challenge planning"
            description="Plan the challenges for your cohort. You can create them in detail later from the Challenges page."
            className="app-fade"
          >
            <div className="ml-stack" style={{ gap: 16 }}>
              <div className="ml-grid" style={{ ['--min' as string]: '200px' }}>
                {CHALLENGE_KINDS.map((c) => (
                  <div key={c.title} className="rounded-lg border border-line p-4">
                    <h3 className="text-sm font-semibold text-fg1">{c.title}</h3>
                    <p className="mt-1 text-sm text-fg2">{c.text}</p>
                  </div>
                ))}
              </div>
              <div className="ml-field">
                <label className="ml-field__label" htmlFor="challenge-notes">Planning notes</label>
                <textarea
                  id="challenge-notes"
                  className="ml-input"
                  value={challengeNotes}
                  onChange={(e) => setChallengeNotes(e.target.value)}
                  rows={4}
                  placeholder="Outline your challenge strategy, timelines and requirements"
                />
              </div>
            </div>
          </Section>
        )}

        {/* Step 3: Team Formation */}
        {step === 2 && (
          <Section
            title="Team formation"
            description="Plan the team structure. Teams can be created from the Teams page after fellows are accepted."
            className="app-fade"
          >
            <div className="ml-stack" style={{ gap: 16 }}>
              <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2">
                <TextField
                  label="Team size"
                  type="number"
                  value={teamSize}
                  onChange={(e) => { setTeamSize(Number(e.target.value)); setTeamCount(Math.ceil(targetSize / Number(e.target.value))); }}
                  min={2}
                  max={10}
                />
                <Metric label="Estimated teams" value={teamCount} note={`For ${targetSize} fellows`} />
              </div>
              <Banner tone="info">
                Teams get a sprint schedule (6 sprints, 6 meetings each) automatically once fellows are assigned.
              </Banner>
            </div>
          </Section>
        )}

        {/* Step 4: Review & Launch */}
        {step === 3 && (
          <Section title="Review and launch" description="Check the plan, then set up what comes next." className="app-fade">
            <div className="ml-stack" style={{ gap: 16 }}>
              <div className="ml-grid" style={{ ['--min' as string]: '200px' }}>
                <Metric label="Cohort" value={cohortName || 'Not named'} />
                <Metric label="Timeline" value={startDate && endDate ? `${day(startDate)} to ${day(endDate)}` : 'Not set'} />
                <Metric label="Target size" value={targetSize} unit=" fellows" />
                <Metric label="Teams" value={teamCount} note={`Teams of ${teamSize}`} />
              </div>

              <div>
                <h3 className="mb-2 text-sm font-semibold text-fg1">Next steps</h3>
                <ol className="divide-y divide-line rounded-lg border border-line">
                  {NEXT_STEPS.map((t, i) => (
                    <li key={t} className="flex items-center gap-3 px-4 py-2.5 text-sm text-fg2">
                      <span className="ml-num text-fg3">{String(i + 1).padStart(2, '0')}</span>
                      {t}
                    </li>
                  ))}
                </ol>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button variant="primary" iconLeft="flag" onClick={() => router.push('/challenges')}>
                  Set Up Challenges
                </Button>
                <Button variant="secondary" onClick={() => router.push('/cohorts')}>
                  Go to Cohorts
                </Button>
                <Button variant="secondary" onClick={() => router.push('/')}>
                  Dashboard
                </Button>
              </div>
            </div>
          </Section>
        )}

        {/* Navigation */}
        <div className="flex justify-between">
          <Button size="sm" variant="ghost" iconLeft="chevron-left" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
            Back
          </Button>
          {step < STEPS.length - 1 && (
            <Button
              size="sm"
              variant={step === 0 && !cohortCreated ? 'secondary' : 'primary'}
              iconRight="chevron-right"
              disabled={!canProceed()}
              onClick={() => setStep((s) => s + 1)}
            >
              Next
            </Button>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
