export interface Contact {
  id: string;
  name: string;
  username: string;
  about: string;
  initials: string;
  avatarColor: string;
  isOnline?: boolean;
}

export interface Conversation {
  id: string;
  contactId: string;
  contactName: string;
  initials: string;
  avatarColor: string;
  lastMessage: string;
  timestamp: string;
  unreadCount: number;
  isPinned: boolean;
  isMuted: boolean;
  isOnline?: boolean;
}

export interface StatusUpdate {
  id: string;
  contactName: string;
  initials: string;
  avatarColor: string;
  timestamp: string;
  previewText: string;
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
