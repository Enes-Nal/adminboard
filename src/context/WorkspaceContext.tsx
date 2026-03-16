import React from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase, DOCUMENT_BUCKET, supabaseConfigError } from '../lib/supabase';
import type {
  ActivityLogEntry,
  Department,
  DepartmentInput,
  Notification,
  Profile,
  ProfileUpdateInput,
  Project,
  ProjectInput,
  ProjectMember,
  Task,
  TaskComment,
  TaskInput,
  WorkspaceDocument,
  WorkspaceSettings,
} from '../types';
import { slugify } from '../lib/format';

type WorkspaceContextValue = {
  session: Session | null;
  user: User | null;
  currentProfile: Profile | null;
  profiles: Profile[];
  departments: Department[];
  projects: Project[];
  projectMembers: ProjectMember[];
  tasks: Task[];
  comments: TaskComment[];
  documents: WorkspaceDocument[];
  notifications: Notification[];
  activity: ActivityLogEntry[];
  settings: WorkspaceSettings | null;
  authLoading: boolean;
  workspaceLoading: boolean;
  setupError: string | null;
  authError: string | null;
  isPendingApproval: boolean;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (name: string, email: string, password: string) => Promise<{ error?: string; message?: string }>;
  signOut: () => Promise<void>;
  refreshWorkspace: () => Promise<void>;
  updateProfile: (input: ProfileUpdateInput) => Promise<{ error?: string }>;
  updateUserRole: (profileId: string, role: Profile['role']) => Promise<{ error?: string }>;
  createDepartment: (input: DepartmentInput) => Promise<{ error?: string }>;
  deleteDepartment: (departmentId: string) => Promise<{ error?: string }>;
  createProject: (input: ProjectInput) => Promise<{ error?: string }>;
  updateProjectStatus: (projectId: string, status: Project['status']) => Promise<{ error?: string }>;
  deleteProject: (projectId: string) => Promise<{ error?: string }>;
  createTask: (input: TaskInput) => Promise<{ error?: string }>;
  updateTask: (taskId: string, input: Partial<TaskInput>) => Promise<{ error?: string }>;
  deleteTask: (taskId: string) => Promise<{ error?: string }>;
  createComment: (taskId: string, text: string) => Promise<{ error?: string }>;
  uploadDocument: (file: File, projectId: string | null) => Promise<{ error?: string }>;
  deleteDocument: (documentId: string) => Promise<{ error?: string }>;
  deleteActivity: (activityId: string) => Promise<{ error?: string }>;
  markNotificationRead: (notificationId: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  updateSettings: (input: Partial<WorkspaceSettings>) => Promise<{ error?: string }>;
};

const WorkspaceContext = React.createContext<WorkspaceContextValue | undefined>(undefined);

function hasMissingRelation(error: { code?: string; message?: string } | null) {
  return error?.code === '42P01' || error?.message?.includes('does not exist');
}

function getFriendlyAuthError(message: string) {
  const normalizedMessage = message.toLowerCase();

  if (
    normalizedMessage.includes('email rate limit exceeded') ||
    normalizedMessage.includes('over_email_send_rate_limit') ||
    (normalizedMessage.includes('rate limit') && normalizedMessage.includes('email'))
  ) {
    return 'Too many signup emails were requested for now. Wait a few minutes and try again, or sign in if this account was already created.';
  }

  return message;
}

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = React.useState<Session | null>(null);
  const [user, setUser] = React.useState<User | null>(null);
  const [currentProfile, setCurrentProfile] = React.useState<Profile | null>(null);
  const [profiles, setProfiles] = React.useState<Profile[]>([]);
  const [departments, setDepartments] = React.useState<Department[]>([]);
  const [projects, setProjects] = React.useState<Project[]>([]);
  const [projectMembers, setProjectMembers] = React.useState<ProjectMember[]>([]);
  const [tasks, setTasks] = React.useState<Task[]>([]);
  const [comments, setComments] = React.useState<TaskComment[]>([]);
  const [documents, setDocuments] = React.useState<WorkspaceDocument[]>([]);
  const [notifications, setNotifications] = React.useState<Notification[]>([]);
  const [activity, setActivity] = React.useState<ActivityLogEntry[]>([]);
  const [settings, setSettings] = React.useState<WorkspaceSettings | null>(null);
  const [authLoading, setAuthLoading] = React.useState(true);
  const [workspaceLoading, setWorkspaceLoading] = React.useState(false);
  const [setupError, setSetupError] = React.useState<string | null>(null);
  const [authError, setAuthError] = React.useState<string | null>(null);
  const isPendingApproval = currentProfile?.role === 'guest';

  const clearWorkspace = React.useCallback(() => {
    setCurrentProfile(null);
    setProfiles([]);
    setDepartments([]);
    setProjects([]);
    setProjectMembers([]);
    setTasks([]);
    setComments([]);
    setDocuments([]);
    setNotifications([]);
    setActivity([]);
    setSettings(null);
    setSetupError(null);
  }, []);

  const ensureProfile = React.useCallback(async (authUser: User) => {
    if (supabaseConfigError) {
      return { message: supabaseConfigError };
    }

    const fullName =
      (authUser.user_metadata.full_name as string | undefined)?.trim() ||
      (authUser.email?.split('@')[0] ?? 'Workspace User');
    const email = authUser.email ?? '';

    const { data: existingProfile, error: existingProfileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .maybeSingle();

    if (existingProfileError) {
      return existingProfileError;
    }

    if (existingProfile) {
      if (existingProfile.full_name === fullName && existingProfile.email === email) {
        return null;
      }

      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: fullName,
          email,
        })
        .eq('id', authUser.id);

      return error;
    }

    const { count, error: countError } = await supabase
      .from('profiles')
      .select('id', { count: 'exact', head: true });

    if (countError) {
      return countError;
    }

    const profilePayload = {
      id: authUser.id,
      full_name: fullName,
      email,
      avatar_url: null,
      role: count === 0 ? 'admin' : 'guest',
      status: 'active',
      department_id: null,
    };

    const { error } = await supabase.from('profiles').insert(profilePayload);
    return error;
  }, []);

  const refreshWorkspace = React.useCallback(async () => {
    if (supabaseConfigError) {
      setSetupError(supabaseConfigError);
      setWorkspaceLoading(false);
      return;
    }

    if (!user) {
      clearWorkspace();
      return;
    }

    setWorkspaceLoading(true);
    setSetupError(null);

    const profileError = await ensureProfile(user);
    if (profileError && hasMissingRelation(profileError)) {
      setSetupError('Supabase tables are missing. Run supabase/schema.sql before using the app.');
      setWorkspaceLoading(false);
      return;
    }

    const { data: ownProfile, error: ownProfileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (ownProfileError) {
      if (hasMissingRelation(ownProfileError)) {
        setSetupError('Supabase tables are missing. Run supabase/schema.sql before using the app.');
      } else {
        setSetupError(ownProfileError.message);
      }
      setWorkspaceLoading(false);
      return;
    }

    const nextCurrentProfile = (ownProfile ?? null) as Profile | null;
    setCurrentProfile(nextCurrentProfile);

    if (!nextCurrentProfile) {
      setSetupError('Your profile could not be loaded.');
      setWorkspaceLoading(false);
      return;
    }

    if (nextCurrentProfile.role === 'guest') {
      setProfiles([]);
      setDepartments([]);
      setProjects([]);
      setProjectMembers([]);
      setTasks([]);
      setComments([]);
      setDocuments([]);
      setNotifications([]);
      setActivity([]);
      setSettings(null);
      setWorkspaceLoading(false);
      return;
    }

    const results = await Promise.all([
      supabase.from('profiles').select('*').order('full_name'),
      supabase.from('departments').select('*').order('name'),
      supabase.from('projects').select('*').order('created_at', { ascending: false }),
      supabase.from('project_members').select('*'),
      supabase.from('tasks').select('*').order('created_at', { ascending: false }),
      supabase.from('task_comments').select('*').order('created_at', { ascending: false }),
      supabase.from('documents').select('*').order('created_at', { ascending: false }),
      supabase.from('notifications').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
      supabase.from('activity_log').select('*').order('created_at', { ascending: false }).limit(100),
      supabase.from('workspace_settings').select('*').limit(1).maybeSingle(),
    ]);

    const firstFailure = results.find((result) => result.error);
    if (firstFailure?.error) {
      if (hasMissingRelation(firstFailure.error)) {
        setSetupError('Supabase tables are missing. Run supabase/schema.sql before using the app.');
      } else {
        setSetupError(firstFailure.error.message);
      }
      setWorkspaceLoading(false);
      return;
    }

    const [
      profilesResult,
      departmentsResult,
      projectsResult,
      membersResult,
      tasksResult,
      commentsResult,
      documentsResult,
      notificationsResult,
      activityResult,
      settingsResult,
    ] = results;

    setProfiles((profilesResult.data ?? []) as Profile[]);
    setDepartments((departmentsResult.data ?? []) as Department[]);
    setProjects((projectsResult.data ?? []) as Project[]);
    setProjectMembers((membersResult.data ?? []) as ProjectMember[]);
    setTasks((tasksResult.data ?? []) as Task[]);
    setComments((commentsResult.data ?? []) as TaskComment[]);
    setDocuments((documentsResult.data ?? []) as WorkspaceDocument[]);
    setNotifications((notificationsResult.data ?? []) as Notification[]);
    setActivity((activityResult.data ?? []) as ActivityLogEntry[]);

    if (settingsResult.data) {
      setSettings(settingsResult.data as WorkspaceSettings);
    } else {
      const defaultSettings = {
        workspace_name: 'Internal HQ',
        workspace_url_slug: 'internal-hq',
        allow_public_profiles: true,
        email_notifications: true,
        push_notifications: false,
      };

      const { data: createdSettings, error } = await supabase
        .from('workspace_settings')
        .insert(defaultSettings)
        .select()
        .single();

      if (!error && createdSettings) {
        setSettings(createdSettings as WorkspaceSettings);
      }
    }

    setWorkspaceLoading(false);
  }, [clearWorkspace, ensureProfile, user]);

  React.useEffect(() => {
    if (supabaseConfigError) {
      setAuthLoading(false);
      setSetupError(supabaseConfigError);
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted) {
        return;
      }

      if (error) {
        setAuthError(error.message);
      }

      setSession(data.session);
      setUser(data.session?.user ?? null);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      setAuthLoading(false);
      if (!nextSession) {
        clearWorkspace();
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [clearWorkspace]);

  React.useEffect(() => {
    if (!authLoading && user) {
      void refreshWorkspace();
    }
  }, [authLoading, refreshWorkspace, user]);

  async function signIn(email: string, password: string) {
    if (supabaseConfigError) {
      return { error: supabaseConfigError };
    }

    setAuthError(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      return { error: getFriendlyAuthError(error.message) };
    }
    return {};
  }

  async function signUp(name: string, email: string, password: string) {
    if (supabaseConfigError) {
      return { error: supabaseConfigError };
    }

    setAuthError(null);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
        },
      },
    });

    if (error) {
      return { error: getFriendlyAuthError(error.message) };
    }

    if (data.user) {
      await ensureProfile({
        ...data.user,
        email,
        user_metadata: { ...data.user.user_metadata, full_name: name },
      } as User);
    }

    if (!data.session) {
      return { message: 'Account created. Check your email to confirm your address before signing in. An admin still needs to approve access after that.' };
    }

    return {};
  }

  async function signOut() {
    if (supabaseConfigError) {
      clearWorkspace();
      return;
    }

    await supabase.auth.signOut();
    clearWorkspace();
  }

  async function createActivity(action: string, summary: string, link: string | null, entityType: string, entityId: string | null) {
    if (supabaseConfigError) {
      return;
    }

    if (!user) {
      return;
    }

    await supabase.from('activity_log').insert({
      actor_id: user.id,
      action,
      summary,
      link,
      entity_type: entityType,
      entity_id: entityId,
    });
  }

  async function createNotification(payload: Omit<Notification, 'id' | 'created_at' | 'read'> & { read?: boolean }) {
    if (supabaseConfigError) {
      return;
    }

    await supabase.from('notifications').insert({
      ...payload,
      read: payload.read ?? false,
    });
  }

  async function updateProfile(input: ProfileUpdateInput) {
    if (supabaseConfigError) {
      return { error: supabaseConfigError };
    }

    if (!user) {
      return { error: 'You must be signed in.' };
    }

    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: input.full_name,
        department_id: input.department_id,
      })
      .eq('id', user.id);

    if (error) {
      return { error: error.message };
    }

    await createActivity('profile.updated', `${input.full_name} updated their profile settings.`, '/settings', 'profile', user.id);
    await refreshWorkspace();
    return {};
  }

  async function updateUserRole(profileId: string, role: Profile['role']) {
    if (supabaseConfigError) {
      return { error: supabaseConfigError };
    }

    if (!user || currentProfile?.role !== 'admin') {
      return { error: 'Only the workspace owner can change roles.' };
    }

    if (profileId === user.id) {
      return { error: 'You cannot change your own role.' };
    }

    const targetProfile = profiles.find((profile) => profile.id === profileId);
    const { error } = await supabase.from('profiles').update({ role }).eq('id', profileId);

    if (error) {
      return { error: error.message };
    }

    await createActivity(
      'profile.role_updated',
      `Changed ${targetProfile?.full_name ?? 'a teammate'} to ${role}.`,
      '/settings',
      'profile',
      profileId,
    );

    await createNotification({
      user_id: profileId,
      title: 'Access updated',
      message: `Your workspace role is now ${role}.`,
      type: 'system',
      link: '/',
    });

    await refreshWorkspace();
    return {};
  }

  async function createDepartment(input: DepartmentInput) {
    if (supabaseConfigError) {
      return { error: supabaseConfigError };
    }

    if (!user) {
      return { error: 'You must be signed in.' };
    }

    const { data, error } = await supabase
      .from('departments')
      .insert({
        name: input.name,
        description: input.description || null,
        color: input.color,
        manager_id: input.manager_id,
      })
      .select()
      .single();

    if (error) {
      return { error: error.message };
    }

    await createActivity(
      'department.created',
      `Created the ${input.name} department.`,
      `/departments/${data.id}`,
      'department',
      data.id,
    );
    await refreshWorkspace();
    return {};
  }

  async function deleteDepartment(departmentId: string) {
    if (supabaseConfigError) {
      return { error: supabaseConfigError };
    }

    const department = departments.find((entry) => entry.id === departmentId);
    const { error } = await supabase.from('departments').delete().eq('id', departmentId);
    if (error) {
      return { error: error.message };
    }

    await createActivity(
      'department.deleted',
      `Deleted the ${department?.name ?? 'Untitled department'} department.`,
      '/departments',
      'department',
      departmentId,
    );
    await refreshWorkspace();
    return {};
  }

  async function createProject(input: ProjectInput) {
    if (supabaseConfigError) {
      return { error: supabaseConfigError };
    }

    if (!user) {
      return { error: 'You must be signed in.' };
    }

    const { data, error } = await supabase
      .from('projects')
      .insert({
        name: input.name,
        description: input.description || null,
        color: input.color,
        department_id: input.department_id,
        owner_id: user.id,
        due_date: input.due_date,
        status: 'active',
        progress: 0,
      })
      .select()
      .single();

    if (error) {
      return { error: error.message };
    }

    const memberIds = Array.from(new Set([user.id, ...input.member_ids]));
    if (memberIds.length > 0) {
      const { error: memberError } = await supabase.from('project_members').insert(
        memberIds.map((memberId) => ({
          project_id: data.id,
          user_id: memberId,
        })),
      );
      if (memberError) {
        return { error: memberError.message };
      }
    }

    await createActivity('project.created', `Created project ${input.name}.`, `/projects/${data.id}`, 'project', data.id);

    for (const memberId of memberIds.filter((memberId) => memberId !== user.id)) {
      await createNotification({
        user_id: memberId,
        title: 'Added to a project',
        message: `You were added to ${input.name}.`,
        type: 'project',
        link: `/projects/${data.id}`,
      });
    }

    await refreshWorkspace();
    return {};
  }

  async function updateProjectStatus(projectId: string, status: Project['status']) {
    if (supabaseConfigError) {
      return { error: supabaseConfigError };
    }

    const { error } = await supabase.from('projects').update({ status }).eq('id', projectId);
    if (error) {
      return { error: error.message };
    }

    const project = projects.find((entry) => entry.id === projectId);
    await createActivity(
      'project.status_updated',
      `Updated ${project?.name ?? 'a project'} to ${status}.`,
      `/projects/${projectId}`,
      'project',
      projectId,
    );
    await refreshWorkspace();
    return {};
  }

  async function deleteProject(projectId: string) {
    if (supabaseConfigError) {
      return { error: supabaseConfigError };
    }

    const project = projects.find((entry) => entry.id === projectId);
    const { error } = await supabase.from('projects').delete().eq('id', projectId);
    if (error) {
      return { error: error.message };
    }

    await createActivity('project.deleted', `Deleted project ${project?.name ?? 'Untitled project'}.`, '/projects', 'project', projectId);
    await refreshWorkspace();
    return {};
  }

  async function createTask(input: TaskInput) {
    if (supabaseConfigError) {
      return { error: supabaseConfigError };
    }

    if (!user) {
      return { error: 'You must be signed in.' };
    }

    const { data, error } = await supabase
      .from('tasks')
      .insert({
        title: input.title,
        description: input.description || null,
        status: input.status,
        priority: input.priority,
        due_date: input.due_date,
        assignee_id: input.assignee_id,
        project_id: input.project_id,
        creator_id: user.id,
      })
      .select()
      .single();

    if (error) {
      return { error: error.message };
    }

    const project = projects.find((entry) => entry.id === input.project_id);
    await createActivity('task.created', `Created task ${input.title}.`, `/projects/${input.project_id}`, 'task', data.id);

    if (input.assignee_id && input.assignee_id !== user.id) {
      await createNotification({
        user_id: input.assignee_id,
        title: 'New task assigned',
        message: `${input.title} was assigned to you in ${project?.name ?? 'a project'}.`,
        type: 'task',
        link: `/projects/${input.project_id}`,
      });
    }

    await refreshWorkspace();
    return {};
  }

  async function updateTask(taskId: string, input: Partial<TaskInput>) {
    if (supabaseConfigError) {
      return { error: supabaseConfigError };
    }

    const nextUpdate = {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.description !== undefined ? { description: input.description || null } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
      ...(input.priority !== undefined ? { priority: input.priority } : {}),
      ...(input.due_date !== undefined ? { due_date: input.due_date } : {}),
      ...(input.assignee_id !== undefined ? { assignee_id: input.assignee_id } : {}),
      ...(input.project_id !== undefined ? { project_id: input.project_id } : {}),
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase.from('tasks').update(nextUpdate).eq('id', taskId);
    if (error) {
      return { error: error.message };
    }

    const task = tasks.find((entry) => entry.id === taskId);
    await createActivity(
      'task.updated',
      `Updated task ${input.title ?? task?.title ?? 'Untitled task'}.`,
      `/projects/${input.project_id ?? task?.project_id ?? ''}`,
      'task',
      taskId,
    );
    await refreshWorkspace();
    return {};
  }

  async function deleteTask(taskId: string) {
    if (supabaseConfigError) {
      return { error: supabaseConfigError };
    }

    const task = tasks.find((entry) => entry.id === taskId);
    const { error } = await supabase.from('tasks').delete().eq('id', taskId);
    if (error) {
      return { error: error.message };
    }

    await createActivity(
      'task.deleted',
      `Deleted task ${task?.title ?? 'Untitled task'}.`,
      task ? `/projects/${task.project_id}` : '/tasks',
      'task',
      taskId,
    );
    await refreshWorkspace();
    return {};
  }

  async function createComment(taskId: string, text: string) {
    if (supabaseConfigError) {
      return { error: supabaseConfigError };
    }

    if (!user) {
      return { error: 'You must be signed in.' };
    }

    const task = tasks.find((entry) => entry.id === taskId);
    const { error } = await supabase.from('task_comments').insert({
      task_id: taskId,
      user_id: user.id,
      text,
    });

    if (error) {
      return { error: error.message };
    }

    await createActivity(
      'comment.created',
      `Commented on ${task?.title ?? 'a task'}.`,
      task ? `/projects/${task.project_id}` : '/tasks',
      'comment',
      taskId,
    );

    if (task?.assignee_id && task.assignee_id !== user.id) {
      await createNotification({
        user_id: task.assignee_id,
        title: 'New task comment',
        message: `There is a new comment on ${task.title}.`,
        type: 'comment',
        link: `/projects/${task.project_id}`,
      });
    }

    await refreshWorkspace();
    return {};
  }

  async function uploadDocument(file: File, projectId: string | null) {
    if (supabaseConfigError) {
      return { error: supabaseConfigError };
    }

    if (!user) {
      return { error: 'You must be signed in.' };
    }

    const safeFileName = `${Date.now()}-${file.name.replace(/\s+/g, '-').toLowerCase()}`;
    const path = `${user.id}/${safeFileName}`;

    const uploadResult = await supabase.storage.from(DOCUMENT_BUCKET).upload(path, file, {
      cacheControl: '3600',
      upsert: false,
    });

    if (uploadResult.error) {
      return { error: uploadResult.error.message };
    }

    const { error } = await supabase.from('documents').insert({
      name: file.name,
      storage_path: path,
      size_bytes: file.size,
      mime_type: file.type,
      uploader_id: user.id,
      project_id: projectId,
    });

    if (error) {
      return { error: error.message };
    }

    await createActivity('document.uploaded', `Uploaded ${file.name}.`, '/documents', 'document', path);
    await refreshWorkspace();
    return {};
  }

  async function deleteDocument(documentId: string) {
    if (supabaseConfigError) {
      return { error: supabaseConfigError };
    }

    const document = documents.find((entry) => entry.id === documentId);
    if (!document) {
      return { error: 'Document not found.' };
    }

    const storageResult = await supabase.storage.from(DOCUMENT_BUCKET).remove([document.storage_path]);
    if (storageResult.error) {
      return { error: storageResult.error.message };
    }

    const { error } = await supabase.from('documents').delete().eq('id', documentId);
    if (error) {
      return { error: error.message };
    }

    await createActivity('document.deleted', `Deleted ${document.name}.`, '/documents', 'document', documentId);
    await refreshWorkspace();
    return {};
  }

  async function deleteActivity(activityId: string) {
    if (supabaseConfigError) {
      return { error: supabaseConfigError };
    }

    if (!user || currentProfile?.role !== 'admin') {
      return { error: 'Only the workspace owner can delete history.' };
    }

    const { error } = await supabase.from('activity_log').delete().eq('id', activityId);
    if (error) {
      return { error: error.message };
    }

    await refreshWorkspace();
    return {};
  }

  async function markNotificationRead(notificationId: string) {
    if (supabaseConfigError) {
      return;
    }

    await supabase.from('notifications').update({ read: true }).eq('id', notificationId);
    await refreshWorkspace();
  }

  async function markAllNotificationsRead() {
    if (supabaseConfigError) {
      return;
    }

    if (!user) {
      return;
    }

    await supabase.from('notifications').update({ read: true }).eq('user_id', user.id).eq('read', false);
    await refreshWorkspace();
  }

  async function updateSettings(input: Partial<WorkspaceSettings>) {
    if (supabaseConfigError) {
      return { error: supabaseConfigError };
    }

    if (!settings) {
      return { error: 'Workspace settings are not available yet.' };
    }

    const payload = {
      workspace_name: input.workspace_name ?? settings.workspace_name,
      workspace_url_slug: slugify(input.workspace_url_slug ?? settings.workspace_url_slug),
      allow_public_profiles: input.allow_public_profiles ?? settings.allow_public_profiles,
      email_notifications: input.email_notifications ?? settings.email_notifications,
      push_notifications: input.push_notifications ?? settings.push_notifications,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase.from('workspace_settings').update(payload).eq('id', settings.id);
    if (error) {
      return { error: error.message };
    }

    await createActivity('settings.updated', 'Updated workspace settings.', '/settings', 'settings', settings.id);
    await refreshWorkspace();
    return {};
  }

  const value = React.useMemo<WorkspaceContextValue>(
    () => ({
      session,
      user,
      currentProfile,
      profiles,
      departments,
      projects,
      projectMembers,
      tasks,
      comments,
      documents,
      notifications,
      activity,
      settings,
      authLoading,
      workspaceLoading,
      setupError,
      authError,
      isPendingApproval,
      signIn,
      signUp,
      signOut,
      refreshWorkspace,
      updateProfile,
      updateUserRole,
      createDepartment,
      deleteDepartment,
      createProject,
      updateProjectStatus,
      deleteProject,
      createTask,
      updateTask,
      deleteTask,
      createComment,
      uploadDocument,
      deleteDocument,
      deleteActivity,
      markNotificationRead,
      markAllNotificationsRead,
      updateSettings,
    }),
    [
      session,
      user,
      currentProfile,
      profiles,
      departments,
      projects,
      projectMembers,
      tasks,
      comments,
      documents,
      notifications,
      activity,
      settings,
      authLoading,
      workspaceLoading,
      setupError,
      authError,
      refreshWorkspace,
    ],
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const context = React.useContext(WorkspaceContext);
  if (!context) {
    throw new Error('useWorkspace must be used inside WorkspaceProvider.');
  }
  return context;
}
