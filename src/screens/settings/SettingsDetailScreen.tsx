import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Bell,
  CheckCheck,
  Database,
  Eye,
  HelpCircle,
  Info,
  KeyRound,
  LogOut,
  MessageSquare,
  Moon,
  Pencil,
  RefreshCw,
  Send,
  Shield,
  Trash2,
} from 'lucide-react-native';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { SectionHeader } from '../../components/common/SectionHeader';
import { SettingsItem } from '../../components/ui/SettingsItem';
import { useChat } from '../../context/ChatContext';
import { useTheme } from '../../context/ThemeContext';
import { useUser } from '../../context/UserContext';
import { RootStackParamList } from '../../navigation/types';
import { clearCachedContacts } from '../../services/contactsService';
import {
  getNotificationPermissionStatus,
  requestNotificationPermission,
  triggerIncomingMessageNotification,
} from '../../services/notificationService';
import { STORAGE_KEYS } from '../../services/storageService';

type SettingsRouteName =
  | 'AccountSettings'
  | 'PrivacySettings'
  | 'ChatSettings'
  | 'NotificationSettings'
  | 'StorageSettings'
  | 'HelpScreen';

type Props = NativeStackScreenProps<RootStackParamList, SettingsRouteName>;

export function SettingsDetailScreen({ navigation, route }: Props) {
  const { isDark, theme, toggleTheme } = useTheme();
  const { profile, settings, updateSettings, logoutDemoUser } = useUser();
  const {
    conversations,
    groups,
    messagesByConversation,
    activeConversationId,
    clearAllChats,
    resetLocalChatData,
  } = useChat();
  const { colors, spacing, radius, typography } = theme;

  const [permStatus, setPermStatus] = useState<string>('checking...');
  const [storageStats, setStorageStats] = useState<{ keys: number; bytes: number }>({
    keys: 0,
    bytes: 0,
  });

  const refreshStorageStats = useCallback(async () => {
    try {
      const keys = Object.values(STORAGE_KEYS);
      const pairs = await AsyncStorage.multiGet(keys);
      let populated = 0;
      let totalBytes = 0;
      for (const [, val] of pairs) {
        if (val !== null) {
          populated += 1;
          totalBytes += val.length;
        }
      }
      setStorageStats({ keys: populated, bytes: totalBytes });
    } catch {
      setStorageStats({ keys: 0, bytes: 0 });
    }
  }, []);

  useEffect(() => {
    if (route.name === 'NotificationSettings') {
      getNotificationPermissionStatus().then(setPermStatus);
    }
    if (route.name === 'StorageSettings') {
      refreshStorageStats();
    }
  }, [route.name, refreshStorageStats]);

  const switchThumb = isDark ? colors.primaryText : '#FFFFFF';
  const totalMessages = Object.values(messagesByConversation).reduce(
    (sum, list) => sum + list.length,
    0
  );

  if (route.name === 'AccountSettings') {
    return (
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={{ paddingBottom: spacing.xl }}
      >
        <SectionHeader title="Demo Account" />
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.md }]}>
          <SettingsItem
            icon={<KeyRound size={18} color={colors.primary} />}
            title={profile.name}
            subtitle={`@${profile.username} · ${profile.phone}`}
            onPress={() => navigation.navigate('EditProfile')}
            trailing={<Pencil size={16} color={colors.textSecondary} />}
            showDivider
          />
          <SettingsItem
            icon={<Shield size={18} color={colors.primary} />}
            title="Authentication mode"
            subtitle="Local demo session only (no remote backend or passwords)"
          />
        </View>

        <SectionHeader title="Session Actions" />
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.md }]}>
          <SettingsItem
            icon={<LogOut size={18} color={colors.danger} />}
            title="Sign out demo user"
            subtitle="Clears active session key and returns to Welcome screen"
            onPress={logoutDemoUser}
            destructive
          />
        </View>
      </ScrollView>
    );
  }

  if (route.name === 'PrivacySettings') {
    return (
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={{ paddingBottom: spacing.xl }}
      >
        <SectionHeader title="Visibility Preferences (Local)" />
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.md }]}>
          <SettingsItem
            icon={<Eye size={18} color={colors.primary} />}
            title="Show online status"
            subtitle="Persisted locally in AsyncStorage"
            trailing={
              <Switch
                value={settings.showOnlineStatus}
                onValueChange={(v) => updateSettings({ showOnlineStatus: v })}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={switchThumb}
              />
            }
            showDivider
          />
          <SettingsItem
            icon={<CheckCheck size={18} color={colors.primary} />}
            title="Read receipts"
            subtitle="Local preference for simulated message states"
            trailing={
              <Switch
                value={settings.readReceipts}
                onValueChange={(v) => updateSettings({ readReceipts: v })}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={switchThumb}
              />
            }
          />
        </View>
        <Text style={[typography.caption, styles.footnote, { color: colors.textSecondary }]}>
          These controls persist locally on your device. Remote end-to-end encryption and server privacy sync are not included in this academic prototype.
        </Text>
      </ScrollView>
    );
  }

  if (route.name === 'ChatSettings') {
    return (
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={{ paddingBottom: spacing.xl }}
      >
        <SectionHeader title="Appearance & Composer" />
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.md }]}>
          <SettingsItem
            icon={<Moon size={18} color={colors.primary} />}
            title="Dark theme"
            subtitle="Monochrome black (#000000) surface mode"
            trailing={
              <Switch
                value={isDark}
                onValueChange={toggleTheme}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={switchThumb}
              />
            }
            showDivider
          />
          <SettingsItem
            icon={<MessageSquare size={18} color={colors.primary} />}
            title="Send on Return key"
            subtitle="Submit message when pressing keyboard return"
            trailing={
              <Switch
                value={settings.enterToSend}
                onValueChange={(v) => updateSettings({ enterToSend: v })}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={switchThumb}
              />
            }
          />
        </View>

        <SectionHeader title="Conversation History" />
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.md }]}>
          <SettingsItem
            icon={<Trash2 size={18} color={colors.danger} />}
            title="Clear all chat messages"
            subtitle="Removes local messages across all conversations"
            onPress={() =>
              Alert.alert(
                'Clear All Messages',
                'Delete all local message threads on this device?',
                [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Clear All', style: 'destructive', onPress: clearAllChats },
                ]
              )
            }
            destructive
          />
        </View>
      </ScrollView>
    );
  }

  if (route.name === 'NotificationSettings') {
    const handleRequestPermission = async () => {
      const granted = await requestNotificationPermission();
      const updated = await getNotificationPermissionStatus();
      setPermStatus(updated);
      if (!granted) {
        Alert.alert(
          'Permission Denied',
          'Notification permission was not granted. Local alerts remain disabled by the OS.'
        );
      }
    };

    const handleTestNotification = async () => {
      const result = await triggerIncomingMessageNotification({
        conversationId: 'conv-1',
        isGroup: false,
        senderName: 'Maya Lin',
        preview: 'Hey Alex! Tap this notification to open our chat.',
        notificationsEnabled: settings.notificationsEnabled,
        showPreview: settings.showNotificationPreview,
        suppressActiveChat: settings.suppressActiveChatNotification,
        activeConversationId,
      });

      const updated = await getNotificationPermissionStatus();
      setPermStatus(updated);

      if (result.status === 'scheduled') {
        Alert.alert(
          'Local Notification Sent',
          'Tap the notification banner to jump straight to Maya Lin’s conversation.'
        );
      } else if (result.status === 'suppressed') {
        Alert.alert('Notification Suppressed', result.reason);
      } else if (result.status === 'denied') {
        Alert.alert(
          'Permission Denied',
          'Notification permission is denied. Enable notifications in OS Settings to receive alerts.'
        );
      } else {
        Alert.alert(
          'Notifications Unavailable',
          'Local notifications could not be scheduled in this runtime environment.'
        );
      }
    };

    return (
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={{ paddingBottom: spacing.xl }}
      >
        <SectionHeader title="Local Notification Controls" />
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.md }]}>
          <SettingsItem
            icon={<Bell size={18} color={colors.primary} />}
            title="Enable local notifications"
            subtitle={`OS permission: ${permStatus}`}
            trailing={
              <Switch
                value={settings.notificationsEnabled}
                onValueChange={(v) => updateSettings({ notificationsEnabled: v })}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={switchThumb}
              />
            }
            showDivider
          />
          <SettingsItem
            icon={<MessageSquare size={18} color={colors.primary} />}
            title="Show message preview"
            subtitle="Display sender message text in notification"
            trailing={
              <Switch
                value={settings.showNotificationPreview}
                onValueChange={(v) => updateSettings({ showNotificationPreview: v })}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={switchThumb}
              />
            }
            showDivider
          />
          <SettingsItem
            icon={<Shield size={18} color={colors.primary} />}
            title="Suppress active chat alerts"
            subtitle="Avoid alerting for the currently open chat"
            trailing={
              <Switch
                value={settings.suppressActiveChatNotification}
                onValueChange={(v) => updateSettings({ suppressActiveChatNotification: v })}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={switchThumb}
              />
            }
          />
        </View>

        <View style={styles.btnStack}>
          <Pressable
            onPress={handleRequestPermission}
            style={({ pressed }) => [
              styles.actionBtn,
              {
                backgroundColor: colors.surfaceElevated,
                borderRadius: radius.md,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Bell size={17} color={colors.text} />
            <Text style={[typography.label, { color: colors.text, marginLeft: 8 }]}>
              Request Notification Permission
            </Text>
          </Pressable>

          <Pressable
            onPress={handleTestNotification}
            style={({ pressed }) => [
              styles.actionBtn,
              {
                backgroundColor: colors.primary,
                borderRadius: radius.md,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <Send size={17} color={colors.primaryText} />
            <Text style={[typography.label, { color: colors.primaryText, marginLeft: 8 }]}>
              Trigger Demo Incoming Notification
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    );
  }

  if (route.name === 'StorageSettings') {
    const kb = (storageStats.bytes / 1024).toFixed(1);
    return (
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={{ paddingBottom: spacing.xl }}
      >
        <SectionHeader title="Local AsyncStorage Usage" />
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.md }]}>
          <SettingsItem
            icon={<Database size={18} color={colors.primary} />}
            title="Persisted data footprint"
            subtitle={`${storageStats.keys} active keys · ${kb} KB stored`}
            showDivider
          />
          <SettingsItem
            icon={<MessageSquare size={18} color={colors.primary} />}
            title="Stored items"
            subtitle={`${conversations.length} conversations · ${groups.length} groups · ${totalMessages} messages`}
          />
        </View>

        <SectionHeader title="Maintenance" />
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.md }]}>
          <SettingsItem
            icon={<RefreshCw size={18} color={colors.primary} />}
            title="Clear cached directory contacts"
            subtitle="Forces fresh fetch from JSONPlaceholder on next search"
            onPress={async () => {
              await clearCachedContacts();
              await refreshStorageStats();
              Alert.alert('Cache Cleared', 'Cached remote contacts removed.');
            }}
            showDivider
          />
          <SettingsItem
            icon={<Trash2 size={18} color={colors.danger} />}
            title="Reset sample chats & groups"
            subtitle="Restores default mock conversations and groups"
            onPress={() =>
              Alert.alert(
                'Reset Chat Data',
                'Restore default sample conversations, groups, and messages?',
                [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Reset',
                    style: 'destructive',
                    onPress: async () => {
                      await resetLocalChatData();
                      await refreshStorageStats();
                    },
                  },
                ]
              )
            }
            destructive
          />
        </View>
      </ScrollView>
    );
  }

  // HelpScreen
  const isAbout =
    (route.params as RootStackParamList['HelpScreen'])?.initialSection === 'about';

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ padding: spacing.md, paddingBottom: spacing.xl }}
    >
      <View
        style={[
          styles.helpCard,
          { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.lg },
        ]}
      >
        {isAbout ? (
          <Info size={32} color={colors.primary} />
        ) : (
          <HelpCircle size={32} color={colors.primary} />
        )}
        <Text style={[typography.heading, { color: colors.text, marginTop: 12 }]}>
          {isAbout ? 'About Chatsapp' : 'Chatsapp Prototype Guide'}
        </Text>
        <Text style={[typography.body, { color: colors.textSecondary, marginTop: 8, textAlign: 'center', fontSize: 14 }]}>
          Chatsapp v1.0.0 is an academic React Native + Expo SDK 58 local messaging prototype.
        </Text>
      </View>

      <View
        style={[
          styles.helpDetails,
          { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.md },
        ]}
      >
        <Text style={[typography.label, { color: colors.text, marginBottom: 6 }]}>
          Local & Simulated Features
        </Text>
        <Text style={[typography.caption, { color: colors.textSecondary, lineHeight: 19 }]}>
          • Messages, groups, profile edits, and themes persist locally in AsyncStorage.{'\n'}
          • Directory contacts are fetched from JSONPlaceholder with offline cache fallback.{'\n'}
          • Camera capture and local notifications depend on device hardware/OS permissions; simulator camera capture is unsupported by iOS Simulator.{'\n'}
          • Temporary media URIs from the picker may expire across cold restarts on iOS/Android.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  card: {
    marginHorizontal: 16,
    marginBottom: 8,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  footnote: {
    marginHorizontal: 20,
    marginTop: 8,
    lineHeight: 18,
  },
  btnStack: {
    paddingHorizontal: 16,
    marginTop: 12,
    gap: 10,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
  },
  helpCard: {
    borderWidth: StyleSheet.hairlineWidth,
    padding: 22,
    alignItems: 'center',
    marginBottom: 14,
  },
  helpDetails: {
    borderWidth: StyleSheet.hairlineWidth,
    padding: 16,
  },
});
