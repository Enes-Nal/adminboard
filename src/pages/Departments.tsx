import React from 'react';
import { Card, Button, Badge, Avatar, Modal, Dropdown, DropdownItem } from '../components/UI';
import { MOCK_DEPARTMENTS, MOCK_USERS } from '../constants';
import { Plus, Users, Briefcase, MoreHorizontal, Search, Edit2, Trash2, UserPlus, Settings, X, Palette } from 'lucide-react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';

export const Departments = () => {
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = React.useState(false);

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Departments</h1>
          <p className="text-neutral-500">Manage your teams and organizational structure.</p>
        </div>
        <Button variant="primary" onClick={() => setIsModalOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Department
        </Button>
      </header>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
        <input 
          type="text" 
          placeholder="Search departments..." 
          className="w-full bg-neutral-0 border border-neutral-200 rounded-md pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-brand-purple/20 transition-all outline-none"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {MOCK_DEPARTMENTS.map((dept, i) => (
          <motion.div
            key={dept.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card 
              className="hover:shadow-md transition-all group cursor-pointer border-t-4" 
              style={{ borderTopColor: dept.color }}
              onClick={() => navigate(`/departments/${dept.id}`)}
            >
              <div className="flex justify-between items-start mb-6">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center text-neutral-0 font-bold text-xl" style={{ backgroundColor: dept.color }}>
                  {dept.name.charAt(0)}
                </div>
                <div onClick={(e) => e.stopPropagation()}>
                  <Dropdown trigger={
                    <button className="p-1 text-neutral-400 hover:text-neutral-900 rounded-md hover:bg-neutral-100 transition-colors">
                      <MoreHorizontal className="w-5 h-5" />
                    </button>
                  }>
                    <DropdownItem icon={<Edit2 />}>Edit Department</DropdownItem>
                    <DropdownItem icon={<UserPlus />}>Add Member</DropdownItem>
                    <DropdownItem icon={<Settings />}>Settings</DropdownItem>
                    <DropdownItem icon={<Trash2 />} variant="danger">Delete Department</DropdownItem>
                  </Dropdown>
                </div>
              </div>

              <h3 className="text-xl font-bold mb-1">{dept.name}</h3>
              <p className="text-sm text-neutral-500 mb-6">Managed by {MOCK_USERS.find(u => u.id === dept.managerId)?.name}</p>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-neutral-50 p-3 rounded-lg">
                  <div className="flex items-center gap-2 text-neutral-500 mb-1">
                    <Users className="w-3 h-3" />
                    <span className="text-[10px] font-bold uppercase tracking-wider">Members</span>
                  </div>
                  <p className="text-lg font-bold">{dept.memberCount}</p>
                </div>
                <div className="bg-neutral-50 p-3 rounded-lg">
                  <div className="flex items-center gap-2 text-neutral-500 mb-1">
                    <Briefcase className="w-3 h-3" />
                    <span className="text-[10px] font-bold uppercase tracking-wider">Projects</span>
                  </div>
                  <p className="text-lg font-bold">{dept.projectCount}</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-neutral-100">
                <div className="flex -space-x-2">
                  {MOCK_USERS.slice(0, 3).map((user) => (
                    <Avatar key={user.id} src={user.avatar} name={user.name} size="sm" className="w-7 h-7" />
                  ))}
                  <div className="w-7 h-7 rounded-full bg-neutral-100 border-2 border-neutral-0 flex items-center justify-center text-[10px] font-bold text-neutral-500">
                    +{dept.memberCount - 3}
                  </div>
                </div>
                <Button variant="ghost" size="sm" className="group-hover:text-brand-purple">
                  Details
                </Button>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Add New Department"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={() => setIsModalOpen(false)}>Create Department</Button>
          </>
        }
      >
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Department Name</label>
            <input 
              type="text" 
              placeholder="e.g. Product Design" 
              className="w-full bg-neutral-0 border border-neutral-200 rounded-md px-4 py-2.5 text-sm focus:ring-2 focus:ring-brand-purple/20 transition-all outline-none"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Department Manager</label>
            <select className="w-full bg-neutral-0 border border-neutral-200 rounded-md px-4 py-2.5 text-sm focus:ring-2 focus:ring-brand-purple/20 transition-all outline-none">
              <option value="">Select a manager</option>
              {MOCK_USERS.map(user => (
                <option key={user.id} value={user.id}>{user.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Theme Color</label>
            <div className="flex gap-3">
              {['#6366F1', '#EC4899', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6'].map(color => (
                <button 
                  key={color}
                  className="w-8 h-8 rounded-full border-2 border-transparent hover:scale-110 transition-all"
                  style={{ backgroundColor: color }}
                />
              ))}
              <button className="w-8 h-8 rounded-full border-2 border-dashed border-neutral-300 flex items-center justify-center text-neutral-400 hover:border-neutral-900 hover:text-neutral-900 transition-all">
                <Palette className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Initial Members</label>
            <div className="flex flex-wrap gap-2 p-3 border border-neutral-200 rounded-md min-h-[46px]">
              <button className="text-xs font-bold text-brand-purple flex items-center gap-1 hover:underline">
                <Plus className="w-3 h-3" />
                Add Members
              </button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};
