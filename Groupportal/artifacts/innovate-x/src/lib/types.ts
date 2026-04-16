export type Role = 'captain' | 'vice_captain' | 'manager' | 'strategist' | 'member';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  initials: string;
}

export interface APRecord {
  id: string;
  userId: string;
  ap: number;
  updatedBy: string;
  date: string;
  note: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  creatorId: string;
  memberIds: string[];
  status: 'active' | 'completed';
  createdAt: string;
}

export interface JoinRequest {
  id: string;
  projectId: string;
  userId: string;
  status: 'pending' | 'accepted' | 'rejected';
}

export interface Task {
  id: string;
  title: string;
  description: string;
  assigneeId: string;
  createdBy: string;
  projectId?: string;
  status: 'pending' | 'in_progress' | 'review' | 'completed';
  deadline: string;
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
}

export interface Channel {
  id: string;
  name: string;
  createdBy: string;
  createdAt: string;
}

export interface Message {
  id: string;
  channelId: string;
  senderId: string;
  text: string;
  timestamp: string;
}

export interface Slot {
  id: string;
  userId: string;
  skill: string;
  date: string;
  startTime: string;
  endTime: string;
  completed: boolean;
  createdAt: string;
}

export interface Certificate {
  id: string;
  userId: string;
  title: string;
  description: string;
  fileName: string;
  mimeType: string;
  uploadedAt: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy?: string;
  reviewedAt?: string;
  comment?: string;
}

export interface FileEntry {
  id: string;
  name: string;
  mimeType: string;
  category: string;
  uploadedBy: string;
  uploadedAt: string;
  size: string;
}

export interface SpreadsheetRow {
  id: string;
  cells: string[];
}

export interface Spreadsheet {
  id: string;
  title: string;
  columns: string[];
  rows: SpreadsheetRow[];
  creatorId: string;
  locked: boolean;
  createdAt: string;
}

export interface Meeting {
  id: string;
  title: string;
  date: string;
  time: string;
  meetLink: string;
  createdBy: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'overdue_task' | 'no_slot_tomorrow' | 'skill_repetition' | 'certificate_update' | 'task_assigned';
  message: string;
  read: boolean;
  createdAt: string;
}
