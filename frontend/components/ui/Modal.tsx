'use client';

import React from 'react';
import * as RadixDialog from '@radix-ui/react-dialog';
import { IconButton } from '@/components/mentorled';

interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** Optional action row, rendered as the Mentorled dialog footer. */
  footer?: React.ReactNode;
}

const WIDTH: Record<NonNullable<ModalProps['size']>, string | undefined> = {
  sm: 'ml-dialog--sm',
  md: undefined,
  lg: 'ml-dialog--lg',
  xl: 'ml-dialog--lg app-dialog--xl',
};

/**
 * Mentorled Dialog on Radix: the system's look (head, scrollable body, footer, scrim,
 * fade) with Radix's portal, focus trap and Escape handling.
 */
export const Modal: React.FC<ModalProps> = ({ open, onOpenChange, title, description, children, size = 'md', footer }) => (
  <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
    <RadixDialog.Portal>
      <div className="ml-dialog__wrap">
        <RadixDialog.Overlay className="ml-dialog__scrim" />
        <RadixDialog.Content
          className={['ml-dialog', WIDTH[size]].filter(Boolean).join(' ')}
          {...(description ? {} : { 'aria-describedby': undefined })}
          onOpenAutoFocus={(e) => {
            // focus the dialog itself rather than the first field, so screen readers read the title first
            e.preventDefault();
            (e.currentTarget as HTMLElement | null)?.focus?.();
          }}
          tabIndex={-1}
        >
          <header className="ml-dialog__head">
            <div>
              {title ? (
                <RadixDialog.Title className="ml-dialog__title">{title}</RadixDialog.Title>
              ) : (
                <RadixDialog.Title className="sr-only">Dialog</RadixDialog.Title>
              )}
              {description ? <RadixDialog.Description className="ml-dialog__desc">{description}</RadixDialog.Description> : null}
            </div>
            <RadixDialog.Close asChild>
              <IconButton icon="x" label="Close" size="sm" />
            </RadixDialog.Close>
          </header>
          <div className="ml-dialog__body">{children}</div>
          {footer ? <footer className="ml-dialog__foot">{footer}</footer> : null}
        </RadixDialog.Content>
      </div>
    </RadixDialog.Portal>
  </RadixDialog.Root>
);
