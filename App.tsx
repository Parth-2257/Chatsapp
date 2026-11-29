import * as Notifications from 'expo-notifications';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ChatProvider, useChat } from './src/context/ChatContext';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { UserProvider, useUser } from './src/context/UserContext';
import { AppNavigator, navigationRef } from './src/navigation/AppNavigator';
import {
  configureNotificationHandler,
  ensureAndroidNotificationChannel,
  NotificationPayloadData,
} from './src/services/notificationService';

configureNotificationHandler();

function navigateFromNotificationData(raw: unknown) {
  if (!raw || typeof raw !== 'object') return;
  const data = raw as Partial<NotificationPayloadData>;
  if (!data.conversationId || !navigationRef.isReady()) return;

  if (data.isGroup) {
    navigationRef.navigate('GroupChat', { groupId: data.conversationId });
  } else {
    navigationRef.navigate('IndividualChat', { conversationId: data.conversationId });
  }
}

function RootApp() {
  const { isDark, isLoaded, theme } = useTheme();
  const { user, isHydrated: userHydrated, loginDemoUser } = useUser();
  const { isHydrated: chatHydrated } = useChat();

  const ready = isLoaded && userHydrated && chatHydrated;

  useEffect(() => {
    ensureAndroidNotificationChannel();
  }, []);

  useEffect(() => {
    if (ready) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [ready]);

  useEffect(() => {
    if (!ready || !user) return;

    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      navigateFromNotificationData(response.notification.request.content.data);
    });

    Notifications.getLastNotificationResponseAsync()
      .then((lastResponse) => {
        if (lastResponse) {
          navigateFromNotificationData(lastResponse.notification.request.content.data);
        }
      })
      .catch(() => {});

    return () => {
      subscription.remove();
    };
  }, [ready, user]);

  if (!ready) {
    return (
      <View style={[styles.loader, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <AppNavigator user={user} onDemoLogin={loginDemoUser} />
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <UserProvider>
          <ChatProvider>
            <RootApp />
          </ChatProvider>
        </UserProvider>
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
