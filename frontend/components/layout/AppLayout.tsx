'use client';

import { ReactNode, useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { AppShell, SearchField } from '@/components/mentorled';
import { TopBarActions } from './Header';
import { activeNavId, navForRole, NavGroup } from './Sidebar';
import { analyticsAPI } from '@/lib/api';

const LOGO = '/brand/mentorled-logo.svg';
const LOGO_DARK = '/brand/Logo_white.svg';

/** The sidebar count shows work waiting (applications to screen), not totals. */
function useWaitingCounts(enabled: boolean) {
  const [screening, setScreening] = useState<number | undefined>();
  useEffect(() => {
    if (!enabled) return;
    analyticsAPI
      .getOverview()
      .then((res) => {
        const inReview = res.data.outcomes?.find((o: { label: string }) => o.label === 'In review');
        setScreening(inReview?.value || undefined);
      })
      .catch(() => undefined);
  }, [enabled]);
  return { screening };
}

function withCounts(groups: NavGroup[], counts: { screening?: number }): NavGroup[] {
  return groups.map((g) => ({
    ...g,
    items: g.items.map((i) => (i.id === '/screening' && counts.screening ? { ...i, count: counts.screening } : i)),
  }));
}

function GlobalSearch() {
  const router = useRouter();
  const [q, setQ] = useState('');
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        const term = q.trim();
        if (term) router.push(`/applicants?search=${encodeURIComponent(term)}`);
      }}
    >
      <SearchField placeholder="Search applicants" label="Search applicants" value={q} onChange={(e) => setQ(e.target.value)} />
    </form>
  );
}

export function AppLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const isAdmin = !user?.role || user.role === 'admin';
  const counts = useWaitingCounts(isAdmin);
  const nav = withCounts(navForRole(user?.role), counts);

  return (
    <ProtectedRoute>
      <AppShell
        logoSrc={LOGO}
        logoSrcDark={LOGO_DARK}
        nav={nav}
        active={activeNavId(nav, pathname)}
        onSelect={(id) => router.push(id)}
        theme={resolvedTheme}
        onToggleTheme={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
        search={isAdmin ? <GlobalSearch /> : undefined}
        topActions={<TopBarActions />}
        product="Ops Platform v1.0"
      >
        <div id="main-content" className="app-page">
          <ErrorBoundary>{children}</ErrorBoundary>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
