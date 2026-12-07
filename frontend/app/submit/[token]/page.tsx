'use client';

import React from 'react';
import Link from 'next/link';
import { useTheme } from '@/contexts/ThemeContext';
import { Logo } from '@/components/mentorled';

/**
 * Challenge submissions now require a logged-in applicant account.
 * The old anonymous token link points here and guides users to log in or apply.
 */
export default function SubmitRedirectPage() {
  const { resolvedTheme } = useTheme();
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12" style={{ background: 'var(--bg-sunken)', color: 'var(--fg1)' }}>
      <div className="app-card app-card--pad app-fade w-full text-center" style={{ maxWidth: 440 }}>
        <div className="mb-6 flex justify-center">
          <Logo src={resolvedTheme === 'dark' ? '/brand/Logo_white.svg' : '/brand/mentorled-logo.svg'} height={24} />
        </div>
        <h1
          style={{
            margin: 0,
            fontFamily: 'var(--font-display)',
            fontSize: 24,
            lineHeight: '30px',
            fontWeight: 600,
            letterSpacing: '-0.01em',
          }}
        >
          Sign In to Submit
        </h1>
        <p className="mb-6 mt-2" style={{ color: 'var(--fg2)', fontSize: 15, lineHeight: '24px' }}>
          Challenge submissions now happen in your applicant portal. Log in to see the challenges assigned to your
          cohort and submit your work.
        </p>
        <div className="flex flex-col gap-3">
          <Link href="/login" className="ml-btn ml-btn--primary ml-btn--md" style={{ width: '100%' }}>
            Log In
          </Link>
          <Link href="/apply" className="ml-btn ml-btn--secondary ml-btn--md" style={{ width: '100%' }}>
            Apply to a Cohort
          </Link>
        </div>
      </div>
    </div>
  );
}
