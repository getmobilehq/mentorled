/*
 * Navigation for the AppShell, grouped the way the design system's AdminDashboard
 * groups it: Admissions, Programme, Insights, Admin. Each role sees its own map.
 */

export interface NavItem {
  id: string; // the route
  label: string;
  icon: string; // a Mentorled icon name
  count?: number;
}

export interface NavGroup {
  title?: string;
  items: NavItem[];
}

export const adminNav: NavGroup[] = [
  { items: [{ id: '/', label: 'Dashboard', icon: 'grid' }] },
  {
    title: 'Admissions',
    items: [
      { id: '/cohorts', label: 'Cohorts', icon: 'calendar' },
      { id: '/applicants', label: 'Applicants', icon: 'users' },
      { id: '/screening', label: 'Screening', icon: 'clipboard' },
      { id: '/challenges', label: 'Challenges', icon: 'flag' },
      { id: '/microship', label: 'Microship', icon: 'target' },
    ],
  },
  {
    title: 'Programme',
    items: [
      { id: '/fellows', label: 'Fellows', icon: 'trending' },
      { id: '/teams', label: 'Teams', icon: 'user' },
      { id: '/sprints', label: 'Sprint Board', icon: 'repeat' },
      { id: '/check-ins', label: 'Check-ins', icon: 'activity' },
      { id: '/risk', label: 'Risk', icon: 'alert' },
      { id: '/delivery', label: 'Delivery', icon: 'shield' },
      { id: '/placement', label: 'Placement', icon: 'briefcase' },
    ],
  },
  {
    title: 'Insights',
    items: [
      { id: '/analytics', label: 'Analytics', icon: 'chart' },
      { id: '/reports', label: 'Reports', icon: 'file' },
      { id: '/audit-log', label: 'Audit Log', icon: 'list' },
    ],
  },
  {
    title: 'Admin',
    items: [
      { id: '/bulk-operations', label: 'Bulk Operations', icon: 'layers' },
      { id: '/notifications', label: 'Notifications', icon: 'bell' },
      { id: '/email-templates', label: 'Email Templates', icon: 'mail' },
      { id: '/settings', label: 'Settings', icon: 'settings' },
    ],
  },
];

export const fellowNav: NavGroup[] = [
  { items: [{ id: '/portal', label: 'My Portal', icon: 'home' }] },
  { title: 'Account', items: [{ id: '/settings', label: 'Settings', icon: 'settings' }] },
];

export const mentorNav: NavGroup[] = [
  { items: [{ id: '/mentor', label: 'My Teams', icon: 'users' }] },
  { title: 'Account', items: [{ id: '/settings', label: 'Settings', icon: 'settings' }] },
];

export const applicantNav: NavGroup[] = [
  { items: [{ id: '/applicant-portal', label: 'My Application', icon: 'home' }] },
  { title: 'Account', items: [{ id: '/settings', label: 'Settings', icon: 'settings' }] },
];

export function navForRole(role?: string): NavGroup[] {
  if (role === 'viewer') return fellowNav;
  if (role === 'reviewer') return mentorNav;
  if (role === 'applicant') return applicantNav;
  return adminNav;
}

/** The nav id that owns a pathname: exact for the home routes, longest prefix otherwise. */
export function activeNavId(groups: NavGroup[], pathname: string): string | undefined {
  const ids = groups.flatMap((g) => g.items.map((i) => i.id));
  if (ids.includes(pathname)) return pathname;
  return ids
    .filter((id) => id !== '/' && pathname.startsWith(id + '/'))
    .sort((a, b) => b.length - a.length)[0];
}
