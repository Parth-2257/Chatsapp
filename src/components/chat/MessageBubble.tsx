import { AlertCircle, Check, Clock, ImageOff, Pin, RotateCcw } from 'lucide-react-native';
import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../../context/ThemeContext';
import { ChatMessage } from '../../types/chat';

interface MessageBubbleProps {
  message: ChatMessage;
  onLongPress: (message: ChatMessage) => void;
  onRetry: (message: ChatMessage) => void;
  onRemoveReaction: (message: ChatMessage, emoji: string) => void;
}

export function MessageBubble({
  message,
  onLongPress,
  onRetry,
  onRemoveReaction,
}: MessageBubbleProps) {
  const { theme } = useTheme();
  const { colors, radius } = theme;
  const [imageFailed, setImageFailed] = useState(false);

  const isOutgoing = message.direction === 'outgoing';
  const isFailed = isOutgoing && message.status === 'failed';

  const bubbleBg = isOutgoing ? colors.outgoingBubble : colors.incomingBubble;
  const textColor = isOutgoing ? colors.outgoingText : colors.incomingText;
  const metaColor = isOutgoing ? colors.outgoingMeta : colors.incomingMeta;

  return (
    <View style={[styles.wrapper, isOutgoing ? styles.alignRight : styles.alignLeft]}>
      <Pressable
        onLongPress={() => onLongPress(message)}
        delayLongPress={260}
        style={({ pressed }) => [
          styles.bubble,
          {
            backgroundColor: bubbleBg,
            borderColor: isFailed ? colors.danger : isOutgoing ? bubbleBg : colors.border,
            borderWidth: isFailed ? 1.5 : isOutgoing ? 0 : StyleSheet.hairlineWidth,
            borderRadius: radius.lg,
            borderBottomRightRadius: isOutgoing ? 4 : radius.lg,
            borderBottomLeftRadius: isOutgoing ? radius.lg : 4,
            opacity: pressed ? 0.88 : 1,
          },
        ]}
      >
        {!isOutgoing && message.senderName ? (
          <Text style={[styles.senderName, { color: textColor }]} numberOfLines={1}>
            {message.senderName}
          </Text>
        ) : null}

        {message.replyTo ? (
          <View
            style={[
              styles.replyBox,
              {
                borderLeftColor: isOutgoing ? colors.outgoingMeta : colors.primary,
                backgroundColor: isOutgoing
                  ? 'rgba(128, 128, 128, 0.2)'
                  : colors.surfaceElevated,
                borderRadius: radius.sm,
              },
            ]}
          >
            <Text
              style={[styles.replySender, { color: isOutgoing ? textColor : colors.primary }]}
              numberOfLines={1}
            >
              {message.replyTo.senderName}
            </Text>
            <Text style={[styles.replyText, { color: metaColor }]} numberOfLines={2}>
              {message.replyTo.text}
            </Text>
          </View>
        ) : null}

        {message.imageUri ? (
          <View style={styles.mediaWrap}>
            {imageFailed ? (
              <View
                style={[
                  styles.mediaFallback,
                  {
                    backgroundColor: isOutgoing
                      ? 'rgba(128, 128, 128, 0.2)'
                      : colors.surfaceElevated,
                    borderRadius: radius.md,
                  },
                ]}
              >
                <ImageOff size={20} color={metaColor} />
                <Text style={[styles.mediaFallbackText, { color: metaColor }]}>
                  Temporary local photo unavailable
                </Text>
              </View>
            ) : (
              <Image
                source={{ uri: message.imageUri }}
                style={[styles.mediaImage, { borderRadius: radius.md }]}
                resizeMode="cover"
                onError={() => setImageFailed(true)}
              />
            )}
            {message.isTemporaryMedia && !imageFailed ? (
              <Text style={[styles.mediaTag, { color: metaColor }]}>
                Temporary local photo
              </Text>
            ) : null}
          </View>
        ) : null}

        {message.text ? <Text style={[styles.body, { color: textColor }]}>{message.text}</Text> : null}

        <View style={styles.metaRow}>
          {message.isPinned ? (
            <View style={styles.pinBadge}>
              <Pin size={10} color={metaColor} />
              <Text style={[styles.metaText, { color: metaColor, marginLeft: 3 }]}>Pinned</Text>
            </View>
          ) : null}

          <Text style={[styles.metaText, { color: metaColor }]}>{message.timestamp}</Text>

          {isOutgoing ? (
            <View style={styles.statusIcon}>
              {message.status === 'sending' ? (
                <Clock size={12} color={metaColor} />
              ) : message.status === 'failed' ? (
                <AlertCircle size={13} color={colors.danger} />
              ) : (
                <Check size={13} color={metaColor} />
              )}
            </View>
          ) : null}
        </View>
      </Pressable>

      {message.reactions.length > 0 ? (
        <View style={[styles.reactionsRow, isOutgoing ? styles.alignRight : styles.alignLeft]}>
          {message.reactions.map((emoji) => (
            <Pressable
              key={emoji}
              onPress={() => onRemoveReaction(message, emoji)}
              accessibilityLabel={`Remove ${emoji} reaction`}
              style={({ pressed }) => [
                styles.reactionPill,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              <Text style={styles.reactionEmoji}>{emoji}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      {isFailed ? (
        <Pressable
          onPress={() => onRetry(message)}
          style={({ pressed }) => [
            styles.retryRow,
            {
              backgroundColor: colors.dangerSoft,
              borderRadius: radius.full,
              opacity: pressed ? 0.75 : 1,
            },
          ]}
        >
          <RotateCcw size={12} color={colors.danger} />
          <Text style={[styles.retryText, { color: colors.danger }]}>
            Not delivered · Tap to retry
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginVertical: 4,
    paddingHorizontal: 14,
  },
  alignLeft: {
    alignItems: 'flex-start',
  },
  alignRight: {
    alignItems: 'flex-end',
  },
  bubble: {
    maxWidth: '78%',
    paddingHorizontal: 13,
    paddingVertical: 9,
  },
  replyBox: {
    borderLeftWidth: 3,
    paddingHorizontal: 9,
    paddingVertical: 6,
    marginBottom: 6,
  },
  replySender: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 1,
  },
  replyText: {
    fontSize: 12,
    lineHeight: 16,
  },
  senderName: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 3,
  },
  mediaWrap: {
    marginBottom: 6,
  },
  mediaImage: {
    width: 210,
    height: 160,
  },
  mediaTag: {
    fontSize: 10,
    marginTop: 3,
  },
  mediaFallback: {
    width: 210,
    height: 96,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
    gap: 6,
  },
  mediaFallbackText: {
    fontSize: 11,
    textAlign: 'center',
  },
  body: {
    fontSize: 15,
    lineHeight: 21,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: 5,
    gap: 5,
  },
  pinBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 4,
  },
  metaText: {
    fontSize: 11,
    fontWeight: '500',
  },
  statusIcon: {
    marginLeft: 2,
  },
  reactionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginTop: 4,
  },
  reactionPill: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  reactionEmoji: {
    fontSize: 13,
  },
  retryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginTop: 5,
    gap: 5,
  },
  retryText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
