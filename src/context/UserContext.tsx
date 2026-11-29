import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

import { getItem, removeItem, setItem, STORAGE_KEYS } from '../services/storageService';
import { DEMO_USER, UserProfile } from '../types/user';

export interface AppSettings {
  notificationsEnabled: boolean;
  showNotificationPreview: boolean;
  suppressActiveChatNotification: boolean;
  readReceipts: boolean;
  showOnlineStatus: boolean;
  enterToSend: boolean;
}

export const DEFAULT_APP_SETTINGS: AppSettings = {
  notificationsEnabled: true,
  showNotificationPreview: true,
  suppressActiveChatNotification: true,
  readReceipts: true,
  showOnlineStatus: true,
  enterToSend: false,
};

interface UserContextValue {
  user: UserProfile | null;
  profile: UserProfile;
  settings: AppSettings;
  isHydrated: boolean;
  loginDemoUser: () => Promise<void>;
  logoutDemoUser: () => Promise<void>;
  updateProfile: (updates: Partial<Pick<UserProfile, 'name' | 'username' | 'about' | 'phone' | 'avatarUri'>>) => Promise<void>;
  updateSettings: (updates: Partial<AppSettings>) => Promise<void>;
}

const UserContext = createContext<UserContextValue | undefined>(undefined);

function isValidUser(data: unknown): data is UserProfile {
  return (
    data !== null &&
    typeof data === 'object' &&
    typeof (data as UserProfile).id === 'string' &&
    typeof (data as UserProfile).name === 'string' &&
    typeof (data as UserProfile).username === 'string'
  );
}

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [savedProfile, setSavedProfile] = useState<UserProfile>(DEMO_USER);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_APP_SETTINGS);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      getItem<unknown>(STORAGE_KEYS.DEMO_USER_SESSION),
      getItem<unknown>(STORAGE_KEYS.USER_PROFILE),
      getItem<unknown>(STORAGE_KEYS.APP_SETTINGS),
    ]).then(([sessionData, profileData, settingsData]) => {
      if (!active) return;

      const restoredProfile = isValidUser(profileData)
        ? { ...DEMO_USER, ...profileData }
        : isValidUser(sessionData)
        ? { ...DEMO_USER, ...sessionData }
        : DEMO_USER;

      setSavedProfile(restoredProfile);
      if (isValidUser(sessionData)) {
        setUser(restoredProfile);
      }

      if (settingsData && typeof settingsData === 'object' && !Array.isArray(settingsData)) {
        setSettings({ ...DEFAULT_APP_SETTINGS, ...(settingsData as Partial<AppSettings>) });
      }

      setIsHydrated(true);
    });

    return () => {
      active = false;
    };
  }, []);

  const loginDemoUser = useCallback(async () => {
    await setItem(STORAGE_KEYS.DEMO_USER_SESSION, savedProfile);
    setUser(savedProfile);
  }, [savedProfile]);

  const logoutDemoUser = useCallback(async () => {
    await removeItem(STORAGE_KEYS.DEMO_USER_SESSION);
    setUser(null);
  }, []);

  const updateProfile = useCallback(
    async (
      updates: Partial<Pick<UserProfile, 'name' | 'username' | 'about' | 'phone' | 'avatarUri'>>
    ) => {
      const next: UserProfile = {
        ...savedProfile,
        ...updates,
      };
      setSavedProfile(next);
      setUser((prev) => (prev ? next : null));
      await setItem(STORAGE_KEYS.USER_PROFILE, next);
      if (user) {
        await setItem(STORAGE_KEYS.DEMO_USER_SESSION, next);
      }
    },
    [savedProfile, user]
  );

  const updateSettings = useCallback(
    async (updates: Partial<AppSettings>) => {
      const next = { ...settings, ...updates };
      setSettings(next);
      await setItem(STORAGE_KEYS.APP_SETTINGS, next);
    },
    [settings]
  );

  return (
    <UserContext.Provider
      value={{
        user,
        profile: user ?? savedProfile,
        settings,
        isHydrated,
        loginDemoUser,
        logoutDemoUser,
        updateProfile,
        updateSettings,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser(): UserContextValue {
  const ctx = useContext(UserContext);
  if (!ctx) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return ctx;
}
