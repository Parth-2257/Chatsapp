import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { useCallback } from 'react';

import { useTheme } from '../context/ThemeContext';
import { WelcomeScreen } from '../screens/auth/WelcomeScreen';
import { FeaturePlaceholderScreen } from '../screens/common/FeaturePlaceholderScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';
import { UserProfile } from '../types/user';
import { TabNavigator } from './TabNavigator';
import { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

interface AppNavigatorProps {
  user: UserProfile | null;
  onDemoLogin: () => Promise<void>;
  onDemoLogout: () => Promise<void>;
}

export function AppNavigator({ user, onDemoLogin, onDemoLogout }: AppNavigatorProps) {
  const { isDark, theme } = useTheme();
  const baseNavTheme = isDark ? DarkTheme : DefaultTheme;

  const navigationTheme = {
    ...baseNavTheme,
    colors: {
      ...baseNavTheme.colors,
      primary: theme.colors.primary,
      background: theme.colors.background,
      card: theme.colors.surface,
      text: theme.colors.text,
      border: theme.colors.border,
    },
  };

  const renderWelcome = useCallback(
    () => <WelcomeScreen onContinueAsDemo={onDemoLogin} />,
    [onDemoLogin]
  );

  const renderTabs = useCallback(
    () => <TabNavigator onLogout={onDemoLogout} />,
    [onDemoLogout]
  );

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: theme.colors.surface },
          headerTintColor: theme.colors.text,
          headerShadowVisible: false,
          headerBackButtonDisplayMode: 'minimal',
        }}
      >
        {user === null ? (
          <Stack.Screen name="Welcome" options={{ headerShown: false }}>
            {renderWelcome}
          </Stack.Screen>
        ) : (
          <>
            <Stack.Screen name="MainTabs" options={{ headerShown: false }}>
              {renderTabs}
            </Stack.Screen>
            <Stack.Screen
              name="IndividualChat"
              component={FeaturePlaceholderScreen}
              options={({ route }) => ({ title: route.params.conversation.contactName })}
            />
            <Stack.Screen
              name="NewChat"
              component={FeaturePlaceholderScreen}
              options={{ title: 'New Chat' }}
            />
            <Stack.Screen
              name="NewGroup"
              component={FeaturePlaceholderScreen}
              options={{ title: 'New Group' }}
            />
            <Stack.Screen
              name="NewBroadcast"
              component={FeaturePlaceholderScreen}
              options={{ title: 'New Broadcast' }}
            />
            <Stack.Screen
              name="StarredMessages"
              component={FeaturePlaceholderScreen}
              options={{ title: 'Starred Messages' }}
            />
            <Stack.Screen
              name="CommunityDetails"
              component={FeaturePlaceholderScreen}
              options={({ route }) => ({ title: route.params.community.name })}
            />
            <Stack.Screen
              name="NewCommunity"
              component={FeaturePlaceholderScreen}
              options={{ title: 'New Community' }}
            />
            <Stack.Screen
              name="Profile"
              component={ProfileScreen}
              options={{ title: 'Profile' }}
            />
            <Stack.Screen
              name="EditProfile"
              component={FeaturePlaceholderScreen}
              options={{ title: 'Edit Profile' }}
            />
            <Stack.Screen
              name="AccountSettings"
              component={FeaturePlaceholderScreen}
              options={{ title: 'Account Information' }}
            />
            <Stack.Screen
              name="PrivacySettings"
              component={FeaturePlaceholderScreen}
              options={{ title: 'Privacy' }}
            />
            <Stack.Screen
              name="ChatSettings"
              component={FeaturePlaceholderScreen}
              options={{ title: 'Chat Preferences' }}
            />
            <Stack.Screen
              name="NotificationSettings"
              component={FeaturePlaceholderScreen}
              options={{ title: 'Notifications' }}
            />
            <Stack.Screen
              name="StorageSettings"
              component={FeaturePlaceholderScreen}
              options={{ title: 'Storage & Data' }}
            />
            <Stack.Screen
              name="HelpScreen"
              component={FeaturePlaceholderScreen}
              options={({ route }) => ({
                title: route.params?.initialSection === 'about' ? 'About Chatsapp' : 'Help Center',
              })}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
