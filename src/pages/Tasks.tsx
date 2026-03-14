import React from 'react';
import { Card, Button, Badge, Avatar, Modal, Dropdown, DropdownItem } from '../components/UI';
import { MOCK_TASKS, MOCK_USERS, MOCK_PROJECTS } from '../constants';
import { Plus, Filter, Search, Calendar, MoreHorizontal, MessageSquare, Paperclip, Edit2, Trash2, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

export const Tasks = () => {
  const [activeTab, setActiveTab] = React.useState('all');
  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = React.useState(false);
  const [selectedTask, setSelectedTask] = React.useState<any>(null);

  const tabs = [
    { id: 'all', label: 'All' },
    { id: 'todo', label: 'To Do' },
    { id: 'in-progress', label: 'In Progress' },
    { id: 'review', label: 'Review' },
    { id: 'done', label: 'Done' },
  ];

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">My Tasks</h1>
          <p className="text-neutral-500">Manage your daily tasks and priorities.</p>
        </div>
        <Button variant="primary" onClick={() => setIsNewTaskModalOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Task
        </Button>
      </header>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex bg-neutral-100 p-1 rounded-lg w-full sm:w-auto overflow-x-auto no-scrollbar">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "px-4 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap",
                activeTab === tab.id ? "bg-neutral-0 shadow-sm text-neutral-900" : "text-neutral-500 hover:text-neutral-700"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input 
              type="text" 
              placeholder="Search tasks..." 
              className="w-full bg-neutral-0 border border-neutral-200 rounded-md pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-brand-purple/20 transition-all"
            />
          </div>
          <Dropdown trigger={
            <Button variant="secondary" size="sm">
              <Filter className="w-4 h-4" />
            </Button>
          }>
            <div className="p-2 min-w-[200px]">
              <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest px-3 py-2">Filter by Priority</p>
              <DropdownItem>Urgent Only</DropdownItem>
              <DropdownItem>High Priority</DropdownItem>
              <DropdownItem>Medium Priority</DropdownItem>
              <div className="h-px bg-neutral-100 my-1" />
              <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest px-3 py-2">Filter by Assignee</p>
              <DropdownItem>Assigned to Me</DropdownItem>
              <DropdownItem>Unassigned</DropdownItem>
            </div>
          </Dropdown>
        </div>
      </div>

      <div className="space-y-4">
        {MOCK_TASKS.map((task, i) => (
          <motion.div
            key={task.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => setSelectedTask(task)}
          >
            <Card className="p-5 sm:p-4 hover:shadow-md transition-all group cursor-pointer">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant={task.priority === 'urgent' ? 'error' : task.priority === 'high' ? 'warning' : 'info'}>
                      {task.priority}
                    </Badge>
                    <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">
                      {MOCK_PROJECTS.find(p => p.id === task.projectId)?.name}
                    </span>
                  </div>
                  <h3 className="font-bold text-neutral-900 truncate group-hover:text-brand-purple transition-colors">{task.title}</h3>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-6">
                  <div className="flex items-center gap-4 text-neutral-400">
                    <div className="flex items-center gap-1.5">
                      <MessageSquare className="w-4 h-4" />
                      <span className="text-xs font-bold">3</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Paperclip className="w-4 h-4" />
                      <span className="text-xs font-bold">1</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 border-l border-neutral-100 pl-6">
                    <div className="text-right hidden sm:block">
                      <p className="text-[10px] font-bold text-neutral-400 uppercase">Due Date</p>
                      <p className="text-xs font-bold text-neutral-900">{task.dueDate}</p>
                    </div>
                    <Avatar src={MOCK_USERS.find(u => u.id === task.assigneeId)?.avatar} name="User" size="sm" />
                    <Dropdown trigger={
                      <button className="text-neutral-400 hover:text-neutral-900">
                        <MoreHorizontal className="w-5 h-5" />
                      </button>
                    }>
                      <DropdownItem icon={<CheckCircle2 />}>Mark as Done</DropdownItem>
                      <DropdownItem icon={<Edit2 />}>Edit Task</DropdownItem>
                      <DropdownItem icon={<Trash2 />} variant="danger">Delete Task</DropdownItem>
                    </Dropdown>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <Modal
        isOpen={!!selectedTask}
        onClose={() => setSelectedTask(null)}
        title="Task Details"
        footer={
          <div className="flex justify-between w-full">
            <Button variant="danger" size="sm" onClick={() => setSelectedTask(null)}>
              <Trash2 className="w-4 h-4 mr-2" />
              Delete Task
            </Button>
            <div className="flex gap-3">
              <Button variant="secondary" onClick={() => setSelectedTask(null)}>Close</Button>
              <Button variant="primary" onClick={() => setSelectedTask(null)}>Save Changes</Button>
            </div>
          </div>
        }
      >
        {selectedTask && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <Badge variant={selectedTask.priority === 'urgent' ? 'error' : selectedTask.priority === 'high' ? 'warning' : 'info'}>
                {selectedTask.priority} Priority
              </Badge>
              <Badge variant="ghost" className="uppercase tracking-widest text-[10px]">
                {MOCK_PROJECTS.find(p => p.id === selectedTask.projectId)?.name}
              </Badge>
            </div>

            <div>
              <h2 className="text-2xl font-bold mb-2">{selectedTask.title}</h2>
              <p className="text-neutral-600 text-sm leading-relaxed">
                This is a detailed description of the task. It includes all the necessary information for the assignee to complete the work effectively.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-6 py-6 border-y border-neutral-100">
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Assignee</p>
                <div className="flex items-center gap-2">
                  <Avatar src={MOCK_USERS.find(u => u.id === selectedTask.assigneeId)?.avatar} name="User" size="sm" />
                  <span className="text-sm font-bold">{MOCK_USERS.find(u => u.id === selectedTask.assigneeId)?.name}</span>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Due Date</p>
                <div className="flex items-center gap-2 text-neutral-900">
                  <Calendar className="w-4 h-4 text-neutral-400" />
                  <span className="text-sm font-bold">{selectedTask.dueDate}</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-sm font-bold uppercase tracking-widest text-neutral-400">Activity & Comments</h4>
              <div className="space-y-4">
                <div className="flex gap-3">
                  <Avatar src={MOCK_USERS[0].avatar} name={MOCK_USERS[0].name} size="sm" />
                  <div className="flex-1 bg-neutral-50 p-3 rounded-xl">
                    <p className="text-xs font-bold mb-1">{MOCK_USERS[0].name} <span className="text-neutral-400 font-normal ml-2">2 hours ago</span></p>
                    <p className="text-sm text-neutral-600">I've started working on the initial sketches for the design system audit.</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Avatar src={MOCK_USERS[0].avatar} name={MOCK_USERS[0].name} size="sm" />
                  <div className="flex-1">
                    <textarea 
                      placeholder="Add a comment..." 
                      className="w-full bg-neutral-0 border border-neutral-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-brand-purple/20 transition-all outline-none resize-none"
                      rows={2}
                    />
                    <div className="flex justify-end mt-2">
                      <Button variant="primary" size="sm">Post Comment</Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={isNewTaskModalOpen}
        onClose={() => setIsNewTaskModalOpen(false)}
        title="Create New Task"
        footer={
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => setIsNewTaskModalOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={() => setIsNewTaskModalOpen(false)}>Create Task</Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Task Title</label>
            <input type="text" placeholder="Enter task title" className="input-field" />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Description</label>
            <textarea placeholder="Describe the task" className="input-field min-h-[100px]" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Project</label>
              <select className="input-field">
                {MOCK_PROJECTS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Priority</label>
              <select className="input-field">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Assignee</label>
              <select className="input-field">
                {MOCK_USERS.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Due Date</label>
              <input type="date" className="input-field" />
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};
