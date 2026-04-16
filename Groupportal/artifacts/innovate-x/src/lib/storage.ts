import { predefinedUsers, defaultChannels, defaultFileCategories } from './data';

const PREFIX = 'ix_';

export const StorageKeys = {
  USERS: `${PREFIX}users`,
  SESSION: `${PREFIX}session`,
  AP_RECORDS: `${PREFIX}ap_records`,
  PROJECTS: `${PREFIX}projects`,
  JOIN_REQUESTS: `${PREFIX}join_requests`,
  TASKS: `${PREFIX}tasks`,
  CHANNELS: `${PREFIX}channels`,
  MESSAGES: `${PREFIX}messages`,
  SLOTS: `${PREFIX}slots`,
  CERTIFICATES: `${PREFIX}certificates`,
  FILES: `${PREFIX}files`,
  FILE_CATEGORIES: `${PREFIX}file_categories`,
  SPREADSHEETS: `${PREFIX}spreadsheets`,
  MEETINGS: `${PREFIX}meetings`,
  NOTIFICATIONS: `${PREFIX}notifications`,
  DATA_VERSION: `${PREFIX}data_version`,
};

const CURRENT_VERSION = 2;

export const loadData = <T>(key: string, defaultValue: T): T => {
  try {
    const data = localStorage.getItem(key);
    if (data) {
      return JSON.parse(data) as T;
    }
  } catch (e) {
    console.error(`Error loading ${key} from localStorage`, e);
  }
  return defaultValue;
};

export const saveData = <T>(key: string, data: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error(`Error saving ${key} to localStorage`, e);
  }
};

export const initializeStorage = () => {
  const storedVersion = loadData<number>(StorageKeys.DATA_VERSION, 0);

  if (storedVersion < CURRENT_VERSION) {
    // Clear ALL old data so we start fresh with the correct user list
    Object.values(StorageKeys).forEach(key => localStorage.removeItem(key));

    // Save the version marker
    saveData(StorageKeys.DATA_VERSION, CURRENT_VERSION);

    // Seed users (always the full 10)
    saveData(StorageKeys.USERS, predefinedUsers);

    // Seed structural defaults — no demo AP, tasks, projects
    saveData(StorageKeys.CHANNELS, defaultChannels);
    saveData(StorageKeys.FILE_CATEGORIES, defaultFileCategories);

    // Everything else starts empty
    saveData(StorageKeys.AP_RECORDS, []);
    saveData(StorageKeys.PROJECTS, []);
    saveData(StorageKeys.JOIN_REQUESTS, []);
    saveData(StorageKeys.TASKS, []);
    saveData(StorageKeys.MESSAGES, []);
    saveData(StorageKeys.SLOTS, []);
    saveData(StorageKeys.CERTIFICATES, []);
    saveData(StorageKeys.FILES, []);
    saveData(StorageKeys.SPREADSHEETS, []);
    saveData(StorageKeys.MEETINGS, []);
    saveData(StorageKeys.NOTIFICATIONS, []);
  } else {
    // Always refresh users from predefined list (ensures all 10 can log in)
    saveData(StorageKeys.USERS, predefinedUsers);
  }
};
