import React from 'react';
import { Card, Button, Badge, Avatar, Modal, Dropdown, DropdownItem, Select } from '../components/UI';
import { MOCK_USERS } from '../constants';
import { Plus, Search, Filter, MoreVertical, Mail, Shield, UserX, Edit2 } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

export const UsersPage = () => {
  const [isInviteModalOpen, setIsInviteModalOpen] = React.useState(false);
  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Users</h1>
          <p className="text-neutral-500">Manage team members and their access levels.</p>
        </div>
        <Button variant="primary" onClick={() => setIsInviteModalOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Invite User
        </Button>
      </header>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input 
            type="text" 
            placeholder="Search users..." 
            className="w-full bg-neutral-0 border border-neutral-200 rounded-md pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-brand-purple/20 transition-all"
          />
        </div>
        <Button variant="secondary" size="sm" className="w-full sm:w-auto">
          <Filter className="w-4 h-4 mr-2" />
          Filter
        </Button>
      </div>

      <Card noPadding className="overflow-hidden">
        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-neutral-50 border-b border-neutral-200">
                <th className="px-6 py-4 text-[10px] font-bold text-neutral-400 uppercase tracking-widest">User</th>
                <th className="px-6 py-4 text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Role</th>
                <th className="px-6 py-4 text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Status</th>
                <th className="px-6 py-4 text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Department</th>
                <th className="px-6 py-4 text-[10px] font-bold text-neutral-400 uppercase tracking-widest"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {MOCK_USERS.map((user, i) => (
                <motion.tr 
                  key={user.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="hover:bg-neutral-50 transition-colors group"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <Avatar src={user.avatar} name={user.name} size="sm" />
                      <div>
                        <p className="text-sm font-bold text-neutral-900">{user.name}</p>
                        <p className="text-xs text-neutral-500">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant="info">{user.role}</Badge>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className={cn("w-2 h-2 rounded-full", user.status === 'active' ? 'bg-success-text' : 'bg-neutral-300')} />
                      <span className="text-xs font-medium capitalize">{user.status}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-medium text-neutral-600">Product Design</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Dropdown trigger={
                      <button className="text-neutral-400 hover:text-neutral-900">
                        <MoreVertical className="w-5 h-5" />
                      </button>
                    }>
                      <DropdownItem icon={<Mail />}>Send Email</DropdownItem>
                      <DropdownItem icon={<Edit2 />}>Edit Permissions</DropdownItem>
                      <DropdownItem icon={<UserX />} variant="danger">Deactivate User</DropdownItem>
                    </Dropdown>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile List View */}
        <div className="md:hidden divide-y divide-neutral-100">
          {MOCK_USERS.map((user, i) => (
            <motion.div
              key={user.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="p-4 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar src={user.avatar} name={user.name} size="md" />
                  <div>
                    <p className="text-sm font-bold text-neutral-900">{user.name}</p>
                    <p className="text-xs text-neutral-500">{user.email}</p>
                  </div>
                </div>
                <Dropdown trigger={
                  <button className="p-2 text-neutral-400 hover:text-neutral-900 rounded-lg hover:bg-neutral-100 transition-colors">
                    <MoreVertical className="w-5 h-5" />
                  </button>
                }>
                  <DropdownItem icon={<Mail />}>Send Email</DropdownItem>
                  <DropdownItem icon={<Edit2 />}>Edit Permissions</DropdownItem>
                  <DropdownItem icon={<UserX />} variant="danger">Deactivate User</DropdownItem>
                </Dropdown>
              </div>
              <div className="flex items-center justify-between pt-2">
                <div className="flex gap-2">
                  <Badge variant="info">{user.role}</Badge>
                  <Badge variant={user.status === 'active' ? 'success' : 'secondary'} className="capitalize">
                    {user.status}
                  </Badge>
                </div>
                <span className="text-xs font-medium text-neutral-500">Product Design</span>
              </div>
            </motion.div>
          ))}
        </div>
      </Card>

      <Modal
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
        title="Invite New User"
        footer={
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => setIsInviteModalOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={() => setIsInviteModalOpen(false)}>Send Invitation</Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Email Address</label>
            <input type="email" placeholder="colleague@company.com" className="input-field" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Role</label>
              <Select className="input-field">
                <option value="member">Member</option>
                <option value="manager">Manager</option>
                <option value="admin">Admin</option>
                <option value="guest">Guest</option>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Department</label>
              <Select className="input-field">
                <option value="d1">Product Design</option>
                <option value="d2">Engineering</option>
                <option value="d3">Marketing</option>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Personal Message (Optional)</label>
            <textarea placeholder="Hey! Join our workspace..." className="input-field min-h-[80px]" />
          </div>
        </div>
      </Modal>
    </div>
  );
};
