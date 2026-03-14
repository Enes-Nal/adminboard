export type Priority = 'low' | 'medium' | 'high' | 'urgent';
export type Status = 'todo' | 'in-progress' | 'review' | 'done';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: string;
  status: 'active' | 'inactive';
  departmentId?: string;
}

export interface Department {
  id: string;
  name: string;
  color: string;
  managerId: string;
  memberCount: number;
  projectCount: number;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  color: string;
  departmentId: string;
  members: string[]; // User IDs
  progress: number;
  taskCount: number;
  status: 'active' | 'completed' | 'on-hold';
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: Status;
  priority: Priority;
  dueDate: string;
  assigneeId: string;
  projectId: string;
  createdAt: string;
}

export interface Comment {
  id: string;
  taskId: string;
  userId: string;
  text: string;
  timestamp: string;
}

export interface FileAsset {
  id: string;
  name: string;
  size: string;
  type: string;
  uploaderId: string;
  uploadDate: string;
  relatedId: string; // Task or Project ID
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'task' | 'project' | 'comment' | 'system';
  link?: string;
}
