import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { AppNavigator } from './src/navigation/AppNavigator';
import { getItem, removeItem, setItem, STORAGE_KEYS } from './src/services/storageService';
import { DEMO_USER, UserProfile } from './src/types/user';

function RootApp() {
  const { isDark, isLoaded, theme } = useTheme();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [sessionLoaded, setSessionLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    getItem<UserProfile>(STORAGE_KEYS.DEMO_USER_SESSION).then((savedUser) => {
      if (active && savedUser && typeof savedUser.id === 'string') {
        setUser(savedUser);
      }
      if (active) {
        setSessionLoaded(true);
        SplashScreen.hideAsync().catch(() => {});
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleDemoLogin = useCallback(async () => {
    await setItem(STORAGE_KEYS.DEMO_USER_SESSION, DEMO_USER);
    setUser(DEMO_USER);
  }, []);

  const handleDemoLogout = useCallback(async () => {
    await removeItem(STORAGE_KEYS.DEMO_USER_SESSION);
    setUser(null);
  }, []);

  if (!isLoaded || !sessionLoaded) {
    return (
      <View style={[styles.loader, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <AppNavigator
        user={user}
        onDemoLogin={handleDemoLogin}
        onDemoLogout={handleDemoLogout}
      />
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <RootApp />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
