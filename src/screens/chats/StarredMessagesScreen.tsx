import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ChevronRight, Star } from 'lucide-react-native';
import React, { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { EmptyState } from '../../components/common/EmptyState';
import { useChat } from '../../context/ChatContext';
import { useTheme } from '../../context/ThemeContext';
import { RootStackParamList } from '../../navigation/types';
import { ChatMessage } from '../../types/chat';

type Props = NativeStackScreenProps<RootStackParamList, 'StarredMessages'>;

interface StarredRow {
  message: ChatMessage;
  title: string;
  isGroup: boolean;
}

export function StarredMessagesScreen({ navigation }: Props) {
  const { conversations, messagesByConversation } = useChat();
  const { theme } = useTheme();
  const { colors, spacing, radius, typography } = theme;

  const starredItems = useMemo<StarredRow[]>(() => {
    const items: StarredRow[] = [];
    for (const conv of conversations) {
      const msgs = messagesByConversation[conv.id] ?? [];
      for (const msg of msgs) {
        if (msg.isPinned) {
          items.push({
            message: msg,
            title: conv.contactName,
            isGroup: conv.type === 'group',
          });
        }
      }
    }
    return items.sort((a, b) => b.message.createdAt - a.message.createdAt);
  }, [conversations, messagesByConversation]);

  const handleOpen = (item: StarredRow) => {
    if (item.isGroup) {
      navigation.navigate('GroupChat', { groupId: item.message.conversationId });
    } else {
      navigation.navigate('IndividualChat', { conversationId: item.message.conversationId });
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={starredItems}
        keyExtractor={(item) => item.message.id}
        contentContainerStyle={[
          styles.listContent,
          starredItems.length === 0 && styles.emptyList,
        ]}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => handleOpen(item)}
            style={({ pressed }) => [
              styles.row,
              {
                backgroundColor: pressed ? colors.surfaceElevated : colors.surface,
                borderColor: colors.border,
                borderRadius: radius.md,
                marginHorizontal: spacing.md,
                marginVertical: 5,
              },
            ]}
          >
            <View style={styles.rowBody}>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>
                {item.title} · {item.message.timestamp}
              </Text>
              <Text style={[typography.body, { color: colors.text, marginTop: 4, fontSize: 15 }]}>
                {item.message.text || 'Photo attachment'}
              </Text>
            </View>
            <ChevronRight size={17} color={colors.textMuted} />
          </Pressable>
        )}
        ListEmptyComponent={
          <EmptyState
            icon={<Star size={28} color={colors.primary} />}
            title="No pinned or starred messages"
            description="Long press any message in an individual or group chat and tap Pin message to bookmark it here."
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingVertical: 12,
  },
  emptyList: {
    flexGrow: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    padding: 14,
  },
  rowBody: {
    flex: 1,
    marginRight: 10,
  },
});
