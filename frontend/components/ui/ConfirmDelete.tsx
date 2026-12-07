'use client';

import React, { useState } from 'react';
import { Modal } from './Modal';
import { Banner, Button } from '@/components/mentorled';

interface ConfirmDeleteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** What is being deleted, e.g. "user", "cohort" */
  entity: string;
  /** Display name of the record, e.g. "Jane Doe" */
  name?: string;
  /** Extra consequence text, e.g. "Their evaluations will also be deleted." */
  details?: string;
  /** Performs the delete. Throw to keep the dialog open and show the error. */
  onConfirm: () => Promise<unknown>;
  onDeleted?: () => void;
}

/** Extracts the API's `detail` message from an axios error, if present. */
export function apiErrorMessage(err: unknown, fallback = 'Something went wrong'): string {
  const detail = (err as { response?: { data?: { detail?: unknown } } })?.response?.data?.detail;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail) && detail[0]?.msg) return String(detail[0].msg);
  return fallback;
}

/**
 * Confirmation dialog for destructive deletes. Shows the server's reason when a
 * delete is refused (e.g. 409 "Cohort still has 12 applicants").
 */
export function ConfirmDelete({ open, onOpenChange, entity, name, details, onConfirm, onDeleted }: ConfirmDeleteProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const close = (o: boolean) => {
    if (busy) return;
    if (!o) setError(null);
    onOpenChange(o);
  };

  const run = async () => {
    setBusy(true);
    setError(null);
    try {
      await onConfirm();
      onOpenChange(false);
      onDeleted?.();
    } catch (e) {
      setError(apiErrorMessage(e, `Could not delete this ${entity}.`));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onOpenChange={close}
      size="sm"
      title={`Delete ${entity}?`}
      footer={
        <>
          <Button variant="ghost" onClick={() => close(false)} disabled={busy}>
            Cancel
          </Button>
          <Button variant="danger" iconLeft="trash" onClick={run} loading={busy}>
            Delete
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-3">
        <p className="text-sm text-gray-600 dark:text-gray-300">
          {name ? (
            <>
              <span className="font-semibold text-gray-900 dark:text-white">{name}</span> will be permanently deleted.
            </>
          ) : (
            <>This {entity} will be permanently deleted.</>
          )}{' '}
          This cannot be undone.
        </p>
        {details && <p className="text-sm text-gray-500 dark:text-gray-400">{details}</p>}
        {error && (
          <Banner tone="danger" title="Not deleted">
            {error}
          </Banner>
        )}
      </div>
    </Modal>
  );
}
