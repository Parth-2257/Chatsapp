import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export const ANDROID_MESSAGE_CHANNEL_ID = 'chatsapp-messages';

export interface NotificationPayloadData {
  conversationId: string;
  isGroup: boolean;
}

interface IncomingNotificationArgs {
  conversationId: string;
  isGroup: boolean;
  senderName: string;
  preview: string;
  notificationsEnabled: boolean;
  showPreview: boolean;
  suppressActiveChat: boolean;
  activeConversationId: string | null;
}

export type NotificationResult =
  | { status: 'scheduled' }
  | { status: 'suppressed'; reason: string }
  | { status: 'denied' }
  | { status: 'unavailable' };

let activeChatId: string | null = null;
let suppressWhenOpen = true;
const recentNotificationKeys = new Map<string, number>();

export function setActiveNotificationConversation(
  conversationId: string | null,
  suppressActiveChat: boolean
) {
  activeChatId = conversationId;
  suppressWhenOpen = suppressActiveChat;
}

export function configureNotificationHandler() {
  try {
    Notifications.setNotificationHandler({
      handleNotification: async (notification) => {
        const data = notification.request.content.data as Partial<NotificationPayloadData> | undefined;
        const isCurrentChat =
          suppressWhenOpen &&
          activeChatId !== null &&
          data?.conversationId === activeChatId;

        return {
          shouldShowBanner: !isCurrentChat,
          shouldShowList: !isCurrentChat,
          shouldPlaySound: !isCurrentChat,
          shouldSetBadge: false,
        };
      },
    });
  } catch {
    // Notification services unavailable in current runtime.
  }
}

export async function ensureAndroidNotificationChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  try {
    await Notifications.setNotificationChannelAsync(ANDROID_MESSAGE_CHANNEL_ID, {
      name: 'Messages',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 200, 100, 200],
      lightColor: '#111111',
    });
  } catch {
    // Safe fallback if notification channels are unsupported.
  }
}

export async function getNotificationPermissionStatus(): Promise<'granted' | 'denied' | 'undetermined' | 'unavailable'> {
  try {
    const settings = await Notifications.getPermissionsAsync();
    if (settings.granted) return 'granted';
    return settings.status === 'denied' ? 'denied' : 'undetermined';
  } catch {
    return 'unavailable';
  }
}

export async function requestNotificationPermission(): Promise<boolean> {
  try {
    await ensureAndroidNotificationChannel();
    const current = await Notifications.getPermissionsAsync();
    if (current.granted) return true;
    const requested = await Notifications.requestPermissionsAsync();
    return requested.granted;
  } catch {
    return false;
  }
}

export async function triggerIncomingMessageNotification({
  conversationId,
  isGroup,
  senderName,
  preview,
  notificationsEnabled,
  showPreview,
  suppressActiveChat,
  activeConversationId,
}: IncomingNotificationArgs): Promise<NotificationResult> {
  if (!notificationsEnabled) {
    return { status: 'suppressed', reason: 'Notifications are disabled in Settings.' };
  }

  if (suppressActiveChat && activeConversationId === conversationId) {
    return { status: 'suppressed', reason: 'Suppressed because this conversation is currently open.' };
  }

  const dedupeKey = `${conversationId}:${preview}`;
  const now = Date.now();
  const lastSentAt = recentNotificationKeys.get(dedupeKey);
  if (lastSentAt && now - lastSentAt < 5000) {
    return { status: 'suppressed', reason: 'Duplicate notification suppressed.' };
  }

  try {
    const granted = await requestNotificationPermission();
    if (!granted) {
      return { status: 'denied' };
    }

    recentNotificationKeys.set(dedupeKey, now);
    await Notifications.scheduleNotificationAsync({
      content: {
        title: senderName,
        body: showPreview ? preview : 'New message received',
        sound: true,
        data: { conversationId, isGroup } satisfies NotificationPayloadData,
        ...(Platform.OS === 'android' ? { channelId: ANDROID_MESSAGE_CHANNEL_ID } : {}),
      },
      trigger: null,
    });

    return { status: 'scheduled' };
  } catch {
    return { status: 'unavailable' };
  }
}
