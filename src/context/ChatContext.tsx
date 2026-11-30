import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

import {
  DEFAULT_VIEWED_STATUS_IDS,
  MOCK_CONTACTS,
  MOCK_CONVERSATIONS,
  MOCK_GROUP_CONVERSATIONS,
  MOCK_GROUPS,
  MOCK_MESSAGES,
  MOCK_UPDATES,
} from '../data/mockData';
import { getItem, removeItem, setItem, STORAGE_KEYS } from '../services/storageService';
import { ChatMessage, Contact, Conversation, Group, ReplyReference, StatusUpdate } from '../types/chat';
import { DEMO_USER } from '../types/user';

const SIMULATED_GROUP_REPLIES = [
  'Looks great in both light and dark modes!',
  'Confirmed—group state persisted smoothly.',
  'Let us verify pinned messages and member count next.',
  'Testing local simulated group reply without a backend.',
];

interface CreateGroupInput {
  name: string;
  description: string;
  avatarUri: string | null;
  memberIds: string[];
}

interface UpdateGroupInput {
  name: string;
  description: string;
  avatarUri: string | null;
}

interface ChatContextValue {
  conversations: Conversation[];
  groups: Group[];
  statuses: StatusUpdate[];
  messagesByConversation: Record<string, ChatMessage[]>;
  activeConversationId: string | null;
  isHydrated: boolean;
  setActiveConversationId: (conversationId: string | null) => void;
  markStatusViewed: (statusId: string) => void;
  getMessages: (conversationId: string) => ChatMessage[];
  getConversation: (conversationId: string) => Conversation | undefined;
  getGroup: (groupId: string) => Group | undefined;
  markConversationRead: (conversationId: string) => void;
  markAllRead: () => void;
  startOrOpenConversation: (contact: Contact) => string;
  sendMessage: (
    conversationId: string,
    text: string,
    replyTo?: ReplyReference | null,
    simulateFailure?: boolean,
    imageUri?: string | null
  ) => void;
  retryMessage: (conversationId: string, messageId: string, simulateFailure?: boolean) => void;
  toggleReaction: (conversationId: string, messageId: string, emoji: string) => void;
  removeReaction: (conversationId: string, messageId: string, emoji: string) => void;
  togglePinMessage: (conversationId: string, messageId: string) => void;
  deleteMessage: (conversationId: string, messageId: string) => void;
  createGroup: (input: CreateGroupInput) => string;
  updateGroup: (groupId: string, input: UpdateGroupInput) => void;
  addGroupMembers: (groupId: string, memberIds: string[]) => void;
  removeGroupMember: (groupId: string, memberId: string) => void;
  toggleGroupMute: (groupId: string) => void;
  leaveGroup: (groupId: string) => void;
  clearGroupChat: (groupId: string) => void;
  clearAllChats: () => void;
  resetLocalChatData: () => Promise<void>;
  simulateGroupIncomingMessage: (groupId: string) => boolean;
}

const ChatContext = createContext<ChatContextValue | undefined>(undefined);

