'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDelete, apiErrorMessage } from '@/components/ui/ConfirmDelete';
import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/contexts/AuthContext';
import { authAPI, notificationsAPI } from '@/lib/api';
import { NotificationPreferenceItem } from '@/types';
import { day } from '@/lib/labels';
import {
  AnimatedIcon,
  Avatar,
  Badge,
  Banner,
  Button,
  Checkbox,
  DataTable,
  EmptyState,
  IconButton,
  PageHeader,
  SearchField,
  Section,
  Select,
  Skeleton,
  StatusBadge,
  Tabs,
  TextField,
} from '@/components/mentorled';

interface UserRecord {
  id: string;
  email: string;
  username: string;
  full_name: string;
  role: string;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
  last_login?: string;
}

const ROLE_OPTIONS = ['admin', 'reviewer', 'viewer'];

// Stored roles shown as the words people use for them
const ROLE_LABELS: Record<string, string> = {
  admin: 'Admin',
  reviewer: 'Mentor',
  viewer: 'Fellow',
  applicant: 'Applicant',
  api: 'API',
};

const roleLabel = (r: string) => ROLE_LABELS[r] || r;
/** The assignable roles, plus the user's current one if it is not assignable here. */
const roleOptions = (current?: string) =>
  (current && !ROLE_OPTIONS.includes(current) ? [...ROLE_OPTIONS, current] : ROLE_OPTIONS).map((r) => ({ value: r, label: roleLabel(r) }));

type TabId = 'account' | 'notifications' | 'users';

