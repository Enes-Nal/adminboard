import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useReducedMotion } from 'motion/react';
import { Check, FolderPlus, Search, Trash2 } from 'lucide-react';
import { Avatar, Badge, Button, Card, DateInput, EmptyState, Select, TextArea, TextInput } from '../components/UI';
import { usePopup } from '../context/PopupContext';
import { useWorkspace } from '../context/WorkspaceContext';
import { accentPastelPalette, getContrastTextColor } from '../lib/color';
import { formatDate } from '../lib/format';
import { cn } from '../lib/utils';

const projectPalette = accentPastelPalette;

export const ProjectsPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { projects, profiles, departments, projectMembers, createProject, deleteProject } = useWorkspace();
  const popup = usePopup();
  const reduceMotion = useReducedMotion();
  const createProjectCardRef = React.useRef<HTMLDivElement | null>(null);
  const projectNameInputRef = React.useRef<HTMLInputElement | null>(null);
  const [form, setForm] = React.useState({
    name: '',
    description: '',
    color: projectPalette[0],
    department_id: '',
    due_date: '',
    member_ids: [] as string[],
  });
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [memberQuery, setMemberQuery] = React.useState('');

  const selectedProfiles = React.useMemo(
    () => profiles.filter((profile) => form.member_ids.includes(profile.id)),
    [form.member_ids, profiles],
  );

  const filteredProfiles = React.useMemo(() => {
    const query = memberQuery.trim().toLowerCase();
    if (!query) {
      return profiles;
    }

    return profiles.filter((profile) => {
      const departmentName = departments.find((department) => department.id === profile.department_id)?.name ?? '';
      return [profile.full_name, profile.email, profile.role, departmentName].some((value) => value.toLowerCase().includes(query));
    });
  }, [departments, memberQuery, profiles]);

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    const result = await createProject({
      name: form.name,
      description: form.description,
      color: form.color,
      department_id: form.department_id || null,
      due_date: form.due_date || null,
      member_ids: form.member_ids,
    });
    setLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setForm({ name: '', description: '', color: projectPalette[0], department_id: '', due_date: '', member_ids: [] });
    setMemberQuery('');
  }

  async function handleDelete(projectId: string) {
    const project = projects.find((entry) => entry.id === projectId);
    const confirmed = await popup.confirm({
      title: `Delete ${project?.name ?? 'this project'}?`,
      description: 'This removes the project and all related tasks from the workspace. This action cannot be undone.',
      confirmLabel: 'Delete project',
      cancelLabel: 'Keep project',
      tone: 'danger',
      eyebrow: 'Destructive action',
    });

    if (!confirmed) {
      return;
    }
    const result = await deleteProject(projectId);
    if (result.error) {
      await popup.alert({
        title: 'Project could not be deleted',
        description: result.error,
        confirmLabel: 'Close',
        tone: 'danger',
        eyebrow: 'Delete failed',
      });
    }
  }

  React.useEffect(() => {
    if (location.state?.quickAction !== 'new-project') {
      return;
    }

    createProjectCardRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    window.setTimeout(() => projectNameInputRef.current?.focus(), 150);
    navigate(location.pathname, { replace: true, state: null });
  }, [location.pathname, location.state, navigate, reduceMotion]);

  function toggleMember(profileId: string) {
    setForm((state) => ({
      ...state,
      member_ids: state.member_ids.includes(profileId)
        ? state.member_ids.filter((id) => id !== profileId)
        : [...state.member_ids, profileId],
    }));
  }

  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-neutral-400">Projects</p>
      </header>

      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <Card ref={createProjectCardRef} className="rounded-[2rem] border-neutral-200/80 bg-white/90">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-neutral-900">Live projects</h2>
            <span className="text-sm text-neutral-500">{projects.length} total</span>
          </div>
          {projects.length === 0 ? (
            <EmptyState title="No projects yet" description="Create a project on the right to start tracking real work in the workspace." />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {projects.map((project) => {
                const memberIds = projectMembers.filter((entry) => entry.project_id === project.id).map((entry) => entry.user_id);
                const team = profiles.filter((profile) => memberIds.includes(profile.id));
                const department = departments.find((entry) => entry.id === project.department_id);
                const accentTextColor = getContrastTextColor(project.color);
                return (
                  <div key={project.id} className="rounded-[1.8rem] border border-neutral-200 bg-neutral-50 p-5">
                    <div className="flex items-start justify-between gap-3">
                      <Link to={`/projects/${project.id}`} className="min-w-0 flex-1">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 items-center justify-center rounded-2xl font-semibold" style={{ backgroundColor: project.color, color: accentTextColor }}>
                            {project.name.slice(0, 1).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-lg font-bold text-neutral-900">{project.name}</p>
                            <p className="truncate text-xs uppercase tracking-[0.18em] text-neutral-400">{department?.name ?? 'No department'}</p>
                          </div>
                        </div>
                      </Link>
                      <button type="button" className="rounded-full p-2 text-neutral-400 transition hover:bg-white hover:text-error-text" onClick={() => void handleDelete(project.id)} aria-label={`Delete ${project.name}`}>
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <p className="mt-4 line-clamp-3 text-sm text-neutral-500">{project.description || 'No project description provided.'}</p>

                    <div className="mt-6">
                      <div className="mb-2 flex items-center justify-between text-xs uppercase tracking-[0.18em] text-neutral-400">
                        <span>Progress</span>
                        <span>{project.progress}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-white">
                        <div className="h-2 rounded-full" style={{ width: `${project.progress}%`, backgroundColor: project.color }} />
                      </div>
                    </div>

                    <div className="mt-6 flex items-center justify-between">
                      <div className="flex -space-x-2">
                        {team.slice(0, 4).map((profile) => (
                          <Avatar key={profile.id} src={profile.avatar_url ?? undefined} name={profile.full_name} size="sm" className="border-white" />
                        ))}
                        {team.length > 4 ? <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-neutral-200 text-[10px] font-bold text-neutral-600">+{team.length - 4}</div> : null}
                      </div>
                      <div className="text-right">
                        <p className="text-xs uppercase tracking-[0.18em] text-neutral-400">Due</p>
                        <p className="text-sm font-semibold text-neutral-900">{formatDate(project.due_date, 'Open-ended')}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card className="rounded-[2rem] border-neutral-200/80 bg-white/90">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-neutral-900 text-neutral-0">
              <FolderPlus className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-neutral-900">New project</h2>
              <p className="text-sm text-neutral-500">Creates a project record and member links.</p>
            </div>
          </div>

          <form className="space-y-4" onSubmit={handleCreate}>
            <label className="block space-y-2">
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-neutral-400">Name</span>
              <TextInput ref={projectNameInputRef} className="rounded-2xl" value={form.name} onChange={(event) => setForm((state) => ({ ...state, name: event.target.value }))} required />
            </label>
            <label className="block space-y-2">
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-neutral-400">Description</span>
              <TextArea className="min-h-28 rounded-2xl" value={form.description} onChange={(event) => setForm((state) => ({ ...state, description: event.target.value }))} />
            </label>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="block space-y-2">
                <span className="text-xs font-bold uppercase tracking-[0.22em] text-neutral-400">Department</span>
                <Select className="rounded-2xl" value={form.department_id} onChange={(event) => setForm((state) => ({ ...state, department_id: event.target.value }))}>
                  <option value="">No department</option>
                  {departments.map((department) => <option key={department.id} value={department.id}>{department.name}</option>)}
                </Select>
              </label>
              <label className="block space-y-2">
                <span className="text-xs font-bold uppercase tracking-[0.22em] text-neutral-400">Due date</span>
                <DateInput className="rounded-2xl" value={form.due_date} onValueChange={(due_date) => setForm((state) => ({ ...state, due_date }))} />
              </label>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-neutral-400">Color</span>
              <div className="flex flex-wrap gap-3">
                {projectPalette.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setForm((state) => ({ ...state, color }))}
                    className="h-9 w-9 rounded-full border-2 transition"
                    style={{
                      backgroundColor: color,
                      borderColor: form.color === color ? '#1f2937' : 'rgba(255,255,255,0.85)',
                      boxShadow: form.color === color
                        ? '0 0 0 3px rgba(31,41,55,0.12)'
                        : '0 8px 18px -14px rgba(31,41,55,0.45)',
                    }}
                    aria-label={`Select ${color} as the project color`}
                    aria-pressed={form.color === color}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-bold uppercase tracking-[0.22em] text-neutral-400">Members</span>
                <span className="text-xs text-neutral-500">{selectedProfiles.length} selected</span>
              </div>

              <div className="rounded-[1.75rem] border border-neutral-200 bg-[linear-gradient(180deg,rgba(249,250,251,0.98),rgba(255,255,255,0.92))] p-3 shadow-[0_18px_45px_-36px_rgba(17,24,39,0.55)]">
                <div className="flex items-center gap-3 rounded-[1.25rem] border border-neutral-200 bg-white px-4 py-3">
                  <Search className="h-4 w-4 text-neutral-400" />
                  <input
                    type="text"
                    value={memberQuery}
                    onChange={(event) => setMemberQuery(event.target.value)}
                    placeholder="Search by name, email, role, or department"
                    className="w-full bg-transparent text-sm text-neutral-700 outline-none placeholder:text-neutral-400"
                    aria-label="Search project members"
                  />
                </div>

                <div className="mt-3 flex min-h-14 flex-wrap gap-2 rounded-[1.25rem] border border-dashed border-neutral-200 bg-white/80 p-2.5">
                  {selectedProfiles.length === 0 ? (
                    <p className="px-2 py-2 text-sm text-neutral-400">Select people below to build the project team.</p>
                  ) : (
                    selectedProfiles.map((profile) => {
                      const department = departments.find((entry) => entry.id === profile.department_id);
                      return (
                        <button
                          key={profile.id}
                          type="button"
                          onClick={() => toggleMember(profile.id)}
                          className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-2 text-left transition hover:border-neutral-300 hover:bg-neutral-100"
                          aria-label={`Remove ${profile.full_name}`}
                        >
                          <Avatar src={profile.avatar_url ?? undefined} name={profile.full_name} size="sm" className="h-8 w-8 border-white" />
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold text-neutral-900">{profile.full_name}</span>
                            <span className="block truncate text-[11px] uppercase tracking-[0.18em] text-neutral-400">{department?.name ?? profile.role}</span>
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>

                <div className="mt-3 grid max-h-72 gap-2 overflow-y-auto pr-1">
                  {filteredProfiles.length === 0 ? (
                    <div className="rounded-[1.25rem] border border-dashed border-neutral-200 bg-white px-4 py-5 text-sm text-neutral-500">
                      No users match "{memberQuery}". Try a different name, role, or department.
                    </div>
                  ) : (
                    filteredProfiles.map((profile) => {
                      const department = departments.find((entry) => entry.id === profile.department_id);
                      const isSelected = form.member_ids.includes(profile.id);

                      return (
                        <button
                          key={profile.id}
                          type="button"
                          onClick={() => toggleMember(profile.id)}
                          aria-pressed={isSelected}
                          className={cn(
                            'group flex items-center gap-3 rounded-[1.35rem] border px-3 py-3 text-left transition',
                            isSelected
                              ? 'border-neutral-900 bg-neutral-900 text-neutral-0 shadow-[0_20px_45px_-34px_rgba(17,24,39,0.9)]'
                              : 'border-neutral-200 bg-white hover:border-neutral-300 hover:bg-neutral-50',
                          )}
                        >
                          <Avatar
                            src={profile.avatar_url ?? undefined}
                            name={profile.full_name}
                            size="md"
                            className={cn(isSelected ? 'border-neutral-700' : 'border-white')}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <p className={cn('truncate text-sm font-semibold', isSelected ? 'text-neutral-0' : 'text-neutral-900')}>{profile.full_name}</p>
                              <Badge variant={profile.status === 'active' ? 'success' : 'warning'} className={cn(isSelected ? 'border border-white/15 bg-white/10 text-neutral-0' : '')}>
                                {profile.status}
                              </Badge>
                            </div>
                            <p className={cn('truncate text-sm', isSelected ? 'text-neutral-300' : 'text-neutral-500')}>{profile.email}</p>
                            <p className={cn('mt-1 text-[11px] uppercase tracking-[0.18em]', isSelected ? 'text-neutral-400' : 'text-neutral-400')}>
                              {department?.name ?? 'No department'} / {profile.role}
                            </p>
                          </div>
                          <span
                            className={cn(
                              'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition',
                              isSelected ? 'border-white/20 bg-white/10 text-neutral-0' : 'border-neutral-200 bg-neutral-50 text-transparent group-hover:text-neutral-400',
                            )}
                          >
                            <Check className="h-4 w-4" />
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {error ? <p className="text-sm text-error-text">{error}</p> : null}

            <Button type="submit" variant="primary" className="w-full rounded-2xl py-3" isLoading={loading}>
              Create Project
            </Button>
          </form>
        </Card>
      </section>
    </div>
  );
};
