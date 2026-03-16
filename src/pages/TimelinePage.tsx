import { Avatar, Card, EmptyState } from '../components/UI';
import { useWorkspace } from '../context/WorkspaceContext';
import { formatRelativeTime } from '../lib/format';

export const TimelinePage = () => {
  const { activity, profiles } = useWorkspace();

  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-neutral-400">Timeline</p>
      </header>

      <Card className="rounded-[2rem] border-neutral-200/80 bg-white/90">
        {activity.length === 0 ? (
          <EmptyState title="No activity yet" description="Create a project, task, or document to start building a timeline." />
        ) : (
          <div className="space-y-8">
            {activity.map((entry) => {
              const actor = profiles.find((profile) => profile.id === entry.actor_id);
              return (
                <div key={entry.id} className="relative flex gap-4 pl-4 before:absolute before:left-4 before:top-10 before:h-[calc(100%+1rem)] before:w-px before:bg-neutral-200 last:before:hidden">
                  <div className="relative z-10 rounded-full bg-white">
                    <Avatar src={actor?.avatar_url ?? undefined} name={actor?.full_name ?? 'Workspace user'} size="sm" />
                  </div>
                  <div className="min-w-0 flex-1 rounded-[1.6rem] border border-neutral-200 bg-neutral-50 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-neutral-900">{entry.summary}</p>
                      <p className="text-xs uppercase tracking-[0.18em] text-neutral-400">{formatRelativeTime(entry.created_at)}</p>
                    </div>
                    <p className="mt-2 text-xs uppercase tracking-[0.18em] text-neutral-400">{entry.action}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
};
