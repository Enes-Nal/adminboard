import React from 'react';
import { Card, Button, Badge } from '../components/UI';
import { Settings as SettingsIcon, Shield, Bell, Globe, Lock, CreditCard, Users, Mail, Laptop, Smartphone, Palette } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

export const Settings = () => {
  const [activeTab, setActiveTab] = React.useState('general');

  const tabs = [
    { id: 'general', label: 'General', icon: SettingsIcon },
    { id: 'roles', label: 'Roles & Permissions', icon: Shield },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'workspace', label: 'Workspace', icon: Globe },
    { id: 'billing', label: 'Billing', icon: CreditCard },
  ];

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <header>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-neutral-500">Configure your workspace and personal preferences.</p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Tabs */}
        <aside className="lg:w-64 space-y-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all",
                activeTab === tab.id 
                  ? "bg-neutral-900 text-neutral-0 shadow-md" 
                  : "text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
              )}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </aside>

        {/* Content Area */}
        <div className="flex-1 space-y-6">
          {activeTab === 'general' && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
              <Card className="space-y-8">
                <section>
                  <h3 className="text-lg font-bold mb-4">Profile Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Full Name</label>
                      <input type="text" defaultValue="Alex Rivera" className="input-field" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Email Address</label>
                      <input type="email" defaultValue="alex@projectflow.com" className="input-field" />
                    </div>
                  </div>
                </section>

                <section className="pt-8 border-t border-neutral-100">
                  <h3 className="text-lg font-bold mb-4">Workspace Settings</h3>
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold">Public Profile</p>
                        <p className="text-xs text-neutral-500">Allow others to see your profile details.</p>
                      </div>
                      <div className="w-11 h-6 bg-brand-green rounded-full relative cursor-pointer">
                        <div className="absolute right-1 top-1 w-4 h-4 bg-neutral-0 rounded-full" />
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold">Two-Factor Authentication</p>
                        <p className="text-xs text-neutral-500">Add an extra layer of security to your account.</p>
                      </div>
                      <div className="w-11 h-6 bg-neutral-200 rounded-full relative cursor-pointer">
                        <div className="absolute left-1 top-1 w-4 h-4 bg-neutral-0 rounded-full" />
                      </div>
                    </div>
                  </div>
                </section>

                <div className="flex justify-end gap-3 pt-4">
                  <Button variant="secondary">Cancel</Button>
                  <Button variant="primary">Save Changes</Button>
                </div>
              </Card>
            </motion.div>
          )}

          {activeTab === 'roles' && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
              <Card>
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-lg font-bold">Role Permissions</h3>
                  <Button variant="secondary" size="sm">Add Role</Button>
                </div>

                <div className="space-y-6">
                  {['Admin', 'Manager', 'Member', 'Guest'].map((role) => (
                    <div key={role} className="flex items-center justify-between p-4 rounded-xl border border-neutral-100 hover:border-neutral-200 transition-all">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-neutral-50 flex items-center justify-center">
                          <Shield className="w-5 h-5 text-neutral-400" />
                        </div>
                        <div>
                          <p className="text-sm font-bold">{role}</p>
                          <p className="text-xs text-neutral-500">
                            {role === 'Admin' ? 'Full access to all workspace settings.' : 
                             role === 'Manager' ? 'Can manage projects and team members.' :
                             role === 'Member' ? 'Can create tasks and update progress.' :
                             'Read-only access to assigned projects.'}
                          </p>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm">Edit</Button>
                    </div>
                  ))}
                </div>
              </Card>
            </motion.div>
          )}

          {activeTab === 'notifications' && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
              <Card className="space-y-8">
                <section>
                  <h3 className="text-lg font-bold mb-4">Email Notifications</h3>
                  <div className="space-y-4">
                    {[
                      { label: 'Project Updates', desc: 'Get notified when a project status changes.' },
                      { label: 'Task Assignments', desc: 'Receive an email when you are assigned a new task.' },
                      { label: 'Comments & Mentions', desc: 'Notifications for new comments on your tasks.' },
                    ].map((item, i) => (
                      <div key={i} className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-bold">{item.label}</p>
                          <p className="text-xs text-neutral-500">{item.desc}</p>
                        </div>
                        <div className="w-11 h-6 bg-brand-green rounded-full relative cursor-pointer">
                          <div className="absolute right-1 top-1 w-4 h-4 bg-neutral-0 rounded-full" />
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="pt-8 border-t border-neutral-100">
                  <h3 className="text-lg font-bold mb-4">Push Notifications</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold">Desktop Notifications</p>
                        <p className="text-xs text-neutral-500">Show browser notifications for urgent updates.</p>
                      </div>
                      <div className="w-11 h-6 bg-neutral-200 rounded-full relative cursor-pointer">
                        <div className="absolute left-1 top-1 w-4 h-4 bg-neutral-0 rounded-full" />
                      </div>
                    </div>
                  </div>
                </section>
              </Card>
            </motion.div>
          )}

          {activeTab === 'workspace' && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
              <Card className="space-y-8">
                <section>
                  <h3 className="text-lg font-bold mb-4">Appearance</h3>
                  <div className="grid grid-cols-3 gap-4">
                    {['Light', 'Dark', 'System'].map((theme) => (
                      <button key={theme} className={cn(
                        "p-4 rounded-xl border-2 transition-all text-center",
                        theme === 'Light' ? "border-brand-purple bg-neutral-50" : "border-neutral-100 hover:border-neutral-200"
                      )}>
                        <div className={cn(
                          "w-full aspect-video rounded-md mb-2",
                          theme === 'Light' ? "bg-neutral-0" : theme === 'Dark' ? "bg-neutral-900" : "bg-gradient-to-br from-neutral-0 to-neutral-900"
                        )} />
                        <p className="text-xs font-bold">{theme}</p>
                      </button>
                    ))}
                  </div>
                </section>

                <section className="pt-8 border-t border-neutral-100">
                  <h3 className="text-lg font-bold mb-4">Workspace Identity</h3>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Workspace Name</label>
                      <input type="text" defaultValue="ProjectFlow HQ" className="input-field" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Workspace URL</label>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-neutral-400">projectflow.com/</span>
                        <input type="text" defaultValue="hq" className="input-field flex-1" />
                      </div>
                    </div>
                  </div>
                </section>
              </Card>
            </motion.div>
          )}

          {activeTab === 'billing' && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
              <Card className="space-y-8">
                <div className="p-6 bg-brand-purple/5 rounded-2xl border border-brand-purple/10 flex items-center justify-between">
                  <div>
                    <Badge variant="info" className="mb-2">Current Plan</Badge>
                    <h3 className="text-xl font-bold">Pro Workspace</h3>
                    <p className="text-sm text-neutral-500">$49/month • Next billing on April 12, 2024</p>
                  </div>
                  <Button variant="primary">Upgrade Plan</Button>
                </div>

                <section>
                  <h3 className="text-lg font-bold mb-4">Payment Methods</h3>
                  <div className="p-4 rounded-xl border border-neutral-100 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-8 bg-neutral-100 rounded flex items-center justify-center font-bold text-[10px]">VISA</div>
                      <div>
                        <p className="text-sm font-bold">•••• •••• •••• 4242</p>
                        <p className="text-xs text-neutral-500">Expires 12/26</p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm">Edit</Button>
                  </div>
                </section>
              </Card>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};
