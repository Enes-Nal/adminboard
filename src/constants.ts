import { User, Department, Project, Task, Notification } from './types';

export const MOCK_USERS: User[] = [
  { id: '1', name: 'Alex Rivera', email: 'alex@projectflow.com', avatar: 'https://picsum.photos/seed/alex/100', role: 'Admin', status: 'active', departmentId: 'd1' },
  { id: '2', name: 'Sarah Chen', email: 'sarah@projectflow.com', avatar: 'https://picsum.photos/seed/sarah/100', role: 'Manager', status: 'active', departmentId: 'd1' },
  { id: '3', name: 'Jordan Smith', email: 'jordan@projectflow.com', avatar: 'https://picsum.photos/seed/jordan/100', role: 'Designer', status: 'active', departmentId: 'd2' },
  { id: '4', name: 'Mia Wong', email: 'mia@projectflow.com', avatar: 'https://picsum.photos/seed/mia/100', role: 'Developer', status: 'active', departmentId: 'd2' },
];

export const MOCK_DEPARTMENTS: Department[] = [
  { id: 'd1', name: 'Product Design', color: '#8B5CF6', managerId: '2', memberCount: 12, projectCount: 5 },
  { id: 'd2', name: 'Engineering', color: '#22C55E', managerId: '1', memberCount: 24, projectCount: 8 },
  { id: 'd3', name: 'Marketing', color: '#F97316', managerId: '3', memberCount: 8, projectCount: 3 },
];

export const MOCK_PROJECTS: Project[] = [
  { id: 'p1', name: 'Aether UI Kit', description: 'Building the next gen design system', color: '#8B5CF6', departmentId: 'd1', members: ['1', '2', '3'], progress: 65, taskCount: 24, status: 'active' },
  { id: 'p2', name: 'Mobile App V2', description: 'Redesigning the core mobile experience', color: '#22C55E', departmentId: 'd2', members: ['1', '4'], progress: 30, taskCount: 42, status: 'active' },
  { id: 'p3', name: 'Q1 Campaign', description: 'Launch marketing for new features', color: '#F97316', departmentId: 'd3', members: ['3'], progress: 90, taskCount: 12, status: 'active' },
];

export const MOCK_TASKS: Task[] = [
  { id: 't1', title: 'Design System Audit', description: 'Review all existing components', status: 'in-progress', priority: 'high', dueDate: '2024-03-20', assigneeId: '1', projectId: 'p1', createdAt: '2024-03-01' },
  { id: 't2', title: 'Fix Navigation Bug', description: 'Bottom nav overlapping on small screens', status: 'todo', priority: 'urgent', dueDate: '2024-03-15', assigneeId: '4', projectId: 'p2', createdAt: '2024-03-10' },
  { id: 't3', title: 'Update Brand Guidelines', description: 'Add new color tokens', status: 'done', priority: 'medium', dueDate: '2024-03-12', assigneeId: '2', projectId: 'p1', createdAt: '2024-03-05' },
];

export const MOCK_NOTIFICATIONS: Notification[] = [
  { id: 'n1', userId: '1', title: 'New Comment', message: 'Sarah mentioned you in "Design System Audit"', timestamp: '2 mins ago', read: false, type: 'comment' },
  { id: 'n2', userId: '1', title: 'Task Assigned', message: 'You have been assigned to "Fix Navigation Bug"', timestamp: '1 hour ago', read: true, type: 'task' },
];
