import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MessageCircle, RefreshCw, Search, WifiOff, X } from 'lucide-react-native';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Avatar } from '../../components/common/Avatar';
import { EmptyState } from '../../components/common/EmptyState';
import { useChat } from '../../context/ChatContext';
import { useTheme } from '../../context/ThemeContext';
import { RootStackParamList } from '../../navigation/types';
import { ContactsFetchResult, fetchContactsWithFallback } from '../../services/contactsService';
import { Contact } from '../../types/chat';

type Props = NativeStackScreenProps<RootStackParamList, 'NewChat'>;

export function NewChatScreen({ navigation }: Props) {
  const { startOrOpenConversation } = useChat();
  const { theme } = useTheme();
  const { colors, spacing, radius, typography } = theme;

  const [contacts, setContacts] = useState<Contact[]>([]);
  const [source, setSource] = useState<ContactsFetchResult['source']>('remote');
  const [errorText, setErrorText] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  const loadContacts = useCallback(async () => {
    setLoading(true);
    setErrorText(null);
    const result = await fetchContactsWithFallback();
    setContacts(result.contacts);
    setSource(result.source);
    setErrorText(result.error);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadContacts();
  }, [loadContacts]);

  const filteredContacts = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return contacts;
    return contacts.filter(
      (c) =>
        c.name.toLowerCase().includes(trimmed) ||
        c.username.toLowerCase().includes(trimmed) ||
        (c.email ?? '').toLowerCase().includes(trimmed)
    );
  }, [contacts, query]);

  const handleStartConversation = (contact: Contact) => {
    const conversationId = startOrOpenConversation(contact);
    navigation.replace('IndividualChat', { conversationId });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.searchBar,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderRadius: radius.md,
            marginHorizontal: spacing.md,
            marginTop: spacing.sm,
          },
        ]}
      >
        <Search size={18} color={colors.textSecondary} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search directory contacts..."
          placeholderTextColor={colors.textMuted}
          style={[styles.searchInput, { color: colors.text }]}
        />
        {query.length > 0 ? (
          <Pressable onPress={() => setQuery('')} hitSlop={8}>
            <X size={17} color={colors.textSecondary} />
          </Pressable>
        ) : null}
      </View>

      {errorText ? (
        <View
          style={[
            styles.errorBanner,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.md,
              marginHorizontal: spacing.md,
              marginTop: spacing.sm,
            },
          ]}
        >
          <WifiOff size={16} color={colors.danger} />
          <Text style={[typography.caption, styles.errorMsg, { color: colors.textSecondary }]}>
            {errorText}
          </Text>
          <Pressable
            onPress={loadContacts}
            style={[
              styles.retryBtn,
              { backgroundColor: colors.primary, borderRadius: radius.full },
            ]}
          >
            <RefreshCw size={12} color={colors.primaryText} />
            <Text style={[styles.retryText, { color: colors.primaryText }]}>Retry</Text>
          </Pressable>
        </View>
      ) : null}

      {loading && contacts.length === 0 ? (
        <View style={styles.loaderWrap}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 10 }]}>
            Fetching sample contacts from JSONPlaceholder...
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredContacts}
          keyExtractor={(item) => item.id}
          refreshing={loading}
          onRefresh={loadContacts}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.listContent,
            filteredContacts.length === 0 && styles.emptyList,
          ]}
          ListHeaderComponent={
            filteredContacts.length > 0 ? (
              <View style={styles.metaBar}>
                <Text style={[typography.caption, { color: colors.textMuted }]}>
                  {source === 'remote'
                    ? `Directory synced (${filteredContacts.length})`
                    : source === 'cache'
                    ? `Cached directory (${filteredContacts.length})`
                    : `Local fallback contacts (${filteredContacts.length})`}
                </Text>
                <Pressable onPress={loadContacts} hitSlop={8} style={styles.refreshRow}>
                  <RefreshCw size={12} color={colors.textSecondary} />
                  <Text style={[typography.caption, { color: colors.textSecondary, marginLeft: 4 }]}>
                    Refresh
                  </Text>
                </Pressable>
              </View>
            ) : undefined
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() => navigation.navigate('ContactProfile', { contact: item })}
              style={({ pressed }) => [
                styles.row,
                {
                  backgroundColor: pressed ? colors.surface : colors.background,
                  borderBottomColor: colors.border,
                  paddingHorizontal: spacing.md,
                },
              ]}
            >
              <Avatar
                initials={item.initials}
                color={item.avatarColor}
                size={46}
                isOnline={item.isOnline}
              />
              <View style={styles.meta}>
                <Text style={[typography.label, { color: colors.text }]} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text
                  style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]}
                  numberOfLines={1}
                >
                  @{item.username}
                  {item.email ? ` · ${item.email}` : ` · ${item.about}`}
                </Text>
              </View>

              <Pressable
                accessibilityLabel={`Message ${item.name}`}
                onPress={() => handleStartConversation(item)}
                hitSlop={8}
                style={({ pressed }) => [
                  styles.msgBtn,
                  {
                    backgroundColor: colors.surfaceElevated,
                    borderRadius: radius.full,
                    opacity: pressed ? 0.75 : 1,
                  },
                ]}
              >
                <MessageCircle size={17} color={colors.text} />
              </Pressable>
            </Pressable>
          )}
          ListEmptyComponent={
            <EmptyState
              icon={<Search size={26} color={colors.primary} />}
              title="No contacts found"
              description="Try another search query or retry fetching contacts."
              actionLabel={query.trim() ? 'Clear Search' : 'Retry'}
              onAction={query.trim() ? () => setQuery('') : loadContacts}
            />
          }
        />
      )}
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
    paddingHorizontal: 12,
    height: 42,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    marginHorizontal: 8,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    padding: 10,
    gap: 8,
  },
  errorMsg: {
    flex: 1,
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 4,
  },
  retryText: {
    fontSize: 12,
    fontWeight: '700',
  },
  loaderWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  metaBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  refreshRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  listContent: {
    paddingBottom: 24,
  },
  emptyList: {
    flexGrow: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  meta: {
    flex: 1,
    marginLeft: 12,
    marginRight: 10,
  },
  msgBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
