import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useReducedMotion } from 'motion/react';
import { Avatar, Badge, Button, Card, DateInput, EmptyState, Select, TextArea, TextInput } from '../components/UI';
import { usePopup } from '../context/PopupContext';
import { useWorkspace } from '../context/WorkspaceContext';
import { formatDate, formatRelativeTime } from '../lib/format';
import type { Priority, Task, TaskStatus } from '../types';

const statuses: Array<{ value: 'all' | TaskStatus; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'todo', label: 'To do' },
  { value: 'in-progress', label: 'In progress' },
  { value: 'review', label: 'Review' },
  { value: 'done', label: 'Done' },
];

export const TasksPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { tasks, projects, profiles, comments, createTask, updateTask, deleteTask, createComment } = useWorkspace();
  const popup = usePopup();
  const reduceMotion = useReducedMotion();
  const titleInputRef = React.useRef<HTMLInputElement | null>(null);
  const createTaskCardRef = React.useRef<HTMLDivElement | null>(null);
  const [selectedStatus, setSelectedStatus] = React.useState<'all' | TaskStatus>('all');
  const [selectedTask, setSelectedTask] = React.useState<Task | null>(null);
  const [newComment, setNewComment] = React.useState('');
  const [taskForm, setTaskForm] = React.useState({
    title: '',
    description: '',
    status: 'todo' as TaskStatus,
    priority: 'medium' as Priority,
    due_date: '',
    assignee_id: '',
    project_id: '',
  });
  const [loading, setLoading] = React.useState(false);

  const filteredTasks = tasks.filter((task) => selectedStatus === 'all' || task.status === selectedStatus);
  const selectedTaskComments = comments.filter((comment) => comment.task_id === selectedTask?.id);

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
      project_id: taskForm.project_id,
    });
    setLoading(false);
    if (!result.error) {
      setTaskForm({ title: '', description: '', status: 'todo', priority: 'medium', due_date: '', assignee_id: '', project_id: '' });
    }
  }

  async function handleStatusChange(task: Task, status: TaskStatus) {
    await updateTask(task.id, { status });
    if (selectedTask?.id === task.id) {
      setSelectedTask({ ...task, status });
    }
  }

  async function handleDelete(taskId: string) {
    const task = tasks.find((entry) => entry.id === taskId);
    const confirmed = await popup.confirm({
      title: `Delete ${task?.title ?? 'this task'}?`,
      description: 'The task record and its related comments will be removed from the workspace. This action cannot be undone.',
      confirmLabel: 'Delete task',
      cancelLabel: 'Keep task',
      tone: 'danger',
      eyebrow: 'Destructive action',
    });

    if (!confirmed) {
      return;
    }
    const result = await deleteTask(taskId);
    if (result.error) {
      await popup.alert({
        title: 'Task could not be deleted',
        description: result.error,
        confirmLabel: 'Close',
        tone: 'danger',
        eyebrow: 'Delete failed',
      });
      return;
    }
    if (selectedTask?.id === taskId) {
      setSelectedTask(null);
    }
  }

  async function handleCommentSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedTask || !newComment.trim()) {
      return;
    }
    await createComment(selectedTask.id, newComment.trim());
    setNewComment('');
  }

  React.useEffect(() => {
    if (location.state?.quickAction !== 'new-task') {
      return;
    }

    createTaskCardRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    window.setTimeout(() => titleInputRef.current?.focus(), 150);
    navigate(location.pathname, { replace: true, state: null });
  }, [location.pathname, location.state, navigate, reduceMotion]);

  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-neutral-400">Tasks</p>
      </header>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="rounded-[2rem] border-neutral-200/80 bg-white/90">
          <div className="mb-6 -mx-1 overflow-x-auto px-1 pb-1">
            <div className="flex min-w-max gap-2">
            {statuses.map((status) => (
              <button
                key={status.value}
                type="button"
                onClick={() => setSelectedStatus(status.value)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] transition ${selectedStatus === status.value ? 'bg-neutral-900 text-white' : 'bg-neutral-100 text-neutral-500'}`}
              >
                {status.label}
              </button>
            ))}
            </div>
          </div>

          {filteredTasks.length === 0 ? (
            <EmptyState title="No tasks in this view" description="Create a task or switch filters to see more work items." />
          ) : (
            <div className="space-y-3">
              {filteredTasks.map((task) => {
                const project = projects.find((entry) => entry.id === task.project_id);
                const assignee = profiles.find((profile) => profile.id === task.assignee_id);
                return (
                  <div key={task.id} className="rounded-[1.6rem] border border-neutral-200 px-4 py-4">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                      <button type="button" onClick={() => setSelectedTask(task)} className="min-w-0 text-left">
                        <div className="flex items-center gap-3">
                          <Badge variant={task.priority === 'urgent' ? 'error' : task.priority === 'high' ? 'warning' : 'info'}>{task.priority}</Badge>
                          <p className="truncate text-xs uppercase tracking-[0.18em] text-neutral-400">{project?.name ?? 'Project removed'}</p>
                        </div>
                        <p className="mt-3 truncate text-lg font-bold text-neutral-900">{task.title}</p>
                        <p className="mt-1 line-clamp-2 text-sm text-neutral-500">{task.description || 'No task description provided.'}</p>
                      </button>

                      <div className="flex flex-wrap items-center gap-3 lg:justify-end">
                        <Select className="rounded-2xl py-2" value={task.status} onChange={(event) => void handleStatusChange(task, event.target.value as TaskStatus)}>
                          <option value="todo">To do</option>
                          <option value="in-progress">In progress</option>
                          <option value="review">Review</option>
                          <option value="done">Done</option>
                        </Select>
                        <div className="text-right">
                          <p className="text-xs uppercase tracking-[0.18em] text-neutral-400">Due</p>
                          <p className="text-sm font-semibold text-neutral-900">{formatDate(task.due_date)}</p>
                        </div>
                        <Avatar src={assignee?.avatar_url ?? undefined} name={assignee?.full_name ?? 'Unassigned'} size="sm" />
                        <Button variant="ghost" className="rounded-2xl" onClick={() => void handleDelete(task.id)}>Delete</Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <div className="space-y-6">
          <Card ref={createTaskCardRef} className="rounded-[2rem] border-neutral-200/80 bg-white/90">
            <h2 className="text-2xl font-bold text-neutral-900">Create task</h2>
            <form className="mt-6 space-y-4" onSubmit={handleCreateTask}>
              <label className="block space-y-2">
                <span className="text-xs font-bold uppercase tracking-[0.22em] text-neutral-400">Task title</span>
                <TextInput ref={titleInputRef} className="rounded-2xl" placeholder="Prepare launch checklist" value={taskForm.title} onChange={(event) => setTaskForm((state) => ({ ...state, title: event.target.value }))} required />
              </label>
              <label className="block space-y-2">
                <span className="text-xs font-bold uppercase tracking-[0.22em] text-neutral-400">Description</span>
                <TextArea className="min-h-24 rounded-2xl" placeholder="Add context, dependencies, or handoff notes" value={taskForm.description} onChange={(event) => setTaskForm((state) => ({ ...state, description: event.target.value }))} />
              </label>
              <label className="block space-y-2">
                <span className="text-xs font-bold uppercase tracking-[0.22em] text-neutral-400">Project</span>
                <Select className="rounded-2xl" value={taskForm.project_id} onChange={(event) => setTaskForm((state) => ({ ...state, project_id: event.target.value }))} required>
                  <option value="">Select a project</option>
                  {projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}
                </Select>
              </label>
              <div className="grid gap-4 md:grid-cols-2">
                <label className="block space-y-2">
                  <span className="text-xs font-bold uppercase tracking-[0.22em] text-neutral-400">Status</span>
                  <Select className="rounded-2xl" value={taskForm.status} onChange={(event) => setTaskForm((state) => ({ ...state, status: event.target.value as TaskStatus }))}>
                    <option value="todo">To do</option>
                    <option value="in-progress">In progress</option>
                    <option value="review">Review</option>
                    <option value="done">Done</option>
                  </Select>
                </label>
                <label className="block space-y-2">
                  <span className="text-xs font-bold uppercase tracking-[0.22em] text-neutral-400">Priority</span>
                  <Select className="rounded-2xl" value={taskForm.priority} onChange={(event) => setTaskForm((state) => ({ ...state, priority: event.target.value as Priority }))}>
                    <option value="low">Low priority</option>
                    <option value="medium">Medium priority</option>
                    <option value="high">High priority</option>
                    <option value="urgent">Urgent priority</option>
                  </Select>
                </label>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <label className="block space-y-2">
                  <span className="text-xs font-bold uppercase tracking-[0.22em] text-neutral-400">Assignee</span>
                  <Select className="rounded-2xl" value={taskForm.assignee_id} onChange={(event) => setTaskForm((state) => ({ ...state, assignee_id: event.target.value }))}>
                    <option value="">No assignee</option>
                    {profiles.map((profile) => <option key={profile.id} value={profile.id}>{profile.full_name}</option>)}
                  </Select>
                </label>
                <label className="block space-y-2">
                  <span className="text-xs font-bold uppercase tracking-[0.22em] text-neutral-400">Due date</span>
                  <DateInput className="rounded-2xl" value={taskForm.due_date} onValueChange={(due_date) => setTaskForm((state) => ({ ...state, due_date }))} />
                </label>
              </div>
              <Button type="submit" variant="primary" className="w-full rounded-2xl py-3" isLoading={loading}>Save Task</Button>
            </form>
          </Card>

          <Card className="rounded-[2rem] border-neutral-200/80 bg-white/90">
            <h2 className="text-2xl font-bold text-neutral-900">Task detail</h2>
            {!selectedTask ? (
              <EmptyState title="Select a task" description="Choose a task from the list to view comments and details." className="mt-5" />
            ) : (
              <div className="mt-5 space-y-5">
                <div>
                  <div className="flex items-center gap-3">
                    <Badge variant={selectedTask.priority === 'urgent' ? 'error' : selectedTask.priority === 'high' ? 'warning' : 'info'}>{selectedTask.priority}</Badge>
                    <Badge variant="neutral">{selectedTask.status}</Badge>
                  </div>
                  <h3 className="mt-4 text-xl font-bold text-neutral-900">{selectedTask.title}</h3>
                  <p className="mt-2 text-sm text-neutral-500">{selectedTask.description || 'No task description provided.'}</p>
                </div>

                <div className="rounded-[1.5rem] bg-neutral-50 p-4">
                  <p className="text-xs uppercase tracking-[0.18em] text-neutral-400">Comments</p>
                  <div className="mt-4 space-y-3">
                    {selectedTaskComments.length === 0 ? (
                      <p className="text-sm text-neutral-500">No comments yet.</p>
                    ) : (
                      selectedTaskComments.map((comment) => {
                        const author = profiles.find((profile) => profile.id === comment.user_id);
                        return (
                          <div key={comment.id} className="rounded-[1.2rem] bg-white p-3">
                            <div className="flex items-center gap-3">
                              <Avatar src={author?.avatar_url ?? undefined} name={author?.full_name ?? 'User'} size="sm" />
                              <div>
                                <p className="text-sm font-semibold text-neutral-900">{author?.full_name ?? 'Workspace user'}</p>
                                <p className="text-xs uppercase tracking-[0.18em] text-neutral-400">{formatRelativeTime(comment.created_at)}</p>
                              </div>
                            </div>
                            <p className="mt-3 text-sm text-neutral-600">{comment.text}</p>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                <form className="space-y-3" onSubmit={handleCommentSubmit}>
                  <TextArea className="min-h-24 rounded-2xl" placeholder="Add a task comment" value={newComment} onChange={(event) => setNewComment(event.target.value)} />
                  <Button type="submit" variant="primary" className="w-full rounded-2xl py-3">Post Comment</Button>
                </form>
              </div>
            )}
          </Card>
        </div>
      </section>
    </div>
  );
};
