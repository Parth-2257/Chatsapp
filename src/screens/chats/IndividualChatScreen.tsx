import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as Clipboard from 'expo-clipboard';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUp,
  ChevronRight,
  Info,
  MessageCircle,
  MoreVertical,
  Paperclip,
  Phone,
  Pin,
  PinOff,
  Smile,
  X,
} from 'lucide-react-native';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MessageActionModal } from '../../components/chat/MessageActionModal';
import { MessageBubble } from '../../components/chat/MessageBubble';
import { Avatar } from '../../components/common/Avatar';
import { EmptyState } from '../../components/common/EmptyState';
import { OverflowMenu, OverflowMenuItem } from '../../components/common/OverflowMenu';
import { useChat } from '../../context/ChatContext';
import { useTheme } from '../../context/ThemeContext';
import { useUser } from '../../context/UserContext';
import { RootStackParamList } from '../../navigation/types';
import { setActiveNotificationConversation } from '../../services/notificationService';
import { ChatMessage, ReplyReference } from '../../types/chat';
import { captureCameraImage, pickGalleryImage } from '../../utils/imagePicker';

const EMOJI_PICKER_LIST = [
  '😀', '😂', '🥹', '😍', '🤔', '🙌', '👍', '👏',
  '❤️', '🔥', '✨', '🎉', '🙏', '💯', '😎', '😴',
  '😮', '😢', '😡', '🤝', '✅', '⚡', '📌', '💬',
];

type Props = NativeStackScreenProps<RootStackParamList, 'IndividualChat'>;

