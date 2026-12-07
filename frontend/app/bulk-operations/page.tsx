'use client';

import React, { useEffect, useRef, useState } from 'react';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { AppLayout } from '@/components/layout/AppLayout';
import { useToast } from '@/components/ui/Toast';
import { applicantsAPI, bulkAPI } from '@/lib/api';
import { day, trackLabel, words } from '@/lib/labels';
import {
  AnimatedIcon,
  Button,
  DataTable,
  EmptyState,
  Icon,
  Metric,
  PageHeader,
  Section,
  Select,
  StatusBadge,
} from '@/components/mentorled';
import type { Applicant } from '@/types';

export default function BulkOperationsPage() {
  const { toast } = useToast();
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [importing, setImporting] = useState(false);
  const [exporting, setExporting] = useState('');
  const [exportStatus, setExportStatus] = useState('applied');
  const [lastDone, setLastDone] = useState<{ text: string; at: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchApplicants();
  }, []);

  const fetchApplicants = async () => {
    try {
      const response = await applicantsAPI.list();
      setApplicants(response.data);
    } catch (error) {
      console.error('Error fetching applicants:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleSelection = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === applicants.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(applicants.map(a => a.id)));
    }
  };

  const handleBulkEvaluate = async (autoProcess: boolean = false) => {
    if (selectedIds.size === 0) {
      toast('Please select at least one applicant', 'warning');
      return;
    }

    setProcessing(true);
    try {
      await bulkAPI.evaluateApplications(Array.from(selectedIds), autoProcess);
      toast(`Queued ${selectedIds.size} applicants for evaluation. Processing in background...`, 'success');
      setLastDone({ text: `Queued ${selectedIds.size} for evaluation`, at: Date.now() });
      setSelectedIds(new Set());

      // Refresh after a delay
      setTimeout(() => {
        fetchApplicants();
      }, 2000);
    } catch (error) {
      console.error('Error in bulk evaluation:', error);
      toast('Failed to queue evaluations. Please try again.', 'error');
    } finally {
      setProcessing(false);
    }
  };

  const handleBulkStatusUpdate = async (newStatus: string) => {
    if (selectedIds.size === 0) {
      toast('Please select at least one applicant', 'warning');
      return;
    }

    const confirmed = confirm(`Update status of ${selectedIds.size} applicants to "${words(newStatus)}"?`);
    if (!confirmed) return;

    setProcessing(true);
    try {
      await bulkAPI.updateStatus(Array.from(selectedIds), newStatus);
      toast(`Updated status for ${selectedIds.size} applicants`, 'success');
      setLastDone({ text: `Moved ${selectedIds.size} to ${words(newStatus)}`, at: Date.now() });
      setSelectedIds(new Set());
      await fetchApplicants();
    } catch (error) {
      console.error('Error updating status:', error);
      toast('Failed to update status. Please try again.', 'error');
    } finally {
      setProcessing(false);
    }
  };

  const handleImportCSV = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImporting(true);
    try {
      const response = await bulkAPI.importApplicants(file);
      toast(`Successfully imported ${response.data.created_count} applicants`, 'success');
      await fetchApplicants();
    } catch (error) {
      console.error('Error importing CSV:', error);
      toast('Failed to import CSV. Please check the file format and try again.', 'error');
    } finally {
      setImporting(false);
      // Reset file input
      event.target.value = '';
    }
  };

  const handleExportApplicants = async (status?: string) => {
    try {
      const response = await bulkAPI.exportApplicants(undefined, status);

      // Create blob and download
      const blob = new Blob([response.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `applicants_${status || 'all'}_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error exporting applicants:', error);
      toast('Failed to export applicants. Please try again.', 'error');
    }
  };

  const handleExportFellows = async () => {
    try {
      const response = await bulkAPI.exportFellows();

      // Create blob and download
      const blob = new Blob([response.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `fellows_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error exporting fellows:', error);
      toast('Failed to export fellows. Please try again.', 'error');
    }
  };

  const pendingApplicants = applicants.filter(a => a.status === 'applied' || a.status === 'screening');

  /** Runs an export and shows the download animation on its button while it is prepared. */
  const runExport = async (key: string, fn: () => Promise<void>) => {
    setExporting(key);
    try {
      await fn();
    } finally {
      setExporting('');
    }
  };

  const exportIcon = (key: string, label: string) =>
    exporting === key ? <AnimatedIcon name="download" size={18} label={`Preparing ${label}`} /> : <Icon name="download" size={18} />;

  if (loading) {
    return (
      <AppLayout>
        <PageSkeleton />
      </AppLayout>
    );
  }

  const allSelected = applicants.length > 0 && selectedIds.size === applicants.length;

  const columns = [
    {
      key: 'select',
      label: 'Select',
      width: 56,
      export: false as const,
      render: (a: Applicant) => (
        <input
          type="checkbox"
          aria-label={`Select ${a.name}`}
          checked={selectedIds.has(a.id)}
          onChange={() => toggleSelection(a.id)}
        />
      ),
    },
    {
      key: 'name',
      label: 'Applicant',
      sortable: true,
      render: (a: Applicant) => (
        <span className="ml-cell">
          <b>{a.name}</b>
          <small>{a.email}</small>
        </span>
      ),
    },
    { key: 'role', label: 'Track', sortable: true, render: (a: Applicant) => trackLabel(a.role), export: (a: Applicant) => trackLabel(a.role) },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (a: Applicant) => <StatusBadge status={a.status} label={words(a.status)} />,
      export: (a: Applicant) => words(a.status),
    },
    {
      key: 'applied_at',
      label: 'Applied',
      sortable: true,
      align: 'right' as const,
      render: (a: Applicant) => <span className="ml-num">{day(a.applied_at)}</span>,
      export: (a: Applicant) => day(a.applied_at),
    },
  ];

  const jobStatus = processing ? (
    <span className="ml-cell-row text-sm" role="status" style={{ color: 'var(--fg2)' }}>
      <AnimatedIcon name="loader" size={16} label="Working" />
      Working on {selectedIds.size} applicant{selectedIds.size === 1 ? '' : 's'}
    </span>
  ) : lastDone ? (
    <span className="ml-cell-row text-sm" role="status" style={{ color: 'var(--fg2)' }}>
      <AnimatedIcon key={lastDone.at} name="check" size={16} label="Done" />
      {lastDone.text}
    </span>
  ) : null;

  return (
    <AppLayout>
      <PageHeader
        title="Bulk Operations"
        description="Evaluate, move and export many applicants at once, or import new ones from a CSV file."
        actions={
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleImportCSV}
              disabled={importing}
              className="hidden"
              id="csv-upload"
            />
            <Button
              variant="secondary"
              iconLeft="upload"
              loading={importing}
              disabled={importing}
              onClick={() => fileInputRef.current?.click()}
            >
              Import CSV
            </Button>
          </>
        }
      />

      {/* Headline numbers */}
      <div className="ml-grid" style={{ ['--min' as string]: '220px' }}>
        <Metric label="Total applicants" value={applicants.length} />
        <Metric label="Waiting for review" value={pendingApplicants.length} note="Applied or in screening" />
        <Metric label="Selected" value={selectedIds.size} note={selectedIds.size ? 'Ready for a bulk action' : 'Select applicants in the table below'} />
      </div>

      {/* Bulk actions */}
      <Section
        title="Bulk actions"
        description={selectedIds.size ? `${selectedIds.size} applicant${selectedIds.size === 1 ? '' : 's'} selected` : 'Select applicants in the table to enable these actions.'}
        action={jobStatus}
      >
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap gap-2">
            <Button
              iconLeft="play"
              onClick={() => handleBulkEvaluate(false)}
              disabled={processing || selectedIds.size === 0}
            >
              Evaluate Selected ({selectedIds.size})
            </Button>
            <Button
              variant="secondary"
              iconLeft="zap"
              onClick={() => handleBulkEvaluate(true)}
              disabled={processing || selectedIds.size === 0}
            >
              Evaluate and Auto-Process ({selectedIds.size})
            </Button>
          </div>

          {selectedIds.size > 0 && (
            <div className="app-fade flex flex-col gap-2 pt-4 border-t border-line">
              <p className="text-sm font-medium" style={{ color: 'var(--fg1)' }}>
                Update status for {selectedIds.size} selected
              </p>
              <div className="flex flex-wrap gap-2">
                {(['screening', 'eligible', 'not_eligible', 'accepted'] as const).map((s) => (
                  <Button key={s} size="sm" variant="secondary" onClick={() => handleBulkStatusUpdate(s)} disabled={processing}>
                    Move to {words(s)}
                  </Button>
                ))}
              </div>
            </div>
          )}
        </div>
      </Section>

      {/* Exports */}
      <Section title="Exports" description="Download applicants or fellows as CSV files.">
        <div className="flex flex-col sm:flex-row sm:items-end gap-3 flex-wrap">
          <Button variant="secondary" onClick={() => runExport('applicants', () => handleExportApplicants())} disabled={exporting === 'applicants'}>
            {exportIcon('applicants', 'applicants CSV')}
            Export Applicants
          </Button>
          <Button variant="secondary" onClick={() => runExport('fellows', handleExportFellows)} disabled={exporting === 'fellows'}>
            {exportIcon('fellows', 'fellows CSV')}
            Export Fellows
          </Button>
          <div className="flex items-end gap-2">
            <div className="w-44">
              <Select
                label="Status"
                value={exportStatus}
                onChange={(e) => setExportStatus(e.target.value)}
                options={['applied', 'screening', 'eligible', 'accepted'].map((s) => ({ value: s, label: words(s) }))}
              />
            </div>
            <Button variant="secondary" onClick={() => runExport('status', () => handleExportApplicants(exportStatus))} disabled={exporting === 'status'}>
              {exportIcon('status', `${words(exportStatus)} applicants CSV`)}
              Export by Status
            </Button>
          </div>
        </div>
      </Section>

      {/* Applicants table */}
      <Section title="Applicants" description={`${applicants.length.toLocaleString('en-GB')} applicants`} flush>
        <DataTable
          columns={columns}
          rows={applicants}
          searchPlaceholder="Search applicants"
          searchKeys={['name', 'email', 'role', 'status']}
          pageSize={25}
          toolbar={
            applicants.length > 0 ? (
              <Button variant="ghost" size="sm" iconLeft={allSelected ? 'minus' : 'check'} onClick={toggleSelectAll}>
                {allSelected ? 'Deselect All' : 'Select All'}
              </Button>
            ) : null
          }
          empty={
            <EmptyState
              icon="upload"
              title="No applicants"
              action={
                <Button variant="secondary" size="sm" iconLeft="upload" onClick={() => fileInputRef.current?.click()}>
                  Import CSV
                </Button>
              }
            >
              Import a CSV file to get started.
            </EmptyState>
          }
        />
      </Section>
    </AppLayout>
  );
}
