import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Bell,
  Database,
  HelpCircle,
  KeyRound,
  Lock,
  Megaphone,
  MessageCircle,
  MessageSquare,
  MessageSquarePlus,
  Pencil,
  Plus,
  Star,
  Users,
} from 'lucide-react-native';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Avatar } from '../../components/common/Avatar';
import { useTheme } from '../../context/ThemeContext';
import { RootStackParamList } from '../../navigation/types';

type PlaceholderRouteName = Exclude<keyof RootStackParamList, 'Welcome' | 'MainTabs' | 'Profile'>;

interface RouteMeta {
  title: string;
  description: string;
  phase: string;
  renderIcon: (color: string) => React.ReactNode;
}

const ROUTE_META: Record<PlaceholderRouteName, RouteMeta> = {
  IndividualChat: {
    title: 'Individual Chat',
    description: 'Message thread view, composer, and attachments will be built in Phase 2.',
    phase: 'Phase 2',
    renderIcon: (c) => <MessageCircle size={30} color={c} />,
  },
  NewChat: {
    title: 'New Chat',
    description: 'Select a contact to start a local conversation in Phase 2.',
    phase: 'Phase 2',
    renderIcon: (c) => <MessageSquarePlus size={30} color={c} />,
  },
  NewGroup: {
    title: 'New Group',
    description: 'Multi-contact group creation flow will be implemented in Phase 2.',
    phase: 'Phase 2',
    renderIcon: (c) => <Users size={30} color={c} />,
  },
  NewBroadcast: {
    title: 'New Broadcast',
    description: 'Local broadcast list creation will be implemented in a future phase.',
    phase: 'Phase 2',
    renderIcon: (c) => <Megaphone size={30} color={c} />,
  },
  StarredMessages: {
    title: 'Starred Messages',
    description: 'Bookmarked messages across your conversations will appear here.',
    phase: 'Phase 2',
    renderIcon: (c) => <Star size={30} color={c} />,
  },
  CommunityDetails: {
    title: 'Community Details',
    description: 'Full community channels and member management arrive in upcoming phases.',
    phase: 'Phase 2',
    renderIcon: (c) => <Users size={30} color={c} />,
  },
  NewCommunity: {
    title: 'New Community',
    description: 'Create and organize topic groups under one Chatsapp community.',
    phase: 'Phase 2',
    renderIcon: (c) => <Plus size={30} color={c} />,
  },
  EditProfile: {
    title: 'Edit Profile',
    description: 'Profile editing and avatar selection with Expo Image Picker arrive later.',
    phase: 'Phase 3',
    renderIcon: (c) => <Pencil size={30} color={c} />,
  },
  AccountSettings: {
    title: 'Account Information',
    description: 'Local demo account details and security options live here.',
    phase: 'Phase 3',
    renderIcon: (c) => <KeyRound size={30} color={c} />,
  },
  PrivacySettings: {
    title: 'Privacy',
    description: 'Configure last seen, read receipts, and blocked contacts in later phases.',
    phase: 'Phase 3',
    renderIcon: (c) => <Lock size={30} color={c} />,
  },
  ChatSettings: {
    title: 'Chat Preferences',
    description: 'Font scaling, chat wallpaper, and enter-to-send preferences.',
    phase: 'Phase 3',
    renderIcon: (c) => <MessageSquare size={30} color={c} />,
  },
  NotificationSettings: {
    title: 'Notification Preferences',
    description: 'Local Expo Notifications toggles and alert tones.',
    phase: 'Phase 3',
    renderIcon: (c) => <Bell size={30} color={c} />,
  },
  StorageSettings: {
    title: 'Storage & Data',
    description: 'Inspect AsyncStorage usage and media cache controls.',
    phase: 'Phase 3',
    renderIcon: (c) => <Database size={30} color={c} />,
  },
  HelpScreen: {
    title: 'Help & About Chatsapp',
    description: 'Chatsapp v1.0.0 — academic React Native & Expo prototype.',
    phase: 'Phase 1',
    renderIcon: (c) => <HelpCircle size={30} color={c} />,
  },
};

export function FeaturePlaceholderScreen({
  route,
}: NativeStackScreenProps<RootStackParamList>) {
  const { theme } = useTheme();
  const { colors, spacing, radius, typography } = theme;
  const meta = ROUTE_META[route.name as PlaceholderRouteName];

  const conversation =
    route.name === 'IndividualChat'
      ? (route.params as RootStackParamList['IndividualChat']).conversation
      : undefined;
  const community =
    route.name === 'CommunityDetails'
      ? (route.params as RootStackParamList['CommunityDetails']).community
      : undefined;
  const helpSection =
    route.name === 'HelpScreen'
      ? (route.params as RootStackParamList['HelpScreen'])?.initialSection
      : undefined;

  const heading =
    conversation?.contactName ??
    community?.name ??
    (helpSection === 'about' ? 'About Chatsapp' : meta.title);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { padding: spacing.lg }]}
    >
      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderRadius: radius.lg,
            padding: spacing.lg,
          },
        ]}
      >
        <View style={styles.center}>
          {conversation ? (
            <Avatar
              initials={conversation.initials}
              color={conversation.avatarColor}
              size={64}
              isOnline={conversation.isOnline}
            />
          ) : community ? (
            <Avatar
              initials={community.initials}
              color={community.avatarColor}
              size={64}
              shape="rounded"
            />
          ) : (
            <View
              style={[
                styles.iconBadge,
                { backgroundColor: colors.primarySoft, borderRadius: radius.full },
              ]}
            >
              {meta.renderIcon(colors.primary)}
            </View>
          )}

          <View
            style={[
              styles.phaseBadge,
              { backgroundColor: colors.primarySoft, borderRadius: radius.full, marginTop: spacing.md },
            ]}
          >
            <Text style={[styles.phaseText, { color: colors.primary }]}>{meta.phase}</Text>
          </View>

          <Text style={[typography.heading, { color: colors.text, marginTop: spacing.sm, textAlign: 'center' }]}>
            {heading}
          </Text>

          <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.xs, textAlign: 'center' }]}>
            {meta.description}
          </Text>
        </View>

        {conversation ? (
          <View style={[styles.detailBox, { backgroundColor: colors.surfaceElevated, borderRadius: radius.md, marginTop: spacing.md }]}>
            <Text style={[typography.caption, { color: colors.textMuted }]}>Last message preview</Text>
            <Text style={[typography.body, { color: colors.text, marginTop: 4, fontSize: 14 }]}>
              {conversation.lastMessage}
            </Text>
            <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 6 }]}>
              {conversation.timestamp} · Unread: {conversation.unreadCount}
            </Text>
          </View>
        ) : null}

        {community ? (
          <View style={[styles.detailBox, { backgroundColor: colors.surfaceElevated, borderRadius: radius.md, marginTop: spacing.md }]}>
            <Text style={[typography.caption, { color: colors.primary, fontWeight: '600' }]}>
              {community.memberCount} members · {community.groups.length} associated groups
            </Text>
            <Text style={[typography.body, { color: colors.text, marginTop: 4, fontSize: 14 }]}>
              {community.description}
            </Text>
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  card: {
    borderWidth: StyleSheet.hairlineWidth,
  },
  center: {
    alignItems: 'center',
  },
  iconBadge: {
    width: 68,
    height: 68,
    alignItems: 'center',
    justifyContent: 'center',
  },
  phaseBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  phaseText: {
    fontSize: 12,
    fontWeight: '700',
  },
  detailBox: {
    padding: 14,
  },
});
