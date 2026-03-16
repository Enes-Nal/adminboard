import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, Briefcase, CheckCircle2, CheckSquare, Clock } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Avatar, Badge, Button, Card, EmptyState } from '../components/UI';
import { useWorkspace } from '../context/WorkspaceContext';
import { formatDate, formatRelativeTime, isOverdue } from '../lib/format';

export const DashboardPage = () => {
  const { currentProfile, projects, tasks, activity, profiles, workspaceLoading } = useWorkspace();

  const doneTasks = tasks.filter((task) => task.status === 'done').length;
  const overdueTasks = tasks.filter((task) => task.status !== 'done' && isOverdue(task.due_date)).length;
  const chartSource = React.useMemo(() => {
    const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return labels.map((label, index) => ({
      name: label,
      tasks: tasks.filter((task) => new Date(task.created_at).getDay() === ((index + 1) % 7)).length,
    }));
  }, [tasks]);

  const recentTasks = tasks.slice(0, 5);
  const recentActivity = activity.slice(0, 6);

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-neutral-400">Internal overview</p>
          <p className="mt-2 max-w-2xl text-sm text-neutral-500">A compact snapshot of what the team is carrying right now.</p>
        </div>
        <div className="flex gap-3">
          <Link to="/projects">
            <Button variant="secondary" className="rounded-2xl">View Projects</Button>
          </Link>
          <Link to="/tasks">
            <Button variant="primary" className="rounded-2xl">Manage Tasks</Button>
          </Link>
        </div>
      </header>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Projects', value: projects.length, detail: 'Active internal initiatives', icon: Briefcase, tone: 'bg-brand-purple/10 text-brand-purple' },
          { label: 'Open Tasks', value: tasks.filter((task) => task.status !== 'done').length, detail: 'Still on someone’s plate', icon: CheckSquare, tone: 'bg-neutral-200 text-neutral-900' },
          { label: 'Completed', value: doneTasks, detail: 'Closed out by the team', icon: CheckCircle2, tone: 'bg-success-bg text-success-text' },
          { label: 'Overdue', value: overdueTasks, detail: 'Needs a decision or replan', icon: AlertCircle, tone: 'bg-error-bg text-error-text' },
        ].map((item) => (
          <Card key={item.label} className="rounded-[1.75rem] border-neutral-200/80 bg-white/90 p-5">
            <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${item.tone}`}>
              <item.icon className="h-5 w-5" />
            </div>
            <p className="mt-5 text-xs font-bold uppercase tracking-[0.22em] text-neutral-400">{item.label}</p>
            <p className="mt-2 text-4xl font-bold text-neutral-900">{item.value}</p>
            <p className="mt-1 text-sm text-neutral-500">{item.detail}</p>
          </Card>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.5fr_0.9fr]">
        <Card className="rounded-[2rem] border-neutral-200/80 bg-white/90">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-neutral-400">Throughput</p>
              <h2 className="mt-2 text-2xl font-bold text-neutral-900">Tasks created this week</h2>
            </div>
            <Badge variant="info">Live</Badge>
          </div>
          <div className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartSource} margin={{ top: 16, right: 12, bottom: 0, left: -24 }}>
                <defs>
                  <linearGradient id="dashboardArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#111827" stopOpacity={0.14} />
                    <stop offset="95%" stopColor="#111827" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="#e7e5e4" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#78716c', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#78716c', fontSize: 12 }} allowDecimals={false} />
                <Tooltip />
                <Area dataKey="tasks" stroke="#111827" fill="url(#dashboardArea)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="rounded-[2rem] border-neutral-200/80 bg-white/90">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-neutral-400">Recent activity</p>
              <h2 className="mt-2 text-2xl font-bold text-neutral-900">What changed</h2>
            </div>
            <Link to="/history" className="text-sm font-semibold text-neutral-900">
              View all
            </Link>
          </div>
          <div className="space-y-4">
            {recentActivity.length === 0 ? (
              <EmptyState title="No activity yet" description="Start using the dashboard and team updates will show up here automatically." />
            ) : (
              recentActivity.map((entry) => {
                const actor = profiles.find((profile) => profile.id === entry.actor_id);
                return (
                  <div key={entry.id} className="flex items-start gap-3">
                    <Avatar src={actor?.avatar_url ?? undefined} name={actor?.full_name ?? 'Workspace user'} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-neutral-700">{entry.summary}</p>
                      <p className="mt-1 text-xs uppercase tracking-[0.18em] text-neutral-400">{formatRelativeTime(entry.created_at)}</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="rounded-[2rem] border-neutral-200/80 bg-white/90">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-neutral-400">Upcoming work</p>
              <h2 className="mt-2 text-2xl font-bold text-neutral-900">Next deadlines</h2>
            </div>
            <Link to="/tasks" className="text-sm font-semibold text-neutral-900">
              Open task board
            </Link>
          </div>
          {recentTasks.length === 0 ? (
            <EmptyState title="No tasks yet" description="Add a task from the task board and the dashboard will start filling in." />
          ) : (
            <div className="space-y-3">
              {recentTasks.map((task) => {
                const assignee = profiles.find((profile) => profile.id === task.assignee_id);
                return (
                  <div key={task.id} className="flex items-center justify-between rounded-[1.4rem] border border-neutral-200 px-4 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-neutral-900">{task.title}</p>
                      <p className="mt-1 text-xs uppercase tracking-[0.18em] text-neutral-400">{task.status.replace('-', ' ')}</p>
                    </div>
                    <div className="ml-4 flex items-center gap-3">
                      <div className="text-right">
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-neutral-400">Due</p>
                        <p className="text-sm text-neutral-700">{formatDate(task.due_date)}</p>
                      </div>
                      <Avatar src={assignee?.avatar_url ?? undefined} name={assignee?.full_name ?? 'Unassigned'} size="sm" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card className="rounded-[2rem] border-neutral-200/80 bg-white/90">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-neutral-400">Team activity</p>
              <h2 className="mt-2 text-2xl font-bold text-neutral-900">People in the loop</h2>
            </div>
            {workspaceLoading ? <Clock className="h-5 w-5 animate-pulse text-neutral-400" /> : null}
          </div>
          <div className="space-y-4">
            {profiles.slice(0, 6).map((profile) => (
              <div key={profile.id} className="flex items-center justify-between rounded-[1.4rem] bg-neutral-50 px-4 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar src={profile.avatar_url ?? undefined} name={profile.full_name} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-neutral-900">{profile.full_name}</p>
                    <p className="truncate text-xs uppercase tracking-[0.18em] text-neutral-400">{profile.role}</p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-neutral-300" />
              </div>
            ))}
          </div>
        </Card>
      </section>
    </div>
  );
};
