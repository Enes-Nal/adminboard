import React from 'react';
import { Card, Button, Badge, Avatar, Select } from '../components/UI';
import { MOCK_PROJECTS, MOCK_TASKS, MOCK_USERS } from '../constants';
import { 
  Briefcase, 
  CheckSquare, 
  Clock, 
  AlertCircle,
  Plus,
  ArrowUpRight,
  ChevronRight
} from 'lucide-react';
import { motion } from 'motion/react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useNavigate } from 'react-router-dom';
import { cn } from '../lib/utils';

const CHART_DATA = [
  { name: 'Mon', tasks: 12 },
  { name: 'Tue', tasks: 18 },
  { name: 'Wed', tasks: 15 },
  { name: 'Thu', tasks: 25 },
  { name: 'Fri', tasks: 22 },
  { name: 'Sat', tasks: 10 },
  { name: 'Sun', tasks: 8 },
];

export const Dashboard = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-neutral-500">Welcome back, Alex! Here's what's happening today.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" className="hidden md:flex" onClick={() => navigate('/history')}>
            <Clock className="w-4 h-4 mr-2" />
            History
          </Button>
          <Button variant="primary">
            <Plus className="w-4 h-4 mr-2" />
            New Project
          </Button>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Projects', value: '12', icon: Briefcase, trend: '+2', color: 'bg-brand-purple/10 text-brand-purple' },
          { label: 'Active Tasks', value: '42', icon: CheckSquare, trend: '+5', color: 'bg-brand-green/10 text-brand-green' },
          { label: 'Completed', value: '128', icon: CheckSquare, trend: '+12', color: 'bg-neutral-100 text-neutral-900' },
          { label: 'Overdue', value: '3', icon: AlertCircle, trend: '-1', color: 'bg-error-bg text-error-text' },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 p-4">
              <div className={cn("w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center shrink-0", stat.color)}>
                <stat.icon className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div>
                <p className="text-[10px] sm:text-xs font-bold text-neutral-500 uppercase tracking-wider">{stat.label}</p>
                <div className="flex items-baseline gap-2">
                  <h3 className="text-xl sm:text-2xl font-bold">{stat.value}</h3>
                  <span className="text-[10px] font-bold text-success-text">{stat.trend}</span>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart */}
        <Card className="lg:col-span-2 flex flex-col h-[400px]">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold">Task Productivity</h3>
            <Select className="min-w-36 border-none bg-neutral-100 px-2 py-1 text-xs font-bold shadow-none">
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
            </Select>
          </div>
          <div className="flex-1 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={CHART_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorTasks" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#6B7280', fontWeight: 600 }} 
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#6B7280', fontWeight: 600 }}
                  width={30}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111827', border: 'none', borderRadius: '8px', color: '#fff' }}
                  itemStyle={{ color: '#fff', fontSize: '12px' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="tasks" 
                  stroke="#8B5CF6" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorTasks)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Recent Activity */}
        <Card className="flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold">Recent Activity</h3>
            <Button variant="ghost" size="sm">View All</Button>
          </div>
          <div className="space-y-6 overflow-y-auto pr-2">
            {[
              { user: MOCK_USERS[1], action: 'commented on', target: 'Design System Audit', time: '2m ago' },
              { user: MOCK_USERS[2], action: 'uploaded', target: 'Brand_Guidelines.pdf', time: '1h ago' },
              { user: MOCK_USERS[3], action: 'completed', target: 'Fix Navigation Bug', time: '3h ago' },
              { user: MOCK_USERS[0], action: 'created', target: 'Mobile App V2', time: '5h ago' },
            ].map((activity, i) => (
              <div key={i} className="flex gap-3">
                <Avatar src={activity.user.avatar} name={activity.user.name} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm">
                    <span className="font-bold">{activity.user.name}</span>
                    <span className="text-neutral-500"> {activity.action} </span>
                    <span className="font-medium text-brand-purple">{activity.target}</span>
                  </p>
                  <p className="text-[10px] font-bold text-neutral-400 uppercase mt-1">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Projects & Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold">Active Projects</h3>
            <ChevronRight className="w-5 h-5 text-neutral-400" />
          </div>
          <div className="grid grid-cols-1 gap-4">
            {MOCK_PROJECTS.slice(0, 2).map((project) => (
              <Card key={project.id} className="hover:shadow-md transition-shadow cursor-pointer">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center text-neutral-0 font-bold" style={{ backgroundColor: project.color }}>
                      {project.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-bold">{project.name}</h4>
                      <p className="text-xs text-neutral-500">{project.taskCount} tasks</p>
                    </div>
                  </div>
                  <Badge variant="info">{project.progress}%</Badge>
                </div>
                <div className="w-full bg-neutral-100 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-brand-purple transition-all duration-500" 
                    style={{ width: `${project.progress}%`, backgroundColor: project.color }} 
                  />
                </div>
              </Card>
            ))}
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold">Upcoming Deadlines</h3>
            <ChevronRight className="w-5 h-5 text-neutral-400" />
          </div>
          <div className="space-y-3">
            {MOCK_TASKS.map((task) => (
              <Card key={task.id} className="p-4 hover:shadow-md transition-shadow cursor-pointer">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "w-2 h-2 rounded-full",
                      task.priority === 'urgent' ? 'bg-error-text' : 
                      task.priority === 'high' ? 'bg-neutral-900' : 'bg-brand-green'
                    )} />
                    <h4 className="text-sm font-bold truncate max-w-[200px]">{task.title}</h4>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-bold text-neutral-400 uppercase">{task.dueDate}</span>
                    <Avatar src={MOCK_USERS.find(u => u.id === task.assigneeId)?.avatar} name="User" size="sm" className="w-6 h-6" />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
