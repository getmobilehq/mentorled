'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { cohortsAPI, reportsAPI } from '@/lib/api';
import { trackLabel, words } from '@/lib/labels';
import {
  AnimatedIcon,
  Badge,
  BarList,
  Button,
  DataTable,
  EmptyState,
  Icon,
  Metric,
  PageHeader,
  ProgressBar,
  ScoreBar,
  Section,
  Select,
  StatusBadge,
} from '@/components/mentorled';

interface Cohort {
  id: string;
  name: string;
  status: string;
}

interface ReportData {
  cohort: { id: string; name: string; status: string; start_date: string; end_date: string };
  summary: {
    total_applicants: number;
    total_fellows: number;
    evaluations_completed: number;
    sprints_total: number;
    sprints_completed: number;
    attendance_rate: number;
    total_check_ins: number;
  };
  pipeline: Record<string, number>;
  risk_distribution: Record<string, number>;
  fellow_status: Record<string, number>;
  milestones: {
    m1_avg: number | null; m1_count: number;
    m2_avg: number | null; m2_count: number;
    m3_avg: number | null; m3_count: number;
    final_avg: number | null; final_count: number;
  };
  fellows: {
    id: string; name: string; email: string; role: string; status: string;
    risk_level: string; risk_score: number;
    m1: number | null; m2: number | null; m3: number | null; final: number | null;
    warnings: number;
  }[];
  generated_at: string;
}

type FellowRow = ReportData['fellows'][number];

/** Risk in words, with state tones. */
const RISK: Record<string, { label: string; tone: 'success' | 'warning' | 'danger' }> = {
  on_track: { label: 'On track', tone: 'success' },
  monitor: { label: 'Watch', tone: 'warning' },
  at_risk: { label: 'At risk', tone: 'danger' },
  critical: { label: 'Critical', tone: 'danger' },
};

const riskLabel = (level: string) => RISK[level]?.label || words(level);

function RiskBadge({ level }: { level: string }) {
  const r = RISK[level];
  return r ? <Badge tone={r.tone} dot>{r.label}</Badge> : <StatusBadge status={level} label={words(level)} />;
}

const score = (v: number | null) => (v == null ? <span style={{ color: 'var(--fg3)' }}>Not scored</span> : <span className="ml-num">{v}</span>);

