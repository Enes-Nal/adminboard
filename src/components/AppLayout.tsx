import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  CheckSquare, 
  Clock, 
  FileText, 
  Inbox, 
  Settings, 
  LogOut,
  Bell,
  Search,
  Plus,
  Menu,
  X
} from 'lucide-react';
import { NavLink, useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { Card, Button, Badge, Avatar, Modal } from './UI';
import { MOCK_USERS } from '../constants';

const NAV_ITEMS = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  { icon: Users, label: 'Departments', path: '/departments' },
  { icon: Briefcase, label: 'Projects', path: '/projects' },
  { icon: CheckSquare, label: 'My Tasks', path: '/tasks' },
  { icon: Clock, label: 'Timeline', path: '/timeline' },
  { icon: FileText, label: 'Documents', path: '/documents' },
  { icon: Inbox, label: 'Inbox', path: '/inbox', badge: 2 },
  { icon: Users, label: 'Users', path: '/users' },
  { icon: Settings, label: 'Settings', path: '/settings' },
];

export const AppLayout = ({ children }: { children: React.ReactNode }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const [isQuickActionOpen, setIsQuickActionOpen] = React.useState(false);
  const location = useLocation();
  const currentUser = MOCK_USERS[0];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-neutral-50">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-neutral-50 border-r border-neutral-200 h-screen sticky top-0 p-6">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-8 h-8 bg-neutral-900 rounded-lg flex items-center justify-center text-neutral-0 font-bold">P</div>
          <h1 className="text-xl font-bold tracking-tight">ProjectFlow</h1>
        </div>

        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input 
            type="text" 
            placeholder="Search..." 
            className="w-full bg-neutral-100 border-none rounded-md pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-brand-purple/20 transition-all"
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-neutral-400 bg-neutral-0 px-1 rounded border border-neutral-200">⌘K</span>
        </div>

        <nav className="flex-1 space-y-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => cn(
                "flex items-center justify-between px-3 py-2 rounded-md text-sm font-medium transition-all group",
                isActive 
                  ? "bg-neutral-0 text-neutral-900 shadow-sm" 
                  : "text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100"
              )}
            >
              <div className="flex items-center gap-3">
                <item.icon className={cn("w-4 h-4", location.pathname === item.path ? "text-neutral-900" : "text-neutral-400 group-hover:text-neutral-900")} />
                {item.label}
              </div>
              {item.badge && (
                <span className="bg-brand-orange text-neutral-0 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                  {item.badge}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto pt-6 border-t border-neutral-200">
          <div className="flex items-center gap-3 mb-4">
            <Avatar src={currentUser.avatar} name={currentUser.name} size="sm" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">{currentUser.name}</p>
              <p className="text-xs text-neutral-500 truncate">{currentUser.role}</p>
            </div>
          </div>
          <button className="flex items-center gap-3 text-sm font-medium text-neutral-500 hover:text-error-text transition-colors w-full px-3 py-2 rounded-md hover:bg-error-bg/10">
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between px-4 py-4 bg-neutral-0 border-b border-neutral-200 sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-neutral-900 rounded flex items-center justify-center text-neutral-0 text-xs font-bold">P</div>
          <h1 className="text-lg font-bold tracking-tight">ProjectFlow</h1>
        </div>
        <div className="flex items-center gap-4">
          <button className="relative text-neutral-500">
            <Bell className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-brand-orange rounded-full border-2 border-neutral-0" />
          </button>
          <Link to="/settings">
            <Avatar src={currentUser.avatar} name={currentUser.name} size="sm" />
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-10 pb-32 md:pb-10 overflow-x-hidden">
        {children}
      </main>

      {/* Mobile Bottom Navigation - Aether UI Focused Style */}
      <div className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 w-[92%] max-w-md z-50">
        <nav className="bg-white/95 backdrop-blur-xl border border-neutral-200 rounded-2xl px-2 py-2 flex items-center justify-between shadow-xl">
          <NavLink
            to="/"
            className={({ isActive }) => cn(
              "flex flex-col items-center justify-center w-16 h-12 rounded-xl transition-all duration-300",
              isActive ? "text-neutral-900 bg-neutral-100" : "text-neutral-500 hover:text-neutral-900"
            )}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span className="text-[9px] font-bold uppercase tracking-tighter mt-0.5">Home</span>
          </NavLink>

          <NavLink
            to="/tasks"
            className={({ isActive }) => cn(
              "flex flex-col items-center justify-center w-16 h-12 rounded-xl transition-all duration-300",
              isActive ? "text-neutral-900 bg-neutral-100" : "text-neutral-500 hover:text-neutral-900"
            )}
          >
            <CheckSquare className="w-5 h-5" />
            <span className="text-[9px] font-bold uppercase tracking-tighter mt-0.5">Tasks</span>
          </NavLink>
          
          {/* Central Action Button */}
          <button 
            className="w-12 h-12 bg-neutral-900 text-white rounded-xl flex items-center justify-center shadow-lg active:scale-95 transition-transform"
            onClick={() => setIsQuickActionOpen(true)}
          >
            <Plus className="w-6 h-6" />
          </button>

          <NavLink
            to="/projects"
            className={({ isActive }) => cn(
              "flex flex-col items-center justify-center w-16 h-12 rounded-xl transition-all duration-300",
              isActive ? "text-neutral-900 bg-neutral-100" : "text-neutral-500 hover:text-neutral-900"
            )}
          >
            <Briefcase className="w-5 h-5" />
            <span className="text-[9px] font-bold uppercase tracking-tighter mt-0.5">Projects</span>
          </NavLink>

          <button 
            onClick={() => setIsMobileMenuOpen(true)}
            className={cn(
              "flex flex-col items-center justify-center w-16 h-12 rounded-xl transition-all duration-300",
              isMobileMenuOpen ? "text-neutral-900 bg-neutral-100" : "text-neutral-500 hover:text-neutral-900"
            )}
          >
            <Menu className="w-5 h-5" />
            <span className="text-[9px] font-bold uppercase tracking-tighter mt-0.5">More</span>
          </button>
        </nav>
      </div>

      {/* Mobile Full-screen Menu Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: "100%" }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="md:hidden fixed inset-0 z-[60] bg-neutral-50 flex flex-col"
          >
            <div className="p-6 flex items-center justify-between border-b border-neutral-100">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-neutral-900 rounded-lg flex items-center justify-center text-white font-bold">P</div>
                <span className="text-xl font-bold text-neutral-900">Menu</span>
              </div>
              <button 
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-10 h-10 bg-neutral-100 rounded-xl flex items-center justify-center text-neutral-500"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <div className="grid grid-cols-3 gap-4 mb-12">
                {NAV_ITEMS.filter(item => !['Dashboard', 'My Tasks', 'Projects', 'Inbox', 'Settings'].includes(item.label)).map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={({ isActive }) => cn(
                      "flex flex-col items-center justify-center p-4 rounded-2xl border transition-all duration-300",
                      isActive 
                        ? "bg-brand-purple/10 border-brand-purple text-brand-purple" 
                        : "bg-white border-neutral-100 text-neutral-500 hover:bg-neutral-50"
                    )}
                  >
                    <item.icon className="w-6 h-6 mb-2" />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-center">{item.label}</span>
                  </NavLink>
                ))}
                
                <button className="flex flex-col items-center justify-center p-4 rounded-2xl bg-white border border-neutral-100 text-neutral-500">
                  <Search className="w-6 h-6 mb-2" />
                  <span className="text-[10px] font-bold uppercase tracking-wider">Search</span>
                </button>
              </div>

              <div className="space-y-4">
                <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-[0.2em] px-2">Session</h3>
                <div className="bg-white rounded-2xl border border-neutral-100 overflow-hidden shadow-sm">
                  <button className="w-full flex items-center gap-4 p-4 text-error-text hover:bg-error-bg/5 transition-colors">
                    <div className="w-10 h-10 rounded-full bg-error-bg/10 flex items-center justify-center">
                      <LogOut className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                      <p className="font-bold text-sm">Sign Out</p>
                      <p className="text-xs text-error-text/60">End current session</p>
                    </div>
                  </button>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-neutral-100 bg-white/50 backdrop-blur-md">
              <Link to="/settings" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-4 p-3 bg-neutral-50 rounded-2xl">
                <Avatar src={currentUser.avatar} name={currentUser.name} size="md" />
                <div>
                  <p className="text-sm font-bold text-neutral-900">{currentUser.name}</p>
                  <p className="text-xs text-neutral-500">{currentUser.role}</p>
                </div>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Quick Action Modal */}
      <Modal
        isOpen={isQuickActionOpen}
        onClose={() => setIsQuickActionOpen(false)}
        title="Quick Actions"
      >
        <div className="grid grid-cols-2 gap-4">
          <button 
            onClick={() => setIsQuickActionOpen(false)}
            className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-brand-purple/5 text-brand-purple hover:bg-brand-purple/10 transition-all"
          >
            <div className="w-12 h-12 rounded-full bg-brand-purple/10 flex items-center justify-center">
              <CheckSquare className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold uppercase">New Task</span>
          </button>
          <button 
            onClick={() => setIsQuickActionOpen(false)}
            className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-brand-orange/5 text-brand-orange hover:bg-brand-orange/10 transition-all"
          >
            <div className="w-12 h-12 rounded-full bg-brand-orange/10 flex items-center justify-center">
              <Briefcase className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold uppercase">New Project</span>
          </button>
          <button 
            onClick={() => setIsQuickActionOpen(false)}
            className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-brand-green/5 text-brand-green hover:bg-brand-green/10 transition-all"
          >
            <div className="w-12 h-12 rounded-full bg-brand-green/10 flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold uppercase">Add Member</span>
          </button>
          <button 
            onClick={() => setIsQuickActionOpen(false)}
            className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-neutral-100 text-neutral-600 hover:bg-neutral-200 transition-all"
          >
            <div className="w-12 h-12 rounded-full bg-neutral-200 flex items-center justify-center">
              <FileText className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold uppercase">Upload File</span>
          </button>
        </div>
      </Modal>
    </div>
  );
};