function formatNowTime(): string {
  return new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function formatCreatedDate(): string {
  return new Date().toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'GR';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function isValidConversationArray(data: unknown): data is Conversation[] {
  return (
    Array.isArray(data) &&
    data.length > 0 &&
    data.every(
      (item) =>
        item !== null &&
        typeof item === 'object' &&
        typeof (item as Conversation).id === 'string' &&
        typeof (item as Conversation).contactName === 'string'
    )
  );
}

function isValidMessagesMap(data: unknown): data is Record<string, ChatMessage[]> {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return false;
  return Object.values(data).every(
    (list) =>
      Array.isArray(list) &&
      list.every(
        (m) =>
          m !== null &&
          typeof m === 'object' &&
          typeof (m as ChatMessage).id === 'string' &&
          typeof (m as ChatMessage).text === 'string'
      )
  );
}

function isValidGroupArray(data: unknown): data is Group[] {
  return (
    Array.isArray(data) &&
    data.every(
      (g) =>
        g !== null &&
        typeof g === 'object' &&
        typeof (g as Group).id === 'string' &&
        typeof (g as Group).name === 'string' &&
        Array.isArray((g as Group).memberIds)
    )
  );
}

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [conversations, setConversations] = useState<Conversation[]>([
    ...MOCK_CONVERSATIONS,
    ...MOCK_GROUP_CONVERSATIONS,
  ]);
  const [groups, setGroups] = useState<Group[]>(MOCK_GROUPS);
  const [viewedStatusIds, setViewedStatusIds] = useState<string[]>(DEFAULT_VIEWED_STATUS_IDS);
  const [messagesByConversation, setMessagesByConversation] =
    useState<Record<string, ChatMessage[]>>(MOCK_MESSAGES);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);

  const dirtyConvsRef = useRef(false);
  const dirtyMsgsRef = useRef(false);
  const dirtyGroupsRef = useRef(false);
  const dirtyStatusesRef = useRef(false);
  const timersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());

  useEffect(() => {
    let active = true;
    Promise.all([
      getItem<unknown>(STORAGE_KEYS.CONVERSATIONS),
      getItem<unknown>(STORAGE_KEYS.MESSAGES_BY_CONVERSATION),
      getItem<unknown>(STORAGE_KEYS.GROUPS),
      getItem<unknown>(STORAGE_KEYS.VIEWED_STATUS_IDS),
    ]).then(([savedConvs, savedMsgs, savedGroups, savedViewedStatuses]) => {
      if (!active) return;

      const hasSavedGroups = isValidGroupArray(savedGroups);
      if (hasSavedGroups) {
        setGroups(savedGroups);
      }

      if (
        Array.isArray(savedViewedStatuses) &&
        savedViewedStatuses.every((id) => typeof id === 'string')
      ) {
        setViewedStatusIds(Array.from(new Set(savedViewedStatuses)));
      }

      if (isValidConversationArray(savedConvs)) {
        // If upgrading from Phase 2 storage (no savedGroups key yet), merge sample group without touching Phase 2 chats.
        if (!hasSavedGroups) {
          const existingIds = new Set(savedConvs.map((c) => c.id));
          const missingGroups = MOCK_GROUP_CONVERSATIONS.filter((g) => !existingIds.has(g.id));
          setConversations([...savedConvs, ...missingGroups]);
        } else {
          setConversations(savedConvs);
        }
      }

      if (isValidMessagesMap(savedMsgs)) {
        if (!hasSavedGroups) {
          setMessagesByConversation({ ...MOCK_MESSAGES, ...savedMsgs });
        } else {
          setMessagesByConversation(savedMsgs);
        }
      }

      setIsHydrated(true);
    });

    return () => {
      active = false;
      timersRef.current.forEach(clearTimeout);
      timersRef.current.clear();
    };
  }, []);

  useEffect(() => {
    if (!isHydrated || !dirtyConvsRef.current) return;
    setItem(STORAGE_KEYS.CONVERSATIONS, conversations);
  }, [conversations, isHydrated]);

  useEffect(() => {
    if (!isHydrated || !dirtyMsgsRef.current) return;
    setItem(STORAGE_KEYS.MESSAGES_BY_CONVERSATION, messagesByConversation);
  }, [messagesByConversation, isHydrated]);

  useEffect(() => {
    if (!isHydrated || !dirtyGroupsRef.current) return;
    setItem(STORAGE_KEYS.GROUPS, groups);
  }, [groups, isHydrated]);

  useEffect(() => {
    if (!isHydrated || !dirtyStatusesRef.current) return;
    setItem(STORAGE_KEYS.VIEWED_STATUS_IDS, viewedStatusIds);
  }, [viewedStatusIds, isHydrated]);

  const markStatusViewed = useCallback((statusId: string) => {
    setViewedStatusIds((prev) => {
      if (prev.includes(statusId)) return prev;
      dirtyStatusesRef.current = true;
      return [...prev, statusId];
    });
  }, []);

  const statuses = React.useMemo(
    () =>
      MOCK_UPDATES.map((item) => ({
        ...item,
        viewed: viewedStatusIds.includes(item.id),
      })),
    [viewedStatusIds]
  );

  const getMessages = useCallback(
    (conversationId: string) => messagesByConversation[conversationId] ?? [],
    [messagesByConversation]
  );

  const getConversation = useCallback(
    (conversationId: string) => conversations.find((c) => c.id === conversationId),
    [conversations]
  );

  const getGroup = useCallback(
    (groupId: string) => groups.find((g) => g.id === groupId),
    [groups]
  );

  const markConversationRead = useCallback((conversationId: string) => {
    setConversations((prev) => {
      const target = prev.find((c) => c.id === conversationId);
      if (!target || target.unreadCount === 0) return prev;
      dirtyConvsRef.current = true;
      return prev.map((c) => (c.id === conversationId ? { ...c, unreadCount: 0 } : c));
    });
  }, []);

  const markAllRead = useCallback(() => {
    setConversations((prev) => {
      if (prev.every((c) => c.unreadCount === 0)) return prev;
      dirtyConvsRef.current = true;
      return prev.map((c) => ({ ...c, unreadCount: 0 }));
    });
  }, []);

  const scheduleSendResolution = useCallback(
    (conversationId: string, messageId: string, text: string, timestamp: string, shouldFail: boolean) => {
      const timer = setTimeout(() => {
        timersRef.current.delete(timer);
        dirtyMsgsRef.current = true;
        setMessagesByConversation((prev) => ({
          ...prev,
          [conversationId]: (prev[conversationId] ?? []).map((m) =>
            m.id === messageId ? { ...m, status: shouldFail ? 'failed' : 'sent' } : m
          ),
        }));
        if (!shouldFail) {
          dirtyConvsRef.current = true;
          setConversations((prev) =>
            prev.map((c) =>
              c.id === conversationId ? { ...c, lastMessage: text, timestamp } : c
            )
          );
        }
      }, 650);
      timersRef.current.add(timer);
    },
    []
  );

  const startOrOpenConversation = useCallback(
    (contact: Contact): string => {
      const existing = conversations.find(
        (c) =>
          c.type !== 'group' &&
          (c.contactId === contact.id ||
            c.contactName.trim().toLowerCase() === contact.name.trim().toLowerCase())
      );
      if (existing) {
        return existing.id;
      }

      const convId = `conv-${contact.id}`;
      const newConversation: Conversation = {
        id: convId,
        type: 'individual',
        contactId: contact.id,
        contactName: contact.name,
        initials: contact.initials,
        avatarColor: contact.avatarColor,
        lastMessage: 'Start a local conversation',
        timestamp: formatNowTime(),
        unreadCount: 0,
        isPinned: false,
        isMuted: false,
        isOnline: contact.isOnline,
        lastSeen: contact.lastSeen ?? 'Directory contact',
      };

      dirtyConvsRef.current = true;
      dirtyMsgsRef.current = true;
      setConversations((prev) =>
        prev.some((c) => c.id === convId) ? prev : [newConversation, ...prev]
      );
      setMessagesByConversation((prev) =>
        prev[convId] ? prev : { ...prev, [convId]: [] }
      );
      return convId;
    },
    [conversations]
  );

  const sendMessage = useCallback(
    (
      conversationId: string,
      rawText: string,
      replyTo?: ReplyReference | null,
      simulateFailure = false,
      imageUri?: string | null
    ) => {
      const text = rawText.trim();
      if (!text && !imageUri) return;

      const preview = text || 'Photo attachment';
      const timestamp = formatNowTime();
      const newMessage: ChatMessage = {
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        conversationId,
        text,
        timestamp,
        createdAt: Date.now(),
        direction: 'outgoing',
        status: 'sending',
        reactions: [],
        replyTo: replyTo ?? null,
        imageUri: imageUri ?? null,
        isTemporaryMedia: Boolean(imageUri),
      };

      dirtyMsgsRef.current = true;
      setMessagesByConversation((prev) => ({
        ...prev,
        [conversationId]: [...(prev[conversationId] ?? []), newMessage],
      }));

      scheduleSendResolution(conversationId, newMessage.id, preview, timestamp, simulateFailure);
    },
    [scheduleSendResolution]
  );

  const retryMessage = useCallback(
    (conversationId: string, messageId: string, simulateFailure = false) => {
      let targetPreview = '';
      const timestamp = formatNowTime();

      dirtyMsgsRef.current = true;
      setMessagesByConversation((prev) => {
        const list = prev[conversationId] ?? [];
        const updated = list.map((m) => {
          if (m.id !== messageId) return m;
          targetPreview = m.text || (m.imageUri ? 'Photo attachment' : '');
          return { ...m, status: 'sending' as const, timestamp };
        });
        return { ...prev, [conversationId]: updated };
      });

      if (targetPreview) {
        scheduleSendResolution(conversationId, messageId, targetPreview, timestamp, simulateFailure);
      }
    },
    [scheduleSendResolution]
  );

  const toggleReaction = useCallback((conversationId: string, messageId: string, emoji: string) => {
    dirtyMsgsRef.current = true;
    setMessagesByConversation((prev) => ({
      ...prev,
      [conversationId]: (prev[conversationId] ?? []).map((m) => {
        if (m.id !== messageId) return m;
        const exists = m.reactions.includes(emoji);
        const reactions = exists
          ? m.reactions.filter((r) => r !== emoji)
          : [...m.reactions, emoji];
        return { ...m, reactions };
      }),
    }));
  }, []);

  const removeReaction = useCallback((conversationId: string, messageId: string, emoji: string) => {
    dirtyMsgsRef.current = true;
    setMessagesByConversation((prev) => ({
      ...prev,
      [conversationId]: (prev[conversationId] ?? []).map((m) =>
        m.id === messageId
          ? { ...m, reactions: m.reactions.filter((r) => r !== emoji) }
          : m
      ),
    }));
  }, []);

  const togglePinMessage = useCallback((conversationId: string, messageId: string) => {
    dirtyMsgsRef.current = true;
    setMessagesByConversation((prev) => ({
      ...prev,
      [conversationId]: (prev[conversationId] ?? []).map((m) =>
        m.id === messageId ? { ...m, isPinned: !m.isPinned } : m
      ),
    }));
  }, []);

  const deleteMessage = useCallback((conversationId: string, messageId: string) => {
    dirtyMsgsRef.current = true;
    dirtyConvsRef.current = true;
    setMessagesByConversation((prev) => {
      const remaining = (prev[conversationId] ?? []).filter((m) => m.id !== messageId);
      const latest = remaining[remaining.length - 1];
      setConversations((convs) =>
        convs.map((c) =>
          c.id === conversationId
            ? {
                ...c,
                lastMessage: latest
                  ? latest.senderName
                    ? `${latest.senderName}: ${latest.text}`
                    : latest.text
                  : 'No messages yet',
                timestamp: latest ? latest.timestamp : '',
              }
            : c
        )
      );
      return { ...prev, [conversationId]: remaining };
    });
  }, []);

  const createGroup = useCallback(({ name, description, avatarUri, memberIds }: CreateGroupInput) => {
    const cleanName = name.trim();
    const cleanDesc = description.trim();
    const uniqueMembers = Array.from(new Set([DEMO_USER.id, ...memberIds]));
    const groupId = `grp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const initials = getInitials(cleanName);
    const timestamp = formatNowTime();

    const newGroup: Group = {
      id: groupId,
      name: cleanName,
      description: cleanDesc,
      avatarUri,
      initials,
      avatarColor: '#262626',
      memberIds: uniqueMembers,
      createdAt: formatCreatedDate(),
      isMuted: false,
      hasLeft: false,
    };

    const newConversation: Conversation = {
      id: groupId,
      type: 'group',
      groupId,
      contactId: groupId,
      contactName: cleanName,
      initials,
      avatarColor: '#262626',
      avatarUri,
      lastMessage: `Created group · ${uniqueMembers.length} members`,
      timestamp,
      unreadCount: 0,
      isPinned: false,
      isMuted: false,
      hasLeft: false,
    };

    dirtyGroupsRef.current = true;
    dirtyConvsRef.current = true;
    dirtyMsgsRef.current = true;

    setGroups((prev) => (prev.some((g) => g.id === groupId) ? prev : [newGroup, ...prev]));
    setConversations((prev) =>
      prev.some((c) => c.id === groupId) ? prev : [newConversation, ...prev]
    );
    setMessagesByConversation((prev) => ({ ...prev, [groupId]: [] }));

    return groupId;
  }, []);

  const updateGroup = useCallback((groupId: string, { name, description, avatarUri }: UpdateGroupInput) => {
    const cleanName = name.trim();
    if (!cleanName) return;
    const cleanDesc = description.trim();
    const initials = getInitials(cleanName);

    dirtyGroupsRef.current = true;
    dirtyConvsRef.current = true;

    setGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? { ...g, name: cleanName, description: cleanDesc, avatarUri, initials }
          : g
      )
    );
    setConversations((prev) =>
      prev.map((c) =>
        c.id === groupId
          ? { ...c, contactName: cleanName, avatarUri, initials }
          : c
      )
    );
  }, []);

  const addGroupMembers = useCallback((groupId: string, newIds: string[]) => {
    dirtyGroupsRef.current = true;
    setGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g;
        const merged = Array.from(new Set([...g.memberIds, ...newIds]));
        return { ...g, memberIds: merged };
      })
    );
  }, []);

  const removeGroupMember = useCallback((groupId: string, memberId: string) => {
    if (memberId === DEMO_USER.id) return;
    dirtyGroupsRef.current = true;
    setGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? { ...g, memberIds: g.memberIds.filter((id) => id !== memberId) }
          : g
      )
    );
  }, []);

  const toggleGroupMute = useCallback((groupId: string) => {
    dirtyGroupsRef.current = true;
    dirtyConvsRef.current = true;
    setGroups((prev) =>
      prev.map((g) => (g.id === groupId ? { ...g, isMuted: !g.isMuted } : g))
    );
    setConversations((prev) =>
      prev.map((c) => (c.id === groupId ? { ...c, isMuted: !c.isMuted } : c))
    );
  }, []);

  const leaveGroup = useCallback((groupId: string) => {
    dirtyGroupsRef.current = true;
    dirtyConvsRef.current = true;
    setGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? {
              ...g,
              hasLeft: true,
              memberIds: g.memberIds.filter((id) => id !== DEMO_USER.id),
            }
          : g
      )
    );
    setConversations((prev) =>
      prev.map((c) =>
        c.id === groupId
          ? { ...c, hasLeft: true, lastMessage: 'You left this group', unreadCount: 0 }
          : c
      )
    );
  }, []);

  const clearGroupChat = useCallback((groupId: string) => {
    dirtyMsgsRef.current = true;
    dirtyConvsRef.current = true;
    setMessagesByConversation((prev) => ({ ...prev, [groupId]: [] }));
    setConversations((prev) =>
      prev.map((c) =>
        c.id === groupId ? { ...c, lastMessage: 'Chat cleared', unreadCount: 0 } : c
      )
    );
  }, []);

  const clearAllChats = useCallback(() => {
    dirtyMsgsRef.current = true;
    dirtyConvsRef.current = true;
    setMessagesByConversation({});
    setConversations((prev) =>
      prev.map((c) => ({ ...c, lastMessage: 'Chat cleared', unreadCount: 0 }))
    );
  }, []);

  const resetLocalChatData = useCallback(async () => {
    dirtyConvsRef.current = false;
    dirtyMsgsRef.current = false;
    dirtyGroupsRef.current = false;
    await Promise.all([
      removeItem(STORAGE_KEYS.CONVERSATIONS),
      removeItem(STORAGE_KEYS.MESSAGES_BY_CONVERSATION),
      removeItem(STORAGE_KEYS.GROUPS),
    ]);
    setConversations([...MOCK_CONVERSATIONS, ...MOCK_GROUP_CONVERSATIONS]);
    setGroups(MOCK_GROUPS);
    setMessagesByConversation(MOCK_MESSAGES);
  }, []);

  const simulateGroupIncomingMessage = useCallback(
    (groupId: string) => {
      const group = groups.find((g) => g.id === groupId);
      if (!group || group.hasLeft) return false;

      const otherIds = group.memberIds.filter((id) => id !== DEMO_USER.id);
      const candidates = MOCK_CONTACTS.filter((c) => otherIds.includes(c.id));
      const sender =
        candidates[Math.floor(Math.random() * candidates.length)] ?? MOCK_CONTACTS[0];
      if (!sender) return false;

      const text =
        SIMULATED_GROUP_REPLIES[Math.floor(Math.random() * SIMULATED_GROUP_REPLIES.length)];
      const timestamp = formatNowTime();

      const simulatedMsg: ChatMessage = {
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        conversationId: groupId,
        text,
        timestamp,
        createdAt: Date.now(),
        direction: 'incoming',
        status: 'sent',
        reactions: [],
        senderId: sender.id,
        senderName: sender.name,
      };

      dirtyMsgsRef.current = true;
      dirtyConvsRef.current = true;

      setMessagesByConversation((prev) => ({
        ...prev,
        [groupId]: [...(prev[groupId] ?? []), simulatedMsg],
      }));
      setConversations((prev) =>
        prev.map((c) =>
          c.id === groupId
            ? { ...c, lastMessage: `${sender.name}: ${text}`, timestamp }
            : c
        )
      );
      return true;
    },
    [groups]
  );

  return (
    <ChatContext.Provider
      value={{
        conversations,
        groups,
        statuses,
        messagesByConversation,
        activeConversationId,
        isHydrated,
        setActiveConversationId,
        markStatusViewed,
        getMessages,
        getConversation,
        getGroup,
        markConversationRead,
        markAllRead,
        startOrOpenConversation,
        sendMessage,
        retryMessage,
        toggleReaction,
        removeReaction,
        togglePinMessage,
        deleteMessage,
        createGroup,
        updateGroup,
        addGroupMembers,
        removeGroupMember,
        toggleGroupMute,
        leaveGroup,
        clearGroupChat,
        clearAllChats,
        resetLocalChatData,
        simulateGroupIncomingMessage,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat(): ChatContextValue {
  const ctx = useContext(ChatContext);
  if (!ctx) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return ctx;
}
