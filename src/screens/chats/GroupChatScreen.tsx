import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as Clipboard from 'expo-clipboard';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUp,
  Bell,
  BellOff,
  ChevronRight,
  Eraser,
  Info,
  LogOut,
  MessageCircle,
  MoreVertical,
  Paperclip,
  Pin,
  PinOff,
  Search,
  Smile,
  UserPlus,
  Users,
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
import { MOCK_CONTACTS } from '../../data/mockData';
import { RootStackParamList } from '../../navigation/types';
import { setActiveNotificationConversation } from '../../services/notificationService';
import { ChatMessage, ReplyReference } from '../../types/chat';
import { captureCameraImage, pickGalleryImage } from '../../utils/imagePicker';

const EMOJI_PICKER_LIST = [
  '😀', '😂', '🥹', '😍', '🤔', '🙌', '👍', '👏',
  '❤️', '🔥', '✨', '🎉', '🙏', '💯', '😎', '😴',
  '😮', '😢', '😡', '🤝', '✅', '⚡', '📌', '💬',
];

type Props = NativeStackScreenProps<RootStackParamList, 'GroupChat'>;

export function GroupChatScreen({ navigation, route }: Props) {
  const { groupId } = route.params;
  const { theme } = useTheme();
  const { colors, spacing, radius, typography } = theme;
  const insets = useSafeAreaInsets();

  const { profile, settings } = useUser();
  const {
    getGroup,
    getMessages,
    setActiveConversationId,
    markConversationRead,
    sendMessage,
    retryMessage,
    toggleReaction,
    removeReaction,
    togglePinMessage,
    deleteMessage,
    toggleGroupMute,
    clearGroupChat,
    leaveGroup,
    simulateGroupIncomingMessage,
  } = useChat();

  const group = getGroup(groupId);
  const messages = getMessages(groupId);

  const [draft, setDraft] = useState('');
  const [pendingImageUri, setPendingImageUri] = useState<string | null>(null);
  const [replyingTo, setReplyingTo] = useState<ReplyReference | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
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
      if (!searchOpen) {
        setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 80);
      }
    });
    const hideSub = Keyboard.addListener(hideEvent, () => setKeyboardVisible(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [searchOpen]);

  useFocusEffect(
    useCallback(() => {
      setActiveConversationId(groupId);
      setActiveNotificationConversation(groupId, settings.suppressActiveChatNotification);
      return () => {
        setActiveConversationId(null);
        setActiveNotificationConversation(null, settings.suppressActiveChatNotification);
      };
    }, [groupId, setActiveConversationId, settings.suppressActiveChatNotification])
  );

  useEffect(() => {
    markConversationRead(groupId);
  }, [groupId, markConversationRead]);

  useEffect(() => {
    if (messages.length > prevCountRef.current && !searchOpen) {
      flatListRef.current?.scrollToEnd({ animated: true });
    }
    prevCountRef.current = messages.length;
  }, [messages.length, searchOpen]);

  useEffect(() => {
    if (!feedbackBanner) return;
    const t = setTimeout(() => setFeedbackBanner(null), 2200);
    return () => clearTimeout(t);
  }, [feedbackBanner]);

  const memberSummary = useMemo(() => {
    if (!group) return '';
    if (group.hasLeft) return 'You left this group';
    const names = group.memberIds.map((id) => {
      if (id === profile.id) return 'You';
      return MOCK_CONTACTS.find((c) => c.id === id)?.name ?? 'Member';
    });
    return `${group.memberIds.length} members · ${names.slice(0, 3).join(', ')}${
      names.length > 3 ? ` +${names.length - 3}` : ''
    }`;
  }, [group, profile.id]);

  const filteredMessages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return messages;
    return messages.filter(
      (m) =>
        m.text.toLowerCase().includes(q) ||
        (m.senderName ?? '').toLowerCase().includes(q)
    );
  }, [messages, searchQuery]);

  const pinnedMessages = useMemo(
    () => messages.filter((m) => Boolean(m.isPinned)),
    [messages]
  );

  const canSend =
    (draft.trim().length > 0 || pendingImageUri !== null) && Boolean(group && !group.hasLeft);

  const handleSend = () => {
    if (!canSend) return;
    sendMessage(groupId, draft, replyingTo, simulateFailure, pendingImageUri);
    setDraft('');
    setPendingImageUri(null);
    setReplyingTo(null);
    setShowEmojiPicker(false);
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

  const handleReply = (msg: ChatMessage) => {
    setReplyingTo({
      messageId: msg.id,
      senderName: msg.direction === 'outgoing' ? 'You' : msg.senderName ?? 'Member',
      text: msg.text || (msg.imageUri ? 'Photo attachment' : ''),
    });
    setTimeout(() => inputRef.current?.focus(), 80);
  };

  const handleCopy = async (msg: ChatMessage) => {
    await Clipboard.setStringAsync(msg.text || 'Photo attachment');
    setFeedbackBanner('Copied to clipboard');
  };

  const handleSimulateIncoming = () => {
    const added = simulateGroupIncomingMessage(groupId);
    if (added) {
      setFeedbackBanner('Simulated local member message (no network)');
    } else {
      Alert.alert('Cannot Simulate', 'Rejoin or stay in an active group to simulate replies.');
    }
  };

  const handleClearChat = () => {
    Alert.alert(
      'Clear Group Chat',
      'Remove all local messages from this group on this device?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => clearGroupChat(groupId),
        },
      ]
    );
  };

  const handleLeaveGroup = () => {
    Alert.alert(
      'Leave Group',
      `Leave "${group?.name ?? 'this group'}"? Historical messages will remain readable, and you will no longer be able to send messages.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Leave Group',
          style: 'destructive',
          onPress: () => leaveGroup(groupId),
        },
      ]
    );
  };

  const menuItems: OverflowMenuItem[] = [
    {
      id: 'group-info',
      label: 'Group information',
      icon: <Info size={18} color={colors.text} />,
      onPress: () => navigation.navigate('GroupInfo', { groupId }),
    },
    {
      id: 'search-msgs',
      label: searchOpen ? 'Close search' : 'Search messages',
      icon: <Search size={18} color={colors.text} />,
      onPress: () => {
        setSearchOpen((prev) => {
          if (prev) setSearchQuery('');
          return !prev;
        });
      },
    },
    {
      id: 'pinned',
      label: `Pinned messages (${pinnedMessages.length})`,
      icon: <Pin size={18} color={colors.text} />,
      onPress: () => setPinnedModalOpen(true),
    },
    {
      id: 'mute',
      label: group?.isMuted ? 'Unmute notifications' : 'Mute notifications',
      icon: group?.isMuted ? (
        <Bell size={18} color={colors.text} />
      ) : (
        <BellOff size={18} color={colors.text} />
      ),
      onPress: () => toggleGroupMute(groupId),
    },
    ...(group && !group.hasLeft
      ? [
          {
            id: 'sim-incoming',
            label: 'Simulate member message',
            icon: <UserPlus size={18} color={colors.text} />,
            onPress: handleSimulateIncoming,
          },
          {
            id: 'sim-fail',
            label: simulateFailure ? 'Disable failed send' : 'Simulate failed send',
            icon: <AlertTriangle size={18} color={simulateFailure ? colors.danger : colors.text} />,
            onPress: () => setSimulateFailure((prev) => !prev),
          },
        ]
      : []),
    {
      id: 'clear',
      label: 'Clear chat',
      icon: <Eraser size={18} color={colors.text} />,
      onPress: handleClearChat,
    },
    ...(group && !group.hasLeft
      ? [
          {
            id: 'leave',
            label: 'Leave group',
            icon: <LogOut size={18} color={colors.danger} />,
            onPress: handleLeaveGroup,
          },
        ]
      : []),
  ];

  if (!group) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
        <EmptyState
          icon={<Users size={28} color={colors.primary} />}
          title="Group unavailable"
          description="Return to Chats to open or create a group."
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

        <Pressable
          onPress={() => navigation.navigate('GroupInfo', { groupId })}
          style={styles.headerCenter}
        >
          <Avatar
            initials={group.initials}
            color={group.avatarColor}
            uri={group.avatarUri}
            size={38}
            shape="rounded"
          />

          <View style={styles.headerMeta}>
            <View style={styles.nameRow}>
              <Text style={[typography.label, { color: colors.text }]} numberOfLines={1}>
                {group.name}
              </Text>
              {group.isMuted ? (
                <BellOff size={13} color={colors.textMuted} style={styles.muteIcon} />
              ) : null}
            </View>
            <Text style={[styles.statusText, { color: colors.textSecondary }]} numberOfLines={1}>
              {memberSummary}
            </Text>
          </View>
        </Pressable>

        <Pressable
          accessibilityLabel="Group information"
          onPress={() => navigation.navigate('GroupInfo', { groupId })}
          style={({ pressed }) => [
            styles.headerIconBtn,
            { backgroundColor: pressed ? colors.surfaceElevated : 'transparent' },
          ]}
        >
          <Info size={19} color={colors.text} />
        </Pressable>

        <Pressable
          accessibilityLabel="Group options"
          onPress={() => setMenuOpen(true)}
          style={({ pressed }) => [
            styles.headerIconBtn,
            { backgroundColor: pressed ? colors.surfaceElevated : 'transparent' },
          ]}
        >
          <MoreVertical size={20} color={colors.text} />
        </Pressable>
      </View>

      {searchOpen ? (
        <View
          style={[
            styles.searchBar,
            {
              backgroundColor: colors.surface,
              borderBottomColor: colors.border,
            },
          ]}
        >
          <Search size={17} color={colors.textSecondary} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search messages or sender..."
            placeholderTextColor={colors.textMuted}
            autoFocus
            style={[styles.searchInput, { color: colors.text }]}
          />
          <Pressable
            onPress={() => {
              setSearchOpen(false);
              setSearchQuery('');
            }}
            hitSlop={8}
          >
            <X size={18} color={colors.textSecondary} />
          </Pressable>
        </View>
      ) : null}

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
          data={filteredMessages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <MessageBubble
              message={item}
              onLongPress={setSelectedMessage}
              onRetry={(msg) => retryMessage(groupId, msg.id, simulateFailure)}
              onRemoveReaction={(msg, emoji) => removeReaction(groupId, msg.id, emoji)}
            />
          )}
          contentContainerStyle={[
            styles.listContent,
            filteredMessages.length === 0 && styles.emptyListContent,
          ]}
          keyboardShouldPersistTaps="handled"
          onLayout={() => {
            if (!searchOpen) flatListRef.current?.scrollToEnd({ animated: false });
          }}
          ListEmptyComponent={
            <EmptyState
              icon={<MessageCircle size={28} color={colors.primary} />}
              title={searchQuery.trim() ? 'No matching messages' : 'No group messages yet'}
              description={
                searchQuery.trim()
                  ? `Nothing matches "${searchQuery.trim()}".`
                  : 'Send a message or use the menu to simulate a local member reply.'
              }
              actionLabel={
                searchQuery.trim()
                  ? 'Clear Search'
                  : !group.hasLeft
                  ? 'Simulate Member Reply'
                  : undefined
              }
              onAction={
                searchQuery.trim()
                  ? () => setSearchQuery('')
                  : !group.hasLeft
                  ? handleSimulateIncoming
                  : undefined
              }
            />
          }
        />

        {group.hasLeft ? (
          <View
            style={[
              styles.leftBanner,
              {
                backgroundColor: colors.surface,
                borderTopColor: colors.border,
                paddingBottom: Math.max(insets.bottom, 14),
              },
            ]}
          >
            <Text style={[typography.caption, { color: colors.textSecondary, textAlign: 'center' }]}>
              You left this group. You can no longer send messages, but history is preserved locally.
            </Text>
          </View>
        ) : (
          <>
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
                placeholder="Message group..."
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
                accessibilityLabel="Send group message"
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
          </>
        )}
      </KeyboardAvoidingView>

      <OverflowMenu visible={menuOpen} items={menuItems} onClose={() => setMenuOpen(false)} />

      <MessageActionModal
        message={selectedMessage}
        onClose={() => setSelectedMessage(null)}
        onReply={handleReply}
        onToggleReaction={(msg, emoji) => toggleReaction(groupId, msg.id, emoji)}
        onCopy={handleCopy}
        onTogglePin={(msg) => togglePinMessage(groupId, msg.id)}
        onRetry={(msg) => retryMessage(groupId, msg.id, simulateFailure)}
        onDelete={(msg) => deleteMessage(groupId, msg.id)}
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
                  No pinned messages in this group. Long press any message to pin it.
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
                        {msg.direction === 'outgoing' ? 'You' : msg.senderName ?? 'Member'} ·{' '}
                        {msg.timestamp}
                      </Text>
                      <Text style={[typography.body, { color: colors.text, marginTop: 4, fontSize: 14 }]}>
                        {msg.text}
                      </Text>
                    </View>
                    <Pressable
                      accessibilityLabel="Unpin message"
                      onPress={() => togglePinMessage(groupId, msg.id)}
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
  headerCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerMeta: {
    flex: 1,
    marginLeft: 10,
    marginRight: 6,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  muteIcon: {
    marginLeft: 6,
  },
  statusText: {
    fontSize: 12,
    marginTop: 1,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 4,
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
  leftBanner: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 20,
    paddingTop: 14,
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
