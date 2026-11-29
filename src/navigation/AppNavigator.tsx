import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator, NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../context/ThemeContext';
import { WelcomeScreen } from '../screens/auth/WelcomeScreen';
import { UserProfile } from '../types/user';
import { TabNavigator } from './TabNavigator';
import { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

function PreparedStackScreen({ route }: NativeStackScreenProps<RootStackParamList>) {
  const { theme } = useTheme();
  return (
    <View style={[styles.placeholder, { backgroundColor: theme.colors.background }]}>
      <Text style={[theme.typography.heading, { color: theme.colors.text }]}>{route.name}</Text>
      <Text style={[theme.typography.caption, { color: theme.colors.textSecondary, marginTop: 6 }]}>
        Route prepared for Phase 1
      </Text>
    </View>
  );
}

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
              component={PreparedStackScreen}
              options={({ route }) => ({ title: route.params.title })}
            />
            <Stack.Screen
              name="GroupChat"
              component={PreparedStackScreen}
              options={({ route }) => ({ title: route.params.title })}
            />
            <Stack.Screen
              name="NewGroup"
              component={PreparedStackScreen}
              options={{ title: 'New Group' }}
            />
            <Stack.Screen
              name="ContactSelection"
              component={PreparedStackScreen}
              options={{ title: 'Select Contact' }}
            />
            <Stack.Screen
              name="ContactProfile"
              component={PreparedStackScreen}
              options={({ route }) => ({ title: route.params.name })}
            />
            <Stack.Screen
              name="EditProfile"
              component={PreparedStackScreen}
              options={{ title: 'Edit Profile' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
