import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckSquare } from 'lucide-react';
import { Avatar, Badge, Button, Card, DateInput, EmptyState, Select, TextArea, TextInput } from '../components/UI';
import { useWorkspace } from '../context/WorkspaceContext';
import { getContrastTextColor } from '../lib/color';
import { formatDate, formatRelativeTime } from '../lib/format';
import type { TaskStatus } from '../types';

export const ProjectDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { projects, tasks, profiles, projectMembers, activity, updateProjectStatus, createTask } = useWorkspace();
  const project = projects.find((entry) => entry.id === id);
  const [taskForm, setTaskForm] = React.useState({
    title: '',
    description: '',
    status: 'todo' as TaskStatus,
    priority: 'medium' as const,
    due_date: '',
    assignee_id: '',
  });
  const [loading, setLoading] = React.useState(false);

  if (!project) {
    return <EmptyState title="Project not found" description="The project you requested does not exist in this workspace." action={<Link to="/projects">Back to projects</Link>} />;
  }

  const projectTasks = tasks.filter((task) => task.project_id === project.id);
  const team = profiles.filter((profile) => projectMembers.some((entry) => entry.project_id === project.id && entry.user_id === profile.id));
  const relatedActivity = activity.filter((entry) => entry.link === `/projects/${project.id}`).slice(0, 8);
  const accentTextColor = getContrastTextColor(project.color);

  async function handleCreateTask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    const result = await createTask({
      title: taskForm.title,
      description: taskForm.description,
      status: taskForm.status,
      priority: taskForm.priority,
      due_date: taskForm.due_date || null,
      assignee_id: taskForm.assignee_id || null,
      project_id: project.id,
    });
    setLoading(false);
    if (!result.error) {
      setTaskForm({ title: '', description: '', status: 'todo', priority: 'medium', due_date: '', assignee_id: '' });
    }
  }

  return (
    <div className="space-y-8">
      <Link to="/projects" className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-500">
        <ArrowLeft className="h-4 w-4" />
        Back to projects
      </Link>

      <header className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl font-semibold" style={{ backgroundColor: project.color, color: accentTextColor }}>
              {project.name.slice(0, 1).toUpperCase()}
            </span>
            <Badge variant="info">{project.status}</Badge>
          </div>
          <h1 className="mt-4 text-4xl font-bold text-neutral-900">{project.name}</h1>
          <p className="mt-3 max-w-2xl text-sm text-neutral-500">{project.description || 'No project description provided.'}</p>
        </div>
        <Button variant="secondary" className="rounded-2xl" onClick={() => void updateProjectStatus(project.id, project.status === 'completed' ? 'active' : 'completed')}>
          Mark as {project.status === 'completed' ? 'active' : 'completed'}
        </Button>
      </header>

      <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-6">
          <Card className="rounded-[2rem] border-neutral-200/80 bg-white/90">
            <h2 className="text-2xl font-bold text-neutral-900">Project summary</h2>
            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="rounded-[1.4rem] bg-neutral-50 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-neutral-400">Due date</p>
                <p className="mt-2 text-lg font-semibold text-neutral-900">{formatDate(project.due_date, 'Open-ended')}</p>
              </div>
              <div className="rounded-[1.4rem] bg-neutral-50 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-neutral-400">Tasks</p>
                <p className="mt-2 text-lg font-semibold text-neutral-900">{projectTasks.length}</p>
              </div>
            </div>
            <div className="mt-6">
              <div className="mb-2 flex items-center justify-between text-xs uppercase tracking-[0.18em] text-neutral-400">
                <span>Progress</span>
                <span>{project.progress}%</span>
              </div>
              <div className="h-2 rounded-full bg-neutral-100">
                <div className="h-2 rounded-full" style={{ width: `${project.progress}%`, backgroundColor: project.color }} />
              </div>
            </div>
          </Card>

          <Card className="rounded-[2rem] border-neutral-200/80 bg-white/90">
            <h2 className="text-2xl font-bold text-neutral-900">Team</h2>
            {team.length === 0 ? (
              <EmptyState title="No members yet" description="Edit the project from the projects screen to add team members." className="mt-5" />
            ) : (
              <div className="mt-5 space-y-3">
                {team.map((member) => (
                  <div key={member.id} className="flex items-center gap-3 rounded-[1.4rem] border border-neutral-200 px-4 py-3">
                    <Avatar src={member.avatar_url ?? undefined} name={member.full_name} size="sm" />
                    <div>
                      <p className="text-sm font-semibold text-neutral-900">{member.full_name}</p>
                      <p className="text-xs uppercase tracking-[0.18em] text-neutral-400">{member.role}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card className="rounded-[2rem] border-neutral-200/80 bg-white/90">
            <h2 className="text-2xl font-bold text-neutral-900">Recent activity</h2>
            <div className="mt-5 space-y-4">
              {relatedActivity.length === 0 ? (
                <EmptyState title="No activity yet" description="Project events will appear here as tasks and comments are added." />
              ) : (
                relatedActivity.map((entry) => {
                  const actor = profiles.find((profile) => profile.id === entry.actor_id);
                  return (
                    <div key={entry.id} className="flex items-start gap-3">
                      <Avatar src={actor?.avatar_url ?? undefined} name={actor?.full_name ?? 'User'} size="sm" />
                      <div className="min-w-0">
                        <p className="text-sm text-neutral-700">{entry.summary}</p>
                        <p className="mt-1 text-xs uppercase tracking-[0.18em] text-neutral-400">{formatRelativeTime(entry.created_at)}</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="rounded-[2rem] border-neutral-200/80 bg-white/90">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-neutral-900 text-neutral-0">
                <CheckSquare className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-neutral-900">Tasks</h2>
                <p className="text-sm text-neutral-500">All tasks linked to this project.</p>
              </div>
            </div>
            {projectTasks.length === 0 ? (
              <EmptyState title="No tasks yet" description="Create the first task for this project using the form below." />
            ) : (
              <div className="space-y-3">
                {projectTasks.map((task) => {
                  const assignee = profiles.find((profile) => profile.id === task.assignee_id);
                  return (
                    <div key={task.id} className="rounded-[1.5rem] border border-neutral-200 px-4 py-4">
                      <div className="flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-neutral-900">{task.title}</p>
                          <p className="mt-1 line-clamp-2 text-sm text-neutral-500">{task.description || 'No task description provided.'}</p>
                        </div>
                        <Badge variant={task.status === 'done' ? 'success' : task.status === 'review' ? 'warning' : 'info'}>{task.status}</Badge>
                      </div>
                      <div className="mt-4 flex items-center justify-between text-xs uppercase tracking-[0.18em] text-neutral-400">
                        <span>{task.priority} priority</span>
                        <span>{formatDate(task.due_date)}</span>
                      </div>
                      <div className="mt-4 flex items-center gap-3">
                        <Avatar src={assignee?.avatar_url ?? undefined} name={assignee?.full_name ?? 'Unassigned'} size="sm" />
                        <p className="text-sm text-neutral-600">{assignee?.full_name ?? 'Unassigned'}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          <Card className="rounded-[2rem] border-neutral-200/80 bg-white/90">
            <h2 className="text-2xl font-bold text-neutral-900">Create task</h2>
            <form className="mt-6 space-y-4" onSubmit={handleCreateTask}>
              <TextInput className="rounded-2xl" placeholder="Task title" value={taskForm.title} onChange={(event) => setTaskForm((state) => ({ ...state, title: event.target.value }))} required />
              <TextArea className="min-h-28 rounded-2xl" placeholder="Task description" value={taskForm.description} onChange={(event) => setTaskForm((state) => ({ ...state, description: event.target.value }))} />
              <div className="grid gap-4 md:grid-cols-2">
                <Select className="rounded-2xl" value={taskForm.status} onChange={(event) => setTaskForm((state) => ({ ...state, status: event.target.value as TaskStatus }))}>
                  <option value="todo">To do</option>
                  <option value="in-progress">In progress</option>
                  <option value="review">Review</option>
                  <option value="done">Done</option>
                </Select>
                <Select className="rounded-2xl" value={taskForm.priority} onChange={(event) => setTaskForm((state) => ({ ...state, priority: event.target.value as typeof taskForm.priority }))}>
                  <option value="low">Low priority</option>
                  <option value="medium">Medium priority</option>
                  <option value="high">High priority</option>
                  <option value="urgent">Urgent priority</option>
                </Select>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <DateInput className="rounded-2xl" value={taskForm.due_date} onValueChange={(due_date) => setTaskForm((state) => ({ ...state, due_date }))} />
                <Select className="rounded-2xl" value={taskForm.assignee_id} onChange={(event) => setTaskForm((state) => ({ ...state, assignee_id: event.target.value }))}>
                  <option value="">No assignee</option>
                  {team.map((member) => <option key={member.id} value={member.id}>{member.full_name}</option>)}
                </Select>
              </div>
              <Button type="submit" variant="primary" className="w-full rounded-2xl py-3" isLoading={loading}>Create Task</Button>
            </form>
          </Card>
        </div>
      </section>
    </div>
  );
};
