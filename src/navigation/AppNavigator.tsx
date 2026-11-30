import {
  createNavigationContainerRef,
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { useCallback } from 'react';

import { useTheme } from '../context/ThemeContext';
import { WelcomeScreen } from '../screens/auth/WelcomeScreen';
import { AddGroupMembersScreen } from '../screens/chats/AddGroupMembersScreen';
import { GroupChatScreen } from '../screens/chats/GroupChatScreen';
import { GroupDetailsSetupScreen } from '../screens/chats/GroupDetailsSetupScreen';
import { GroupInfoScreen } from '../screens/chats/GroupInfoScreen';
import { IndividualChatScreen } from '../screens/chats/IndividualChatScreen';
import { NewChatScreen } from '../screens/chats/NewChatScreen';
import { NewGroupScreen } from '../screens/chats/NewGroupScreen';
import { StarredMessagesScreen } from '../screens/chats/StarredMessagesScreen';
import { FeaturePlaceholderScreen } from '../screens/common/FeaturePlaceholderScreen';
import { ContactProfileScreen } from '../screens/profile/ContactProfileScreen';
import { EditProfileScreen } from '../screens/profile/EditProfileScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';
import { SettingsDetailScreen } from '../screens/settings/SettingsDetailScreen';
import { StatusViewerScreen } from '../screens/updates/StatusViewerScreen';
import { UserProfile } from '../types/user';
import { TabNavigator } from './TabNavigator';
import { RootStackParamList } from './types';

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

const Stack = createNativeStackNavigator<RootStackParamList>();

interface AppNavigatorProps {
  user: UserProfile | null;
  onDemoLogin: () => Promise<void>;
}

export function AppNavigator({ user, onDemoLogin }: AppNavigatorProps) {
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

  return (
    <NavigationContainer ref={navigationRef} theme={navigationTheme}>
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
            <Stack.Screen
              name="MainTabs"
              component={TabNavigator}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="IndividualChat"
              component={IndividualChatScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="NewChat"
              component={NewChatScreen}
              options={{ title: 'Contacts Directory' }}
            />
            <Stack.Screen
              name="ContactProfile"
              component={ContactProfileScreen}
              options={({ route }) => ({ title: route.params.contact.name })}
            />
            <Stack.Screen
              name="NewGroup"
              component={NewGroupScreen}
              options={{ title: 'New Group' }}
            />
            <Stack.Screen
              name="GroupDetailsSetup"
              component={GroupDetailsSetupScreen}
              options={{ title: 'Group Details' }}
            />
            <Stack.Screen
              name="GroupChat"
              component={GroupChatScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="GroupInfo"
              component={GroupInfoScreen}
              options={{ title: 'Group Info' }}
            />
            <Stack.Screen
              name="AddGroupMembers"
              component={AddGroupMembersScreen}
              options={{ title: 'Add Members' }}
            />
            <Stack.Screen
              name="NewBroadcast"
              component={FeaturePlaceholderScreen}
              options={{ title: 'New Broadcast' }}
            />
            <Stack.Screen
              name="StarredMessages"
              component={StarredMessagesScreen}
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
              name="StatusViewer"
              component={StatusViewerScreen}
              options={{ headerShown: false, animation: 'fade' }}
            />
            <Stack.Screen
              name="Profile"
              component={ProfileScreen}
              options={{ title: 'Profile' }}
            />
            <Stack.Screen
              name="EditProfile"
              component={EditProfileScreen}
              options={{ title: 'Edit Profile' }}
            />
            <Stack.Screen
              name="AccountSettings"
              component={SettingsDetailScreen}
              options={{ title: 'Account Information' }}
            />
            <Stack.Screen
              name="PrivacySettings"
              component={SettingsDetailScreen}
              options={{ title: 'Privacy' }}
            />
            <Stack.Screen
              name="ChatSettings"
              component={SettingsDetailScreen}
              options={{ title: 'Chat Preferences' }}
            />
            <Stack.Screen
              name="NotificationSettings"
              component={SettingsDetailScreen}
              options={{ title: 'Notifications' }}
            />
            <Stack.Screen
              name="StorageSettings"
              component={SettingsDetailScreen}
              options={{ title: 'Storage & Data' }}
            />
            <Stack.Screen
              name="HelpScreen"
              component={SettingsDetailScreen}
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
