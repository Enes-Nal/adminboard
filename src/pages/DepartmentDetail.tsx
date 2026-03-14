import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Button, Badge, Avatar, Dropdown, DropdownItem } from '../components/UI';
import { MOCK_DEPARTMENTS, MOCK_USERS, MOCK_PROJECTS } from '../constants';
import { 
  ArrowLeft, 
  Users, 
  Briefcase, 
  MoreVertical, 
  Edit2, 
  UserPlus, 
  Settings, 
  Trash2,
  Mail,
  Phone,
  Calendar,
  ChevronRight
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

export const DepartmentDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const department = MOCK_DEPARTMENTS.find(d => d.id === id);
  const manager = MOCK_USERS.find(u => u.id === department?.managerId);
  const members = MOCK_USERS.filter(u => u.departmentId === id);
  const projects = MOCK_PROJECTS.filter(p => p.departmentId === id);

  if (!department) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] space-y-4">
        <h2 className="text-2xl font-bold">Department not found</h2>
        <Button onClick={() => navigate('/departments')}>Back to Departments</Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/departments')}
            className="p-2 hover:bg-neutral-100 rounded-full transition-colors shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-bold truncate">{department.name}</h1>
              <div 
                className="w-3 h-3 rounded-full shrink-0" 
                style={{ backgroundColor: department.color }} 
              />
            </div>
            <p className="text-sm text-neutral-500 truncate">Overview and management for {department.name}</p>
          </div>
        </div>
        <div className="flex gap-2 sm:gap-3">
          <Button variant="secondary" className="flex-1 sm:flex-none py-2 text-xs">
            <Edit2 className="w-4 h-4 mr-2" />
            Edit
          </Button>
          <Button variant="primary" className="flex-1 sm:flex-none py-2 text-xs">
            <UserPlus className="w-4 h-4 mr-2" />
            Add Member
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Info & Manager */}
        <div className="space-y-8">
          <Card className="space-y-6">
            <h3 className="text-lg font-bold">Department Info</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between py-2 border-b border-neutral-100">
                <span className="text-sm text-neutral-500">Status</span>
                <Badge variant="success">Active</Badge>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-neutral-100">
                <span className="text-sm text-neutral-500">Total Members</span>
                <span className="text-sm font-bold">{department.memberCount}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-neutral-100">
                <span className="text-sm text-neutral-500">Active Projects</span>
                <span className="text-sm font-bold">{department.projectCount}</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-neutral-500">Created At</span>
                <span className="text-sm font-bold">Jan 12, 2024</span>
              </div>
            </div>
          </Card>

          <Card className="space-y-6">
            <h3 className="text-lg font-bold">Department Manager</h3>
            {manager && (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <Avatar src={manager.avatar} name={manager.name} size="lg" />
                  <div>
                    <h4 className="font-bold text-lg">{manager.name}</h4>
                    <p className="text-sm text-neutral-500">{manager.role}</p>
                  </div>
                </div>
                <div className="space-y-3 pt-4 border-t border-neutral-100">
                  <div className="flex items-center gap-3 text-sm text-neutral-600">
                    <Mail className="w-4 h-4 text-neutral-400" />
                    {manager.email}
                  </div>
                  <div className="flex items-center gap-3 text-sm text-neutral-600">
                    <Phone className="w-4 h-4 text-neutral-400" />
                    +1 (555) 000-0000
                  </div>
                </div>
                <Button variant="secondary" className="w-full">Message Manager</Button>
              </div>
            )}
          </Card>
        </div>

        {/* Right Column: Projects & Members */}
        <div className="lg:col-span-2 space-y-8">
          <section>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">Active Projects</h3>
              <Button variant="ghost" size="sm">View All</Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {projects.map((project) => (
                <Card 
                  key={project.id} 
                  className="hover:shadow-md transition-all cursor-pointer group"
                  onClick={() => navigate(`/projects/${project.id}`)}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center text-neutral-0 font-bold" style={{ backgroundColor: project.color }}>
                      {project.name.charAt(0)}
                    </div>
                    <Badge variant="info">{project.progress}%</Badge>
                  </div>
                  <h4 className="font-bold mb-1 group-hover:text-brand-purple transition-colors">{project.name}</h4>
                  <p className="text-xs text-neutral-500 mb-4 line-clamp-1">{project.description}</p>
                  <div className="w-full bg-neutral-100 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-brand-purple transition-all duration-500" 
                      style={{ width: `${project.progress}%`, backgroundColor: project.color }} 
                    />
                  </div>
                </Card>
              ))}
              {projects.length === 0 && (
                <div className="col-span-full p-8 border-2 border-dashed border-neutral-200 rounded-xl flex flex-col items-center justify-center text-neutral-400">
                  <Briefcase className="w-8 h-8 mb-2 opacity-20" />
                  <p className="text-sm font-medium">No active projects in this department</p>
                </div>
              )}
            </div>
          </section>

          <section>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">Team Members</h3>
              <Button variant="ghost" size="sm">Manage Team</Button>
            </div>
            <Card noPadding>
              <div className="divide-y divide-neutral-100">
                {members.map((member) => (
                  <div key={member.id} className="flex items-center justify-between p-4 hover:bg-neutral-50 transition-colors">
                    <div className="flex items-center gap-3">
                      <Avatar src={member.avatar} name={member.name} size="md" />
                      <div>
                        <h4 className="font-bold text-sm">{member.name}</h4>
                        <p className="text-xs text-neutral-500">{member.role}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="hidden sm:flex items-center gap-1.5 text-xs font-bold text-neutral-400 uppercase">
                        <Calendar className="w-3 h-3" />
                        Joined Jan 2024
                      </div>
                      <Dropdown trigger={
                        <button className="p-1.5 text-neutral-400 hover:text-neutral-900 rounded-md hover:bg-neutral-100 transition-colors">
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      }>
                        <DropdownItem icon={<Mail />}>Send Email</DropdownItem>
                        <DropdownItem icon={<Settings />}>Permissions</DropdownItem>
                        <DropdownItem icon={<Trash2 />} variant="danger">Remove from Team</DropdownItem>
                      </Dropdown>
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
