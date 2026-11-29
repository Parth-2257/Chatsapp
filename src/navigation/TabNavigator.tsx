import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { CircleDashed, MessageCircle, Settings, Users } from 'lucide-react-native';
import React, { useCallback } from 'react';

import { useTheme } from '../context/ThemeContext';
import { ChatsScreen } from '../screens/chats/ChatsScreen';
import { CommunitiesScreen } from '../screens/communities/CommunitiesScreen';
import { SettingsScreen } from '../screens/settings/SettingsScreen';
import { UpdatesScreen } from '../screens/updates/UpdatesScreen';
import { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

interface TabNavigatorProps {
  onLogout: () => Promise<void>;
}

export function TabNavigator({ onLogout }: TabNavigatorProps) {
  const { theme } = useTheme();
  const { colors } = theme;

  const renderSettings = useCallback(
    () => <SettingsScreen onLogout={onLogout} />,
    [onLogout]
  );

  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerShadowVisible: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
      }}
    >
      <Tab.Screen
        name="Chats"
        component={ChatsScreen}
        options={{
          title: 'Chats',
          tabBarIcon: ({ color, size }) => <MessageCircle color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Updates"
        component={UpdatesScreen}
        options={{
          title: 'Updates',
          tabBarIcon: ({ color, size }) => <CircleDashed color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Communities"
        component={CommunitiesScreen}
        options={{
          title: 'Communities',
          tabBarIcon: ({ color, size }) => <Users color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color, size }) => <Settings color={color} size={size} />,
        }}
      >
        {renderSettings}
      </Tab.Screen>
    </Tab.Navigator>
  );
}
