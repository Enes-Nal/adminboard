import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Button, Badge, Avatar, Dropdown, DropdownItem } from '../components/UI';
import { MOCK_PROJECTS, MOCK_USERS, MOCK_TASKS } from '../constants';
import { 
  ArrowLeft, 
  CheckSquare, 
  Clock, 
  MoreVertical, 
  Edit2, 
  UserPlus, 
  Settings, 
  Trash2,
  Calendar,
  MessageSquare,
  Paperclip,
  Plus,
  Filter,
  Search
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

export const ProjectDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const project = MOCK_PROJECTS.find(p => p.id === id);
  const tasks = MOCK_TASKS.filter(t => t.projectId === id);
  const members = MOCK_USERS.filter(u => project?.members.includes(u.id));

  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] space-y-4">
        <h2 className="text-2xl font-bold">Project not found</h2>
        <Button onClick={() => navigate('/projects')}>Back to Projects</Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/projects')}
            className="p-2 hover:bg-neutral-100 rounded-full transition-colors shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-bold truncate">{project.name}</h1>
              <Badge variant="info" className="shrink-0">{project.status}</Badge>
            </div>
            <p className="text-sm text-neutral-500 truncate">{project.description}</p>
          </div>
        </div>
        <div className="flex gap-2 sm:gap-3">
          <Button variant="secondary" className="flex-1 sm:flex-none py-2 text-xs">
            <Settings className="w-4 h-4 mr-2" />
            Settings
          </Button>
          <Button variant="primary" className="flex-1 sm:flex-none py-2 text-xs">
            <Plus className="w-4 h-4 mr-2" />
            New Task
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Column: Stats & Progress */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="space-y-6">
            <h3 className="text-sm font-bold text-neutral-400 uppercase tracking-widest">Progress</h3>
            <div className="space-y-4">
              <div className="flex items-end justify-between">
                <span className="text-4xl font-bold">{project.progress}%</span>
                <span className="text-xs font-bold text-neutral-500 mb-1">Overall Completion</span>
              </div>
              <div className="w-full bg-neutral-100 h-3 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-brand-purple transition-all duration-1000" 
                  style={{ width: `${project.progress}%`, backgroundColor: project.color }} 
                />
              </div>
            </div>
          </Card>

          <Card className="space-y-6">
            <h3 className="text-sm font-bold text-neutral-400 uppercase tracking-widest">Team Members</h3>
            <div className="space-y-4">
              {members.map(member => (
                <div key={member.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar src={member.avatar} name={member.name} size="sm" />
                    <span className="text-sm font-medium">{member.name}</span>
                  </div>
                  <Badge variant="ghost" className="text-[10px]">{member.role}</Badge>
                </div>
              ))}
              <Button variant="secondary" className="w-full py-2 text-xs">
                <UserPlus className="w-3 h-3 mr-2" />
                Invite Member
              </Button>
            </div>
          </Card>

          <Card className="space-y-4">
            <h3 className="text-sm font-bold text-neutral-400 uppercase tracking-widest">Project Details</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-neutral-500">Deadline</span>
                <span className="font-bold">Dec 24, 2024</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-neutral-500">Department</span>
                <span className="font-bold text-brand-purple">Engineering</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-neutral-500">Total Tasks</span>
                <span className="font-bold">{project.taskCount}</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column: Tasks & Activity */}
        <div className="lg:col-span-3 space-y-8">
          <section>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">Project Tasks</h3>
              <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm">
                  <Filter className="w-4 h-4 mr-2" />
                  Filter
                </Button>
                <Button variant="secondary" size="sm">
                  <Search className="w-4 h-4" />
                </Button>
              </div>
            </div>
            
            <div className="space-y-3">
              {tasks.map((task, i) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Card className="p-4 hover:shadow-md transition-all group cursor-pointer">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          "w-2 h-2 rounded-full",
                          task.priority === 'urgent' ? 'bg-error-text' : 
                          task.priority === 'high' ? 'bg-brand-orange' : 'bg-brand-green'
                        )} />
                        <div>
                          <h4 className="font-bold text-sm group-hover:text-brand-purple transition-colors">{task.title}</h4>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="text-[10px] font-bold text-neutral-400 uppercase">{task.dueDate}</span>
                            <Badge variant="ghost" className="text-[10px] uppercase tracking-wider">{task.status}</Badge>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-3 text-neutral-400">
                          <div className="flex items-center gap-1">
                            <MessageSquare className="w-3 h-3" />
                            <span className="text-[10px] font-bold">2</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Paperclip className="w-3 h-3" />
                            <span className="text-[10px] font-bold">1</span>
                          </div>
                        </div>
                        <Avatar src={MOCK_USERS.find(u => u.id === task.assigneeId)?.avatar} name="User" size="sm" className="w-6 h-6" />
                        <Dropdown trigger={
                          <button className="p-1 text-neutral-400 hover:text-neutral-900 rounded-md hover:bg-neutral-100 transition-colors">
                            <MoreVertical className="w-4 h-4" />
                          </button>
                        }>
                          <DropdownItem icon={<Edit2 />}>Edit Task</DropdownItem>
                          <DropdownItem icon={<Trash2 />} variant="danger">Delete Task</DropdownItem>
                        </Dropdown>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
              {tasks.length === 0 && (
                <div className="p-12 border-2 border-dashed border-neutral-200 rounded-2xl flex flex-col items-center justify-center text-neutral-400">
                  <CheckSquare className="w-10 h-10 mb-2 opacity-20" />
                  <p className="font-bold">No tasks found for this project</p>
                  <Button variant="ghost" size="sm" className="mt-2">Create your first task</Button>
                </div>
              )}
            </div>
          </section>

          <section>
            <h3 className="text-xl font-bold mb-4">Recent Activity</h3>
            <Card className="p-0 overflow-hidden">
              <div className="divide-y divide-neutral-100">
                {[
                  { user: MOCK_USERS[1], action: 'updated status of', target: 'Design System Audit', time: '2h ago' },
                  { user: MOCK_USERS[2], action: 'commented on', target: 'Design System Audit', time: '4h ago' },
                  { user: MOCK_USERS[0], action: 'uploaded', target: 'Aether_V1_Final.fig', time: 'Yesterday' },
                ].map((activity, i) => (
                  <div key={i} className="flex items-center gap-3 p-4 hover:bg-neutral-50 transition-colors">
                    <Avatar src={activity.user.avatar} name={activity.user.name} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm">
                        <span className="font-bold">{activity.user.name}</span>
                        <span className="text-neutral-500"> {activity.action} </span>
                        <span className="font-bold text-brand-purple">{activity.target}</span>
                      </p>
                      <p className="text-[10px] font-bold text-neutral-400 uppercase mt-0.5">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </section>
        </div>
      </div>
    </div>
  );
};
