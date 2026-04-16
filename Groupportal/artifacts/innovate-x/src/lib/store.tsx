import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { 
  User, APRecord, Project, JoinRequest, Task, 
  Channel, Message, Slot, Certificate, FileEntry, 
  Spreadsheet, Meeting, Notification, SpreadsheetRow
} from './types';
import { loadData, saveData, StorageKeys, initializeStorage } from './storage';
import { predefinedUsers } from './data';
import { useToast } from '@/hooks/use-toast';

interface AppState {
  currentUser: User | null;
  users: User[];
  apRecords: APRecord[];
  projects: Project[];
  joinRequests: JoinRequest[];
  tasks: Task[];
  channels: Channel[];
  messages: Message[];
  slots: Slot[];
  certificates: Certificate[];
  files: FileEntry[];
  fileCategories: string[];
  spreadsheets: Spreadsheet[];
  meetings: Meeting[];
  notifications: Notification[];
}

interface AppContextType extends AppState {
  login: (email: string) => boolean;
  logout: () => void;
  
  addAPRecord: (record: Omit<APRecord, 'id' | 'date'>) => void;
  
  createProject: (project: Omit<Project, 'id' | 'createdAt'>) => void;
  deleteProject: (id: string) => void;
  requestJoinProject: (projectId: string) => void;
  handleJoinRequest: (requestId: string, status: 'accepted' | 'rejected') => void;
  
  createTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  updateTaskStatus: (id: string, status: Task['status']) => void;
  
  createChannel: (name: string) => void;
  sendMessage: (channelId: string, text: string) => void;
  
  bookSlot: (slot: Omit<Slot, 'id' | 'createdAt' | 'completed'>) => void;
  toggleSlotCompletion: (id: string) => void;
  
  uploadCertificate: (cert: Omit<Certificate, 'uploadedAt' | 'status'>) => void;
  reviewCertificate: (id: string, status: 'approved' | 'rejected', comment?: string) => void;
  
  uploadFile: (file: Omit<FileEntry, 'uploadedAt'>) => void;
  deleteFile: (id: string) => void;
  addFileCategory: (category: string) => void;
  
  createSpreadsheet: (spreadsheet: Omit<Spreadsheet, 'id' | 'createdAt'>) => void;
  updateSpreadsheetRow: (spreadsheetId: string, rowId: string, cells: string[]) => void;
  toggleSpreadsheetLock: (id: string) => void;
  
  createMeeting: (meeting: Omit<Meeting, 'id' | 'createdAt'>) => void;
  
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const [state, setState] = useState<AppState>({
    currentUser: null,
    users: [],
    apRecords: [],
    projects: [],
    joinRequests: [],
    tasks: [],
    channels: [],
    messages: [],
    slots: [],
    certificates: [],
    files: [],
    fileCategories: [],
    spreadsheets: [],
    meetings: [],
    notifications: [],
  });

  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    initializeStorage();
    
    const users = loadData<User[]>(StorageKeys.USERS, []);
    const sessionId = loadData<string | null>(StorageKeys.SESSION, null);
    
    const currentUser = sessionId ? users.find(u => u.id === sessionId) || null : null;
    
    setState({
      currentUser,
      users,
      apRecords: loadData<APRecord[]>(StorageKeys.AP_RECORDS, []),
      projects: loadData<Project[]>(StorageKeys.PROJECTS, []),
      joinRequests: loadData<JoinRequest[]>(StorageKeys.JOIN_REQUESTS, []),
      tasks: loadData<Task[]>(StorageKeys.TASKS, []),
      channels: loadData<Channel[]>(StorageKeys.CHANNELS, []),
      messages: loadData<Message[]>(StorageKeys.MESSAGES, []),
      slots: loadData<Slot[]>(StorageKeys.SLOTS, []),
      certificates: loadData<Certificate[]>(StorageKeys.CERTIFICATES, []),
      files: loadData<FileEntry[]>(StorageKeys.FILES, []),
      fileCategories: loadData<string[]>(StorageKeys.FILE_CATEGORIES, []),
      spreadsheets: loadData<Spreadsheet[]>(StorageKeys.SPREADSHEETS, []),
      meetings: loadData<Meeting[]>(StorageKeys.MEETINGS, []),
      notifications: loadData<Notification[]>(StorageKeys.NOTIFICATIONS, []),
    });
    
