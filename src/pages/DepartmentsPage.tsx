import React from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2, Users } from 'lucide-react';
import { Button, Card, EmptyState, Select, TextArea, TextInput } from '../components/UI';
import { usePopup } from '../context/PopupContext';
import { useWorkspace } from '../context/WorkspaceContext';
import { accentPastelPalette, getContrastTextColor } from '../lib/color';

const palette = accentPastelPalette;

export const DepartmentsPage = () => {
  const { departments, profiles, projects, createDepartment, deleteDepartment } = useWorkspace();
  const popup = usePopup();
  const [form, setForm] = React.useState({ name: '', description: '', color: palette[0], manager_id: '' });
  const [loading, setLoading] = React.useState(false);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    const result = await createDepartment({
      name: form.name,
      description: form.description,
      color: form.color,
      manager_id: form.manager_id || null,
    });
    setLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setForm({ name: '', description: '', color: palette[0], manager_id: '' });
  }

  async function handleDelete(departmentId: string, departmentName: string) {
    const confirmed = await popup.confirm({
      title: `Delete ${departmentName}?`,
      description: 'Team members and projects will stay in the workspace, but their department assignment will be cleared. This action cannot be undone.',
      confirmLabel: 'Delete department',
      cancelLabel: 'Keep department',
      tone: 'danger',
      eyebrow: 'Destructive action',
    });

    if (!confirmed) {
      return;
    }

    setDeletingId(departmentId);
    const result = await deleteDepartment(departmentId);
    setDeletingId(null);

    if (result.error) {
      await popup.alert({
        title: 'Department could not be deleted',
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
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-neutral-400">Departments</p>
      </header>

      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <Card className="rounded-[2rem] border-neutral-200/80 bg-white/90">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-neutral-900">All departments</h2>
            <span className="text-sm text-neutral-500">{departments.length} total</span>
          </div>
          {departments.length === 0 ? (
            <EmptyState title="No departments yet" description="Create your first department to start organizing projects and team members." />
          ) : (
            <div className="space-y-3">
              {departments.map((department) => {
                const members = profiles.filter((profile) => profile.department_id === department.id);
                const deptProjects = projects.filter((project) => project.department_id === department.id);
                const manager = profiles.find((profile) => profile.id === department.manager_id);
                const accentTextColor = getContrastTextColor(department.color);
                return (
                  <div key={department.id} className="rounded-[1.8rem] border border-neutral-200 bg-neutral-50 p-5 transition hover:shadow-lg hover:shadow-neutral-900/5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <Link to={`/departments/${department.id}`} className="block min-w-0 flex-1 transition hover:-translate-y-0.5">
                        <div className="flex items-center justify-between">
                          <div className="flex h-11 w-11 items-center justify-center rounded-2xl" style={{ backgroundColor: department.color, color: accentTextColor }}>
                            <Users className="h-5 w-5" />
                          </div>
                          <span className="h-3 w-3 rounded-full" style={{ backgroundColor: department.color }} />
                        </div>
                        <h3 className="mt-5 text-xl font-bold text-neutral-900">{department.name}</h3>
                        <p className="mt-2 line-clamp-2 text-sm text-neutral-500">{department.description || 'No description provided yet.'}</p>
                        <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
                          <div className="rounded-2xl bg-white px-4 py-3">
                            <p className="text-xs uppercase tracking-[0.18em] text-neutral-400">Members</p>
                            <p className="mt-1 text-2xl font-bold text-neutral-900">{members.length}</p>
                          </div>
                          <div className="rounded-2xl bg-white px-4 py-3">
                            <p className="text-xs uppercase tracking-[0.18em] text-neutral-400">Projects</p>
                            <p className="mt-1 text-2xl font-bold text-neutral-900">{deptProjects.length}</p>
                          </div>
                        </div>
                        <p className="mt-4 text-xs uppercase tracking-[0.18em] text-neutral-400">
                          Manager: {manager?.full_name ?? 'Not assigned'}
                        </p>
                      </Link>
                      <Button
                        type="button"
                        variant="ghost"
                        className="shrink-0 self-start rounded-2xl text-error-text hover:bg-error-bg/80 hover:text-error-text"
                        isLoading={deletingId === department.id}
                        onClick={() => void handleDelete(department.id, department.name)}
                        aria-label={`Delete ${department.name}`}
                      >
                        {deletingId === department.id ? 'Deleting' : <><Trash2 className="h-4 w-4" /> Delete</>}
                      </Button>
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
              <Plus className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-neutral-900">Create department</h2>
              <p className="text-sm text-neutral-500">Saves directly to your Supabase table.</p>
            </div>
          </div>

          <form className="space-y-4" onSubmit={handleCreate}>
            <label className="block space-y-2">
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-neutral-400">Name</span>
              <TextInput className="rounded-2xl" value={form.name} onChange={(event) => setForm((state) => ({ ...state, name: event.target.value }))} required />
            </label>

            <label className="block space-y-2">
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-neutral-400">Description</span>
              <TextArea
                className="input-field min-h-28 rounded-2xl"
                value={form.description}
                onChange={(event) => setForm((state) => ({ ...state, description: event.target.value }))}
              />
            </label>

            <label className="block space-y-2">
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-neutral-400">Manager</span>
              <Select
                className="input-field rounded-2xl"
                value={form.manager_id}
                onChange={(event) => setForm((state) => ({ ...state, manager_id: event.target.value }))}
              >
                <option value="">No manager yet</option>
                {profiles.map((profile) => (
                  <option key={profile.id} value={profile.id}>
                    {profile.full_name}
                  </option>
                ))}
              </Select>
            </label>

            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-neutral-400">Accent color</span>
              <div className="flex flex-wrap gap-3">
                {palette.map((color) => (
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
                    aria-label={`Select ${color} as the department color`}
                    aria-pressed={form.color === color}
                  />
                ))}
              </div>
            </div>

            {error ? <p className="text-sm text-error-text">{error}</p> : null}

            <Button type="submit" variant="primary" className="w-full rounded-2xl py-3" isLoading={loading}>
              Save Department
            </Button>
          </form>
        </Card>
      </section>
    </div>
  );
};
