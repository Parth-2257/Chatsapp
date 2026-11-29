import { Copy, Pin, PinOff, Reply, RotateCcw, Trash2 } from 'lucide-react-native';
import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../../context/ThemeContext';
import { ChatMessage } from '../../types/chat';

const QUICK_REACTIONS = ['👍', '❤️', '😂', '😮', '😢', '🙏'];

interface MessageActionModalProps {
  message: ChatMessage | null;
  onClose: () => void;
  onReply: (message: ChatMessage) => void;
  onToggleReaction: (message: ChatMessage, emoji: string) => void;
  onCopy: (message: ChatMessage) => void;
  onTogglePin: (message: ChatMessage) => void;
  onRetry: (message: ChatMessage) => void;
  onDelete: (message: ChatMessage) => void;
}

export function MessageActionModal({
  message,
  onClose,
  onReply,
  onToggleReaction,
  onCopy,
  onTogglePin,
  onRetry,
  onDelete,
}: MessageActionModalProps) {
  const { theme } = useTheme();
  const { colors, radius, typography } = theme;

  if (!message) return null;

  const actions = [
    {
      id: 'reply',
      label: 'Reply',
      icon: <Reply size={18} color={colors.text} />,
      onPress: () => onReply(message),
    },
    ...(message.status === 'failed'
      ? [
          {
            id: 'retry',
            label: 'Retry send',
            icon: <RotateCcw size={18} color={colors.text} />,
            onPress: () => onRetry(message),
          },
        ]
      : []),
    {
      id: 'copy',
      label: 'Copy text',
      icon: <Copy size={18} color={colors.text} />,
      onPress: () => onCopy(message),
    },
    {
      id: 'pin',
      label: message.isPinned ? 'Unpin message' : 'Pin message',
      icon: message.isPinned ? (
        <PinOff size={18} color={colors.text} />
      ) : (
        <Pin size={18} color={colors.text} />
      ),
      onPress: () => onTogglePin(message),
    },
    {
      id: 'delete',
      label: 'Delete message',
      icon: <Trash2 size={18} color={colors.danger} />,
      destructive: true,
      onPress: () => onDelete(message),
    },
  ];

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={[
            styles.sheet,
            {
              backgroundColor: colors.background,
              borderColor: colors.border,
              borderRadius: radius.lg,
            },
          ]}
          onPress={(e) => e.stopPropagation()}
        >
          <Text
            style={[typography.caption, styles.preview, { color: colors.textSecondary }]}
            numberOfLines={2}
          >
            {message.text}
          </Text>

          <View
            style={[
              styles.emojiBar,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.full,
              },
            ]}
          >
            {QUICK_REACTIONS.map((emoji) => {
              const selected = message.reactions.includes(emoji);
              return (
                <Pressable
                  key={emoji}
                  onPress={() => {
                    onToggleReaction(message, emoji);
                    onClose();
                  }}
                  style={({ pressed }) => [
                    styles.emojiBtn,
                    {
                      backgroundColor: selected ? colors.primarySoft : 'transparent',
                      borderColor: selected ? colors.primary : 'transparent',
                      borderWidth: selected ? 1 : 0,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                >
                  <Text style={styles.emojiText}>{emoji}</Text>
                </Pressable>
              );
            })}
          </View>

          <View
            style={[
              styles.actionsCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.md,
              },
            ]}
          >
            {actions.map((action, index) => (
              <Pressable
                key={action.id}
                onPress={() => {
                  onClose();
                  action.onPress();
                }}
                style={({ pressed }) => [
                  styles.actionRow,
                  index < actions.length - 1 && {
                    borderBottomWidth: StyleSheet.hairlineWidth,
                    borderBottomColor: colors.border,
                  },
                  { backgroundColor: pressed ? colors.surfaceElevated : 'transparent' },
                ]}
              >
                <View style={styles.actionIcon}>{action.icon}</View>
                <Text
                  style={[
                    typography.body,
                    {
                      color: action.destructive ? colors.danger : colors.text,
                      fontWeight: '500',
                      fontSize: 15,
                    },
                  ]}
                >
                  {action.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  sheet: {
    borderWidth: 1,
    padding: 16,
  },
  preview: {
    marginBottom: 12,
    textAlign: 'center',
  },
  emojiBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 6,
    marginBottom: 12,
  },
  emojiBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiText: {
    fontSize: 20,
  },
  actionsCard: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    paddingHorizontal: 14,
  },
  actionIcon: {
    marginRight: 12,
  },
});
