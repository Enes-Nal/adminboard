import React from 'react';
import { Button, Card, Select, Switch, TextArea, TextInput } from '../components/UI';
import { useWorkspace } from '../context/WorkspaceContext';

type ProfileStudioState = {
  headline: string;
  bio: string;
  location: string;
  publicProfile: boolean;
};

const PROFILE_STUDIO_KEY = 'projectflow.profile-studio';

const defaultStudioState: ProfileStudioState = {
  headline: 'Designing calm systems for fast-moving work.',
  bio: 'Use this space to tell teammates how you work best, what you are responsible for, and how to reach you when timing matters.',
  location: 'Phoenix, AZ',
  publicProfile: true,
};

function getInitialStudioState() {
  if (typeof window === 'undefined') {
    return defaultStudioState;
  }

  try {
    const raw = window.localStorage.getItem(PROFILE_STUDIO_KEY);
    if (!raw) {
      return defaultStudioState;
    }

    return { ...defaultStudioState, ...(JSON.parse(raw) as Partial<ProfileStudioState>) };
  } catch {
    return defaultStudioState;
  }
}

export const ProfilePage = () => {
  const { currentProfile, departments, profiles, settings, updateProfile, updateSettings } = useWorkspace();
  const [profileForm, setProfileForm] = React.useState({
    full_name: currentProfile?.full_name ?? '',
    department_id: currentProfile?.department_id ?? '',
  });
  const [studio, setStudio] = React.useState<ProfileStudioState>(getInitialStudioState);
  const [saveState, setSaveState] = React.useState<'idle' | 'saving' | 'saved'>('idle');
  const [saveError, setSaveError] = React.useState<string | null>(null);
  const [workspaceState, setWorkspaceState] = React.useState<'idle' | 'saving' | 'saved'>('idle');
  const [workspaceError, setWorkspaceError] = React.useState<string | null>(null);

  const selectedDepartment = departments.find((department) => department.id === profileForm.department_id);
  const teammateCount = profiles.filter((profile) => profile.department_id === profileForm.department_id).length;
  React.useEffect(() => {
    setProfileForm({
      full_name: currentProfile?.full_name ?? '',
      department_id: currentProfile?.department_id ?? '',
    });
  }, [currentProfile]);

  React.useEffect(() => {
    if (!settings) {
      return;
    }

    setStudio((state) => ({ ...state, publicProfile: settings.allow_public_profiles }));
  }, [settings]);

  React.useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    window.localStorage.setItem(PROFILE_STUDIO_KEY, JSON.stringify(studio));
  }, [studio]);

  async function handleProfileSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaveState('saving');
    setSaveError(null);

    const result = await updateProfile({
      full_name: profileForm.full_name,
      department_id: profileForm.department_id || null,
    });

    if (result.error) {
      setSaveState('idle');
      setSaveError(result.error);
      return;
    }

    setSaveState('saved');
    window.setTimeout(() => setSaveState('idle'), 1600);
  }

  async function handleWorkspaceVisibilityChange(checked: boolean) {
    setStudio((state) => ({ ...state, publicProfile: checked }));
    setWorkspaceState('saving');
    setWorkspaceError(null);

    const result = await updateSettings({ allow_public_profiles: checked });

    if (result.error) {
      setWorkspaceState('idle');
      setWorkspaceError(result.error);
      setStudio((state) => ({ ...state, publicProfile: settings?.allow_public_profiles ?? true }));
      return;
    }

    setWorkspaceState('saved');
    window.setTimeout(() => setWorkspaceState('idle'), 1600);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Card className="rounded-[2rem] border-neutral-200/80 bg-white/90">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-neutral-900">Profile</h1>
          <p className="text-sm text-neutral-500">Edit the workspace details people actually see.</p>
        </div>

        <form className="mt-6 space-y-4" onSubmit={handleProfileSave}>
          <label className="block space-y-2">
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-neutral-400">Full name</span>
            <TextInput
              className="rounded-2xl"
              value={profileForm.full_name}
              onChange={(event) => setProfileForm((state) => ({ ...state, full_name: event.target.value }))}
              required
            />
          </label>

          <label className="block space-y-2">
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-neutral-400">Department</span>
            <Select className="rounded-2xl" value={profileForm.department_id} onChange={(event) => setProfileForm((state) => ({ ...state, department_id: event.target.value }))}>
              <option value="">No department</option>
              {departments.map((department) => <option key={department.id} value={department.id}>{department.name}</option>)}
            </Select>
          </label>

          <label className="block space-y-2">
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-neutral-400">Headline</span>
            <TextInput
              className="rounded-2xl"
              value={studio.headline}
              onChange={(event) => setStudio((state) => ({ ...state, headline: event.target.value }))}
            />
          </label>

          <label className="block space-y-2">
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-neutral-400">About</span>
            <TextArea
              className="min-h-28 rounded-2xl"
              value={studio.bio}
              onChange={(event) => setStudio((state) => ({ ...state, bio: event.target.value }))}
            />
          </label>

          <label className="block space-y-2">
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-neutral-400">Location</span>
            <TextInput
              className="rounded-2xl"
              value={studio.location}
              onChange={(event) => setStudio((state) => ({ ...state, location: event.target.value }))}
            />
          </label>

          {saveError ? <p className="text-sm text-error-text">{saveError}</p> : null}
          <Button type="submit" className="w-full rounded-2xl" isLoading={saveState === 'saving'}>
            {saveState === 'saved' ? 'Profile Saved' : 'Save Workspace Profile'}
          </Button>
        </form>
      </Card>

      <Card className="rounded-[2rem] border-neutral-200/80 bg-white/90">
        <div className="space-y-4">
          <div>
            <h2 className="text-lg font-bold text-neutral-900">Visibility</h2>
            <p className="text-sm text-neutral-500">Control whether your profile is visible to teammates.</p>
          </div>

          <label className="flex items-center justify-between gap-4 rounded-[1.5rem] bg-neutral-50 px-4 py-4">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-neutral-900">Public profile</p>
              <p className="mt-1 text-sm text-neutral-500">{studio.publicProfile ? 'Visible to teammates' : 'Private in workspace'}</p>
            </div>
            <Switch checked={studio.publicProfile} onCheckedChange={(checked) => void handleWorkspaceVisibilityChange(checked)} ariaLabel="Toggle public profile" />
          </label>

          {workspaceError ? <p className="text-sm text-error-text">{workspaceError}</p> : null}
          {workspaceState === 'saved' ? <p className="text-sm text-success-text">Workspace visibility updated.</p> : null}
        </div>
      </Card>

      <Card className="rounded-[2rem] border-neutral-200/80 bg-white/90">
        <div className="space-y-3">
          <h2 className="text-lg font-bold text-neutral-900">Summary</h2>
          <div className="space-y-2 text-sm text-neutral-600">
            <p><span className="font-semibold text-neutral-900">Email:</span> {currentProfile?.email ?? 'No email'}</p>
            <p><span className="font-semibold text-neutral-900">Department:</span> {selectedDepartment?.name ?? 'No department'}</p>
            <p><span className="font-semibold text-neutral-900">Peers:</span> {teammateCount || 1}</p>
          </div>
        </div>
      </Card>
    </div>
  );
};
