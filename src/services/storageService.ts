import AsyncStorage from '@react-native-async-storage/async-storage';

export const STORAGE_KEYS = {
  THEME_MODE: 'chatsapp:theme_mode',
  DEMO_USER_SESSION: 'chatsapp:demo_user_session',
  USER_PROFILE: 'chatsapp:user_profile',
  APP_SETTINGS: 'chatsapp:app_settings',
  CONVERSATIONS: 'chatsapp:conversations',
  MESSAGES_BY_CONVERSATION: 'chatsapp:messages_by_conversation',
  GROUPS: 'chatsapp:groups',
  CACHED_CONTACTS: 'chatsapp:cached_contacts',
  VIEWED_STATUS_IDS: 'chatsapp:viewed_status_ids',
} as const;

export async function getItem<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw === null) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function setItem<T>(key: string, value: T): Promise<boolean> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export async function removeItem(key: string): Promise<boolean> {
  try {
    await AsyncStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}
