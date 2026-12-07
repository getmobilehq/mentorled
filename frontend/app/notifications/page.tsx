'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { AppLayout } from '@/components/layout/AppLayout';
import { Modal } from '@/components/ui/Modal';
import { Pagination } from '@/components/ui/Pagination';
import { ConfirmDelete } from '@/components/ui/ConfirmDelete';
import { useAuth } from '@/contexts/AuthContext';
import { useRealtime } from '@/contexts/RealtimeContext';
import { notificationsAPI } from '@/lib/api';
import { AppNotification, NotificationType } from '@/types';
import { words } from '@/lib/labels';
import {
  AnimatedIcon,
  Badge,
  Button,
  Checkbox,
  Chip,
  EmptyState,
  Icon,
  PageHeader,
  SearchField,
  Section,
  Select,
  Skeleton,
  TextField,
} from '@/components/mentorled';

const NOTIFICATION_ICONS: Record<string, string> = {
  risk_alert: 'shield',
  warning_issued: 'alert',
  evaluation: 'clipboard',
  acceptance: 'check-circle',
  batch_complete: 'layers',
  meeting: 'calendar',
  check_in: 'activity',
  sprint: 'repeat',
  system: 'bell',
};

const TYPE_LABELS: Record<string, string> = {
  risk_alert: 'Risk Alerts',
  warning_issued: 'Warnings',
  evaluation: 'Evaluations',
  acceptance: 'Acceptances',
  batch_complete: 'Bulk Jobs',
  meeting: 'Meetings',
  check_in: 'Check-ins',
  sprint: 'Sprints',
  system: 'System',
};

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString('en-GB');
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' });
}

const PAGE_SIZE = 20;

