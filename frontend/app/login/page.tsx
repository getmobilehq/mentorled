'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth, roleHome } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { AnimatedIcon, Banner, Button, Logo, TextField } from '@/components/mentorled';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, isAuthenticated, user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { resolvedTheme } = useTheme();

  // Redirect if already authenticated
  useEffect(() => {
    if (!authLoading && isAuthenticated && user) {
      router.push(roleHome(user.role));
    }
  }, [isAuthenticated, authLoading, user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="app-auth__main" style={{ minHeight: '100vh' }}>
        <AnimatedIcon name="loader" size={28} label="Loading" />
      </div>
    );
  }

  if (isAuthenticated) {
    return null;
  }

  return (
    <div className="app-auth">
      <aside className="app-auth__side">
        <Logo src="/brand/Logo_white.svg" height={26} />
        <div>
          <h2>Run admissions, cohorts and fellowships in one place</h2>
          <p>
            A full-time, 12-week remote programme that puts junior developers, designers, product managers, project
            managers and software testers on live agile product teams with experienced mentors.
          </p>
        </div>
        <small>Ops Platform v1.0</small>
      </aside>

      <main className="app-auth__main">
        <form onSubmit={handleSubmit} className="app-auth__form app-fade" noValidate={false}>
          <span className="app-auth__logo">
            <Logo src={resolvedTheme === 'dark' ? '/brand/Logo_white.svg' : '/brand/mentorled-logo.svg'} height={24} />
          </span>
          <h1>Sign In</h1>
          <p>Use the email and password for your Mentorled account.</p>

          <TextField
            id="email"
            label="Email address"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />
          <TextField
            id="password"
            label="Password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Your password"
            required
          />

          {error && (
            <Banner tone="danger" title="Not signed in">
              {error}
            </Banner>
          )}

          <Button type="submit" size="lg" loading={loading} iconRight={loading ? undefined : 'arrow-right'}>
            Sign In
          </Button>

          <p className="text-center text-sm text-gray-600 dark:text-gray-300">
            Want to join a cohort?{' '}
            <Link href="/apply" className="font-semibold text-link hover:underline">
              Apply Now
            </Link>
          </p>
        </form>
      </main>
    </div>
  );
}
