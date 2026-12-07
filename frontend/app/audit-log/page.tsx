'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import { Pagination } from '@/components/ui/Pagination';
import { auditAPI } from '@/lib/api';
import { words } from '@/lib/labels';
import {
  Badge,
  Button,
  EmptyState,
  Icon,
  PageHeader,
  SearchField,
  Section,
  Select,
  Skeleton,
} from '@/components/mentorled';

interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor_type: string;
  actor_id: string | null;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  details: Record<string, any> | null;
  ai_model: string | null;
  ai_prompt_tokens: number | null;
  ai_completion_tokens: number | null;
  ai_cost_usd: number | null;
}

const ACTOR: Record<string, { icon: string; label: string }> = {
  user: { icon: 'user', label: 'User' },
  system: { icon: 'settings', label: 'System' },
  ai_agent: { icon: 'zap', label: 'AI agent' },
};

const PAGE_SIZE = 30;

const Dash = () => <span style={{ color: 'var(--fg3)' }} aria-label="None">-</span>;

export default function AuditLogPage() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);

  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [entityFilter, setEntityFilter] = useState('');
  const [actorFilter, setActorFilter] = useState('');
  const [daysFilter, setDaysFilter] = useState(30);

  const [actions, setActions] = useState<string[]>([]);
  const [entityTypes, setEntityTypes] = useState<string[]>([]);

  // Fetch filter options once
  useEffect(() => {
    (async () => {
      try {
        const [actRes, entRes] = await Promise.all([
          auditAPI.getActions(),
          auditAPI.getEntityTypes(),
        ]);
        setActions(actRes.data || []);
        setEntityTypes(entRes.data || []);
      } catch { /* */ }
    })();
  }, []);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await auditAPI.list({
        limit: PAGE_SIZE,
        offset: page * PAGE_SIZE,
        action: actionFilter || undefined,
        entity_type: entityFilter || undefined,
        actor_type: actorFilter || undefined,
        search: searchQuery || undefined,
        days: daysFilter,
      });
      setLogs(res.data.logs || []);
      setTotal(res.data.total || 0);
    } catch { /* */ } finally {
      setLoading(false);
    }
  }, [page, actionFilter, entityFilter, actorFilter, searchQuery, daysFilter]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0);
    setSearchQuery(searchInput);
  };

  const totalPages = Math.ceil(total / PAGE_SIZE);
  const filtered = !!(searchQuery || actionFilter || entityFilter || actorFilter);

  return (
    <AppLayout>
      <PageHeader
        title="Audit Log"
        description="Every recorded action, who or what took it, and the model usage behind assisted steps."
        meta={<><span className="ml-num">{total.toLocaleString('en-GB')}</span> entries in the last {daysFilter} days</>}
      />

      {/* Filters */}
      <Section title="Filter entries">
        <div className="flex flex-col gap-3">
          <form onSubmit={handleSearch} className="flex gap-2 items-center">
            <SearchField
              className="flex-1"
              label="Search actions"
              placeholder="Search actions"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            <Button type="submit" variant="secondary">Search</Button>
          </form>

          <div className="ml-grid" style={{ ['--min' as string]: '180px' }}>
            <Select label="Action" value={actionFilter} onChange={(e) => { setActionFilter(e.target.value); setPage(0); }}>
              <option value="">All actions</option>
              {actions.map(a => <option key={a} value={a}>{words(a)}</option>)}
            </Select>
            <Select label="Entity" value={entityFilter} onChange={(e) => { setEntityFilter(e.target.value); setPage(0); }}>
              <option value="">All entities</option>
              {entityTypes.map(e => <option key={e} value={e}>{words(e)}</option>)}
            </Select>
            <Select label="Actor" value={actorFilter} onChange={(e) => { setActorFilter(e.target.value); setPage(0); }}>
              <option value="">All actors</option>
              <option value="user">User</option>
              <option value="system">System</option>
              <option value="ai_agent">AI agent</option>
            </Select>
            <Select label="Period" value={daysFilter} onChange={(e) => { setDaysFilter(Number(e.target.value)); setPage(0); }}>
              <option value={7}>Last 7 days</option>
              <option value={30}>Last 30 days</option>
              <option value={90}>Last 90 days</option>
              <option value={365}>Last year</option>
            </Select>
          </div>
        </div>
      </Section>

      {/* Log table */}
      <Section title="Entries" description="Newest first" flush>
        {loading ? (
          <div className="ml-stack" style={{ gap: 'var(--space-3)', padding: 'var(--space-6)' }} aria-busy="true" aria-label="Loading audit log">
            <Skeleton lines={6} />
          </div>
        ) : logs.length === 0 ? (
          <EmptyState icon="clipboard" title="No audit log entries">
            {filtered
              ? 'Nothing matches these filters. Try a different search or clear a filter.'
              : `Nothing was recorded in the last ${daysFilter} days. Choose a longer period to see older entries.`}
          </EmptyState>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead>Actor</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Entity</TableHead>
                  <TableHead>Model usage</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map(log => {
                  const actor = ACTOR[log.actor_type] || { icon: 'settings', label: words(log.actor_type) };
                  return (
                    <TableRow key={log.id}>
                      <TableCell>
                        <span className="ml-num text-xs" style={{ color: 'var(--fg2)' }}>
                          {new Date(log.timestamp).toLocaleString('en-GB')}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="ml-cell-row">
                          <Icon name={actor.icon} size={16} aria-hidden="true" />
                          <span className="ml-cell">
                            <b>{actor.label}</b>
                            {log.actor_id ? <small className="font-mono">{log.actor_id}</small> : null}
                          </span>
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="font-medium" style={{ color: 'var(--fg1)' }}>{words(log.action)}</span>
                      </TableCell>
                      <TableCell>
                        {log.entity_type ? (
                          <span className="ml-cell">
                            <Badge tone="neutral">{words(log.entity_type)}</Badge>
                            {log.entity_id ? (
                              <small className="font-mono truncate" style={{ maxWidth: 140, display: 'block' }} title={log.entity_id}>{log.entity_id}</small>
                            ) : null}
                          </span>
                        ) : (
                          <Dash />
                        )}
                      </TableCell>
                      <TableCell>
                        {log.ai_model ? (
                          <span className="ml-cell">
                            <b className="font-mono text-xs">{log.ai_model}</b>
                            <small className="ml-num">
                              {log.ai_prompt_tokens}+{log.ai_completion_tokens} tokens
                              {log.ai_cost_usd ? ` · $${log.ai_cost_usd.toFixed(4)}` : ''}
                            </small>
                          </span>
                        ) : (
                          <Dash />
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            {totalPages > 1 && (
              <Pagination
                currentPage={page + 1}
                totalPages={totalPages}
                totalItems={total}
                itemsPerPage={PAGE_SIZE}
                onPageChange={(p) => setPage(p - 1)}
              />
            )}
          </>
        )}
      </Section>
    </AppLayout>
  );
}