export default function NotificationsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { subscribe } = useRealtime();
  const isAdmin = user?.role === 'admin';

  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);

  // Filters
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [readFilter, setReadFilter] = useState<string>('all'); // all | unread | read
  const [searchQuery, setSearchQuery] = useState('');
  const [searchInput, setSearchInput] = useState('');

  // Selection
  const [selected, setSelected] = useState<Set<string>>(new Set());

  // Broadcast modal
  const [broadcastOpen, setBroadcastOpen] = useState(false);
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [broadcastUrl, setBroadcastUrl] = useState('');
  const [broadcastSending, setBroadcastSending] = useState(false);

  // Bulk delete confirm
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number | boolean> = {
        limit: PAGE_SIZE,
        offset: page * PAGE_SIZE,
      };
      if (typeFilter) params.type = typeFilter;
      if (readFilter === 'unread') params.unread_only = true;
      if (searchQuery) params.search = searchQuery;

      const res = await notificationsAPI.list(params as any);
      let items = res.data.notifications || [];

      // Client-side filter for "read" since backend doesn't have read_only param
      if (readFilter === 'read') {
        items = items.filter((n: AppNotification) => n.is_read);
      }

      setNotifications(items);
      setUnreadCount(res.data.unread_count || 0);
      setTotal(res.data.total || 0);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [page, typeFilter, readFilter, searchQuery]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Real-time updates
  useEffect(() => {
    const unsub = subscribe('notification_created', () => {
      fetchNotifications();
    });
    return unsub;
  }, [subscribe, fetchNotifications]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0);
    setSearchQuery(searchInput);
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationsAPI.markAllRead();
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch { /* */ }
  };

  const handleMarkSelectedRead = async () => {
    const ids = Array.from(selected);
    if (ids.length === 0) return;
    try {
      await notificationsAPI.markRead(ids);
      setNotifications(prev =>
        prev.map(n => selected.has(n.id) ? { ...n, is_read: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - ids.filter(id => {
        const n = notifications.find(nn => nn.id === id);
        return n && !n.is_read;
      }).length));
      setSelected(new Set());
    } catch { /* */ }
  };

  const handleDeleteSelected = async () => {
    const ids = Array.from(selected);
    if (ids.length === 0) return;
    try {
      await notificationsAPI.bulkDelete(ids);
      setNotifications(prev => prev.filter(n => !selected.has(n.id)));
      setSelected(new Set());
      setTotal(prev => prev - ids.length);
    } catch { /* */ }
  };

  const handleNotificationClick = async (notif: AppNotification) => {
    if (!notif.is_read) {
      try {
        await notificationsAPI.markRead([notif.id]);
        setNotifications(prev =>
          prev.map(n => n.id === notif.id ? { ...n, is_read: true } : n)
        );
        setUnreadCount(prev => Math.max(0, prev - 1));
      } catch { /* */ }
    }
    if (notif.action_url) {
      router.push(notif.action_url);
    }
  };

  const toggleSelect = (id: string) => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selected.size === notifications.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(notifications.map(n => n.id)));
    }
  };

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    setBroadcastSending(true);
    try {
      await notificationsAPI.broadcast({
        title: broadcastTitle,
        message: broadcastMessage,
        action_url: broadcastUrl || undefined,
      });
      setBroadcastOpen(false);
      setBroadcastTitle('');
      setBroadcastMessage('');
      setBroadcastUrl('');
      fetchNotifications();
    } catch { /* */ } finally {
      setBroadcastSending(false);
    }
  };

  // Group notifications by date
  const grouped: { label: string; items: AppNotification[] }[] = [];
  let lastLabel = '';
  for (const n of notifications) {
    const label = formatDate(n.created_at);
    if (label !== lastLabel) {
      grouped.push({ label, items: [n] });
      lastLabel = label;
    } else {
      grouped[grouped.length - 1].items.push(n);
    }
  }

  const totalPages = Math.ceil(total / PAGE_SIZE);

  const hasFilters = !!(searchQuery || typeFilter || readFilter !== 'all');
  const allOnPage = selected.size === notifications.length && notifications.length > 0;

  return (
    <AppLayout>
      <PageHeader
        title="Notifications"
        description="Alerts, decisions and announcements across the programme. Select one to open it."
        meta={
          <>
            {unreadCount > 0 ? (
              <><AnimatedIcon name="bell" size={14} label="New notifications" /> <span className="ml-num">{unreadCount}</span> unread</>
            ) : (
              'All caught up'
            )}
            {' · '}<span className="ml-num">{total.toLocaleString('en-GB')}</span> total
          </>
        }
        actions={
          <>
            {unreadCount > 0 && (
              <Button variant="secondary" iconLeft="check" onClick={handleMarkAllRead}>
                Mark All Read
              </Button>
            )}
            {isAdmin && (
              <Button iconLeft="message" onClick={() => setBroadcastOpen(true)}>
                Broadcast
              </Button>
            )}
          </>
        }
      />

      {/* Filters & search */}
      <Section flush>
        <div className="flex flex-col gap-4" style={{ padding: 'var(--space-5) var(--space-6)' }}>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <form onSubmit={handleSearch} className="flex-1 flex gap-2 items-center">
              <SearchField
                className="flex-1"
                label="Search notifications"
                placeholder="Search notifications"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
              <Button type="submit" variant="secondary">Search</Button>
            </form>
            <div className="sm:w-44">
              <Select
                aria-label="Read status"
                value={readFilter}
                onChange={(e) => { setReadFilter(e.target.value); setPage(0); }}
                options={[
                  { value: 'all', label: 'All' },
                  { value: 'unread', label: 'Unread' },
                  { value: 'read', label: 'Read' },
                ]}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by type">
            <Chip selected={!typeFilter} onClick={() => { setTypeFilter(''); setPage(0); }}>
              All
            </Chip>
            {Object.entries(TYPE_LABELS).map(([key, label]) => {
              const count = notifications.filter(n => n.type === key).length;
              return (
                <Chip
                  key={key}
                  selected={typeFilter === key}
                  onClick={() => { setTypeFilter(typeFilter === key ? '' : key); setPage(0); }}
                >
                  <Icon name={NOTIFICATION_ICONS[key] || 'bell'} size={16} aria-hidden="true" />
                  {label}
                  <span className="ml-num" style={{ opacity: 0.7 }}>{count}</span>
                </Chip>
              );
            })}
          </div>
        </div>

        {/* Bulk actions */}
        {selected.size > 0 && (
          <div className="ml-table__bulk" role="status">
            <span>{selected.size} selected</span>
            <Button size="sm" variant="secondary" iconLeft="check" onClick={handleMarkSelectedRead}>
              Mark Read
            </Button>
            <Button size="sm" variant="secondary" iconLeft="trash" onClick={() => setConfirmDeleteOpen(true)}>
              Delete
            </Button>
            <Button size="sm" variant="link" onClick={() => setSelected(new Set())}>
              Clear
            </Button>
          </div>
        )}
      </Section>

      {/* Notification list */}
      {loading ? (
        <Section flush aria-busy="true" aria-label="Loading notifications">
          <div style={{ padding: 'var(--space-6)' }}>
            <Skeleton lines={6} />
          </div>
        </Section>
      ) : notifications.length === 0 ? (
        <Section flush>
          <EmptyState icon="bell" title="No notifications">
            {hasFilters ? 'Nothing matches these filters. Try a different search or clear a filter.' : 'You are all caught up. New alerts and announcements appear here.'}
          </EmptyState>
        </Section>
      ) : (
        <div className="ml-stack app-fade">
          <div className="px-1">
            <Checkbox label="Select all on this page" checked={allOnPage} onChange={toggleSelectAll} />
          </div>

          {grouped.map((group) => (
            <Section key={group.label} title={group.label} flush>
              <ul>
                {group.items.map((notif, i) => (
                  <li
                    key={notif.id}
                    className={`flex items-start gap-3 px-6 py-4 hover:bg-sunken ${i > 0 ? 'border-t border-line' : ''}`}
                    style={{ transition: 'background-color 120ms var(--ease-out)' }}
                  >
                    <input
                      type="checkbox"
                      className="mt-1"
                      aria-label={`Select ${notif.title}`}
                      checked={selected.has(notif.id)}
                      onChange={() => toggleSelect(notif.id)}
                    />
                    <span className="mt-0.5 flex-shrink-0" style={{ color: 'var(--fg2)' }}>
                      <Icon name={NOTIFICATION_ICONS[notif.type] || 'bell'} size={20} aria-hidden="true" />
                    </span>
                    <button
                      type="button"
                      onClick={() => handleNotificationClick(notif)}
                      className="flex-1 min-w-0 text-left"
                    >
                      <span className="flex items-center gap-2">
                        <span className={`text-sm ${!notif.is_read ? 'font-semibold' : 'font-medium'}`} style={{ color: notif.is_read ? 'var(--fg2)' : 'var(--fg1)' }}>
                          {notif.title}
                        </span>
                        {!notif.is_read && (
                          <>
                            <span
                              aria-hidden="true"
                              className="flex-shrink-0"
                              style={{ width: 8, height: 8, borderRadius: 'var(--radius-pill)', background: 'var(--info-mark)', display: 'inline-block' }}
                            />
                            <span className="sr-only">Unread</span>
                          </>
                        )}
                      </span>
                      <span className="block text-sm mt-0.5" style={{ color: 'var(--fg2)' }}>{notif.message}</span>
                      <span className="flex items-center gap-3 mt-1.5">
                        <span className="ml-num text-xs" style={{ color: 'var(--fg3)' }}>{timeAgo(notif.created_at)}</span>
                        <Badge tone="neutral">{TYPE_LABELS[notif.type] || words(notif.type)}</Badge>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </Section>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <Pagination
          currentPage={page + 1}
          totalPages={totalPages}
          totalItems={total}
          itemsPerPage={PAGE_SIZE}
          onPageChange={(p) => setPage(p - 1)}
        />
      )}

      {/* Bulk delete confirm */}
      <ConfirmDelete
        open={confirmDeleteOpen}
        onOpenChange={setConfirmDeleteOpen}
        entity={selected.size === 1 ? 'notification' : `${selected.size} notifications`}
        onConfirm={handleDeleteSelected}
      />

      {/* Broadcast Modal (admin only) */}
      <Modal
        open={broadcastOpen}
        onOpenChange={setBroadcastOpen}
        title="Broadcast Announcement"
        description="Everyone on the platform receives this as a notification."
        size="md"
        footer={
          <>
            <Button variant="ghost" type="button" onClick={() => setBroadcastOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="broadcast-form" iconLeft="message" loading={broadcastSending} disabled={broadcastSending}>
              Send Broadcast
            </Button>
          </>
        }
      >
        <form id="broadcast-form" onSubmit={handleBroadcast} className="flex flex-col gap-4">
          <TextField
            label="Title"
            value={broadcastTitle}
            onChange={(e) => setBroadcastTitle(e.target.value)}
            placeholder="Announcement title"
            required
            maxLength={200}
          />
          <div className="ml-field">
            <label className="ml-field__label" htmlFor="broadcast-message">Message</label>
            <textarea
              id="broadcast-message"
              className="ml-input"
              value={broadcastMessage}
              onChange={(e) => setBroadcastMessage(e.target.value)}
              placeholder="Write your announcement"
              rows={4}
              style={{ resize: 'vertical' }}
              required
            />
          </div>
          <TextField
            label="Link (optional)"
            value={broadcastUrl}
            onChange={(e) => setBroadcastUrl(e.target.value)}
            placeholder="/cohorts or /announcements"
            help="A page in the platform to open when someone selects the notification."
          />
        </form>
      </Modal>
    </AppLayout>
  );
}
