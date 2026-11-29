import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { CircleDashed, MessageCircle, Settings, Users } from 'lucide-react-native';
import React, { useCallback } from 'react';

import { CustomTabBar } from '../components/common/CustomTabBar';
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
  const renderSettings = useCallback(
    () => <SettingsScreen onLogout={onLogout} />,
    [onLogout]
  );

  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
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
