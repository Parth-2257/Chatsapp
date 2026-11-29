import { Pin, VolumeX } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../../context/ThemeContext';
import { Conversation } from '../../types/chat';
import { Avatar } from '../common/Avatar';

interface ConversationItemProps {
  conversation: Conversation;
  onPress: (conversation: Conversation) => void;
}

export function ConversationItem({ conversation, onPress }: ConversationItemProps) {
  const { theme } = useTheme();
  const { colors, spacing, radius } = theme;
  const hasUnread = conversation.unreadCount > 0;

  return (
    <Pressable
      onPress={() => onPress(conversation)}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: pressed ? colors.surfaceElevated : colors.surface,
          borderColor: colors.border,
          borderRadius: radius.md,
          marginHorizontal: spacing.md,
          marginVertical: 4,
          paddingHorizontal: 14,
          paddingVertical: 12,
        },
      ]}
    >
      <Avatar
        initials={conversation.initials}
        color={conversation.avatarColor}
        uri={conversation.avatarUri}
        shape={conversation.type === 'group' ? 'rounded' : 'circle'}
        size={50}
        isOnline={conversation.isOnline}
      />

      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
            {conversation.contactName}
          </Text>
          <Text
            style={[
              styles.time,
              { color: hasUnread ? colors.primary : colors.textMuted },
            ]}
          >
            {conversation.timestamp}
          </Text>
        </View>

        <View style={styles.bottomRow}>
          <Text
            style={[
              styles.preview,
              {
                color: hasUnread ? colors.text : colors.textSecondary,
                fontWeight: hasUnread ? '500' : '400',
              },
            ]}
            numberOfLines={1}
          >
            {conversation.lastMessage}
          </Text>

          <View style={styles.badges}>
            {conversation.isMuted ? (
              <VolumeX size={15} color={colors.textMuted} style={styles.metaIcon} />
            ) : null}
            {conversation.isPinned ? (
              <Pin size={14} color={colors.textMuted} style={styles.metaIcon} />
            ) : null}
            {hasUnread ? (
              <View style={[styles.unreadBadge, { backgroundColor: colors.primary }]}>
                <Text style={[styles.unreadText, { color: colors.primaryText }]}>
                  {conversation.unreadCount}
                </Text>
              </View>
            ) : null}
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
  content: {
    flex: 1,
    marginLeft: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
    marginRight: 8,
  },
  time: {
    fontSize: 12,
    fontWeight: '600',
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  preview: {
    fontSize: 14,
    flex: 1,
    marginRight: 8,
  },
  badges: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaIcon: {
    marginLeft: 6,
  },
  unreadBadge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 6,
  },
  unreadText: {
    fontSize: 11,
    fontWeight: '700',
  },
});
