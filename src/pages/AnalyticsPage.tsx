import React from 'react';
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, EmptyState } from '../components/UI';
import { useWorkspace } from '../context/WorkspaceContext';

export const AnalyticsPage = () => {
  const { departments, tasks, profiles } = useWorkspace();

  const taskByDepartment = React.useMemo(
    () =>
      departments.map((department) => {
        const memberIds = profiles.filter((profile) => profile.department_id === department.id).map((profile) => profile.id);
        return {
          name: department.name,
          tasks: tasks.filter((task) => memberIds.includes(task.assignee_id ?? '')).length,
        };
      }),
    [departments, profiles, tasks],
  );

  const taskDistribution = React.useMemo(
    () =>
      [
        { name: 'To do', value: tasks.filter((task) => task.status === 'todo').length, color: '#d6d3d1' },
        { name: 'In progress', value: tasks.filter((task) => task.status === 'in-progress').length, color: '#44403c' },
        { name: 'Review', value: tasks.filter((task) => task.status === 'review').length, color: '#8b5cf6' },
        { name: 'Done', value: tasks.filter((task) => task.status === 'done').length, color: '#16a34a' },
      ].filter((entry) => entry.value > 0),
    [tasks],
  );

  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-neutral-400">Analytics</p>
      </header>

      <section className="grid gap-6 xl:grid-cols-2">
        <Card className="rounded-[2rem] border-neutral-200/80 bg-white/90">
          <h2 className="text-2xl font-bold text-neutral-900">Tasks by department</h2>
          <div className="mt-6 h-[320px]">
            {taskByDepartment.length === 0 ? (
              <EmptyState title="No department analytics yet" description="Add departments and assign people to them to populate this chart." />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={taskByDepartment}>
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="tasks" radius={[12, 12, 0, 0]} fill="#111827" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card className="rounded-[2rem] border-neutral-200/80 bg-white/90">
          <h2 className="text-2xl font-bold text-neutral-900">Task distribution</h2>
          <div className="mt-6 h-[320px]">
            {taskDistribution.length === 0 ? (
              <EmptyState title="No tasks yet" description="Create tasks to populate this distribution chart." />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={taskDistribution} innerRadius={70} outerRadius={110} dataKey="value" paddingAngle={4}>
                    {taskDistribution.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {taskDistribution.map((entry) => (
              <div key={entry.name} className="rounded-[1.4rem] bg-neutral-50 px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: entry.color }} />
                  <p className="text-sm font-semibold text-neutral-900">{entry.name}</p>
                </div>
                <p className="mt-2 text-2xl font-bold text-neutral-900">{entry.value}</p>
              </div>
            ))}
          </div>
        </Card>
      </section>
    </div>
  );
};
