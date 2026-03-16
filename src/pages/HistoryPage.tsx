import React from 'react';
import { Trash2 } from 'lucide-react';
import { Avatar, Button, Card, EmptyState } from '../components/UI';
import { usePopup } from '../context/PopupContext';
import { useWorkspace } from '../context/WorkspaceContext';
import { formatRelativeTime } from '../lib/format';

export const HistoryPage = () => {
  const { activity, profiles, currentProfile, deleteActivity } = useWorkspace();
  const popup = usePopup();
  const [deletingId, setDeletingId] = React.useState<string | null>(null);
  const isOwner = currentProfile?.role === 'admin';

  async function handleDelete(entryId: string) {
    const confirmed = await popup.confirm({
      title: 'Delete this history entry?',
      description: 'This removes the activity record from the workspace history. This action cannot be undone.',
      confirmLabel: 'Delete entry',
      cancelLabel: 'Keep entry',
      tone: 'danger',
      eyebrow: 'Destructive action',
    });

    if (!confirmed) {
      return;
    }

    setDeletingId(entryId);
    const result = await deleteActivity(entryId);
    setDeletingId(null);

    if (result.error) {
      await popup.alert({
        title: 'History entry could not be deleted',
        description: result.error,
        confirmLabel: 'Close',
        tone: 'danger',
        eyebrow: 'Delete failed',
      });
    }
  }

  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-neutral-400">History</p>
      </header>

      <Card className="rounded-[2rem] border-neutral-200/80 bg-white/90">
        {activity.length === 0 ? (
          <EmptyState title="No history yet" description="Once users start working in the app, change events will appear here." />
        ) : (
          <div className="divide-y divide-neutral-200">
            {activity.map((entry) => {
              const actor = profiles.find((profile) => profile.id === entry.actor_id);
              return (
                <div key={entry.id} className="flex items-start gap-4 py-5 first:pt-0 last:pb-0">
                  <Avatar src={actor?.avatar_url ?? undefined} name={actor?.full_name ?? 'Workspace user'} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-neutral-900">{entry.summary}</p>
                      <p className="text-xs uppercase tracking-[0.18em] text-neutral-400">{formatRelativeTime(entry.created_at)}</p>
                    </div>
                    <p className="mt-2 text-sm text-neutral-500">
                      Actor: {actor?.full_name ?? 'Workspace user'} · Type: {entry.entity_type} · Action: {entry.action}
                    </p>
                  </div>
                  {isOwner ? (
                    <Button
                      type="button"
                      variant="ghost"
                      className="rounded-2xl"
                      isLoading={deletingId === entry.id}
                      onClick={() => void handleDelete(entry.id)}
                      aria-label="Delete history entry"
                    >
                      {deletingId === entry.id ? 'Deleting' : <Trash2 className="h-4 w-4" />}
                    </Button>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
};
