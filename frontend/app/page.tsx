'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppLayout } from '@/components/layout/AppLayout';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { analyticsAPI } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import type { DashboardOverview } from '@/types';
import { day, trackLabel } from '@/lib/labels';
import {
  AnimatedIcon,
  Banner,
  BarChart,
  Button,
  DataTable,
  DonutChart,
  EmptyState,
  Metric,
  PageHeader,
  ProgressBar,
  Section,
  Sparkline,
  StatusBadge,
  SubmissionLink,
} from '@/components/mentorled';

const REFRESH_MS = 60_000;

const OUTCOME_TONE: Record<string, 'success' | 'info' | 'warning' | 'neutral' | 'danger'> = {
  Accepted: 'success',
  Shortlisted: 'info',
  'In review': 'warning',
  'Not selected': 'neutral',
  Withdrawn: 'neutral',
};

const SUBMISSION_STATUS: Record<string, string> = {
  progress: 'accepted',
  borderline: 'pending',
  do_not_progress: 'not_selected',
};
const SUBMISSION_LABEL: Record<string, string> = {
  progress: 'Progress',
  borderline: 'Borderline',
  do_not_progress: 'Not progressing',
};

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

type Row = DashboardOverview['recent_submissions'][number];

export default function Dashboard() {
  const router = useRouter();
  const { user } = useAuth();
  const [data, setData] = useState<DashboardOverview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [justRefreshed, setJustRefreshed] = useState(0);

  const load = useCallback(async (manual = false) => {
    if (manual) setRefreshing(true);
    try {
      const res = await analyticsAPI.getOverview();
      setData(res.data);
      setError(null);
      setUpdatedAt(new Date());
      if (manual) setJustRefreshed((n) => n + 1);
    } catch (e) {
      console.error('Error loading dashboard overview:', e);
      setError('The dashboard could not reach the server. Check that the backend is running, then refresh.');
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(() => load(), REFRESH_MS);
    return () => clearInterval(id);
  }, [load]);

  const firstName = user?.full_name?.split(' ')[0];

  if (!data && !error) {
    return (
      <AppLayout>
        <PageSkeleton />
      </AppLayout>
    );
  }

  const m = data?.metrics;
  const waiting = data?.waiting;
  const todo = waiting
    ? ([
        [waiting.to_screen, waiting.to_screen === 1 ? 'application is waiting to be screened' : 'applications are waiting to be screened', 'Screen', 'zap', '/screening'],
        [waiting.to_decide, waiting.to_decide === 1 ? 'applicant has finished the microship and needs a decision' : 'applicants have finished the microship and need a decision', 'Review', 'clipboard', '/microship'],
        [waiting.unreviewed_submissions, waiting.unreviewed_submissions === 1 ? 'submission is waiting for an evaluation' : 'submissions are waiting for an evaluation', 'Evaluate', 'target', '/challenges'],
      ] as const).filter((t) => t[0] > 0)
    : [];

  const columns = [
    {
      key: 'name',
      label: 'Applicant',
      sortable: true,
      render: (r: Row) => (
        <span className="ml-cell">
          <b>{r.name}</b>
          {r.email ? <small>{r.email}</small> : null}
        </span>
      ),
    },
    { key: 'track', label: 'Track', sortable: true, render: (r: Row) => trackLabel(r.track), export: (r: Row) => trackLabel(r.track) },
    { key: 'challenge', label: 'Challenge', sortable: true },
    {
      key: 'submitted_at',
      label: 'Submitted',
      sortable: true,
      render: (r: Row) => (
        <span className="ml-num">
          {day(r.submitted_at)}
          {r.on_time === false ? <> · <StatusBadge status="late" /></> : null}
        </span>
      ),
    },
    {
      key: 'submission_url',
      label: 'Submission',
      render: (r: Row) => (r.submission_url ? <SubmissionLink url={r.submission_url} compact /> : <span className="text-gray-500">Not supplied</span>),
    },
    {
      key: 'outcome',
      label: 'Evaluation',
      align: 'right' as const,
      sortable: true,
      render: (r: Row) =>
        r.outcome ? (
          <span className="ml-cell-row" style={{ justifyContent: 'flex-end' }}>
            <StatusBadge status={SUBMISSION_STATUS[r.outcome]} label={SUBMISSION_LABEL[r.outcome]} />
            {r.score != null ? <span className="ml-num text-sm">{Number(r.score).toFixed(1)} / 4</span> : null}
          </span>
        ) : (
          <StatusBadge status="pending" label="Awaiting review" />
        ),
      export: (r: Row) => (r.outcome ? SUBMISSION_LABEL[r.outcome] : 'Awaiting review'),
    },
  ];

  return (
    <AppLayout>
      <PageHeader
        title={`${greeting()}${firstName ? `, ${firstName}` : ''}`}
        description={
          m ? `${m.total_applications.toLocaleString('en-GB')} applications, ${m.alumni} alumni and ${m.cohorts} cohorts across ${m.tracks} tracks.` : undefined
        }
        meta={
          updatedAt ? (
            <>
              <AnimatedIcon name="live" size={14} label="Live data" />
              Live programme data · updated {updatedAt.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
              {justRefreshed ? <AnimatedIcon key={justRefreshed} name="check" size={14} label="Refreshed" /> : null}
            </>
          ) : undefined
        }
        actions={
          <Button variant="secondary" onClick={() => load(true)} disabled={refreshing} className="app-refresh">
            <span className="ml-cell-row">
              <AnimatedIcon name="refresh" size={18} play={refreshing} />
              Refresh
            </span>
          </Button>
        }
      />

      {error && (
        <Banner tone="danger" title="Dashboard data is out of date" action={<Button size="sm" variant="secondary" onClick={() => load(true)}>Try Again</Button>}>
          {error}
        </Banner>
      )}

      {data && m && (
        <>
          {/* Lead with the work that is waiting */}
          <Section title="Waiting for you" description="Work that moves applicants forward" flush>
            {todo.length ? (
              <div className="ml-todo">
                {todo.map(([n, text, action, icon, href]) => (
                  <div className="ml-todo__row" key={text}>
                    <b>{n.toLocaleString('en-GB')}</b>
                    <span>{text}</span>
                    <Button size="sm" variant="secondary" iconLeft={icon} onClick={() => router.push(href)}>
                      {action}
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState icon="check-circle" title="Nothing is waiting">
                Every application has been screened and every submission evaluated.
              </EmptyState>
            )}
          </Section>

          {/* Headline numbers */}
          <div className="ml-grid" style={{ ['--min' as string]: '240px' }}>
            <Metric label="Total applications" value={m.total_applications} note={`${m.committed.toLocaleString('en-GB')} pledged full-time commitment`}>
              {data.applications_by_month.length > 1 ? (
                <Sparkline values={data.applications_by_month.map((x) => x.count)} label="Applications per month" />
              ) : null}
            </Metric>
            <Metric label="Alumni" value={m.alumni} note={`Graduated fellows across ${data.by_track.filter((t) => t.alumni > 0).length} tracks`} />
            <Metric label="Selection rate" value={m.selection_rate} unit="%" note={`${m.selected.toLocaleString('en-GB')} of ${m.decided.toLocaleString('en-GB')} screened applicants progressed`}>
              <ProgressBar value={m.selection_rate} size="sm" name="Selection rate" />
            </Metric>
          </div>

          {/* Charts */}
          <div className="ml-grid" style={{ ['--min' as string]: '340px' }}>
            <Section title="Applications by track" description={`${m.total_applications.toLocaleString('en-GB')} applications against ${m.alumni} alumni`}>
              <BarChart
                data={data.by_track.map((t) => ({ label: trackLabel(t.track), value: t.applications, value2: t.alumni }))}
                series={['Applications', 'Alumni']}
                height={220}
                label="Applications and alumni by track"
              />
            </Section>
            <Section title="Screening outcomes" description="Every applicant, by current decision">
              <DonutChart
                segments={data.outcomes.map((o) => ({ label: o.label, value: o.value, tone: OUTCOME_TONE[o.label] || 'neutral' }))}
                centerLabel="applicants"
                label="Screening outcomes"
              />
            </Section>
          </div>

          {/* Recent submissions */}
          <Section
            title="Recent submissions"
            description="The five latest challenge submissions"
            flush
            action={
              <Button variant="ghost" size="sm" iconRight="arrow-right" className="app-cta" onClick={() => router.push('/challenges')}>
                View All
              </Button>
            }
          >
            <DataTable
              className="app-recent"
              columns={columns}
              rows={data.recent_submissions}
              search={false}
              pageSize={5}
              empty={
                <EmptyState icon="file" title="No submissions yet">
                  Challenge submissions appear here as applicants send them in.
                </EmptyState>
              }
            />
          </Section>
        </>
      )}
    </AppLayout>
  );
}
