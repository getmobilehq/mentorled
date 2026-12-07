'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { authAPI, cohortsAPI } from '@/lib/api';
import { trackLabel, day } from '@/lib/labels';
import { AnimatedIcon, Banner, Button, Checkbox, EmptyState, Logo, Select, TextField } from '@/components/mentorled';

interface OpenCohort {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
}

const ROLES = ['product_manager', 'product_designer', 'frontend', 'backend', 'qa', 'project_manager'].map((value) => ({
  value,
  label: trackLabel(value),
}));

export default function ApplyPage() {
  const { setSession } = useAuth();
  const { resolvedTheme } = useTheme();
  const [cohorts, setCohorts] = useState<OpenCohort[]>([]);
  const [loadingCohorts, setLoadingCohorts] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    cohort_id: '',
    name: '',
    email: '',
    role: 'frontend',
    password: '',
    portfolio_url: '',
    github_url: '',
    linkedin_url: '',
    project_description: '',
    time_commitment: false,
  });

  useEffect(() => {
    cohortsAPI
      .listOpen()
      .then((res) => {
        setCohorts(res.data);
        if (res.data.length > 0) {
          setForm((f) => ({ ...f, cohort_id: res.data[0].id }));
        }
      })
      .catch(() => setError('Could not load open cohorts.'))
      .finally(() => setLoadingCohorts(false));
  }, []);

  const update = (key: string, value: any) => setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.cohort_id) {
      setError('Please select a cohort.');
      return;
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await authAPI.apply(form);
      const { access_token, refresh_token, user } = res.data;
      setSession(access_token, refresh_token, user); // redirects to /applicant-portal
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Application failed. Please try again.');
      setSubmitting(false);
    }
  };

  const selectedCohort = cohorts.find((c) => c.id === form.cohort_id);

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)', color: 'var(--fg1)' }}>
      <header style={{ borderBottom: '1px solid var(--border)' }}>
        <div className="mx-auto flex items-center justify-between px-4 py-4 sm:px-6" style={{ maxWidth: 1200 }}>
          <Logo src={resolvedTheme === 'dark' ? '/brand/Logo_white.svg' : '/brand/mentorled-logo.svg'} height={24} />
        </div>
      </header>

      <main className="mx-auto px-4 py-12 sm:px-6" style={{ maxWidth: 640 }}>
        <div className="app-fade">
          <h1
            style={{
              margin: 0,
              fontFamily: 'var(--font-display)',
              fontSize: 36,
              lineHeight: '42px',
              fontWeight: 600,
              letterSpacing: '-0.02em',
              textWrap: 'balance' as never,
            }}
          >
            Apply to a Cohort
          </h1>
          <p className="mt-3" style={{ color: 'var(--fg2)', fontSize: 16, lineHeight: '26px' }}>
            A full-time, 12-week remote programme on a live agile product team with experienced mentors. You&apos;ll be
            assigned to a team that suits your skills and aspirations.
          </p>

          <div className="app-card app-card--pad mt-8">
            {loadingCohorts ? (
              <div className="flex items-center justify-center gap-2 py-8" style={{ color: 'var(--fg3)' }}>
                <AnimatedIcon name="loader" size={20} label="Loading open cohorts" />
                Loading open cohorts
              </div>
            ) : cohorts.length === 0 ? (
              <EmptyState icon="calendar" title="No cohorts are open">
                There are no cohorts accepting applications right now. Please check back later.
                {error ? ` ${error}` : ''}
              </EmptyState>
            ) : (
              <form onSubmit={handleSubmit} className="ml-stack" style={{ gap: 20 }}>
                <Select
                  label="Cohort"
                  value={form.cohort_id}
                  onChange={(e) => update('cohort_id', e.target.value)}
                  required
                  help={selectedCohort?.start_date ? `Starts ${day(selectedCohort.start_date)}` : undefined}
                  options={cohorts.map((c) => ({ value: c.id, label: c.name }))}
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <TextField
                    label="Full name"
                    autoComplete="name"
                    value={form.name}
                    onChange={(e) => update('name', e.target.value)}
                    placeholder="Ada Lovelace"
                    required
                  />
                  <Select label="Track" value={form.role} onChange={(e) => update('role', e.target.value)} required options={ROLES} />
                </div>

                <TextField
                  label="Email address"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => update('email', e.target.value)}
                  placeholder="you@example.com"
                  required
                />

                <TextField
                  label="Password"
                  type="password"
                  autoComplete="new-password"
                  value={form.password}
                  onChange={(e) => update('password', e.target.value)}
                  placeholder="At least 8 characters"
                  help="You'll use this to log in and submit challenges."
                  required
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <TextField
                    label="GitHub (optional)"
                    value={form.github_url}
                    onChange={(e) => update('github_url', e.target.value)}
                    placeholder="github.com/you"
                  />
                  <TextField
                    label="Portfolio (optional)"
                    value={form.portfolio_url}
                    onChange={(e) => update('portfolio_url', e.target.value)}
                    placeholder="yoursite.com"
                  />
                </div>

                <TextField
                  label="LinkedIn (optional)"
                  value={form.linkedin_url}
                  onChange={(e) => update('linkedin_url', e.target.value)}
                  placeholder="linkedin.com/in/you"
                />

                <div className="ml-field">
                  <label htmlFor="apply-project" className="ml-field__label">
                    Tell us about a project you&apos;re proud of (optional)
                  </label>
                  <textarea
                    id="apply-project"
                    className="ml-input"
                    rows={3}
                    value={form.project_description}
                    onChange={(e) => update('project_description', e.target.value)}
                  />
                </div>

                <Checkbox
                  label="I can commit the required hours per week to the fellowship."
                  checked={form.time_commitment}
                  onChange={(e) => update('time_commitment', e.target.checked)}
                />

                {error && (
                  <Banner tone="danger" title="Application not sent">
                    {error}
                  </Banner>
                )}

                <Button type="submit" size="lg" loading={submitting} disabled={submitting} iconRight={submitting ? undefined : 'arrow-right'}>
                  Submit Application
                </Button>
              </form>
            )}
          </div>

          <p className="mt-6 text-center text-sm" style={{ color: 'var(--fg2)' }}>
            Already applied?{' '}
            <Link href="/login" className="font-semibold text-link hover:underline">
              Log In
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
