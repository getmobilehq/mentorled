'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useRealtime } from '@/contexts/RealtimeContext';
import { notificationsAPI } from '@/lib/api';
import { AppNotification } from '@/types';
import { AnimatedIcon, Avatar, Badge, Button, Icon, IconButton } from '@/components/mentorled';

const NOTIFICATION_ICONS: Record<string, string> = {
  risk_alert: 'shield',
  warning_issued: 'alert',
  evaluation: 'clipboard',
  acceptance: 'check-circle',
  batch_complete: 'layers',
  meeting: 'calendar',
  check_in: 'activity',
  sprint: 'repeat',
  system: 'info',
};

const ROLE_LABEL: Record<string, string> = {
  admin: 'Admin',
  reviewer: 'Mentor',
  viewer: 'Fellow',
  applicant: 'Applicant',
};

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

/** Closes a popover when the user clicks outside it or presses Escape. */
function useDismiss(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, close]);
  return ref;
}

/** Top-bar controls for the AppShell: live status, notifications and the account menu. */
export function TopBarActions() {
  const { user, logout } = useAuth();
  const { connected, subscribe } = useRealtime();
  const router = useRouter();
  const [notifOpen, setNotifOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unread, setUnread] = useState(0);
  const [ring, setRing] = useState(0); // bumps when a new notification arrives
  const lastUnread = useRef<number | null>(null);

  const closeNotif = useCallback(() => setNotifOpen(false), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const notifRef = useDismiss(notifOpen, closeNotif);
  const menuRef = useDismiss(menuOpen, closeMenu);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await notificationsAPI.list({ limit: 15 });
      const count = res.data.unread_count || 0;
      setNotifications(res.data.notifications || []);
      setUnread(count);
      if (lastUnread.current !== null && count > lastUnread.current) setRing((r) => r + 1);
      lastUnread.current = count;
    } catch {
      // notifications are non-critical
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
    const id = setInterval(fetchNotifications, 30000);
    return () => clearInterval(id);
  }, [fetchNotifications]);

  useEffect(() => subscribe('notification_created', () => fetchNotifications()), [subscribe, fetchNotifications]);

  useEffect(() => {
    if (notifOpen) fetchNotifications();
  }, [notifOpen, fetchNotifications]);

  const markAllRead = async () => {
    try {
      await notificationsAPI.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnread(0);
      lastUnread.current = 0;
    } catch { /* ignore */ }
  };

  const openNotification = async (n: AppNotification) => {
    if (!n.is_read) {
      try {
        await notificationsAPI.markRead([n.id]);
        setNotifications((prev) => prev.map((x) => (x.id === n.id ? { ...x, is_read: true } : x)));
        setUnread((c) => Math.max(0, c - 1));
      } catch { /* ignore */ }
    }
    if (n.action_url) {
      setNotifOpen(false);
      router.push(n.action_url);
    }
  };

  return (
    <>
      <span className="app-live" title={connected ? 'Live updates on' : 'Connecting to live updates'}>
        {connected ? <AnimatedIcon name="live" size={14} label="Live updates on" /> : <span className="app-live__off" aria-hidden />}
      </span>

      <div className="app-pop" ref={notifRef}>
        <button
          type="button"
          className="ml-iconbtn ml-iconbtn--md"
          aria-label={unread ? `${unread} unread notifications` : 'Notifications'}
          aria-expanded={notifOpen}
          aria-haspopup="dialog"
          onClick={() => setNotifOpen((o) => !o)}
        >
          <AnimatedIcon key={ring} name="bell" size={20} play={ring > 0} />
          {unread > 0 ? <span className="ml-iconbtn__badge" aria-hidden="true" /> : null}
        </button>

        {notifOpen && (
          <div className="app-pop__panel app-pop__panel--wide" role="dialog" aria-label="Notifications">
            <div className="app-pop__head">
              <h3>Notifications</h3>
              {unread > 0 && (
                <Button variant="link" size="sm" iconLeft="check" onClick={markAllRead}>
                  Mark All Read
                </Button>
              )}
            </div>
            <div className="app-pop__list">
              {notifications.length === 0 ? (
                <p className="app-pop__empty">No notifications yet. New alerts about applicants, fellows and sprints appear here.</p>
              ) : (
                notifications.map((n) => (
                  <button key={n.id} type="button" className={`app-notif${n.is_read ? '' : ' is-unread'}`} onClick={() => openNotification(n)}>
                    <Icon name={NOTIFICATION_ICONS[n.type] || 'bell'} size={18} />
                    <span className="app-notif__text">
                      <b>{n.title}</b>
                      <span>{n.message}</span>
                      <time>{timeAgo(n.created_at)}</time>
                    </span>
                    {!n.is_read && <span className="app-notif__dot" aria-label="Unread" />}
                  </button>
                ))
              )}
            </div>
            <div className="app-pop__foot">
              <Button variant="ghost" size="sm" iconRight="arrow-right" onClick={() => { setNotifOpen(false); router.push('/notifications'); }}>
                View All
              </Button>
            </div>
          </div>
        )}
      </div>

      {user && (
        <div className="app-pop" ref={menuRef}>
          <button
            type="button"
            className="app-user"
            aria-label="Account menu"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            onClick={() => setMenuOpen((o) => !o)}
          >
            <Avatar name={user.full_name} size={32} tone="brand" />
            <span className="app-user__text">
              <b>{user.full_name}</b>
              <small>{ROLE_LABEL[user.role] || user.role}</small>
            </span>
            <Icon name="chevron-down" size={16} />
          </button>

          {menuOpen && (
            <div className="app-pop__panel" role="menu">
              <div className="app-pop__who">
                <b>{user.full_name}</b>
                <span>{user.email}</span>
                <Badge tone="neutral">{ROLE_LABEL[user.role] || user.role}</Badge>
              </div>
              <button type="button" role="menuitem" className="app-menuitem" onClick={() => { setMenuOpen(false); router.push('/settings'); }}>
                <Icon name="settings" size={18} /> Settings
              </button>
              <button type="button" role="menuitem" className="app-menuitem" onClick={() => { setMenuOpen(false); logout(); }}>
                <Icon name="logout" size={18} /> Sign Out
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}

/** @deprecated The AppShell top bar replaces the old header. Kept so stray imports still compile. */
export const Header = TopBarActions;
