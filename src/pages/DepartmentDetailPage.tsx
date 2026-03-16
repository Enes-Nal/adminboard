import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Briefcase, Users } from 'lucide-react';
import { Avatar, Card, EmptyState } from '../components/UI';
import { useWorkspace } from '../context/WorkspaceContext';
import { getContrastTextColor } from '../lib/color';

export const DepartmentDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { departments, profiles, projects } = useWorkspace();
  const department = departments.find((entry) => entry.id === id);

  if (!department) {
    return <EmptyState title="Department not found" description="The department you requested does not exist in this workspace." action={<Link to="/departments">Back to departments</Link>} />;
  }

  const members = profiles.filter((profile) => profile.department_id === department.id);
  const manager = profiles.find((profile) => profile.id === department.manager_id);
  const departmentProjects = projects.filter((project) => project.department_id === department.id);

  return (
    <div className="space-y-8">
      <Link to="/departments" className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-500">
        <ArrowLeft className="h-4 w-4" />
        Back to departments
      </Link>

      <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <span className="h-4 w-4 rounded-full" style={{ backgroundColor: department.color }} />
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-neutral-400">Department detail</p>
          </div>
          <h1 className="mt-3 text-4xl font-bold text-neutral-900">{department.name}</h1>
          <p className="mt-3 max-w-2xl text-sm text-neutral-500">{department.description || 'No description provided for this department yet.'}</p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Card className="rounded-[1.6rem] p-4"><p className="text-xs uppercase tracking-[0.18em] text-neutral-400">Manager</p><p className="mt-2 text-sm font-semibold text-neutral-900">{manager?.full_name ?? 'Not assigned'}</p></Card>
          <Card className="rounded-[1.6rem] p-4"><p className="text-xs uppercase tracking-[0.18em] text-neutral-400">Members</p><p className="mt-2 text-2xl font-bold text-neutral-900">{members.length}</p></Card>
          <Card className="rounded-[1.6rem] p-4"><p className="text-xs uppercase tracking-[0.18em] text-neutral-400">Projects</p><p className="mt-2 text-2xl font-bold text-neutral-900">{departmentProjects.length}</p></Card>
        </div>
      </header>

      <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <Card className="rounded-[2rem] border-neutral-200/80 bg-white/90">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-neutral-900 text-neutral-0">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-neutral-900">Team members</h2>
              <p className="text-sm text-neutral-500">Profiles with this department assignment.</p>
            </div>
          </div>
          {members.length === 0 ? (
            <EmptyState title="No members yet" description="Assign a profile to this department from the settings or team page." />
          ) : (
            <div className="space-y-3">
              {members.map((member) => (
                <div key={member.id} className="flex items-center justify-between rounded-[1.4rem] border border-neutral-200 px-4 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar src={member.avatar_url ?? undefined} name={member.full_name} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-neutral-900">{member.full_name}</p>
                      <p className="truncate text-xs uppercase tracking-[0.18em] text-neutral-400">{member.role}</p>
                    </div>
                  </div>
                  <p className="truncate text-xs text-neutral-500">{member.email}</p>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="rounded-[2rem] border-neutral-200/80 bg-white/90">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-neutral-900 text-neutral-0">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-neutral-900">Projects</h2>
              <p className="text-sm text-neutral-500">Every project assigned to this department.</p>
            </div>
          </div>
          {departmentProjects.length === 0 ? (
            <EmptyState title="No department projects" description="Create a new project and assign it to this department to populate this list." />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {departmentProjects.map((project) => (
                <Link key={project.id} to={`/projects/${project.id}`}>
                  <div className="rounded-[1.75rem] border border-neutral-200 bg-neutral-50 p-5 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-neutral-900/5">
                    <div className="flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl font-semibold" style={{ backgroundColor: project.color, color: getContrastTextColor(project.color) }}>
                        {project.name.slice(0, 1).toUpperCase()}
                      </span>
                      <p className="text-xs uppercase tracking-[0.18em] text-neutral-400">{project.status}</p>
                    </div>
                    <h3 className="mt-4 text-lg font-bold text-neutral-900">{project.name}</h3>
                    <p className="mt-2 line-clamp-2 text-sm text-neutral-500">{project.description || 'No project description provided.'}</p>
                    <div className="mt-5 h-2 rounded-full bg-white">
                      <div className="h-2 rounded-full" style={{ width: `${project.progress}%`, backgroundColor: project.color }} />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </section>
    </div>
  );
};
