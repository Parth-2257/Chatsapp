import { useNavigation } from '@react-navigation/native';
import {
  ArrowLeft,
  CheckCheck,
  Megaphone,
  MessageSquarePlus,
  MoreVertical,
  Search,
  Settings,
  Star,
  Users,
  X,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ConversationItem } from '../../components/chat/ConversationItem';
import { AppHeader } from '../../components/common/AppHeader';
import { EmptyState } from '../../components/common/EmptyState';
import { OverflowMenu, OverflowMenuItem } from '../../components/common/OverflowMenu';
import { FloatingActionButton } from '../../components/ui/FloatingActionButton';
import { useTheme } from '../../context/ThemeContext';
import { MOCK_CONVERSATIONS } from '../../data/mockData';
import { MainTabCompositeNav } from '../../navigation/types';
import { Conversation } from '../../types/chat';

export function ChatsScreen() {
  const navigation = useNavigation<MainTabCompositeNav<'Chats'>>();
  const { theme } = useTheme();
  const { colors, spacing, radius } = theme;

  const [conversations, setConversations] = useState<Conversation[]>(MOCK_CONVERSATIONS);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  const filteredConversations = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return conversations;
    return conversations.filter((item) => item.contactName.toLowerCase().includes(trimmed));
  }, [conversations, query]);

  const handleMarkAllRead = () => {
    setConversations((prev) => prev.map((c) => ({ ...c, unreadCount: 0 })));
  };

  const menuItems: OverflowMenuItem[] = [
    {
      id: 'new-group',
      label: 'New group',
      icon: <Users size={18} color={colors.text} />,
      onPress: () => navigation.navigate('NewGroup'),
    },
    {
      id: 'new-broadcast',
      label: 'New broadcast',
      icon: <Megaphone size={18} color={colors.text} />,
      onPress: () => navigation.navigate('NewBroadcast'),
    },
    {
      id: 'starred',
      label: 'Starred messages',
      icon: <Star size={18} color={colors.text} />,
      onPress: () => navigation.navigate('StarredMessages'),
    },
    {
      id: 'mark-read',
      label: 'Mark all as read',
      icon: <CheckCheck size={18} color={colors.primary} />,
      onPress: handleMarkAllRead,
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: <Settings size={18} color={colors.text} />,
      onPress: () => navigation.navigate('Settings'),
    },
  ];

  const closeSearch = () => {
    setSearchOpen(false);
    setQuery('');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <AppHeader
        title="Chatsapp"
        branded
        actions={[
          {
            icon: <Search size={21} color={colors.text} />,
            onPress: () => setSearchOpen((open) => !open),
            accessibilityLabel: 'Search conversations',
          },
          {
            icon: <MoreVertical size={21} color={colors.text} />,
            onPress: () => setMenuOpen(true),
            accessibilityLabel: 'Open chats menu',
          },
        ]}
      />

      {searchOpen ? (
        <View
          style={[
            styles.searchBar,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.md,
              marginHorizontal: spacing.md,
              marginTop: spacing.sm,
              marginBottom: spacing.xs,
            },
          ]}
        >
          <Pressable onPress={closeSearch} hitSlop={8} style={styles.searchIconBtn}>
            <ArrowLeft size={19} color={colors.textSecondary} />
          </Pressable>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search contacts..."
            placeholderTextColor={colors.textMuted}
            autoFocus
            returnKeyType="search"
            style={[styles.searchInput, { color: colors.text }]}
          />
          {query.length > 0 ? (
            <Pressable onPress={() => setQuery('')} hitSlop={8} style={styles.searchIconBtn}>
              <X size={18} color={colors.textSecondary} />
            </Pressable>
          ) : null}
        </View>
      ) : null}

      <FlatList
        data={filteredConversations}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ConversationItem
            conversation={item}
            onPress={(selected) =>
              navigation.navigate('IndividualChat', { conversation: selected })
            }
          />
        )}
        contentContainerStyle={[
          styles.listContent,
          filteredConversations.length === 0 && styles.emptyList,
        ]}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <EmptyState
            icon={<Search size={28} color={colors.primary} />}
            title="No conversations found"
            description={
              query.trim()
                ? `No contacts match "${query.trim()}".`
                : 'Your conversations will appear here.'
            }
            actionLabel={query.trim() ? 'Clear Search' : undefined}
            onAction={query.trim() ? () => setQuery('') : undefined}
          />
        }
      />

      <FloatingActionButton
        accessibilityLabel="New chat"
        icon={<MessageSquarePlus size={24} color={colors.primaryText} />}
        onPress={() => navigation.navigate('NewChat')}
      />

      <OverflowMenu visible={menuOpen} items={menuItems} onClose={() => setMenuOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingHorizontal: 10,
    height: 44,
  },
  searchIconBtn: {
    padding: 4,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    marginHorizontal: 8,
    paddingVertical: 6,
  },
  listContent: {
    paddingTop: 8,
    paddingBottom: 96,
  },
  emptyList: {
    flexGrow: 1,
  },
});
