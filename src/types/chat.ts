import { ImageSourcePropType } from 'react-native';

export interface Contact {
  id: string;
  name: string;
  username: string;
  about: string;
  initials: string;
  avatarColor: string;
  isOnline?: boolean;
  lastSeen?: string;
  email?: string;
  phone?: string;
  company?: string;
  city?: string;
  website?: string;
  isRemote?: boolean;
}

export interface Group {
  id: string;
  name: string;
  description: string;
  avatarUri: string | null;
  initials: string;
  avatarColor: string;
  memberIds: string[];
  createdAt: string;
  isMuted: boolean;
  hasLeft: boolean;
}

export interface Conversation {
  id: string;
  type?: 'individual' | 'group';
  groupId?: string;
  contactId: string;
  contactName: string;
  initials: string;
  avatarColor: string;
  avatarUri?: string | null;
  lastMessage: string;
  timestamp: string;
  unreadCount: number;
  isPinned: boolean;
  isMuted: boolean;
  isOnline?: boolean;
  lastSeen?: string;
  hasLeft?: boolean;
}

export type MessageStatus = 'sending' | 'sent' | 'failed';
export type MessageDirection = 'incoming' | 'outgoing';

export interface ReplyReference {
  messageId: string;
  senderName: string;
  text: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  text: string;
  timestamp: string;
  createdAt: number;
  direction: MessageDirection;
  status: MessageStatus;
  reactions: string[];
  replyTo?: ReplyReference | null;
  isPinned?: boolean;
  senderId?: string;
  senderName?: string;
  imageUri?: string | null;
  isTemporaryMedia?: boolean;
}

export interface StatusUpdate {
  id: string;
  contactId: string;
  contactName: string;
  initials: string;
  avatarColor: string;
  timestamp: string;
  caption: string;
  imageSource: ImageSourcePropType;
  viewed: boolean;
}

export interface CommunityGroupPreview {
  id: string;
  name: string;
  lastMessage: string;
  timestamp: string;
}

export interface Community {
  id: string;
  name: string;
  description: string;
  initials: string;
  avatarColor: string;
  memberCount: number;
  groups: CommunityGroupPreview[];
}