    setInitialized(true);
  }, []);

  const updateState = useCallback((updates: Partial<AppState>) => {
    setState(prev => {
      const newState = { ...prev, ...updates };
      
      // Save to localStorage
      if (updates.currentUser !== undefined) saveData(StorageKeys.SESSION, updates.currentUser?.id || null);
      if (updates.apRecords) saveData(StorageKeys.AP_RECORDS, updates.apRecords);
      if (updates.projects) saveData(StorageKeys.PROJECTS, updates.projects);
      if (updates.joinRequests) saveData(StorageKeys.JOIN_REQUESTS, updates.joinRequests);
      if (updates.tasks) saveData(StorageKeys.TASKS, updates.tasks);
      if (updates.channels) saveData(StorageKeys.CHANNELS, updates.channels);
      if (updates.messages) saveData(StorageKeys.MESSAGES, updates.messages);
      if (updates.slots) saveData(StorageKeys.SLOTS, updates.slots);
      if (updates.certificates) saveData(StorageKeys.CERTIFICATES, updates.certificates);
      if (updates.files) saveData(StorageKeys.FILES, updates.files);
      if (updates.fileCategories) saveData(StorageKeys.FILE_CATEGORIES, updates.fileCategories);
      if (updates.spreadsheets) saveData(StorageKeys.SPREADSHEETS, updates.spreadsheets);
      if (updates.meetings) saveData(StorageKeys.MEETINGS, updates.meetings);
      if (updates.notifications) saveData(StorageKeys.NOTIFICATIONS, updates.notifications);
      
      return newState;
    });
  }, []);

  const createNotification = useCallback((
    userId: string, 
    type: Notification['type'], 
    message: string
  ) => {
    const newNotif: Notification = {
      id: `n_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      userId,
      type,
      message,
      read: false,
      createdAt: new Date().toISOString()
    };
    
    setState(prev => {
      const notifications = [newNotif, ...prev.notifications];
      saveData(StorageKeys.NOTIFICATIONS, notifications);
      return { ...prev, notifications };
    });
  }, []);

  // Auth
  const login = useCallback((email: string) => {
    const user = state.users.find(u => u.email === email);
    if (user) {
      updateState({ currentUser: user });
      return true;
    }
    return false;
  }, [state.users, updateState]);

  const logout = useCallback(() => {
    updateState({ currentUser: null });
  }, [updateState]);

  // AP Records
  const addAPRecord = useCallback((record: Omit<APRecord, 'id' | 'date'>) => {
    const newRecord: APRecord = {
      ...record,
      id: `ap_${Date.now()}`,
      date: new Date().toISOString()
    };
    updateState({ apRecords: [newRecord, ...state.apRecords] });
    
    createNotification(
      record.userId, 
      'certificate_update', 
      `You have been awarded ${record.ap} AP. Reason: ${record.note}`
    );
  }, [state.apRecords, updateState, createNotification]);

  // Projects
  const createProject = useCallback((project: Omit<Project, 'id' | 'createdAt'>) => {
    const newProject: Project = {
      ...project,
      id: `p_${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    updateState({ projects: [...state.projects, newProject] });
  }, [state.projects, updateState]);

  const deleteProject = useCallback((id: string) => {
    updateState({ projects: state.projects.filter(p => p.id !== id) });
  }, [state.projects, updateState]);

  const requestJoinProject = useCallback((projectId: string) => {
    if (!state.currentUser) return;
    
    // Check if already requested
    const exists = state.joinRequests.find(r => r.projectId === projectId && r.userId === state.currentUser!.id);
    if (exists) {
      toast({ title: "Already requested", description: "You have already requested to join this project." });
      return;
    }
    
    const request: JoinRequest = {
      id: `jr_${Date.now()}`,
      projectId,
      userId: state.currentUser.id,
      status: 'pending'
    };
    
    updateState({ joinRequests: [...state.joinRequests, request] });
    toast({ title: "Request sent", description: "Your request to join the project has been sent." });
  }, [state.currentUser, state.joinRequests, updateState, toast]);

  const handleJoinRequest = useCallback((requestId: string, status: 'accepted' | 'rejected') => {
    const request = state.joinRequests.find(r => r.id === requestId);
    if (!request) return;
    
    const updatedRequests = state.joinRequests.map(r => 
      r.id === requestId ? { ...r, status } : r
    );
    
    let updatedProjects = state.projects;
    if (status === 'accepted') {
      updatedProjects = state.projects.map(p => 
        p.id === request.projectId 
          ? { ...p, memberIds: [...p.memberIds, request.userId] }
          : p
      );
      
      const project = state.projects.find(p => p.id === request.projectId);
      if (project) {
        createNotification(
          request.userId,
          'certificate_update',
          `Your request to join ${project.title} has been accepted.`
        );
      }
    }
    
    updateState({ 
      joinRequests: updatedRequests,
      projects: updatedProjects
    });
  }, [state.joinRequests, state.projects, updateState, createNotification]);

  // Tasks
  const createTask = useCallback((task: Omit<Task, 'id' | 'createdAt'>) => {
    const newTask: Task = {
      ...task,
      id: `t_${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    updateState({ tasks: [...state.tasks, newTask] });
    
    createNotification(
      task.assigneeId,
      'task_assigned',
      `You have been assigned a new task: ${task.title}`
    );
  }, [state.tasks, updateState, createNotification]);

  const updateTaskStatus = useCallback((id: string, status: Task['status']) => {
    updateState({
      tasks: state.tasks.map(t => t.id === id ? { ...t, status } : t)
    });
  }, [state.tasks, updateState]);

  // Chat
  const createChannel = useCallback((name: string) => {
    if (!state.currentUser) return;
    const newChannel: Channel = {
      id: `c_${Date.now()}`,
      name,
      createdBy: state.currentUser.id,
      createdAt: new Date().toISOString()
    };
    updateState({ channels: [...state.channels, newChannel] });
  }, [state.currentUser, state.channels, updateState]);

  const sendMessage = useCallback((channelId: string, text: string) => {
    if (!state.currentUser) return;
    const newMessage: Message = {
      id: `m_${Date.now()}`,
      channelId,
      senderId: state.currentUser.id,
      text,
      timestamp: new Date().toISOString()
    };
    updateState({ messages: [...state.messages, newMessage] });
  }, [state.currentUser, state.messages, updateState]);

  // Slots
  const bookSlot = useCallback((slot: Omit<Slot, 'id' | 'createdAt' | 'completed'>) => {
    const newSlot: Slot = {
      ...slot,
      id: `s_${Date.now()}`,
      completed: false,
      createdAt: new Date().toISOString()
    };
    updateState({ slots: [...state.slots, newSlot] });
    
    // Check for repetition (3+ times)
    const userSlots = state.slots.filter(s => s.userId === slot.userId);
    const recentSameSkill = userSlots
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 2)
      .filter(s => s.skill === slot.skill);
      
    if (recentSameSkill.length >= 2) {
      createNotification(
        slot.userId,
        'skill_repetition',
        `You have booked ${slot.skill} multiple times recently. Consider diversifying your skills.`
      );
    }
  }, [state.slots, updateState, createNotification]);

  const toggleSlotCompletion = useCallback((id: string) => {
    updateState({
      slots: state.slots.map(s => s.id === id ? { ...s, completed: !s.completed } : s)
    });
  }, [state.slots, updateState]);

  // Certificates
  const uploadCertificate = useCallback((cert: Omit<Certificate, 'uploadedAt' | 'status'>) => {
    const newCert: Certificate = {
      ...cert,
      status: 'pending',
      uploadedAt: new Date().toISOString()
    };
    updateState({ certificates: [newCert, ...state.certificates] });
  }, [state.certificates, updateState]);

  const reviewCertificate = useCallback((id: string, status: 'approved' | 'rejected', comment?: string) => {
    if (!state.currentUser) return;
    
    const cert = state.certificates.find(c => c.id === id);
    if (!cert) return;
    
    updateState({
      certificates: state.certificates.map(c => 
        c.id === id 
          ? { ...c, status, reviewedBy: state.currentUser!.id, reviewedAt: new Date().toISOString(), comment } 
          : c
      )
    });
    
    createNotification(
      cert.userId,
      'certificate_update',
      `Your certificate "${cert.title}" has been ${status}. ${comment ? `Comment: ${comment}` : ''}`
    );
  }, [state.currentUser, state.certificates, updateState, createNotification]);

  // Files
  const uploadFile = useCallback((file: Omit<FileEntry, 'uploadedAt'>) => {
    const newFile: FileEntry = {
      ...file,
      uploadedAt: new Date().toISOString()
    };
    updateState({ files: [newFile, ...state.files] });
  }, [state.files, updateState]);

  const deleteFile = useCallback((id: string) => {
    updateState({ files: state.files.filter(f => f.id !== id) });
  }, [state.files, updateState]);

  const addFileCategory = useCallback((category: string) => {
    if (!state.fileCategories.includes(category)) {
      updateState({ fileCategories: [...state.fileCategories, category] });
    }
  }, [state.fileCategories, updateState]);

  // Spreadsheets
  const createSpreadsheet = useCallback((spreadsheet: Omit<Spreadsheet, 'id' | 'createdAt'>) => {
    const newSpreadsheet: Spreadsheet = {
      ...spreadsheet,
      id: `sp_${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    updateState({ spreadsheets: [newSpreadsheet, ...state.spreadsheets] });
  }, [state.spreadsheets, updateState]);

  const updateSpreadsheetRow = useCallback((spreadsheetId: string, rowId: string, cells: string[]) => {
    updateState({
      spreadsheets: state.spreadsheets.map(s => {
        if (s.id !== spreadsheetId) return s;
        
        // If rowId is empty, we're adding a new row
        if (!rowId) {
          const newRow = { id: `r_${Date.now()}`, cells };
          return { ...s, rows: [...s.rows, newRow] };
        }
        
        return {
          ...s,
          rows: s.rows.map(r => r.id === rowId ? { ...r, cells } : r)
        };
      })
    });
  }, [state.spreadsheets, updateState]);

  const toggleSpreadsheetLock = useCallback((id: string) => {
    updateState({
      spreadsheets: state.spreadsheets.map(s => s.id === id ? { ...s, locked: !s.locked } : s)
    });
  }, [state.spreadsheets, updateState]);

  // Meetings
  const createMeeting = useCallback((meeting: Omit<Meeting, 'id' | 'createdAt'>) => {
    const newMeeting: Meeting = {
      ...meeting,
      id: `mtg_${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    updateState({ meetings: [...state.meetings, newMeeting] });
  }, [state.meetings, updateState]);

  // Notifications
  const markNotificationRead = useCallback((id: string) => {
    updateState({
      notifications: state.notifications.map(n => n.id === id ? { ...n, read: true } : n)
    });
  }, [state.notifications, updateState]);

  const markAllNotificationsRead = useCallback(() => {
    if (!state.currentUser) return;
    updateState({
      notifications: state.notifications.map(n => 
        n.userId === state.currentUser!.id ? { ...n, read: true } : n
      )
    });
  }, [state.currentUser, state.notifications, updateState]);

  // Check for overdue tasks on init
  useEffect(() => {
    if (!initialized || !state.currentUser) return;
    
    const now = new Date();
    const myOverdueTasks = state.tasks.filter(
      t => t.assigneeId === state.currentUser!.id && 
           t.status !== 'completed' && 
           new Date(t.deadline) < now
    );
    
    // Simple way to avoid spamming - check if we already have notifications for these
    myOverdueTasks.forEach(task => {
      const hasNotif = state.notifications.some(
        n => n.type === 'overdue_task' && n.message.includes(task.title)
      );
      
      if (!hasNotif) {
        createNotification(
          state.currentUser!.id,
          'overdue_task',
          `Task overdue: ${task.title}`
        );
      }
    });
  }, [initialized, state.currentUser, state.tasks, state.notifications, createNotification]);

  if (!initialized) return null;

  return (
    <AppContext.Provider value={{
      ...state,
      login,
      logout,
      addAPRecord,
      createProject,
      deleteProject,
      requestJoinProject,
      handleJoinRequest,
      createTask,
      updateTaskStatus,
      createChannel,
      sendMessage,
      bookSlot,
      toggleSlotCompletion,
      uploadCertificate,
      reviewCertificate,
      uploadFile,
      deleteFile,
      addFileCategory,
      createSpreadsheet,
      updateSpreadsheetRow,
      toggleSpreadsheetLock,
      createMeeting,
      markNotificationRead,
      markAllNotificationsRead
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