export default function SettingsPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabId>('account');

  // Password change
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);

  // Users list
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);

  // Create user modal
  const [createOpen, setCreateOpen] = useState(false);
  const [createEmail, setCreateEmail] = useState('');
  const [createUsername, setCreateUsername] = useState('');
  const [createFullName, setCreateFullName] = useState('');
  const [createPassword, setCreatePassword] = useState('');
  const [createRole, setCreateRole] = useState('viewer');
  const [createError, setCreateError] = useState('');
  const [createSaving, setCreateSaving] = useState(false);

  // Notification preferences
  const [preferences, setPreferences] = useState<NotificationPreferenceItem[]>([]);
  const [prefsLoading, setPrefsLoading] = useState(false);
  const [prefsSaving, setPrefsSaving] = useState(false);
  const [prefsSuccess, setPrefsSuccess] = useState('');
  const [prefsSaved, setPrefsSaved] = useState(0);

  // Edit / reset password / delete user
  const { toast } = useToast();
  const [userSearch, setUserSearch] = useState('');
  const [editUser, setEditUser] = useState<UserRecord | null>(null);
  const [editForm, setEditForm] = useState({ full_name: '', email: '', role: 'viewer', is_active: true });
  const [editError, setEditError] = useState('');
  const [editSaving, setEditSaving] = useState(false);
  const [resetUser, setResetUser] = useState<UserRecord | null>(null);
  const [resetPassword, setResetPassword] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetSaving, setResetSaving] = useState(false);
  const [deleteUser, setDeleteUser] = useState<UserRecord | null>(null);
  const [usersSaved, setUsersSaved] = useState(0);

  const isAdmin = user?.role === 'admin';

  const fetchUsers = useCallback(async () => {
    if (!isAdmin) return;
    setUsersLoading(true);
    try {
      const res = await authAPI.listUsers();
      setUsers(res.data);
    } catch (err) {
      console.error('Failed to fetch users:', err);
    } finally {
      setUsersLoading(false);
    }
  }, [isAdmin]);

  const fetchPreferences = useCallback(async () => {
    setPrefsLoading(true);
    try {
      const res = await notificationsAPI.getPreferences();
      setPreferences(res.data.preferences || []);
    } catch {
      // silent
    } finally {
      setPrefsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'users' && isAdmin) {
      fetchUsers();
    }
    if (activeTab === 'notifications') {
      fetchPreferences();
    }
  }, [activeTab, isAdmin, fetchUsers, fetchPreferences]);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match');
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters');
      return;
    }

    setPasswordSaving(true);
    try {
      await authAPI.changePassword({
        current_password: currentPassword,
        new_password: newPassword,
      });
      setPasswordSuccess('Password changed successfully');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setPasswordError(err?.response?.data?.detail || 'Failed to change password');
    } finally {
      setPasswordSaving(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError('');
    setCreateSaving(true);
    try {
      await authAPI.createUser({
        email: createEmail,
        username: createUsername,
        full_name: createFullName,
        password: createPassword,
        role: createRole,
      });
      setCreateOpen(false);
      setCreateEmail('');
      setCreateUsername('');
      setCreateFullName('');
      setCreatePassword('');
      setCreateRole('viewer');
      setUsersSaved((n) => n + 1);
      fetchUsers();
    } catch (err: any) {
      setCreateError(err?.response?.data?.detail || 'Failed to create user');
    } finally {
      setCreateSaving(false);
    }
  };

  const openEditUser = (u: UserRecord) => {
    setEditUser(u);
    setEditForm({ full_name: u.full_name, email: u.email, role: u.role, is_active: u.is_active });
    setEditError('');
  };

  const handleEditUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editUser) return;
    setEditSaving(true);
    setEditError('');
    try {
      const isSelf = editUser.id === user?.id;
      await authAPI.updateUser(editUser.id, {
        full_name: editForm.full_name,
        email: editForm.email,
        // you can't demote or deactivate yourself
        ...(isSelf ? {} : { role: editForm.role, is_active: editForm.is_active }),
      });
      setEditUser(null);
      toast('User updated', 'success');
      setUsersSaved((n) => n + 1);
      fetchUsers();
    } catch (err) {
      setEditError(apiErrorMessage(err, 'Failed to update user'));
    } finally {
      setEditSaving(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetUser) return;
    setResetSaving(true);
    setResetError('');
    try {
      await authAPI.resetUserPassword(resetUser.id, resetPassword);
      toast(`Password reset for ${resetUser.full_name}`, 'success');
      setResetUser(null);
      setResetPassword('');
      setUsersSaved((n) => n + 1);
    } catch (err) {
      setResetError(apiErrorMessage(err, 'Failed to reset password'));
    } finally {
      setResetSaving(false);
    }
  };

  const filteredUsers = users.filter((u) => {
    const q = userSearch.trim().toLowerCase();
    return !q || [u.full_name, u.email, u.username, u.role].some((v) => v?.toLowerCase().includes(q));
  });

  const handleToggleActive = async (userId: string, currentlyActive: boolean) => {
    try {
      await authAPI.updateUser(userId, { is_active: !currentlyActive });
      fetchUsers();
    } catch (err) {
      console.error('Failed to update user:', err);
    }
  };

  const handleUpdateRole = async (userId: string, newRole: string) => {
    try {
      await authAPI.updateUser(userId, { role: newRole });
      fetchUsers();
    } catch (err) {
      console.error('Failed to update role:', err);
    }
  };

  const togglePreference = (index: number, field: 'in_app_enabled' | 'email_enabled') => {
    setPreferences(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: !updated[index][field] };
      return updated;
    });
    setPrefsSuccess('');
  };

  const handleSavePreferences = async () => {
    setPrefsSaving(true);
    setPrefsSuccess('');
    try {
      await notificationsAPI.updatePreferences(
        preferences.map(p => ({
          notification_type: p.notification_type,
          in_app_enabled: p.in_app_enabled,
          email_enabled: p.email_enabled,
        }))
      );
      setPrefsSuccess('Preferences saved successfully');
      setPrefsSaved((n) => n + 1);
    } catch {
      // silent
    } finally {
      setPrefsSaving(false);
    }
  };


  const tabs = [
    { id: 'account', label: 'Account' },
    { id: 'notifications', label: 'Notifications' },
    ...(isAdmin ? [{ id: 'users', label: 'User Management' }] : []),
  ];

  const userColumns = [
    {
      key: 'full_name',
      label: 'User',
      sortable: true,
      render: (u: UserRecord) => (
        <span className="ml-cell-row">
          <Avatar name={u.full_name} size={32} />
          <span className="ml-cell">
            <b>
              {u.full_name}
              {u.id === user?.id && <span className="text-xs font-normal text-fg3"> (you)</span>}
            </b>
            <small>{u.email}</small>
          </span>
        </span>
      ),
      export: (u: UserRecord) => `${u.full_name} <${u.email}>`,
    },
    { key: 'username', label: 'Username', sortable: true, render: (u: UserRecord) => <span className="ml-num text-sm">{u.username}</span> },
    {
      key: 'role',
      label: 'Role',
      sortable: true,
      sortValue: (u: UserRecord) => roleLabel(u.role),
      export: (u: UserRecord) => roleLabel(u.role),
      render: (u: UserRecord) => (
        <select
          className="ml-input ml-select"
          style={{ minWidth: 120 }}
          aria-label={`Role for ${u.full_name}`}
          value={u.role}
          onChange={(e) => handleUpdateRole(u.id, e.target.value)}
          disabled={u.id === user?.id}
        >
          {roleOptions(u.role).map((r) => (
            <option key={r.value} value={r.value}>{r.label}</option>
          ))}
        </select>
      ),
    },
    {
      key: 'is_active',
      label: 'Status',
      sortable: true,
      sortValue: (u: UserRecord) => (u.is_active ? 1 : 0),
      export: (u: UserRecord) => (u.is_active ? 'Active' : 'Inactive'),
      render: (u: UserRecord) => (u.is_active ? <StatusBadge status="active" /> : <Badge tone="danger" dot>Inactive</Badge>),
    },
    {
      key: 'last_login',
      label: 'Last login',
      sortable: true,
      export: (u: UserRecord) => (u.last_login ? day(u.last_login) : 'Never'),
      render: (u: UserRecord) => <span className="ml-num text-sm">{u.last_login ? day(u.last_login) : 'Never'}</span>,
    },
    {
      label: 'Actions',
      actions: true,
      align: 'right' as const,
      export: false as const,
      render: (u: UserRecord) => (
        <span className="ml-cell-row" style={{ justifyContent: 'flex-end' }}>
          <IconButton icon="pen" size="sm" label={`Edit ${u.full_name}`} onClick={() => openEditUser(u)} />
          <IconButton
            icon="shield"
            size="sm"
            label={`Reset password for ${u.full_name}`}
            onClick={() => { setResetUser(u); setResetPassword(''); setResetError(''); }}
          />
          {u.id !== user?.id && (
            <>
              <Button size="sm" variant="secondary" onClick={() => handleToggleActive(u.id, u.is_active)}>
                {u.is_active ? 'Deactivate' : 'Activate'}
              </Button>
              <IconButton icon="trash" size="sm" label={`Delete ${u.full_name}`} onClick={() => setDeleteUser(u)} />
            </>
          )}
        </span>
      ),
    },
  ];

  return (
    <AppLayout>
      <PageHeader title="Settings" description="Manage your account, notifications and platform users." />

      <Tabs tabs={tabs} active={activeTab} onChange={(id) => setActiveTab(id as TabId)} label="Settings sections" />

      {/* Account Tab */}
      {activeTab === 'account' && user && (
        <div className="ml-stack app-fade" style={{ maxWidth: 720 }}>
          <Section title="Profile" action={<Badge tone="neutral">{roleLabel(user.role)}</Badge>}>
            <div className="ml-stack" style={{ gap: 16 }}>
              <div className="ml-cell-row" style={{ gap: 16 }}>
                <Avatar name={user.full_name} size={56} />
                <span className="ml-cell">
                  <b>{user.full_name}</b>
                  <small>{user.email}</small>
                </span>
              </div>
              <dl className="divide-y divide-line border-t border-line text-sm">
                <div className="flex justify-between py-3">
                  <dt className="text-fg3">Email</dt>
                  <dd className="ml-num text-fg1">{user.email}</dd>
                </div>
                <div className="flex justify-between py-3">
                  <dt className="text-fg3">Role</dt>
                  <dd className="text-fg1">{roleLabel(user.role)}</dd>
                </div>
              </dl>
            </div>
          </Section>

          <Section title="Change password" description="Use at least 8 characters.">
            <form onSubmit={handleChangePassword} className="ml-stack" style={{ gap: 16 }}>
              <TextField
                label="Current password"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <TextField
                label="New password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="new-password"
                required
                minLength={8}
              />
              <TextField
                label="Confirm new password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                required
                minLength={8}
              />

              {passwordError && <Banner tone="danger">{passwordError}</Banner>}
              {passwordSuccess && (
                <p className="ml-cell-row text-sm text-fg1" role="status">
                  <AnimatedIcon name="check" size={18} />
                  {passwordSuccess}
                </p>
              )}

              <div>
                <Button type="submit" variant="primary" loading={passwordSaving} disabled={passwordSaving}>
                  Change Password
                </Button>
              </div>
            </form>
          </Section>
        </div>
      )}

      {/* Notifications Tab */}
      {activeTab === 'notifications' && (
        <div className="ml-stack app-fade" style={{ maxWidth: 720 }}>
          <Section
            title="Notification preferences"
            description="Choose which notifications you receive in the app and by email."
            flush
          >
            {prefsLoading ? (
              <div className="p-6">
                <Skeleton lines={6} />
              </div>
            ) : preferences.length === 0 ? (
              <EmptyState icon="bell" title="No notification types">
                Notification types appear here once the server reports them.
              </EmptyState>
            ) : (
              <>
                <div role="table" aria-label="Notification preferences" className="text-sm">
                  <div role="row" className="grid grid-cols-[1fr,88px,88px] gap-2 border-b border-line px-6 py-3 font-medium text-fg3">
                    <span role="columnheader">Notification</span>
                    <span role="columnheader" className="text-center">In app</span>
                    <span role="columnheader" className="text-center">Email</span>
                  </div>
                  {preferences.map((pref, idx) => (
                    <div
                      role="row"
                      key={pref.notification_type}
                      className={`grid grid-cols-[1fr,88px,88px] items-center gap-2 px-6 py-3 ${idx < preferences.length - 1 ? 'border-b border-line' : ''}`}
                    >
                      <span role="cell" className="font-medium text-fg1">{pref.label}</span>
                      <span role="cell" className="flex justify-center">
                        <Checkbox
                          aria-label={`${pref.label} in app`}
                          checked={pref.in_app_enabled}
                          onChange={() => togglePreference(idx, 'in_app_enabled')}
                          label={<span className="sr-only">In app</span>}
                        />
                      </span>
                      <span role="cell" className="flex justify-center">
                        <Checkbox
                          aria-label={`${pref.label} by email`}
                          checked={pref.email_enabled}
                          onChange={() => togglePreference(idx, 'email_enabled')}
                          label={<span className="sr-only">Email</span>}
                        />
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-3 border-t border-line px-6 py-4">
                  <Button variant="primary" onClick={handleSavePreferences} loading={prefsSaving} disabled={prefsSaving}>
                    Save Preferences
                  </Button>
                  {prefsSuccess && (
                    <span className="ml-cell-row text-sm text-fg2" role="status">
                      <AnimatedIcon key={prefsSaved} name="check" size={18} />
                      {prefsSuccess}
                    </span>
                  )}
                </div>
              </>
            )}
          </Section>
        </div>
      )}

      {/* User Management Tab (admin only) */}
      {activeTab === 'users' && isAdmin && (
        <div className="app-fade">
          <DataTable
            title={
              <span className="ml-cell-row">
                Platform users
                {usersSaved ? <AnimatedIcon key={usersSaved} name="check" size={18} label="Saved" /> : null}
              </span>
            }
            columns={userColumns}
            rows={filteredUsers}
            search={false}
            loading={usersLoading}
            exportName="platform-users"
            toolbar={
              <>
                <SearchField
                  label="Search users"
                  placeholder="Search users"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                />
                <Button
                  size="sm"
                  variant="primary"
                  iconLeft="plus"
                  onClick={() => {
                    setCreateError('');
                    setCreateOpen(true);
                  }}
                >
                  Add User
                </Button>
              </>
            }
            empty={
              userSearch ? (
                <EmptyState icon="search" title={`No users match "${userSearch}"`}>
                  Try a name, email, username or role.
                </EmptyState>
              ) : (
                <EmptyState icon="users" title="No users yet">
                  Add a user to give someone access to the platform.
                </EmptyState>
              )
            }
          />
        </div>
      )}

      {/* Create User Modal */}
      <Modal
        open={createOpen}
        onOpenChange={setCreateOpen}
        title="Add New User"
        size="md"
        footer={
          <>
            <Button variant="ghost" type="button" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" form="create-user-form" loading={createSaving} disabled={createSaving}>
              Create User
            </Button>
          </>
        }
      >
        <form id="create-user-form" onSubmit={handleCreateUser} className="ml-stack" style={{ gap: 16 }}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField label="Full name" type="text" value={createFullName} onChange={(e) => setCreateFullName(e.target.value)} required />
            <TextField label="Username" type="text" value={createUsername} onChange={(e) => setCreateUsername(e.target.value)} required minLength={3} />
          </div>
          <TextField label="Email" type="email" value={createEmail} onChange={(e) => setCreateEmail(e.target.value)} required />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField
              label="Password"
              type="password"
              value={createPassword}
              onChange={(e) => setCreatePassword(e.target.value)}
              required
              minLength={8}
              autoComplete="new-password"
            />
            <Select label="Role" value={createRole} onChange={(e) => setCreateRole(e.target.value)} options={roleOptions()} />
          </div>
          {createError && <Banner tone="danger">{createError}</Banner>}
        </form>
      </Modal>

      {/* Edit User Modal */}
      <Modal
        open={!!editUser}
        onOpenChange={(o) => !o && setEditUser(null)}
        title="Edit User"
        size="md"
        footer={
          <>
            <Button variant="ghost" type="button" onClick={() => setEditUser(null)}>Cancel</Button>
            <Button variant="primary" type="submit" form="edit-user-form" loading={editSaving} disabled={editSaving}>
              Save Changes
            </Button>
          </>
        }
      >
        {editUser && (
          <form id="edit-user-form" onSubmit={handleEditUser} className="ml-stack" style={{ gap: 16 }}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TextField label="Full name" type="text" value={editForm.full_name} onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })} required />
              <TextField label="Username" type="text" value={editUser.username} disabled />
            </div>
            <TextField label="Email" type="email" value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} required />
            <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2">
              <Select
                label="Role"
                value={editForm.role}
                onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                disabled={editUser.id === user?.id}
                options={roleOptions(editUser.role)}
              />
              <div className="ml-field">
                <span className="ml-field__label">Status</span>
                <div className="flex h-10 items-center">
                  <Checkbox
                    label="Active"
                    checked={editForm.is_active}
                    onChange={(e) => setEditForm({ ...editForm, is_active: e.target.checked })}
                    disabled={editUser.id === user?.id}
                  />
                </div>
              </div>
            </div>
            {editUser.id === user?.id && (
              <p className="text-xs text-fg3">You can&apos;t change your own role or deactivate yourself.</p>
            )}
            {editError && <Banner tone="danger">{editError}</Banner>}
          </form>
        )}
      </Modal>

      {/* Reset Password Modal */}
      <Modal
        open={!!resetUser}
        onOpenChange={(o) => !o && setResetUser(null)}
        title="Reset Password"
        description={resetUser ? `Set a new password for ${resetUser.full_name} (${resetUser.email}).` : undefined}
        size="sm"
        footer={
          <>
            <Button variant="ghost" type="button" onClick={() => setResetUser(null)}>Cancel</Button>
            <Button variant="primary" type="submit" form="reset-password-form" loading={resetSaving} disabled={resetSaving}>
              Reset Password
            </Button>
          </>
        }
      >
        <form id="reset-password-form" onSubmit={handleResetPassword} className="ml-stack" style={{ gap: 16 }}>
          <TextField
            label="New password"
            type="password"
            value={resetPassword}
            onChange={(e) => setResetPassword(e.target.value)}
            required
            minLength={8}
            maxLength={72}
            autoComplete="new-password"
            help="At least 8 characters. Share it with the user securely."
          />
          {resetError && <Banner tone="danger">{resetError}</Banner>}
        </form>
      </Modal>

      {/* Delete User */}
      <ConfirmDelete
        open={!!deleteUser}
        onOpenChange={(o) => !o && setDeleteUser(null)}
        entity="user"
        name={deleteUser ? `${deleteUser.full_name} (${deleteUser.email})` : undefined}
        details="They will lose access immediately. Consider deactivating instead if you may need the account later."
        onConfirm={() => authAPI.deleteUser(deleteUser!.id)}
        onDeleted={() => { toast('User deleted', 'success'); fetchUsers(); }}
      />
    </AppLayout>
  );
}
