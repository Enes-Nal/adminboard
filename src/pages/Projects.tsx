import React from 'react';
import { Card, Button, Badge, Avatar, Modal, Dropdown, DropdownItem } from '../components/UI';
import { MOCK_PROJECTS, MOCK_USERS } from '../constants';
import { Plus, Filter, LayoutGrid, List, Search, MoreVertical, CheckSquare, Edit2, Trash2, ExternalLink, Calendar, Users, Tag, X } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { useNavigate } from 'react-router-dom';

export const Projects = () => {
  const navigate = useNavigate();
  const [view, setView] = React.useState<'grid' | 'list'>('grid');
  const [isModalOpen, setIsModalOpen] = React.useState(false);

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Projects</h1>
          <p className="text-neutral-500">Track and manage all your active initiatives.</p>
        </div>
        <Button variant="primary" onClick={() => setIsModalOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Create Project
        </Button>
      </header>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input 
            type="text" 
            placeholder="Search projects..." 
            className="w-full bg-neutral-0 border border-neutral-200 rounded-md pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-brand-purple/20 transition-all outline-none"
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Button variant="secondary" size="sm" className="flex-1 sm:flex-none">
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </Button>
          <div className="flex bg-neutral-100 p-1 rounded-lg">
            <button 
              onClick={() => setView('grid')}
              className={cn("p-1.5 rounded-md transition-all", view === 'grid' ? "bg-neutral-0 shadow-sm text-neutral-900" : "text-neutral-400")}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setView('list')}
              className={cn("p-1.5 rounded-md transition-all", view === 'list' ? "bg-neutral-0 shadow-sm text-neutral-900" : "text-neutral-400")}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className={cn(
        "grid gap-6",
        view === 'grid' ? "grid-cols-1 md:grid-cols-2 xl:grid-cols-3" : "grid-cols-1"
      )}>
        {MOCK_PROJECTS.map((project, i) => (
          <motion.div
            key={project.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => navigate(`/projects/${project.id}`)}
          >
            <Card className="p-5 sm:p-4 hover:shadow-md transition-all group cursor-pointer relative">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center text-neutral-0 font-bold" style={{ backgroundColor: project.color }}>
                    {project.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">{project.name}</h3>
                    <p className="text-xs text-neutral-500">Engineering Department</p>
                  </div>
                </div>
                <Dropdown trigger={
                  <button className="p-1 text-neutral-400 hover:text-neutral-900 rounded-md hover:bg-neutral-100 transition-colors">
                    <MoreVertical className="w-5 h-5" />
                  </button>
                }>
                  <DropdownItem icon={<ExternalLink />} onClick={() => navigate(`/projects/${project.id}`)}>View Details</DropdownItem>
                  <DropdownItem icon={<Edit2 />}>Edit Project</DropdownItem>
                  <DropdownItem icon={<Trash2 />} variant="danger">Delete Project</DropdownItem>
                </Dropdown>
              </div>

              <p className="text-sm text-neutral-600 mb-6 line-clamp-2">{project.description}</p>

              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-neutral-400">
                  <span>Progress</span>
                  <span className="text-neutral-900">{project.progress}%</span>
                </div>
                <div className="w-full bg-neutral-100 h-2 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-brand-purple transition-all duration-700" 
                    style={{ width: `${project.progress}%`, backgroundColor: project.color }} 
                  />
                </div>
              </div>

              <div className="flex items-center justify-between mt-6 pt-6 border-t border-neutral-100">
                <div className="flex -space-x-2">
                  {project.members.map((id) => (
                    <Avatar key={id} src={MOCK_USERS.find(u => u.id === id)?.avatar} name="User" size="sm" className="w-7 h-7" />
                  ))}
                </div>
                <div className="flex items-center gap-4 text-neutral-400">
                  <div className="flex items-center gap-1.5">
                    <CheckSquare className="w-4 h-4" />
                    <span className="text-xs font-bold">{project.taskCount}</span>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Create New Project"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={() => setIsModalOpen(false)}>Create Project</Button>
          </>
        }
      >
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Project Name</label>
            <input 
              type="text" 
              placeholder="e.g. Website Redesign" 
              className="w-full bg-neutral-0 border border-neutral-200 rounded-md px-4 py-2.5 text-sm focus:ring-2 focus:ring-brand-purple/20 transition-all outline-none"
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Description</label>
            <textarea 
              placeholder="What is this project about?" 
              rows={3}
              className="w-full bg-neutral-0 border border-neutral-200 rounded-md px-4 py-2.5 text-sm focus:ring-2 focus:ring-brand-purple/20 transition-all outline-none resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Department</label>
              <select className="w-full bg-neutral-0 border border-neutral-200 rounded-md px-4 py-2.5 text-sm focus:ring-2 focus:ring-brand-purple/20 transition-all outline-none">
                <option>Engineering</option>
                <option>Design</option>
                <option>Marketing</option>
                <option>Sales</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Deadline</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                <input 
                  type="date" 
                  className="w-full bg-neutral-0 border border-neutral-200 rounded-md pl-10 pr-4 py-2.5 text-sm focus:ring-2 focus:ring-brand-purple/20 transition-all outline-none"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Team Members</label>
            <div className="flex flex-wrap gap-2 p-3 border border-neutral-200 rounded-md min-h-[46px]">
              {MOCK_USERS.slice(0, 3).map(user => (
                <Badge key={user.id} className="flex items-center gap-1 normal-case">
                  <Avatar src={user.avatar} name={user.name} size="sm" className="w-4 h-4 border-0" />
                  {user.name}
                  <X className="w-3 h-3 ml-1 cursor-pointer" />
                </Badge>
              ))}
              <button className="text-xs font-bold text-brand-purple flex items-center gap-1 hover:underline ml-1">
                <Plus className="w-3 h-3" />
                Add Member
              </button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};
