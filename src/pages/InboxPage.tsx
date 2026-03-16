import { Bell } from 'lucide-react';
import { Button, Card, EmptyState } from '../components/UI';
import { useWorkspace } from '../context/WorkspaceContext';
import { formatRelativeTime } from '../lib/format';

export const InboxPage = () => {
  const { notifications, markAllNotificationsRead, markNotificationRead } = useWorkspace();

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-neutral-400">Inbox</p>
        <Button variant="secondary" className="rounded-2xl" onClick={() => void markAllNotificationsRead()}>
          Mark all as read
        </Button>
      </header>

      <Card className="rounded-[2rem] border-neutral-200/80 bg-white/90">
        {notifications.length === 0 ? (
          <EmptyState title="Inbox is clear" description="New notifications will appear here when workspace events target your account." />
        ) : (
          <div className="space-y-3">
            {notifications.map((notification) => (
              <button
                key={notification.id}
                type="button"
                onClick={() => void markNotificationRead(notification.id)}
                className={`flex w-full items-start gap-4 rounded-[1.6rem] border px-4 py-4 text-left transition ${notification.read ? 'border-neutral-200 bg-neutral-50' : 'border-neutral-300 bg-neutral-100'}`}
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-neutral-900 text-neutral-0">
                  <Bell className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-neutral-900">{notification.title}</p>
                    <p className="text-xs uppercase tracking-[0.18em] text-neutral-400">{formatRelativeTime(notification.created_at)}</p>
                  </div>
                  <p className="mt-2 text-sm text-neutral-500">{notification.message}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};