export function IndividualChatScreen({ navigation, route }: Props) {
  const { conversationId } = route.params;
  const { theme } = useTheme();
  const { colors, spacing, radius, typography } = theme;
  const insets = useSafeAreaInsets();

  const { settings } = useUser();
  const {
    getConversation,
    getMessages,
    setActiveConversationId,
    markConversationRead,
    sendMessage,
    retryMessage,
    toggleReaction,
    removeReaction,
    togglePinMessage,
    deleteMessage,
  } = useChat();

  const conversation = getConversation(conversationId);
  const messages = getMessages(conversationId);

  const [draft, setDraft] = useState('');
  const [pendingImageUri, setPendingImageUri] = useState<string | null>(null);
  const [replyingTo, setReplyingTo] = useState<ReplyReference | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [pinnedModalOpen, setPinnedModalOpen] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<ChatMessage | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  const flatListRef = useRef<FlatList<ChatMessage>>(null);
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const prevCountRef = useRef(messages.length);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSub = Keyboard.addListener(showEvent, () => {
      setKeyboardVisible(true);
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 80);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => setKeyboardVisible(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      setActiveConversationId(conversationId);
      setActiveNotificationConversation(conversationId, settings.suppressActiveChatNotification);
      return () => {
        setActiveConversationId(null);
        setActiveNotificationConversation(null, settings.suppressActiveChatNotification);
      };
    }, [conversationId, setActiveConversationId, settings.suppressActiveChatNotification])
  );

  useEffect(() => {
    markConversationRead(conversationId);
  }, [conversationId, markConversationRead]);

  useEffect(() => {
    if (messages.length > prevCountRef.current) {
      flatListRef.current?.scrollToEnd({ animated: true });
    }
    prevCountRef.current = messages.length;
  }, [messages.length]);

  useEffect(() => {
    if (!feedbackBanner) return;
    const t = setTimeout(() => setFeedbackBanner(null), 1800);
    return () => clearTimeout(t);
  }, [feedbackBanner]);

  const pinnedMessages = useMemo(
    () => messages.filter((m) => Boolean(m.isPinned)),
    [messages]
  );

  const canSend = draft.trim().length > 0 || pendingImageUri !== null;

  const handleSend = () => {
    if (!canSend) return;
    sendMessage(conversationId, draft, replyingTo, simulateFailure, pendingImageUri);
    setDraft('');
    setPendingImageUri(null);
    setReplyingTo(null);
    setShowEmojiPicker(false);
  };

  const handleReply = (msg: ChatMessage) => {
    setReplyingTo({
      messageId: msg.id,
      senderName: msg.direction === 'outgoing' ? 'You' : conversation?.contactName ?? 'Contact',
      text: msg.text || (msg.imageUri ? 'Photo attachment' : ''),
    });
    setTimeout(() => inputRef.current?.focus(), 80);
  };

  const handleCopy = async (msg: ChatMessage) => {
    await Clipboard.setStringAsync(msg.text || 'Photo attachment');
    setFeedbackBanner('Copied to clipboard');
  };

  const handleCallPress = () => {
    Alert.alert(
      'Prototype Action',
      `Voice calling with ${conversation?.contactName ?? 'this contact'} is a UI placeholder in this local prototype.`
    );
  };

  const handleAttachmentPress = () => {
    Alert.alert('Attach Image', 'Choose an image source', [
      {
        text: 'Photo Library',
        onPress: async () => {
          const uri = await pickGalleryImage();
          if (uri) setPendingImageUri(uri);
        },
      },
      {
        text: 'Camera',
        onPress: async () => {
          const uri = await captureCameraImage();
          if (uri) setPendingImageUri(uri);
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const menuItems: OverflowMenuItem[] = [
    {
      id: 'pinned',
      label: `Pinned messages (${pinnedMessages.length})`,
      icon: <Pin size={18} color={colors.text} />,
      onPress: () => setPinnedModalOpen(true),
    },
    {
      id: 'simulate-fail',
      label: simulateFailure ? 'Disable failed send' : 'Simulate failed send',
      icon: <AlertTriangle size={18} color={simulateFailure ? colors.danger : colors.text} />,
      onPress: () => setSimulateFailure((prev) => !prev),
    },
    {
      id: 'contact-info',
      label: 'Contact details',
      icon: <Info size={18} color={colors.text} />,
      onPress: () =>
        Alert.alert(
          conversation?.contactName ?? 'Contact',
          conversation?.lastSeen ?? 'Local prototype contact'
        ),
    },
  ];

  if (!conversation) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
        <EmptyState
          icon={<MessageCircle size={28} color={colors.primary} />}
          title="Conversation unavailable"
          description="Select a conversation from the Chats list."
          actionLabel="Back to Chats"
          onAction={() => navigation.goBack()}
        />
      </View>
    );
  }

  const latestPinned = pinnedMessages[pinnedMessages.length - 1];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + 8,
            backgroundColor: colors.surface,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Pressable
          accessibilityLabel="Back to chats"
          onPress={() => navigation.goBack()}
          hitSlop={8}
          style={({ pressed }) => [
            styles.headerIconBtn,
            { backgroundColor: pressed ? colors.surfaceElevated : 'transparent' },
          ]}
        >
          <ArrowLeft size={22} color={colors.text} />
        </Pressable>

        <Avatar
          initials={conversation.initials}
          color={conversation.avatarColor}
          size={38}
          isOnline={conversation.isOnline}
        />

        <View style={styles.headerMeta}>
          <Text style={[typography.label, { color: colors.text }]} numberOfLines={1}>
            {conversation.contactName}
          </Text>
          <Text style={[styles.statusText, { color: colors.textSecondary }]} numberOfLines={1}>
            {conversation.lastSeen ?? (conversation.isOnline ? 'Online' : 'Offline')}
          </Text>
        </View>

        <Pressable
          accessibilityLabel="Voice call prototype"
          onPress={handleCallPress}
          style={({ pressed }) => [
            styles.headerIconBtn,
            { backgroundColor: pressed ? colors.surfaceElevated : 'transparent' },
          ]}
        >
          <Phone size={19} color={colors.text} />
        </Pressable>

        <Pressable
          accessibilityLabel="Chat options"
          onPress={() => setMenuOpen(true)}
          style={({ pressed }) => [
            styles.headerIconBtn,
            { backgroundColor: pressed ? colors.surfaceElevated : 'transparent' },
          ]}
        >
          <MoreVertical size={20} color={colors.text} />
        </Pressable>
      </View>

      {latestPinned ? (
        <Pressable
          onPress={() => setPinnedModalOpen(true)}
          style={({ pressed }) => [
            styles.pinnedBanner,
            {
              backgroundColor: pressed ? colors.surfaceElevated : colors.surface,
              borderBottomColor: colors.border,
            },
          ]}
        >
          <Pin size={15} color={colors.primary} />
          <View style={styles.pinnedBannerText}>
            <Text style={[styles.pinnedLabel, { color: colors.text }]}>
              Pinned{pinnedMessages.length > 1 ? ` (${pinnedMessages.length})` : ''}
            </Text>
            <Text style={[styles.pinnedPreview, { color: colors.textSecondary }]} numberOfLines={1}>
              {latestPinned.text}
            </Text>
          </View>
          <ChevronRight size={16} color={colors.textMuted} />
        </Pressable>
      ) : null}

      {feedbackBanner ? (
        <View style={[styles.toast, { backgroundColor: colors.primary }]}>
          <Text style={[styles.toastText, { color: colors.primaryText }]}>{feedbackBanner}</Text>
        </View>
      ) : null}

      <KeyboardAvoidingView
        style={styles.flex}
        behavior="padding"
        keyboardVerticalOffset={0}
      >
        <FlatList
          ref={flatListRef}
          style={styles.flex}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <MessageBubble
              message={item}
              onLongPress={setSelectedMessage}
              onRetry={(msg) => retryMessage(conversationId, msg.id, simulateFailure)}
              onRemoveReaction={(msg, emoji) => removeReaction(conversationId, msg.id, emoji)}
            />
          )}
          contentContainerStyle={[
            styles.listContent,
            messages.length === 0 && styles.emptyListContent,
          ]}
          keyboardShouldPersistTaps="handled"
          onLayout={() => flatListRef.current?.scrollToEnd({ animated: false })}
          ListEmptyComponent={
            <EmptyState
              icon={<MessageCircle size={28} color={colors.primary} />}
              title="No messages yet"
              description={`Send a message to ${conversation.contactName} to start this local thread.`}
            />
          }
        />

        {simulateFailure ? (
          <Pressable
            onPress={() => setSimulateFailure(false)}
            style={[
              styles.testFailBanner,
              { backgroundColor: colors.dangerSoft, borderTopColor: colors.border },
            ]}
          >
            <AlertTriangle size={14} color={colors.danger} />
            <Text style={[styles.testFailText, { color: colors.danger }]}>
              Failure test mode active (tap to disable)
            </Text>
          </Pressable>
        ) : null}

        {pendingImageUri ? (
          <View
            style={[
              styles.imagePreviewBar,
              { backgroundColor: colors.surface, borderTopColor: colors.border },
            ]}
          >
            <Image
              source={{ uri: pendingImageUri }}
              style={[styles.imagePreviewThumb, { borderRadius: radius.sm }]}
            />
            <View style={styles.replyPreviewMeta}>
              <Text style={[styles.replyPreviewAuthor, { color: colors.text }]}>
                Image ready to send
              </Text>
              <Text style={[styles.replyPreviewText, { color: colors.textSecondary }]}>
                Temporary local URI (prototype attachment)
              </Text>
            </View>
            <Pressable
              accessibilityLabel="Remove selected image"
              onPress={() => setPendingImageUri(null)}
              hitSlop={8}
            >
              <X size={18} color={colors.textSecondary} />
            </Pressable>
          </View>
        ) : null}

        {replyingTo ? (
          <View
            style={[
              styles.replyPreviewBar,
              {
                backgroundColor: colors.surface,
                borderTopColor: colors.border,
              },
            ]}
          >
            <View style={[styles.replyAccent, { backgroundColor: colors.primary }]} />
            <View style={styles.replyPreviewMeta}>
              <Text style={[styles.replyPreviewAuthor, { color: colors.text }]}>
                Replying to {replyingTo.senderName}
              </Text>
              <Text
                style={[styles.replyPreviewText, { color: colors.textSecondary }]}
                numberOfLines={1}
              >
                {replyingTo.text}
              </Text>
            </View>
            <Pressable
              accessibilityLabel="Cancel reply"
              onPress={() => setReplyingTo(null)}
              hitSlop={8}
            >
              <X size={18} color={colors.textSecondary} />
            </Pressable>
          </View>
        ) : null}

        {showEmojiPicker ? (
          <View
            style={[
              styles.emojiPanel,
              { backgroundColor: colors.surface, borderTopColor: colors.border },
            ]}
          >
            {EMOJI_PICKER_LIST.map((emoji) => (
              <Pressable
                key={emoji}
                onPress={() => setDraft((prev) => prev + emoji)}
                style={({ pressed }) => [
                  styles.emojiCell,
                  {
                    backgroundColor: pressed ? colors.surfaceElevated : 'transparent',
                    borderRadius: radius.sm,
                  },
                ]}
              >
                <Text style={styles.emojiChar}>{emoji}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        <View
          style={[
            styles.composer,
            {
              backgroundColor: colors.surface,
              borderTopColor: colors.border,
              paddingBottom: keyboardVisible ? 10 : Math.max(insets.bottom, 10),
              paddingHorizontal: spacing.sm + 4,
            },
          ]}
        >
          <Pressable
            accessibilityLabel="Add attachment"
            onPress={handleAttachmentPress}
            style={({ pressed }) => [
              styles.composerIconBtn,
              { backgroundColor: pressed ? colors.surfaceElevated : 'transparent' },
            ]}
          >
            <Paperclip size={20} color={colors.textSecondary} />
          </Pressable>

          <Pressable
            accessibilityLabel="Toggle emoji picker"
            onPress={() => setShowEmojiPicker((prev) => !prev)}
            style={({ pressed }) => [
              styles.composerIconBtn,
              {
                backgroundColor: showEmojiPicker
                  ? colors.surfaceElevated
                  : pressed
                  ? colors.surfaceElevated
                  : 'transparent',
              },
            ]}
          >
            <Smile size={20} color={showEmojiPicker ? colors.primary : colors.textSecondary} />
          </Pressable>

          <TextInput
            ref={inputRef}
            value={draft}
            onChangeText={setDraft}
            placeholder="Message..."
            placeholderTextColor={colors.textMuted}
            multiline={!settings.enterToSend}
            returnKeyType={settings.enterToSend ? 'send' : 'default'}
            onSubmitEditing={settings.enterToSend ? handleSend : undefined}
            maxLength={1000}
            style={[
              styles.input,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
                color: colors.text,
                borderRadius: radius.lg,
              },
            ]}
          />

          <Pressable
            accessibilityLabel="Send message"
            onPress={handleSend}
            disabled={!canSend}
            style={({ pressed }) => [
              styles.sendBtn,
              {
                backgroundColor: canSend ? colors.primary : colors.surfaceElevated,
                opacity: pressed && canSend ? 0.85 : 1,
              },
            ]}
          >
            <ArrowUp
              size={19}
              color={canSend ? colors.primaryText : colors.textMuted}
              strokeWidth={2.4}
            />
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      <OverflowMenu visible={menuOpen} items={menuItems} onClose={() => setMenuOpen(false)} />

      <MessageActionModal
        message={selectedMessage}
        onClose={() => setSelectedMessage(null)}
        onReply={handleReply}
        onToggleReaction={(msg, emoji) => toggleReaction(conversationId, msg.id, emoji)}
        onCopy={handleCopy}
        onTogglePin={(msg) => togglePinMessage(conversationId, msg.id)}
        onRetry={(msg) => retryMessage(conversationId, msg.id, simulateFailure)}
        onDelete={(msg) => deleteMessage(conversationId, msg.id)}
      />

      <Modal
        visible={pinnedModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setPinnedModalOpen(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setPinnedModalOpen(false)}>
          <Pressable
            style={[
              styles.pinnedModal,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
                borderRadius: radius.lg,
              },
            ]}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={[styles.pinnedModalHeader, { borderBottomColor: colors.border }]}>
              <Text style={[typography.heading, { color: colors.text, fontSize: 18 }]}>
                Pinned Messages ({pinnedMessages.length})
              </Text>
              <Pressable onPress={() => setPinnedModalOpen(false)} hitSlop={8}>
                <X size={20} color={colors.textSecondary} />
              </Pressable>
            </View>

            <ScrollView style={styles.pinnedScroll}>
              {pinnedMessages.length === 0 ? (
                <Text style={[typography.body, styles.emptyPinnedText, { color: colors.textSecondary }]}>
                  No pinned messages in this conversation. Long press any message to pin it.
                </Text>
              ) : (
                pinnedMessages.map((msg) => (
                  <View
                    key={msg.id}
                    style={[
                      styles.pinnedItem,
                      {
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                        borderRadius: radius.md,
                      },
                    ]}
                  >
                    <View style={styles.pinnedItemBody}>
                      <Text style={[typography.caption, { color: colors.textSecondary }]}>
                        {msg.direction === 'outgoing' ? 'You' : conversation.contactName} ·{' '}
                        {msg.timestamp}
                      </Text>
                      <Text style={[typography.body, { color: colors.text, marginTop: 4, fontSize: 14 }]}>
                        {msg.text}
                      </Text>
                    </View>
                    <Pressable
                      accessibilityLabel="Unpin message"
                      onPress={() => togglePinMessage(conversationId, msg.id)}
                      hitSlop={8}
                      style={[styles.unpinBtn, { backgroundColor: colors.surfaceElevated }]}
                    >
                      <PinOff size={16} color={colors.text} />
                    </Pressable>
                  </View>
                ))
              )}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingBottom: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerMeta: {
    flex: 1,
    marginLeft: 10,
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    marginTop: 1,
  },
  pinnedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  pinnedBannerText: {
    flex: 1,
    marginHorizontal: 10,
  },
  pinnedLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  pinnedPreview: {
    fontSize: 12,
    marginTop: 1,
  },
  toast: {
    alignSelf: 'center',
    marginTop: 8,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
  },
  toastText: {
    fontSize: 12,
    fontWeight: '600',
  },
  listContent: {
    paddingVertical: 12,
  },
  emptyListContent: {
    flexGrow: 1,
  },
  testFailBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 6,
  },
  testFailText: {
    fontSize: 12,
    fontWeight: '600',
  },
  replyPreviewBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  imagePreviewBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  imagePreviewThumb: {
    width: 46,
    height: 46,
  },
  replyAccent: {
    width: 3,
    height: 32,
    borderRadius: 2,
    marginRight: 10,
  },
  replyPreviewMeta: {
    flex: 1,
    marginRight: 8,
  },
  replyPreviewAuthor: {
    fontSize: 12,
    fontWeight: '700',
  },
  replyPreviewText: {
    fontSize: 12,
    marginTop: 1,
  },
  emojiPanel: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  emojiCell: {
    width: '12.5%',
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiChar: {
    fontSize: 21,
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 6,
  },
  composerIconBtn: {
    width: 36,
    height: 38,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    minHeight: 38,
    maxHeight: 110,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingTop: 9,
    paddingBottom: 9,
    fontSize: 15,
  },
  sendBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  pinnedModal: {
    borderWidth: 1,
    maxHeight: '70%',
    overflow: 'hidden',
  },
  pinnedModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  pinnedScroll: {
    padding: 14,
  },
  emptyPinnedText: {
    textAlign: 'center',
    paddingVertical: 24,
  },
  pinnedItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    padding: 12,
    marginBottom: 10,
  },
  pinnedItemBody: {
    flex: 1,
    marginRight: 10,
  },
  unpinBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
