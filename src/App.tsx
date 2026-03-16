import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'motion/react';
import { useLocation } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { PopupProvider } from './context/PopupContext';
import { ThemeProvider } from './context/ThemeContext';
import { WorkspaceProvider, useWorkspace } from './context/WorkspaceContext';
import { Card, PageTransition } from './components/UI';
import { supabaseConfigError } from './lib/supabase';

const DashboardPage = React.lazy(() => import('./pages/DashboardPage').then((module) => ({ default: module.DashboardPage })));
const DepartmentsPage = React.lazy(() => import('./pages/DepartmentsPage').then((module) => ({ default: module.DepartmentsPage })));
const ProjectsPage = React.lazy(() => import('./pages/ProjectsPage').then((module) => ({ default: module.ProjectsPage })));
const TasksPage = React.lazy(() => import('./pages/TasksPage').then((module) => ({ default: module.TasksPage })));
const TimelinePage = React.lazy(() => import('./pages/TimelinePage').then((module) => ({ default: module.TimelinePage })));
const DocumentsPage = React.lazy(() => import('./pages/DocumentsPage').then((module) => ({ default: module.DocumentsPage })));
const AnalyticsPage = React.lazy(() => import('./pages/AnalyticsPage').then((module) => ({ default: module.AnalyticsPage })));
const InboxPage = React.lazy(() => import('./pages/InboxPage').then((module) => ({ default: module.InboxPage })));
const UsersDirectoryPage = React.lazy(() => import('./pages/UsersDirectoryPage').then((module) => ({ default: module.UsersDirectoryPage })));
const ProfilePage = React.lazy(() => import('./pages/ProfilePage').then((module) => ({ default: module.ProfilePage })));
const SettingsPage = React.lazy(() => import('./pages/SettingsPage').then((module) => ({ default: module.SettingsPage })));
const LoginPage = React.lazy(() => import('./pages/LoginPage').then((module) => ({ default: module.LoginPage })));
const SignUpPage = React.lazy(() => import('./pages/SignUpPage').then((module) => ({ default: module.SignUpPage })));
const DepartmentDetailPage = React.lazy(() => import('./pages/DepartmentDetailPage').then((module) => ({ default: module.DepartmentDetailPage })));
const ProjectDetailPage = React.lazy(() => import('./pages/ProjectDetailPage').then((module) => ({ default: module.ProjectDetailPage })));
const HistoryPage = React.lazy(() => import('./pages/HistoryPage').then((module) => ({ default: module.HistoryPage })));

function RouteLoader() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-900 shadow-[0_18px_40px_-28px_rgba(17,24,39,0.5)]" />
    </div>
  );
}

function SetupRequired({ message }: { message: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-50 p-6">
      <Card className="max-w-2xl space-y-4 rounded-[2rem]">
        <h1 className="text-3xl font-bold">Workspace setup required</h1>
        <p className="text-sm text-neutral-600">
          {message}
        </p>
        <p className="text-sm text-neutral-500">
          Use <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> in your local <code>.env</code>.
          This app also accepts the legacy <code>NEXT_PUBLIC_*</code> names for compatibility.
        </p>
      </Card>
    </div>
  );
}

function PendingApproval() {
  const { currentProfile, signOut } = useWorkspace();

  return (
    <BrowserRouter>
      <div className="flex min-h-screen items-center justify-center bg-neutral-50 p-6">
        <Card className="max-w-2xl space-y-4 rounded-[2rem] border-neutral-200/80 bg-white/90">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-neutral-400">Access pending</p>
          <h1 className="text-3xl font-bold text-neutral-900">Your account is waiting for an admin review</h1>
          <p className="text-sm text-neutral-600">
            {currentProfile?.email ?? 'This account'} has been created with pending access. The dashboard stays locked until an admin assigns the right internal role.
          </p>
          <p className="text-sm text-neutral-500">
            Ask the person who invited you to promote you to member, manager, or admin.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex rounded-2xl bg-neutral-900 px-4 py-2 text-sm font-medium text-neutral-0"
            >
              Sign out
            </button>
          </div>
        </Card>
      </div>
    </BrowserRouter>
  );
}

function AnimatedRouteContent({ children }: { children: React.ReactNode }) {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <PageTransition key={location.pathname}>
        {children}
      </PageTransition>
    </AnimatePresence>
  );
}

function AppRoutes() {
  const { session, authLoading, workspaceLoading, setupError, currentProfile, isPendingApproval } = useWorkspace();

  if (supabaseConfigError) {
    return (
      <BrowserRouter>
        <SetupRequired message={supabaseConfigError} />
      </BrowserRouter>
    );
  }

  if (authLoading || (session && workspaceLoading)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-50">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-900" />
      </div>
    );
  }

  if (!session) {
    return (
      <BrowserRouter>
        <AnimatedRouteContent>
          <React.Suspense fallback={<RouteLoader />}>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignUpPage />} />
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </React.Suspense>
        </AnimatedRouteContent>
      </BrowserRouter>
    );
  }

  if (setupError) {
    return (
      <BrowserRouter>
        <SetupRequired message={setupError} />
      </BrowserRouter>
    );
  }

  if (session && !currentProfile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-50">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-900" />
      </div>
    );
  }

  if (isPendingApproval) {
    return <PendingApproval />;
  }

  return (
    <BrowserRouter>
      <AppShell>
        <AnimatedRouteContent>
          <React.Suspense fallback={<RouteLoader />}>
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route path="/departments" element={<DepartmentsPage />} />
              <Route path="/departments/:id" element={<DepartmentDetailPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/projects/:id" element={<ProjectDetailPage />} />
              <Route path="/tasks" element={<TasksPage />} />
              <Route path="/timeline" element={<TimelinePage />} />
              <Route path="/documents" element={<DocumentsPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="/inbox" element={<InboxPage />} />
              <Route path="/users" element={<UsersDirectoryPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/login" element={<Navigate to="/" replace />} />
              <Route path="/signup" element={<Navigate to="/" replace />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </React.Suspense>
        </AnimatedRouteContent>
      </AppShell>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <WorkspaceProvider>
        <PopupProvider>
          <AppRoutes />
        </PopupProvider>
      </WorkspaceProvider>
    </ThemeProvider>
  );
}
