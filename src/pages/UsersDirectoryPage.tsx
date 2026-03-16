import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Avatar, Card, EmptyState } from '../components/UI';
import { usePopup } from '../context/PopupContext';
import { useWorkspace } from '../context/WorkspaceContext';

export const UsersDirectoryPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const popup = usePopup();
  const { profiles, departments } = useWorkspace();

  React.useEffect(() => {
    if (location.state?.quickAction !== 'add-member') {
      return;
    }

    const inviteLink = `${window.location.origin}/signup`;

    const showInviteMessage = async () => {
      let description = 'Share this internal sign-up link with the teammate you want to add: ' + inviteLink;

      try {
        await navigator.clipboard.writeText(inviteLink);
        description = `The internal sign-up link has been copied to your clipboard: ${inviteLink}`;
      } catch {
        description = 'Copy and share this internal sign-up link with the teammate: ' + inviteLink;
      }

      await popup.alert({
        title: 'Internal invite link ready',
        description,
        confirmLabel: 'Close',
        eyebrow: 'Quick action',
      });
    };

    void showInviteMessage();
    navigate(location.pathname, { replace: true, state: null });
  }, [location.pathname, location.state, navigate, popup]);

  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-neutral-400">Team</p>
      </header>

      <Card className="rounded-[2rem] border-neutral-200/80 bg-white/90">
        {profiles.length === 0 ? (
          <EmptyState title="No teammates yet" description="Teammates appear here after they create an account from your internal sign-up link." />
        ) : (
          <div className="space-y-5">
            <div className="rounded-[1.6rem] border border-neutral-200 bg-neutral-50 px-5 py-4">
              <p className="text-sm font-semibold text-neutral-900">Keep this list lightweight</p>
              <p className="mt-1 text-sm text-neutral-500">
                This dashboard is built for a small internal team, so this directory is meant for the handful of people who actively use it.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {profiles.map((profile) => {
              const department = departments.find((entry) => entry.id === profile.department_id);
              return (
                <div key={profile.id} className="rounded-[1.7rem] border border-neutral-200 bg-neutral-50 p-5">
                  <div className="flex items-center gap-4">
                    <Avatar src={profile.avatar_url ?? undefined} name={profile.full_name} size="lg" />
                    <div className="min-w-0">
                      <p className="truncate text-lg font-bold text-neutral-900">{profile.full_name}</p>
                      <p className="truncate text-sm text-neutral-500">{profile.email}</p>
                    </div>
                  </div>
                  <div className="mt-5 space-y-2 text-sm">
                    <p className="text-neutral-700">Role: <span className="font-semibold text-neutral-900">{profile.role}</span></p>
                    <p className="text-neutral-700">Department: <span className="font-semibold text-neutral-900">{department?.name ?? 'Unassigned'}</span></p>
                    <p className="text-neutral-700">Status: <span className="font-semibold text-neutral-900">{profile.status}</span></p>
                  </div>
                </div>
              );
            })}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};
