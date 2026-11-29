import { useNavigation } from '@react-navigation/native';
import {
  Activity,
  Bell,
  ChevronRight,
  Database,
  HelpCircle,
  Info,
  KeyRound,
  Lock,
  LogOut,
  MessageSquare,
  Moon,
  Pencil,
  Sun,
  Wifi,
} from 'lucide-react-native';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { AppHeader } from '../../components/common/AppHeader';
import { Avatar } from '../../components/common/Avatar';
import { SectionHeader } from '../../components/common/SectionHeader';
import { SettingsItem } from '../../components/ui/SettingsItem';
import { useTheme } from '../../context/ThemeContext';
import { useAppState } from '../../hooks/useAppState';
import { MainTabCompositeNav } from '../../navigation/types';
import { DEMO_USER } from '../../types/user';

interface SettingsScreenProps {
  onLogout: () => Promise<void>;
}

export function SettingsScreen({ onLogout }: SettingsScreenProps) {
  const navigation = useNavigation<MainTabCompositeNav<'Settings'>>();
  const { isDark, theme, toggleTheme } = useTheme();
  const { colors, spacing, radius, typography } = theme;
  const appState = useAppState();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <AppHeader title="Settings" subtitle="Account, appearance & preferences" />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Pressable
          onPress={() => navigation.navigate('Profile')}
          style={({ pressed }) => [
            styles.profileCard,
            {
              backgroundColor: pressed ? colors.surfaceElevated : colors.surface,
              borderColor: colors.border,
              borderRadius: radius.md,
              margin: spacing.md,
              marginBottom: spacing.sm,
              padding: spacing.md,
            },
          ]}
        >
          <Avatar initials="AM" color={colors.primary} size={58} uri={DEMO_USER.avatarUri} />

          <View style={styles.profileMeta}>
            <Text style={[typography.heading, { color: colors.text, fontSize: 18 }]}>
              {DEMO_USER.name}
            </Text>
            <Text style={[typography.caption, { color: colors.primary, fontWeight: '600' }]}>
              @{DEMO_USER.username}
            </Text>
            <Text
              style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]}
              numberOfLines={1}
            >
              {DEMO_USER.about}
            </Text>
          </View>

          <Pressable
            accessibilityLabel="Edit profile"
            onPress={() => navigation.navigate('EditProfile')}
            hitSlop={8}
            style={({ pressed }) => [
              styles.editBtn,
              {
                backgroundColor: pressed ? colors.primarySoft : colors.surfaceElevated,
                borderRadius: radius.full,
              },
            ]}
          >
            <Pencil size={16} color={colors.primary} />
          </Pressable>
          <ChevronRight size={18} color={colors.textMuted} style={styles.profileChevron} />
        </Pressable>

        <SectionHeader title="Account" />
        <View style={[styles.group, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.md }]}>
          <SettingsItem
            icon={<KeyRound size={18} color={colors.primary} />}
            title="Account information"
            subtitle="Profile identity, username & security"
            onPress={() => navigation.navigate('AccountSettings')}
            showDivider
          />
          <SettingsItem
            icon={<Lock size={18} color={colors.primary} />}
            title="Privacy"
            subtitle="Last seen, profile visibility & blocks"
            onPress={() => navigation.navigate('PrivacySettings')}
          />
        </View>

        <SectionHeader title="Chats" />
        <View style={[styles.group, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.md }]}>
          <SettingsItem
            icon={<MessageSquare size={18} color={colors.primary} />}
            title="Chat preferences"
            subtitle="Font size, wallpapers & media auto-save"
            onPress={() => navigation.navigate('ChatSettings')}
            showDivider
          />
          <SettingsItem
            icon={
              isDark ? (
                <Moon size={18} color={colors.primary} />
              ) : (
                <Sun size={18} color={colors.primary} />
              )
            }
            title="Theme preferences"
            subtitle={isDark ? 'Dark charcoal mode active' : 'Warm light mode active'}
            trailing={
              <Switch
                value={isDark}
                onValueChange={toggleTheme}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={colors.surface}
              />
            }
          />
        </View>

        <SectionHeader title="Notifications" />
        <View style={[styles.group, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.md }]}>
          <SettingsItem
            icon={<Bell size={18} color={colors.primary} />}
            title="Notification preferences"
            subtitle="Message alerts, tones & previews"
            onPress={() => navigation.navigate('NotificationSettings')}
          />
        </View>

        <SectionHeader title="Storage and Data" />
        <View style={[styles.group, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.md }]}>
          <SettingsItem
            icon={<Database size={18} color={colors.primary} />}
            title="Storage usage"
            subtitle="Local AsyncStorage cache & media"
            onPress={() => navigation.navigate('StorageSettings')}
            showDivider
          />
          <SettingsItem
            icon={<Wifi size={18} color={colors.primary} />}
            title="Data preferences"
            subtitle="Network usage & download quality"
            onPress={() => navigation.navigate('StorageSettings')}
          />
        </View>

        <SectionHeader title="Help" />
        <View style={[styles.group, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.md }]}>
          <SettingsItem
            icon={<HelpCircle size={18} color={colors.primary} />}
            title="Help center"
            subtitle="FAQs & prototype documentation"
            onPress={() => navigation.navigate('HelpScreen', { initialSection: 'help' })}
            showDivider
          />
          <SettingsItem
            icon={<Info size={18} color={colors.primary} />}
            title="About Chatsapp"
            subtitle="Version 1.0.0 · Phase 1 UI"
            onPress={() => navigation.navigate('HelpScreen', { initialSection: 'about' })}
          />
        </View>

        <SectionHeader title="Session" />
        <View style={[styles.group, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.md }]}>
          <SettingsItem
            icon={<Activity size={18} color={colors.primary} />}
            title="App lifecycle state"
            trailing={
              <Text style={[typography.caption, { color: colors.primary, fontWeight: '700' }]}>
                {appState}
              </Text>
            }
            showDivider
          />
          <SettingsItem
            icon={<LogOut size={18} color={colors.danger} />}
            title="Logout"
            subtitle="Return to Welcome screen"
            onPress={onLogout}
            destructive
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
  profileMeta: {
    flex: 1,
    marginLeft: 14,
    marginRight: 8,
  },
  editBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileChevron: {
    marginLeft: 6,
  },
  group: {
    marginHorizontal: 16,
    marginBottom: 8,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
});
