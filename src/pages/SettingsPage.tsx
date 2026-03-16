import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { Button, Card, Select, Switch, TextInput } from '../components/UI';
import { useTheme } from '../context/ThemeContext';
import { useWorkspace } from '../context/WorkspaceContext';
import type { Profile } from '../types';

export const SettingsPage = () => {
  const { theme, toggleTheme } = useTheme();
  const { currentProfile, departments, profiles, settings, updateProfile, updateSettings, updateUserRole } = useWorkspace();
  const [profileForm, setProfileForm] = React.useState({
    full_name: currentProfile?.full_name ?? '',
    department_id: currentProfile?.department_id ?? '',
  });
  const [settingsForm, setSettingsForm] = React.useState({
    workspace_name: settings?.workspace_name ?? 'Internal HQ',
    workspace_url_slug: settings?.workspace_url_slug ?? 'internal-hq',
    allow_public_profiles: settings?.allow_public_profiles ?? true,
    email_notifications: settings?.email_notifications ?? true,
    push_notifications: settings?.push_notifications ?? false,
  });
  const [message, setMessage] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [savingRoleId, setSavingRoleId] = React.useState<string | null>(null);
  const isOwner = currentProfile?.role === 'admin';

  React.useEffect(() => {
    setProfileForm({
      full_name: currentProfile?.full_name ?? '',
      department_id: currentProfile?.department_id ?? '',
    });
  }, [currentProfile]);

  React.useEffect(() => {
    setSettingsForm({
      workspace_name: settings?.workspace_name ?? 'Internal HQ',
      workspace_url_slug: settings?.workspace_url_slug ?? 'internal-hq',
      allow_public_profiles: settings?.allow_public_profiles ?? true,
      email_notifications: settings?.email_notifications ?? true,
      push_notifications: settings?.push_notifications ?? false,
    });
  }, [settings]);

  async function handleProfileSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    const result = await updateProfile({
      full_name: profileForm.full_name,
      department_id: profileForm.department_id || null,
    });
    if (result.error) {
      setError(result.error);
      return;
    }
    setMessage('Profile saved.');
  }

  async function handleWorkspaceSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    const result = await updateSettings(settingsForm);
    if (result.error) {
      setError(result.error);
      return;
    }
    setMessage('Workspace settings saved.');
  }

  async function handleRoleChange(profileId: string, role: Profile['role']) {
    setError(null);
    setMessage(null);
    setSavingRoleId(profileId);
    const result = await updateUserRole(profileId, role);
    setSavingRoleId(null);
    if (result.error) {
      setError(result.error);
      return;
    }
    setMessage('Role updated.');
  }

  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-neutral-400">Settings</p>
      </header>

      {message ? <p className="rounded-2xl border border-success-text/15 bg-success-bg/60 px-4 py-3 text-sm text-success-text">{message}</p> : null}
      {error ? <p className="rounded-2xl border border-error-text/15 bg-error-bg/60 px-4 py-3 text-sm text-error-text">{error}</p> : null}

      <section className="grid gap-6 xl:grid-cols-2">
        <Card className="rounded-[2rem] border-neutral-200/80 bg-white/90">
          <h2 className="text-2xl font-bold text-neutral-900">Profile</h2>
          <form className="mt-6 space-y-4" onSubmit={handleProfileSave}>
            <label className="block space-y-2">
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-neutral-400">Full name</span>
              <TextInput className="rounded-2xl" value={profileForm.full_name} onChange={(event) => setProfileForm((state) => ({ ...state, full_name: event.target.value }))} required />
            </label>
            <label className="block space-y-2">
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-neutral-400">Department</span>
              <Select className="rounded-2xl" value={profileForm.department_id} onChange={(event) => setProfileForm((state) => ({ ...state, department_id: event.target.value }))}>
                <option value="">Unassigned</option>
                {departments.map((department) => <option key={department.id} value={department.id}>{department.name}</option>)}
              </Select>
            </label>
            <Button type="submit" variant="primary" className="w-full rounded-2xl py-3">Save Profile</Button>
          </form>
        </Card>

        <Card className="rounded-[2rem] border-neutral-200/80 bg-white/90">
          <h2 className="text-2xl font-bold text-neutral-900">Workspace</h2>
          <form className="mt-6 space-y-4" onSubmit={handleWorkspaceSave}>
            <label className="block space-y-2">
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-neutral-400">Workspace name</span>
              <TextInput className="rounded-2xl" value={settingsForm.workspace_name} onChange={(event) => setSettingsForm((state) => ({ ...state, workspace_name: event.target.value }))} required />
            </label>
            <label className="block space-y-2">
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-neutral-400">Workspace slug</span>
              <TextInput className="rounded-2xl" value={settingsForm.workspace_url_slug} onChange={(event) => setSettingsForm((state) => ({ ...state, workspace_url_slug: event.target.value }))} required />
            </label>
            <label className="flex items-center justify-between rounded-[1.4rem] bg-neutral-50 px-4 py-3">
              <div>
                <span className="text-sm font-semibold text-neutral-900">Team directory profiles</span>
                <p className="mt-1 text-xs uppercase tracking-[0.18em] text-neutral-400">Show profile cards to coworkers inside this dashboard</p>
              </div>
              <Switch checked={settingsForm.allow_public_profiles} onCheckedChange={(checked) => setSettingsForm((state) => ({ ...state, allow_public_profiles: checked }))} ariaLabel="Toggle team directory profiles" />
            </label>
            <label className="flex items-center justify-between rounded-[1.4rem] bg-neutral-50 px-4 py-3">
              <div>
                <span className="text-sm font-semibold text-neutral-900">Email notifications</span>
                <p className="mt-1 text-xs uppercase tracking-[0.18em] text-neutral-400">Daily updates and comment alerts</p>
              </div>
              <Switch checked={settingsForm.email_notifications} onCheckedChange={(checked) => setSettingsForm((state) => ({ ...state, email_notifications: checked }))} ariaLabel="Toggle email notifications" />
            </label>
            <label className="flex items-center justify-between rounded-[1.4rem] bg-neutral-50 px-4 py-3">
              <div>
                <span className="text-sm font-semibold text-neutral-900">Push notifications</span>
                <p className="mt-1 text-xs uppercase tracking-[0.18em] text-neutral-400">Immediate desktop delivery</p>
              </div>
              <Switch checked={settingsForm.push_notifications} onCheckedChange={(checked) => setSettingsForm((state) => ({ ...state, push_notifications: checked }))} ariaLabel="Toggle push notifications" />
            </label>
            <Button type="submit" variant="primary" className="w-full rounded-2xl py-3">Save Workspace</Button>
          </form>
        </Card>

        <Card className="rounded-[2rem] border-neutral-200/80 bg-white/90 xl:col-span-2">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-neutral-400">Appearance</p>
              <h2 className="mt-2 text-2xl font-bold text-neutral-900">Theme</h2>
              <p className="mt-2 max-w-xl text-sm text-neutral-500">
                Theme changes apply immediately on this device and do not affect the rest of the team.
              </p>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              className="flex min-w-[220px] items-center justify-between rounded-[1.6rem] border border-neutral-200 bg-neutral-50 px-5 py-4 text-left transition-all hover:-translate-y-0.5 hover:border-neutral-300 hover:bg-neutral-100"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-neutral-900 text-neutral-0">
                  {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                </div>
                <div>
                  <p className="text-sm font-semibold text-neutral-900">{theme === 'dark' ? 'Dark mode on' : 'Light mode on'}</p>
                  <p className="text-xs uppercase tracking-[0.18em] text-neutral-400">
                    Switch to {theme === 'dark' ? 'light' : 'dark'}
                  </p>
                </div>
              </div>
              <Switch
                checked={theme === 'dark'}
                onCheckedChange={() => toggleTheme()}
                ariaLabel="Toggle dark mode"
              />
            </button>
          </div>
        </Card>

        {isOwner ? (
          <Card className="rounded-[2rem] border-neutral-200/80 bg-white/90 xl:col-span-2">
            <div className="flex flex-col gap-2">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-neutral-400">Access control</p>
              <h2 className="text-2xl font-bold text-neutral-900">Internal roles</h2>
              <p className="max-w-2xl text-sm text-neutral-500">
                New signups land in a pending guest role. For a small internal team, keep this list tight and only grant elevated access when someone actually needs it.
              </p>
            </div>

            <div className="mt-6 space-y-3">
              {profiles.map((profile) => (
                <div key={profile.id} className="flex flex-col gap-4 rounded-[1.5rem] border border-neutral-200 bg-neutral-50 px-4 py-4 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-neutral-900">{profile.full_name}</p>
                    <p className="truncate text-xs uppercase tracking-[0.18em] text-neutral-400">{profile.email}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="min-w-[180px]">
                      <Select
                        className="rounded-2xl"
                        value={profile.role}
                        disabled={profile.id === currentProfile?.id || savingRoleId === profile.id}
                        onChange={(event) => void handleRoleChange(profile.id, event.target.value as Profile['role'])}
                      >
                        <option value="guest">Guest</option>
                        <option value="member">Member</option>
                        <option value="manager">Manager</option>
                        <option value="admin">Admin</option>
                      </Select>
                    </div>
                    {profile.id === currentProfile?.id ? (
                      <span className="text-xs font-semibold uppercase tracking-[0.18em] text-neutral-400">Owner</span>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        ) : null}
      </section>
    </div>
  );
};
