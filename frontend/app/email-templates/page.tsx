'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Modal } from '@/components/ui/Modal';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import { emailTemplatesAPI } from '@/lib/api';
import {
  EmailTemplateListItem,
  EmailTemplateDetail,
  EmailTemplateVariable,
  EmailConfigStatus,
} from '@/types';
import {
  AnimatedIcon,
  Badge,
  Banner,
  Button,
  EmptyState,
  Icon,
  PageHeader,
  Section,
  Tabs,
  TextField,
} from '@/components/mentorled';

export default function EmailTemplatesPage() {
  const [activeTab, setActiveTab] = useState<'templates' | 'configuration'>('templates');
  const [templates, setTemplates] = useState<EmailTemplateListItem[]>([]);
  const [config, setConfig] = useState<EmailConfigStatus | null>(null);
  const [loading, setLoading] = useState(true);

  // Preview modal
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewHtml, setPreviewHtml] = useState('');
  const [previewSubject, setPreviewSubject] = useState('');
  const [previewTemplate, setPreviewTemplate] = useState<EmailTemplateListItem | null>(null);
  const [previewVariables, setPreviewVariables] = useState<EmailTemplateVariable[]>([]);
  const [previewLoading, setPreviewLoading] = useState(false);

  // Edit modal
  const [editOpen, setEditOpen] = useState(false);
  const [editTemplate, setEditTemplate] = useState<EmailTemplateDetail | null>(null);
  const [editSubject, setEditSubject] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editError, setEditError] = useState('');
  const [editSaving, setEditSaving] = useState(false);
  const [editPreviewHtml, setEditPreviewHtml] = useState('');
  const [showEditPreview, setShowEditPreview] = useState(false);
  const [showVariableRef, setShowVariableRef] = useState(false);

  // Test send modal
  const [testSendOpen, setTestSendOpen] = useState(false);
  const [testSendKey, setTestSendKey] = useState('');
  const [testSendEmail, setTestSendEmail] = useState('');
  const [testSendResult, setTestSendResult] = useState<{ status: string; message: string } | null>(null);
  const [testSending, setTestSending] = useState(false);

  // Revert confirm
  const [revertConfirmOpen, setRevertConfirmOpen] = useState(false);
  const [revertKey, setRevertKey] = useState('');
  const [reverting, setReverting] = useState(false);

  // Bumped after a successful save so the header shows a one-off check
  const [savedAt, setSavedAt] = useState(0);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [templatesRes, configRes] = await Promise.all([
        emailTemplatesAPI.list(),
        emailTemplatesAPI.getConfig(),
      ]);
      setTemplates(templatesRes.data);
      setConfig(configRes.data);
    } catch (err) {
      console.error('Failed to fetch email template data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handlePreview = async (template: EmailTemplateListItem) => {
    setPreviewTemplate(template);
    setPreviewLoading(true);
    setPreviewOpen(true);
    try {
      const [previewRes, detailRes] = await Promise.all([
        emailTemplatesAPI.getPreview(template.key),
        emailTemplatesAPI.get(template.key),
      ]);
      setPreviewHtml(previewRes.data.html);
      setPreviewSubject(previewRes.data.subject);
      setPreviewVariables(detailRes.data.variables);
    } catch (err) {
      console.error('Failed to load preview:', err);
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleEdit = async (templateKey: string) => {
    try {
      const res = await emailTemplatesAPI.get(templateKey);
      const detail: EmailTemplateDetail = res.data;
      setEditTemplate(detail);
      setEditSubject(detail.current_subject);
      setEditContent(detail.current_content);
      setEditError('');
      setShowEditPreview(false);
      setEditPreviewHtml('');
      setShowVariableRef(false);
      setEditOpen(true);
    } catch (err) {
      console.error('Failed to load template for editing:', err);
    }
  };

  const handleEditPreview = async () => {
    if (!editTemplate) return;
    try {
      // Save temporarily to preview, then revert if needed
      // Actually, we preview the current saved version, not the in-progress edit
      // For a real preview of edits, we'd need a preview-with-content endpoint
      // For now, preview the currently saved version
      const res = await emailTemplatesAPI.getPreview(editTemplate.key);
      setEditPreviewHtml(res.data.html);
      setShowEditPreview(true);
    } catch (err) {
      console.error('Failed to generate preview:', err);
    }
  };

  const handleSave = async () => {
    if (!editTemplate) return;
    setEditSaving(true);
    setEditError('');
    try {
      await emailTemplatesAPI.update(editTemplate.key, {
        subject: editSubject,
        content: editContent,
      });
      setEditOpen(false);
      setSavedAt(Date.now());
      fetchData();
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      setEditError(detail || 'Failed to save template. Please check the syntax.');
    } finally {
      setEditSaving(false);
    }
  };

  const handleRevert = async () => {
    setReverting(true);
    try {
      await emailTemplatesAPI.revert(revertKey);
      setRevertConfirmOpen(false);
      setEditOpen(false);
      fetchData();
    } catch (err) {
      console.error('Failed to revert template:', err);
    } finally {
      setReverting(false);
    }
  };

  const handleTestSend = async () => {
    if (!testSendEmail) return;
    setTestSending(true);
    setTestSendResult(null);
    try {
      const res = await emailTemplatesAPI.testSend(testSendKey, { to_email: testSendEmail });
      setTestSendResult(res.data);
    } catch (err: any) {
      setTestSendResult({ status: 'failed', message: err?.response?.data?.detail || 'Failed to send test email.' });
    } finally {
      setTestSending(false);
    }
  };

  const tabs = [
    { id: 'templates', label: 'Templates', count: templates.length },
    { id: 'configuration', label: 'Configuration' },
  ];

  const openTestSend = (key: string) => {
    setTestSendKey(key);
    setTestSendEmail('');
    setTestSendResult(null);
    setTestSendOpen(true);
  };

  const configRows: Array<[string, React.ReactNode]> = config
    ? [
        ['Email sending', config.enabled ? <Badge tone="success" dot>Enabled</Badge> : <Badge tone="danger" dot>Disabled</Badge>],
        ['SMTP host', <span key="h" className="font-mono text-sm">{config.smtp_host}:{config.smtp_port}</span>],
        ['From name', config.smtp_from_name],
        ['From email', config.smtp_from_email ? <span key="e" className="font-mono text-sm">{config.smtp_from_email}</span> : <span key="e" style={{ color: 'var(--fg3)' }}>Not configured</span>],
        ['Credentials', config.has_credentials ? <Badge tone="success" dot>Configured</Badge> : <Badge tone="warning" dot>Not configured</Badge>],
      ]
    : [];

  const testResultTone = (status: string) => (status === 'sent' ? 'success' : status === 'skipped' ? 'warning' : 'danger');
  const testResultTitle = (status: string) => (status === 'sent' ? 'Test email sent' : status === 'skipped' ? 'Not sent' : 'Send failed');

  return (
    <AppLayout>
      <PageHeader
        title="Email Templates"
        description="Preview, edit and test the emails the platform sends to applicants and fellows."
        meta={
          savedAt ? (
            <>
              <AnimatedIcon key={savedAt} name="check" size={14} label="Saved" />
              Template saved
            </>
          ) : undefined
        }
      />

      <Tabs
        label="Email template views"
        tabs={tabs}
        active={activeTab}
        onChange={(id) => setActiveTab(id as 'templates' | 'configuration')}
      />

      {loading ? (
        <PageSkeleton />
      ) : (
        <>
          {/* Templates Tab */}
          {activeTab === 'templates' && (
            templates.length === 0 ? (
              <Section flush>
                <EmptyState icon="mail" title="No templates found">
                  The template registry returned nothing. Check that the backend is running, then reload.
                </EmptyState>
              </Section>
            ) : (
              <div className="ml-grid app-fade" style={{ ['--min' as string]: '340px' }}>
                {templates.map((tmpl) => (
                  <article key={tmpl.key} className="app-card app-card--pad flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <span style={{ color: 'var(--fg2)' }}><Icon name="mail" size={20} aria-hidden="true" /></span>
                        <h3 className="font-semibold" style={{ color: 'var(--fg1)' }}>{tmpl.name}</h3>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Badge tone="neutral">{tmpl.category}</Badge>
                        {tmpl.has_override && <Badge tone="info" dot>Customized</Badge>}
                      </div>
                    </div>
                    <p className="text-sm flex-1" style={{ color: 'var(--fg2)' }}>{tmpl.description}</p>
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs ml-num" style={{ color: 'var(--fg3)' }}>
                        {tmpl.variable_count} variable{tmpl.variable_count !== 1 ? 's' : ''}
                      </span>
                      <div className="flex gap-1">
                        <Button size="sm" variant="ghost" iconLeft="eye" onClick={() => handlePreview(tmpl)}>
                          Preview
                        </Button>
                        <Button size="sm" variant="ghost" iconLeft="pen" onClick={() => handleEdit(tmpl.key)}>
                          Edit
                        </Button>
                        <Button size="sm" variant="ghost" iconLeft="mail" onClick={() => openTestSend(tmpl.key)}>
                          Test
                        </Button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )
          )}

          {/* Configuration Tab */}
          {activeTab === 'configuration' && (
            config ? (
              <div className="ml-stack app-fade" style={{ maxWidth: 672 }}>
                <Section title="SMTP Configuration" description="How the platform connects to its mail server">
                  <dl>
                    {configRows.map(([label, value], i) => (
                      <div key={label} className={`flex items-center justify-between gap-4 py-3 ${i > 0 ? 'border-t border-line' : ''}`}>
                        <dt className="text-sm font-medium" style={{ color: 'var(--fg1)' }}>{label}</dt>
                        <dd className="text-sm text-right" style={{ color: 'var(--fg2)' }}>{value}</dd>
                      </div>
                    ))}
                  </dl>
                </Section>
                <Banner tone="info" title="Set in environment variables">
                  Email configuration is managed via environment variables. Set <code className="font-mono">ENABLE_EMAIL=true</code>,{' '}
                  <code className="font-mono">SMTP_USER</code> and <code className="font-mono">SMTP_PASSWORD</code> to enable sending.
                </Banner>
              </div>
            ) : (
              <Section flush>
                <EmptyState icon="settings" title="Configuration unavailable">
                  The mail configuration could not be loaded. Check that the backend is running, then reload.
                </EmptyState>
              </Section>
            )
          )}
        </>
      )}

      {/* Preview Modal */}
      <Modal
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        title={previewTemplate ? `Preview: ${previewTemplate.name}` : 'Preview'}
        size="xl"
        footer={
          previewLoading ? undefined : (
            <>
              <Button variant="ghost" onClick={() => setPreviewOpen(false)}>
                Close
              </Button>
              <Button
                variant="secondary"
                iconLeft="pen"
                onClick={() => {
                  setPreviewOpen(false);
                  if (previewTemplate) handleEdit(previewTemplate.key);
                }}
              >
                Edit Template
              </Button>
              <Button
                iconLeft="mail"
                onClick={() => {
                  if (previewTemplate) openTestSend(previewTemplate.key);
                }}
              >
                Send Test
              </Button>
            </>
          )
        }
      >
        {previewLoading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-sm" style={{ color: 'var(--fg2)' }}>
            <AnimatedIcon name="loader" size={18} label="Loading preview" />
            Loading preview
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <p className="text-sm">
              <span className="font-medium" style={{ color: 'var(--fg1)' }}>Subject: </span>
              <span style={{ color: 'var(--fg2)' }}>{previewSubject}</span>
            </p>

            <div className="app-card overflow-hidden">
              <iframe
                srcDoc={previewHtml}
                className="w-full bg-white block"
                style={{ height: '450px' }}
                sandbox="allow-same-origin"
                title="Email Preview"
              />
            </div>

            {previewVariables.length > 0 && (
              <div>
                <h4 className="text-sm font-medium mb-2" style={{ color: 'var(--fg1)' }}>Template variables (sample data shown)</h4>
                <div className="max-h-48 overflow-y-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Variable</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Sample</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {previewVariables.map((v) => (
                        <TableRow key={v.name}>
                          <TableCell><code className="font-mono text-xs">{'{{ ' + v.name + ' }}'}</code></TableCell>
                          <TableCell><span className="text-xs">{v.type}</span></TableCell>
                          <TableCell>
                            <span className="text-xs block max-w-xs truncate">
                              {typeof v.sample === 'object' ? JSON.stringify(v.sample) : String(v.sample)}
                            </span>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Edit Modal */}
      <Modal
        open={editOpen}
        onOpenChange={setEditOpen}
        title={editTemplate ? `Edit: ${editTemplate.name}` : 'Edit Template'}
        size="xl"
        footer={
          editTemplate ? (
            <>
              {editTemplate.has_override && (
                <span style={{ marginRight: 'auto' }}>
                  <Button
                    variant="secondary"
                    iconLeft="repeat"
                    onClick={() => {
                      setRevertKey(editTemplate.key);
                      setRevertConfirmOpen(true);
                    }}
                  >
                    Revert to Default
                  </Button>
                </span>
              )}
              <Button variant="ghost" onClick={() => setEditOpen(false)}>
                Cancel
              </Button>
              <Button variant="secondary" iconLeft="eye" onClick={handleEditPreview}>
                Preview
              </Button>
              <Button onClick={handleSave} disabled={editSaving} loading={editSaving}>
                Save Changes
              </Button>
            </>
          ) : undefined
        }
      >
        {editTemplate && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              {editTemplate.has_override ? (
                <Badge tone="info" dot>Customized</Badge>
              ) : (
                <Badge tone="neutral">Default</Badge>
              )}
              <span className="text-xs" style={{ color: 'var(--fg3)' }}>{editTemplate.category}</span>
            </div>

            {editError && (
              <Banner tone="danger" title="Not saved">
                {editError}
              </Banner>
            )}

            <TextField
              label="Subject line"
              value={editSubject}
              onChange={(e) => setEditSubject(e.target.value)}
            />

            <div className="ml-field">
              <div className="flex items-center justify-between">
                <label className="ml-field__label flex items-center gap-1" htmlFor="template-html">
                  <Icon name="code" size={16} aria-hidden="true" />
                  Template HTML (Jinja2)
                </label>
                <Button
                  size="sm"
                  variant="link"
                  iconRight={showVariableRef ? 'chevron-up' : 'chevron-down'}
                  aria-expanded={showVariableRef}
                  onClick={() => setShowVariableRef(!showVariableRef)}
                >
                  Variable Reference
                </Button>
              </div>

              {showVariableRef && (
                <div className="p-3 rounded-lg border border-line bg-sunken max-h-32 overflow-y-auto">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1">
                    {editTemplate.variables.map((v) => (
                      <div key={v.name} className="flex items-center gap-2 text-xs min-w-0">
                        <code className="font-mono" style={{ color: 'var(--fg1)' }}>{'{{ ' + v.name + ' }}'}</code>
                        <span className="truncate" style={{ color: 'var(--fg3)' }}>{v.description}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <textarea
                id="template-html"
                className="ml-input font-mono"
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                rows={16}
                style={{ resize: 'vertical' }}
                spellCheck={false}
              />
            </div>

            {showEditPreview && editPreviewHtml && (
              <div className="app-fade">
                <h4 className="text-sm font-medium mb-1" style={{ color: 'var(--fg1)' }}>Preview (saved version)</h4>
                <div className="app-card overflow-hidden">
                  <iframe
                    srcDoc={editPreviewHtml}
                    className="w-full bg-white block"
                    style={{ height: '300px' }}
                    sandbox="allow-same-origin"
                    title="Edit Preview"
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Test Send Modal */}
      <Modal
        open={testSendOpen}
        onOpenChange={setTestSendOpen}
        title="Send Test Email"
        description="Send this template with sample data to check it renders correctly."
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setTestSendOpen(false)}>
              Cancel
            </Button>
            <Button iconLeft="mail" onClick={handleTestSend} disabled={testSending || !testSendEmail} loading={testSending}>
              Send Test
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <TextField
            label="Recipient email"
            type="email"
            value={testSendEmail}
            onChange={(e) => setTestSendEmail(e.target.value)}
            placeholder="you@example.com"
          />

          {testSendResult && (
            <Banner tone={testResultTone(testSendResult.status)} title={testResultTitle(testSendResult.status)}>
              {testSendResult.message}
            </Banner>
          )}
        </div>
      </Modal>

      {/* Revert Confirm Modal */}
      <Modal
        open={revertConfirmOpen}
        onOpenChange={setRevertConfirmOpen}
        title="Revert to Default?"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setRevertConfirmOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" iconLeft="repeat" onClick={handleRevert} disabled={reverting} loading={reverting}>
              Revert to Default
            </Button>
          </>
        }
      >
        <p className="text-sm" style={{ color: 'var(--fg2)' }}>
          This removes every customization and restores the original template. It cannot be undone.
        </p>
      </Modal>
    </AppLayout>
  );
}
