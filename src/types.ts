export type UserRole = 'admin' | 'manager' | 'member' | 'guest';
export type UserStatus = 'active' | 'inactive';
export type Priority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'todo' | 'in-progress' | 'review' | 'done';
export type ProjectStatus = 'active' | 'completed' | 'on-hold';
export type NotificationType = 'task' | 'project' | 'comment' | 'system' | 'document';

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  role: UserRole;
  status: UserStatus;
  department_id: string | null;
  created_at: string;
}

export interface Department {
  id: string;
  name: string;
  color: string;
  description: string | null;
  manager_id: string | null;
  created_at: string;
}

export interface Project {
  id: string;
  name: string;
  description: string | null;
  color: string;
  department_id: string | null;
  owner_id: string;
  status: ProjectStatus;
  progress: number;
  due_date: string | null;
  created_at: string;
}

export interface ProjectMember {
  project_id: string;
  user_id: string;
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: Priority;
  due_date: string | null;
  assignee_id: string | null;
  project_id: string;
  creator_id: string;
  created_at: string;
  updated_at: string;
}

export interface TaskComment {
  id: string;
  task_id: string;
  user_id: string;
  text: string;
  created_at: string;
}

export interface WorkspaceDocument {
  id: string;
  name: string;
  storage_path: string;
  size_bytes: number;
  mime_type: string | null;
  uploader_id: string;
  project_id: string | null;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: NotificationType;
  link: string | null;
  read: boolean;
  created_at: string;
}

export interface ActivityLogEntry {
  id: string;
  actor_id: string;
  entity_type: string;
  entity_id: string | null;
  action: string;
  summary: string;
  link: string | null;
  created_at: string;
}

export interface WorkspaceSettings {
  id: string;
  workspace_name: string;
  workspace_url_slug: string;
  allow_public_profiles: boolean;
  email_notifications: boolean;
  push_notifications: boolean;
  created_at: string;
  updated_at: string;
}

export interface DepartmentInput {
  name: string;
  description: string;
  color: string;
  manager_id: string | null;
}

export interface ProjectInput {
  name: string;
  description: string;
  color: string;
  department_id: string | null;
  due_date: string | null;
  member_ids: string[];
}

export interface TaskInput {
  title: string;
  description: string;
  status: TaskStatus;
  priority: Priority;
  due_date: string | null;
  assignee_id: string | null;
  project_id: string;
}

export interface ProfileUpdateInput {
  full_name: string;
  department_id: string | null;
}
