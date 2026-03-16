import React from 'react';
import {
  Bell,
  Briefcase,
  CircleUserRound,
  CheckSquare,
  Clock,
  FileText,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Plus,
  Settings,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { cn } from '../lib/utils';
import { Avatar, Badge, Button, Modal } from './UI';
import { useTheme } from '../context/ThemeContext';
import { useWorkspace } from '../context/WorkspaceContext';
import { usePopup } from '../context/PopupContext';
import { InteractiveMenu } from '@/components/ui/modern-mobile-menu';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  { icon: Users, label: 'Departments', path: '/departments' },
  { icon: Briefcase, label: 'Projects', path: '/projects' },
  { icon: CheckSquare, label: 'Tasks', path: '/tasks' },
  { icon: Clock, label: 'Timeline', path: '/timeline' },
  { icon: FileText, label: 'Documents', path: '/documents' },
  { icon: Bell, label: 'Analytics', path: '/analytics' },
  { icon: Inbox, label: 'Inbox', path: '/inbox' },
  { icon: Users, label: 'Team', path: '/users' },
  { icon: CircleUserRound, label: 'Profile', path: '/profile' },
  { icon: Settings, label: 'Settings', path: '/settings' },
];

export const AppShell = ({ children }: { children: React.ReactNode }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const [isQuickActionOpen, setIsQuickActionOpen] = React.useState(false);
  const navigate = useNavigate();
  const popup = usePopup();
  const { theme, toggleTheme } = useTheme();
  const { currentProfile, notifications, signOut, settings } = useWorkspace();
  const unreadCount = notifications.filter((item) => !item.read).length;

  const handleQuickAction = React.useCallback(
    async (action: 'new-task' | 'new-project' | 'add-member' | 'upload-file') => {
      setIsQuickActionOpen(false);

      if (action === 'new-task') {
        navigate('/tasks', { state: { quickAction: action } });
        return;
      }

      if (action === 'new-project') {
        navigate('/projects', { state: { quickAction: action } });
        return;
      }

      if (action === 'upload-file') {
        navigate('/documents', { state: { quickAction: action } });
        return;
      }

      navigate('/users', { state: { quickAction: action } });
      await popup.alert({
        title: 'Open the team directory',
        description: 'An internal sign-up link will be prepared on the team page so you can add a coworker.',
        confirmLabel: 'Continue',
        eyebrow: 'Quick action',
      });
    },
    [navigate, popup],
  );
  const mobileMenuItems = React.useMemo(
    () => [
      { label: 'Home', icon: LayoutDashboard, to: '/' },
      { label: 'Tasks', icon: CheckSquare, to: '/tasks' },
      { label: 'Create', icon: Plus, active: isQuickActionOpen, emphasis: true, onClick: () => setIsQuickActionOpen(true) },
      { label: 'Projects', icon: Briefcase, to: '/projects' },
      { label: 'More', icon: Menu, active: isMobileMenuOpen, onClick: () => setIsMobileMenuOpen(true) },
    ],
    [isMobileMenuOpen, isQuickActionOpen],
  );

  return (
    <div className="min-h-screen bg-[var(--app-background)] text-neutral-700 transition-[background-color,color] duration-300 md:flex">
      <aside className="hidden h-screen w-72 shrink-0 border-r border-neutral-200/80 bg-white/80 px-6 py-8 backdrop-blur md:flex md:flex-col">
        <div className="mb-8">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-neutral-900 text-sm font-bold text-neutral-0">
                PF
              </div>
              <div>
                <p className="text-lg font-bold text-neutral-900">{settings?.workspace_name ?? 'Internal HQ'}</p>
                <p className="text-xs uppercase tracking-[0.22em] text-neutral-400">Internal operations dashboard</p>
              </div>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-neutral-200/80 bg-neutral-0 text-neutral-500 transition-all hover:-translate-y-0.5 hover:border-neutral-300 hover:text-neutral-900"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <nav className="flex-1 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                cn(
                  'flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium transition-all',
                  isActive
                    ? 'bg-neutral-900 text-neutral-0 shadow-lg shadow-neutral-900/10'
                    : 'text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900',
                )
              }
            >
              <span className="flex items-center gap-3">
                <item.icon className="h-4 w-4" />
                {item.label}
              </span>
              {item.path === '/inbox' && unreadCount > 0 ? <Badge variant="warning">{unreadCount}</Badge> : null}
            </NavLink>
          ))}
        </nav>

        <div className="mt-8 rounded-[1.75rem] border border-neutral-200 bg-neutral-50 p-4">
          <Link to="/profile" className="flex items-center gap-3">
            <Avatar src={currentProfile?.avatar_url ?? undefined} name={currentProfile?.full_name ?? 'User'} size="md" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-neutral-900">{currentProfile?.full_name ?? 'Workspace User'}</p>
              <p className="truncate text-xs uppercase tracking-[0.18em] text-neutral-400">{currentProfile?.role ?? 'member'}</p>
            </div>
          </Link>
          <Button variant="ghost" className="mt-4 w-full justify-start text-error-text hover:bg-error-bg/30 hover:text-error-text" onClick={() => void signOut()}>
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </aside>

      <div className="flex min-h-screen flex-1 flex-col">
        <main className="flex-1 px-4 py-6 pb-32 md:px-10 md:py-10">{children}</main>

        <div className="sticky bottom-0 z-40 md:hidden">
          <InteractiveMenu items={mobileMenuItems} accentColor="var(--foreground)" />
        </div>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen ? (
          <motion.div
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-[60] flex flex-col bg-neutral-50 md:hidden"
          >
            <div className="flex items-center justify-between border-b border-neutral-100 p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-neutral-900 text-sm font-bold text-neutral-0">
                  PF
                </div>
                <div>
                  <p className="text-lg font-bold text-neutral-900">{settings?.workspace_name ?? 'Internal HQ'}</p>
                  <p className="text-xs uppercase tracking-[0.22em] text-neutral-400">Internal menu</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-500"
                aria-label="Close mobile menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <div className="mb-12 grid grid-cols-3 gap-4">
                {navItems
                  .filter((item) => !['Dashboard', 'Tasks', 'Projects', 'Inbox', 'Profile', 'Settings'].includes(item.label))
                  .map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'flex flex-col items-center justify-center rounded-[1.5rem] border p-4 text-center transition-all duration-300',
                        isActive
                          ? 'border-brand-purple bg-brand-purple/10 text-brand-purple'
                          : 'border-neutral-100 bg-white text-neutral-500 hover:bg-neutral-50',
                      )
                    }
                  >
                    <item.icon className="mb-2 h-6 w-6" />
                    <span className="text-[10px] font-bold uppercase tracking-[0.18em]">{item.label}</span>
                  </NavLink>
                ))}
              </div>

              <div className="space-y-4">
                <h3 className="px-2 text-xs font-bold uppercase tracking-[0.2em] text-neutral-400">Session</h3>
                <div className="overflow-hidden rounded-[1.5rem] border border-neutral-100 bg-white shadow-sm">
                  <button
                    type="button"
                    className="flex w-full items-center gap-4 border-b border-neutral-100 p-4 text-neutral-700 transition-colors hover:bg-neutral-50"
                    onClick={toggleTheme}
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-100">
                      {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-bold">{theme === 'dark' ? 'Use light mode' : 'Use dark mode'}</p>
                      <p className="text-xs text-neutral-500">Switch the interface appearance</p>
                    </div>
                  </button>
                  <button
                    type="button"
                    className="flex w-full items-center gap-4 p-4 text-error-text transition-colors hover:bg-error-bg/5"
                    onClick={() => void signOut()}
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-error-bg/10">
                      <LogOut className="h-5 w-5" />
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-bold">Sign Out</p>
                      <p className="text-xs text-error-text/60">End current session</p>
                    </div>
                  </button>
                </div>
              </div>
            </div>

            <div className="border-t border-neutral-100 bg-white/50 p-6 backdrop-blur-md">
              <Link to="/profile" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-4 rounded-[1.5rem] bg-neutral-50 p-3">
                <Avatar src={currentProfile?.avatar_url ?? undefined} name={currentProfile?.full_name ?? 'User'} size="md" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-neutral-900">{currentProfile?.full_name ?? 'Workspace User'}</p>
                  <p className="truncate text-xs text-neutral-500">{currentProfile?.role ?? 'member'}</p>
                </div>
                {unreadCount > 0 ? <Badge variant="warning">{unreadCount}</Badge> : null}
              </Link>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <Modal isOpen={isQuickActionOpen} onClose={() => setIsQuickActionOpen(false)} title="Quick Actions">
        <div className="grid grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => void handleQuickAction('new-task')}
            className="flex flex-col items-center gap-3 rounded-[1.5rem] bg-brand-purple/5 p-6 text-brand-purple transition-all hover:bg-brand-purple/10"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-purple/10">
              <CheckSquare className="h-6 w-6" />
            </div>
            <span className="text-xs font-bold uppercase tracking-[0.18em]">New Task</span>
          </button>
          <button
            type="button"
            onClick={() => void handleQuickAction('new-project')}
            className="flex flex-col items-center gap-3 rounded-[1.5rem] bg-amber-500/5 p-6 text-amber-700 transition-all hover:bg-amber-500/10"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/12">
              <Briefcase className="h-6 w-6" />
            </div>
            <span className="text-xs font-bold uppercase tracking-[0.18em]">New Project</span>
          </button>
          <button
            type="button"
            onClick={() => void handleQuickAction('add-member')}
            className="flex flex-col items-center gap-3 rounded-[1.5rem] bg-brand-green/5 p-6 text-brand-green transition-all hover:bg-brand-green/10"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-green/10">
              <Users className="h-6 w-6" />
            </div>
            <span className="text-xs font-bold uppercase tracking-[0.18em]">Add Member</span>
          </button>
          <button
            type="button"
            onClick={() => void handleQuickAction('upload-file')}
            className="flex flex-col items-center gap-3 rounded-[1.5rem] bg-sky-500/5 p-6 text-sky-700 transition-all hover:bg-sky-500/10"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-sky-500/12">
              <FileText className="h-6 w-6" />
            </div>
            <span className="text-xs font-bold uppercase tracking-[0.18em]">Upload File</span>
          </button>
        </div>
      </Modal>
    </div>
  );
};
