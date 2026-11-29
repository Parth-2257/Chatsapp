import { LogOut, Moon, Sun } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { useTheme } from '../../context/ThemeContext';
import { useAppState } from '../../hooks/useAppState';
import { DEMO_USER } from '../../types/user';

interface SettingsScreenProps {
  onLogout: () => Promise<void>;
}

export function SettingsScreen({ onLogout }: SettingsScreenProps) {
  const { isDark, theme, toggleTheme } = useTheme();
  const { colors, spacing, radius, typography } = theme;
  const appState = useAppState();

  return (
    <View style={[styles.container, { backgroundColor: colors.background, padding: spacing.md }]}>
      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderRadius: radius.md,
            padding: spacing.md,
            marginBottom: spacing.md,
          },
        ]}
      >
        <View style={styles.row}>
          <View
            style={[
              styles.avatar,
              { backgroundColor: colors.primary, borderRadius: radius.full },
            ]}
          >
            <Text style={[typography.label, { color: colors.primaryText }]}>AM</Text>
          </View>
          <View style={styles.meta}>
            <Text style={[typography.label, { color: colors.text }]}>{DEMO_USER.name}</Text>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>
              @{DEMO_USER.username} · {DEMO_USER.about}
            </Text>
          </View>
        </View>
      </View>

      <View
        style={[
          styles.card,
          styles.rowBetween,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderRadius: radius.md,
            padding: spacing.md,
            marginBottom: spacing.md,
          },
        ]}
      >
        <View style={styles.row}>
          {isDark ? (
            <Moon size={20} color={colors.primary} />
          ) : (
            <Sun size={20} color={colors.primary} />
          )}
          <Text style={[typography.body, { color: colors.text, marginLeft: spacing.sm }]}>
            Dark Theme
          </Text>
        </View>
        <Switch
          value={isDark}
          onValueChange={toggleTheme}
          trackColor={{ false: colors.border, true: colors.primary }}
          thumbColor={colors.surface}
        />
      </View>

      <View
        style={[
          styles.card,
          styles.rowBetween,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderRadius: radius.md,
            padding: spacing.md,
            marginBottom: spacing.lg,
          },
        ]}
      >
        <Text style={[typography.body, { color: colors.text }]}>AppState</Text>
        <Text style={[typography.caption, { color: colors.primary, fontWeight: '600' }]}>
          {appState}
        </Text>
      </View>

      <Pressable
        onPress={onLogout}
        style={({ pressed }) => [
          styles.logoutButton,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderRadius: radius.md,
            padding: spacing.md,
            opacity: pressed ? 0.75 : 1,
          },
        ]}
      >
        <LogOut size={18} color={colors.danger} />
        <Text style={[typography.label, { color: colors.danger, marginLeft: spacing.sm }]}>
          Sign Out Demo User
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  card: {
    borderWidth: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  avatar: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  meta: {
    flex: 1,
  },
  logoutButton: {
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