export default function ReportsPage() {
  const [cohorts, setCohorts] = useState<Cohort[]>([]);
  const [selectedCohort, setSelectedCohort] = useState('');
  const [report, setReport] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const res = await cohortsAPI.list();
        setCohorts(res.data);
        if (res.data.length > 0) setSelectedCohort(res.data[0].id);
      } catch { /* */ }
    })();
  }, []);

  const generateReport = useCallback(async () => {
    if (!selectedCohort) return;
    setLoading(true);
    try {
      const res = await reportsAPI.stakeholder(selectedCohort);
      setReport(res.data);
    } catch { /* */ } finally {
      setLoading(false);
    }
  }, [selectedCohort]);

  const handleDownload = async (type: 'csv' | 'pdf') => {
    if (!selectedCohort) return;
    setDownloading(type);
    try {
      const res = type === 'csv'
        ? await reportsAPI.downloadCsv(selectedCohort)
        : await reportsAPI.downloadPdf(selectedCohort);

      const blob = new Blob([res.data], {
        type: type === 'csv' ? 'text/csv' : 'text/html',
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cohort_report.${type === 'csv' ? 'csv' : 'html'}`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch { /* */ } finally {
      setDownloading('');
    }
  };

  const totalRisk = report
    ? Object.values(report.risk_distribution).reduce((a, b) => a + b, 0)
    : 0;

  const milestones = report
    ? [
        { label: 'Milestone 1', avg: report.milestones.m1_avg, count: report.milestones.m1_count },
        { label: 'Milestone 2', avg: report.milestones.m2_avg, count: report.milestones.m2_count },
        { label: 'Milestone 3', avg: report.milestones.m3_avg, count: report.milestones.m3_count },
        { label: 'Final score', avg: report.milestones.final_avg, count: report.milestones.final_count },
      ]
    : [];

  const columns = [
    {
      key: 'name',
      label: 'Fellow',
      sortable: true,
      render: (f: FellowRow) => (
        <span className="ml-cell">
          <b>{f.name}</b>
          {f.email ? <small>{f.email}</small> : null}
        </span>
      ),
    },
    { key: 'role', label: 'Track', sortable: true, render: (f: FellowRow) => trackLabel(f.role), export: (f: FellowRow) => trackLabel(f.role) },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (f: FellowRow) => <StatusBadge status={f.status} label={words(f.status)} />,
      export: (f: FellowRow) => words(f.status),
    },
    {
      key: 'risk_level',
      label: 'Risk',
      sortable: true,
      render: (f: FellowRow) => <RiskBadge level={f.risk_level} />,
      export: (f: FellowRow) => riskLabel(f.risk_level),
    },
    { key: 'm1', label: 'M1', sortable: true, align: 'right' as const, render: (f: FellowRow) => score(f.m1) },
    { key: 'm2', label: 'M2', sortable: true, align: 'right' as const, render: (f: FellowRow) => score(f.m2) },
    { key: 'm3', label: 'M3', sortable: true, align: 'right' as const, render: (f: FellowRow) => score(f.m3) },
    { key: 'final', label: 'Final', sortable: true, align: 'right' as const, render: (f: FellowRow) => (f.final == null ? score(null) : <b className="ml-num">{f.final}</b>) },
    { key: 'warnings', label: 'Warnings', sortable: true, align: 'right' as const, render: (f: FellowRow) => <span className="ml-num">{f.warnings}</span> },
  ];

  const downloadIcon = (type: 'csv' | 'pdf') =>
    downloading === type ? (
      <AnimatedIcon name="download" size={18} label={type === 'csv' ? 'Preparing CSV' : 'Preparing PDF'} />
    ) : (
      <Icon name={type === 'csv' ? 'download' : 'file'} size={18} />
    );

  return (
    <AppLayout>
      <PageHeader
        title="Reports"
        description="Generate a cohort report for stakeholders, then download it as a CSV or PDF."
        meta={report ? <>Generated <span className="ml-num">{new Date(report.generated_at).toLocaleString('en-GB')}</span></> : undefined}
      />

      <Section title="Cohort report" description="Choose the cohort the report covers.">
        <div className="flex flex-col sm:flex-row sm:items-end gap-3 flex-wrap">
          <div className="w-full sm:w-80">
            <Select
              label="Cohort"
              value={selectedCohort}
              onChange={(e) => { setSelectedCohort(e.target.value); setReport(null); }}
            >
              <option value="">Choose a cohort</option>
              {cohorts.map(c => (
                <option key={c.id} value={c.id}>{c.name} ({words(c.status)})</option>
              ))}
            </Select>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Button iconLeft="chart" onClick={generateReport} disabled={!selectedCohort || loading} loading={loading}>
              Generate Report
            </Button>
            <Button
              variant="secondary"
              onClick={() => handleDownload('csv')}
              disabled={!selectedCohort || downloading === 'csv'}
              aria-busy={downloading === 'csv'}
            >
              {downloadIcon('csv')}
              Download CSV
            </Button>
            <Button
              variant="secondary"
              onClick={() => handleDownload('pdf')}
              disabled={!selectedCohort || downloading === 'pdf'}
              aria-busy={downloading === 'pdf'}
            >
              {downloadIcon('pdf')}
              Download PDF
            </Button>
          </div>
        </div>
      </Section>

      {!report && !loading && (
        <EmptyState icon="chart" title="No report generated yet">
          {cohorts.length
            ? 'Choose a cohort and select Generate Report to see its numbers here.'
            : 'Reports need a cohort. Create one on the Cohorts page first.'}
        </EmptyState>
      )}

      {report && (
        <>
          {/* Headline numbers */}
          <div className="ml-grid app-fade" style={{ ['--min' as string]: '220px' }}>
            <Metric label="Total applicants" value={report.summary.total_applicants} note={report.cohort.name} />
            <Metric label="Active fellows" value={report.summary.total_fellows} note={`${report.summary.evaluations_completed} evaluations completed`} />
            <Metric label="Attendance rate" value={report.summary.attendance_rate} unit="%" note={`${report.summary.total_check_ins} check-ins recorded`}>
              <ProgressBar value={report.summary.attendance_rate} size="sm" name="Attendance rate" />
            </Metric>
            <Metric label="Sprints completed" value={`${report.summary.sprints_completed} / ${report.summary.sprints_total}`}>
              {report.summary.sprints_total > 0 ? (
                <ProgressBar value={report.summary.sprints_completed} max={report.summary.sprints_total} size="sm" name="Sprints completed" />
              ) : null}
            </Metric>
          </div>

          {/* Risk + milestones */}
          <div className="ml-grid" style={{ ['--min' as string]: '340px' }}>
            <Section title="Risk distribution" description="Fellows by current risk level">
              {totalRisk > 0 ? (
                <BarList
                  label="Fellows by risk level"
                  items={Object.entries(report.risk_distribution).map(([level, count]) => ({ label: riskLabel(level), value: count }))}
                  format={(n) => `${n} (${Math.round((n / totalRisk) * 100)}%)`}
                />
              ) : (
                <EmptyState icon="shield" title="No risk assessments yet">
                  Risk levels appear once fellows have been assessed.
                </EmptyState>
              )}
            </Section>

            <Section title="Milestone averages" description="Average score out of 4">
              <div className="ml-stack" style={{ gap: 'var(--space-4)' }}>
                {milestones.map(m => (
                  <div key={m.label}>
                    {m.avg !== null ? (
                      <ScoreBar label={m.label} value={Number(m.avg.toFixed(2))} max={4} />
                    ) : (
                      <div className="flex items-center justify-between text-sm">
                        <span>{m.label}</span>
                        <span style={{ color: 'var(--fg3)' }}>Not scored yet</span>
                      </div>
                    )}
                    <p className="text-xs mt-1" style={{ color: 'var(--fg3)' }}>{m.count} fellows scored</p>
                  </div>
                ))}
              </div>
            </Section>
          </div>

          {/* Pipeline */}
          <Section title="Applicant pipeline" description="Applicants by current status">
            {Object.keys(report.pipeline).length ? (
              <BarList
                label="Applicants by status"
                items={Object.entries(report.pipeline).map(([status, count]) => ({ label: words(status), value: count }))}
              />
            ) : (
              <EmptyState icon="users" title="No applicants yet">
                Applicants appear here once they apply to this cohort.
              </EmptyState>
            )}
          </Section>

          {/* Fellows */}
          <Section title="Fellow details" description={`${report.fellows.length} fellows in ${report.cohort.name}`} flush>
            <DataTable
              columns={columns}
              rows={report.fellows}
              searchPlaceholder="Search fellows"
              searchKeys={['name', 'email', 'role', 'status']}
              exportName="fellow-details"
              pageSize={15}
              empty={
                <EmptyState icon="users" title="No fellows yet">
                  Fellows appear here once applicants are accepted into this cohort.
                </EmptyState>
              }
            />
          </Section>
        </>
      )}
    </AppLayout>
  );
}
