'use client';

import React, { useEffect, useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { AppLayout } from '@/components/layout/AppLayout';
import { deliveryAPI, cohortsAPI } from '@/lib/api';
import { api } from '@/lib/api';
import { useToast } from '@/components/ui/Toast';
import type { RiskDashboard, Warning, WarningDraftResponse, Cohort } from '@/types';
import { day, trackLabel, words } from '@/lib/labels';
import {
  AnimatedIcon,
  Banner,
  Button,
  DataTable,
  EmptyState,
  Metric,
  PageHeader,
  Select,
  Timeline,
} from '@/components/mentorled';
import { RISK_LABEL, RISK_ORDER, RiskBadge, riskLabel } from '@/components/risk/RiskLevel';

type DeliveryFellow = RiskDashboard['fellows'][number];

const stamp = (iso: string) =>
  new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export default function DeliveryPage() {
  const { toast } = useToast();
  const [dashboard, setDashboard] = useState<RiskDashboard | null>(null);
  const [cohorts, setCohorts] = useState<Cohort[]>([]);
  const [selectedCohortId, setSelectedCohortId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [draftingWarning, setDraftingWarning] = useState<string | null>(null);
  const [warningDraft, setWarningDraft] = useState<WarningDraftResponse | null>(null);
  const [warningId, setWarningId] = useState<string>('');
  const [warningModalOpen, setWarningModalOpen] = useState(false);
  const [editedMessage, setEditedMessage] = useState('');

  // Warning history modal
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [selectedFellowForHistory, setSelectedFellowForHistory] = useState<any>(null);
  const [fellowWarnings, setFellowWarnings] = useState<Warning[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => {
    cohortsAPI.list().then(res => setCohorts(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [selectedCohortId]);

  const fetchDashboard = async () => {
    try {
      const response = await deliveryAPI.getRiskDashboard(selectedCohortId || undefined);
      setDashboard(response.data);
    } catch (error) {
      console.error('Error fetching risk dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDraftWarning = async (fellowId: string) => {
    setDraftingWarning(fellowId);
    try {
      const response = await deliveryAPI.draftWarning(fellowId);
      const data = response.data;
      setWarningDraft(data.draft);
      setWarningId(data.warning_id);
      setEditedMessage(data.draft.message || '');
      setWarningModalOpen(true);
    } catch (error) {
      console.error('Error drafting warning:', error);
      toast('Failed to draft warning. Make sure fellow has a risk assessment first.', 'error');
    } finally {
      setDraftingWarning(null);
    }
  };

  const handleSendWarning = async (approved: boolean) => {
    if (!warningId) return;

    try {
      await deliveryAPI.approveWarning(
        warningId,
        approved,
        approved ? editedMessage : undefined
      );
      setWarningModalOpen(false);
      setWarningDraft(null);
      setWarningId('');
      setEditedMessage('');
      await fetchDashboard();
    } catch (error) {
      console.error('Error sending warning:', error);
      toast('Failed to send warning. Please try again.', 'error');
    }
  };

  const handleViewHistory = async (fellow: any) => {
    setSelectedFellowForHistory(fellow);
    setHistoryModalOpen(true);
    setLoadingHistory(true);
    try {
      const response = await api.get(`/api/delivery/warnings/${fellow.id}`);
      setFellowWarnings(response.data);
    } catch (error) {
      console.error('Error fetching warnings:', error);
      setFellowWarnings([]);
    } finally {
      setLoadingHistory(false);
    }
  };

  // Sort fellows by risk level (critical first)
  const sortedFellows = dashboard?.fellows.sort((a, b) => {
    const riskOrder: Record<string, number> = { critical: 0, at_risk: 1, monitor: 2, on_track: 3 };
    const aRisk = a.risk_level || 'on_track';
    const bRisk = b.risk_level || 'on_track';
    return (riskOrder[aRisk] ?? 4) - (riskOrder[bRisk] ?? 4);
  }) || [];

  // Warning stats
  const totalWarnings = sortedFellows.reduce((sum, f) => sum + (f.warnings_count || 0), 0);
  const needWarning = sortedFellows.filter((f) => ['at_risk', 'critical'].includes(f.risk_level || '')).length;

  if (loading) {
    return (
      <AppLayout>
        <PageSkeleton />
      </AppLayout>
    );
  }

  const milestone = (v?: number) => (v ? <span className="ml-num">{v}%</span> : <span style={{ color: 'var(--fg3)' }}>Not scored</span>);

  const columns = [
    {
      key: 'name',
      label: 'Fellow',
      sortable: true,
      render: (f: DeliveryFellow) => (
        <span className="ml-cell">
          <b>{f.name}</b>
          <small>{trackLabel(f.role)}</small>
        </span>
      ),
    },
    { key: 'role', label: 'Track', sortable: true, render: (f: DeliveryFellow) => trackLabel(f.role), export: (f: DeliveryFellow) => trackLabel(f.role) },
    {
      key: 'risk_level',
      label: 'Level',
      sortable: true,
      sortValue: (f: DeliveryFellow) => ({ critical: 0, at_risk: 1, monitor: 2, on_track: 3 } as Record<string, number>)[f.risk_level || ''] ?? 4,
      render: (f: DeliveryFellow) => <RiskBadge level={f.risk_level} />,
      export: (f: DeliveryFellow) => riskLabel(f.risk_level),
    },
    {
      key: 'warnings_count',
      label: 'Warnings',
      sortable: true,
      align: 'right' as const,
      render: (f: DeliveryFellow) =>
        f.warnings_count > 0 ? <span className="ml-num">{f.warnings_count}</span> : <span style={{ color: 'var(--fg3)' }}>None</span>,
    },
    { key: 'milestone_1_score', label: 'Milestone 1', sortable: true, align: 'right' as const, render: (f: DeliveryFellow) => milestone(f.milestone_1_score) },
    { key: 'milestone_2_score', label: 'Milestone 2', sortable: true, align: 'right' as const, render: (f: DeliveryFellow) => milestone(f.milestone_2_score) },
    {
      label: '',
      actions: true,
      align: 'right' as const,
      export: false as const,
      render: (f: DeliveryFellow) => (
        <span className="ml-cell-row" style={{ justifyContent: 'flex-end' }}>
          <Button size="sm" variant="ghost" iconLeft="clock" onClick={() => handleViewHistory(f)}>
            History
          </Button>
          {['at_risk', 'critical'].includes(f.risk_level || '') && (
            <Button size="sm" variant="secondary" iconLeft="message" loading={draftingWarning === f.id} onClick={() => handleDraftWarning(f.id)}>
              Draft Warning
            </Button>
          )}
        </span>
      ),
    },
  ];

  return (
    <AppLayout>
      <PageHeader
        title="Delivery"
        description="Draft, review and send warnings to fellows who are falling behind."
        meta={`${totalWarnings} ${totalWarnings === 1 ? 'warning' : 'warnings'} issued`}
        actions={
          <div style={{ minWidth: 220 }}>
            <Select
              aria-label="Cohort"
              value={selectedCohortId}
              onChange={(e) => setSelectedCohortId(e.target.value)}
              options={[{ value: '', label: 'All cohorts' }, ...cohorts.map(c => ({ value: c.id, label: c.name }))]}
            />
          </div>
        }
      />

      {needWarning > 0 && (
        <Banner tone="warning" title={`${needWarning} ${needWarning === 1 ? 'fellow is' : 'fellows are'} at risk or critical`}>
          Draft a warning from the table below. You review and edit every message before it is sent.
        </Banner>
      )}

      {/* Headline numbers */}
      <div className="ml-grid" style={{ ['--min' as string]: '200px' }}>
        {RISK_ORDER.map((level) => (
          <Metric key={level} label={RISK_LABEL[level]} value={dashboard?.summary[level] || 0} />
        ))}
      </div>

      {/* Fellows sorted by risk */}
      <DataTable
        title="Fellows by risk level"
        columns={columns}
        rows={sortedFellows}
        searchPlaceholder="Search by name"
        searchKeys={['name', 'role']}
        exportName="delivery-fellows"
        empty={
          <EmptyState icon="shield" title="No fellows to monitor">
            Fellows appear here once they are active in the programme.
          </EmptyState>
        }
      />

      {/* Warning Draft Modal */}
      <Modal
        open={warningModalOpen}
        onOpenChange={setWarningModalOpen}
        title="Review Warning Draft"
        description={warningDraft ? `Warning ${warningDraft.warning_number} · ${words(warningDraft.tone).toLowerCase()} tone` : undefined}
        size="xl"
        footer={
          <>
            <Button
              variant="ghost"
              onClick={() => {
                setWarningModalOpen(false);
                setEditedMessage('');
              }}
            >
              Cancel
            </Button>
            <Button variant="secondary" onClick={() => handleSendWarning(false)}>
              Discard Draft
            </Button>
            <Button iconLeft="mail" onClick={() => handleSendWarning(true)} disabled={!editedMessage.trim()}>
              Send Warning
            </Button>
          </>
        }
      >
        {warningDraft && (
          <div className="ml-stack" style={{ gap: 20 }}>
            {warningDraft.key_points && warningDraft.key_points.length > 0 && (
              <div className="ml-eval__block">
                <h4>Key points</h4>
                <ul style={{ margin: '4px 0 0', paddingLeft: 20, fontSize: 14, lineHeight: '22px', color: 'var(--fg2)' }}>
                  {warningDraft.key_points.map((point, idx) => (
                    <li key={idx}>{point}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="ml-field">
              <label className="ml-field__label" htmlFor="warning-message">Warning message</label>
              <textarea
                id="warning-message"
                className="ml-input"
                rows={9}
                value={editedMessage}
                onChange={(e) => setEditedMessage(e.target.value)}
                placeholder="The drafted message appears here"
              />
              <span style={{ fontSize: 13, lineHeight: '18px', color: 'var(--fg3)' }}>
                This is a draft. Edit it before you send it; the fellow receives exactly what is in this box.
              </span>
            </div>

            {warningDraft.required_actions && warningDraft.required_actions.length > 0 && (
              <div className="ml-eval__block">
                <h4>Required actions</h4>
                <ul style={{ margin: '4px 0 0', paddingLeft: 20, fontSize: 14, lineHeight: '22px', color: 'var(--fg2)' }}>
                  {warningDraft.required_actions.map((action, idx) => (
                    <li key={idx}>{action}</li>
                  ))}
                </ul>
              </div>
            )}

            {warningDraft.consequences && (
              <Banner tone="danger" title="If this is not addressed">
                {warningDraft.consequences}
              </Banner>
            )}
          </div>
        )}
      </Modal>

      {/* Warning History Modal */}
      <Modal
        open={historyModalOpen}
        onOpenChange={setHistoryModalOpen}
        title="Warning History"
        description={selectedFellowForHistory?.name || undefined}
        size="lg"
        footer={<Button variant="ghost" onClick={() => setHistoryModalOpen(false)}>Close</Button>}
      >
        {loadingHistory ? (
          <div className="ml-cell-row" style={{ padding: '24px 0', color: 'var(--fg2)' }}>
            <AnimatedIcon name="loader" size={18} label="Loading" />
            Loading warnings
          </div>
        ) : fellowWarnings.length === 0 ? (
          <EmptyState icon="shield" title="No warnings">
            No warnings have been issued to this fellow.
          </EmptyState>
        ) : (
          <Timeline
            items={fellowWarnings.map((warning) => ({
              title: warning.level === 'final' ? 'Final warning' : 'First warning',
              time: day(warning.created_at),
              icon: warning.issued_at ? 'mail' : 'pen',
              tone: warning.level === 'final' ? ('danger' as const) : ('warning' as const),
              body: (
                <>
                  {warning.final_message || warning.draft_message || 'No message'}
                  {warning.concerns && warning.concerns.length > 0 ? (
                    <span style={{ display: 'block', marginTop: 8 }}>
                      <b style={{ color: 'var(--fg1)', fontWeight: 600 }}>Concerns: </b>
                      {warning.concerns.join('; ')}
                    </span>
                  ) : null}
                  {warning.requirements && warning.requirements.length > 0 ? (
                    <span style={{ display: 'block', marginTop: 4 }}>
                      <b style={{ color: 'var(--fg1)', fontWeight: 600 }}>Requirements: </b>
                      {warning.requirements.join('; ')}
                    </span>
                  ) : null}
                </>
              ),
              meta: [
                warning.issued_at ? `Issued ${stamp(warning.issued_at)}` : 'Draft, not sent',
                warning.acknowledged ? (warning.acknowledged_at ? `Acknowledged ${stamp(warning.acknowledged_at)}` : 'Acknowledged') : null,
              ]
                .filter(Boolean)
                .join(' · '),
            }))}
          />
        )}
      </Modal>
    </AppLayout>
  );
}
