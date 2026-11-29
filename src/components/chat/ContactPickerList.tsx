import { Check, Search, X } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useTheme } from '../../context/ThemeContext';
import { Contact } from '../../types/chat';
import { Avatar } from '../common/Avatar';
import { EmptyState } from '../common/EmptyState';

interface ContactPickerListProps {
  contacts: Contact[];
  selectedIds: string[];
  disabledIds?: string[];
  onToggleContact: (contactId: string) => void;
}

export function ContactPickerList({
  contacts,
  selectedIds,
  disabledIds = [],
  onToggleContact,
}: ContactPickerListProps) {
  const { theme } = useTheme();
  const { colors, spacing, radius, typography } = theme;
  const [query, setQuery] = useState('');

  const disabledSet = useMemo(() => new Set(disabledIds), [disabledIds]);
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const selectedContacts = useMemo(
    () => contacts.filter((c) => selectedSet.has(c.id)),
    [contacts, selectedSet]
  );

  const filteredContacts = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return contacts;
    return contacts.filter(
      (c) =>
        c.name.toLowerCase().includes(trimmed) ||
        c.username.toLowerCase().includes(trimmed)
    );
  }, [contacts, query]);

  return (
    <View style={styles.flex}>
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
          placeholder="Search contacts..."
          placeholderTextColor={colors.textMuted}
          style={[styles.searchInput, { color: colors.text }]}
        />
        {query.length > 0 ? (
          <Pressable onPress={() => setQuery('')} hitSlop={8}>
            <X size={17} color={colors.textSecondary} />
          </Pressable>
        ) : null}
      </View>

      {selectedContacts.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[
            styles.chipsContainer,
            { paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
          ]}
          style={[styles.chipsScroll, { borderBottomColor: colors.border }]}
        >
          {selectedContacts.map((contact) => (
            <Pressable
              key={contact.id}
              onPress={() => onToggleContact(contact.id)}
              style={({ pressed }) => [
                styles.chip,
                {
                  backgroundColor: colors.surfaceElevated,
                  borderColor: colors.border,
                  borderRadius: radius.full,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              <Avatar initials={contact.initials} color={contact.avatarColor} size={24} />
              <Text style={[styles.chipLabel, { color: colors.text }]} numberOfLines={1}>
                {contact.name}
              </Text>
              <X size={14} color={colors.textSecondary} />
            </Pressable>
          ))}
        </ScrollView>
      ) : null}

      <FlatList
        data={filteredContacts}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.listContent,
          filteredContacts.length === 0 && styles.emptyList,
        ]}
        renderItem={({ item }) => {
          const isDisabled = disabledSet.has(item.id);
          const isSelected = selectedSet.has(item.id);

          return (
            <Pressable
              disabled={isDisabled}
              onPress={() => onToggleContact(item.id)}
              style={({ pressed }) => [
                styles.row,
                {
                  backgroundColor: isSelected
                    ? colors.surfaceElevated
                    : pressed
                    ? colors.surface
                    : colors.background,
                  borderBottomColor: colors.border,
                  paddingHorizontal: spacing.md,
                  opacity: isDisabled ? 0.5 : 1,
                },
              ]}
            >
              <Avatar
                initials={item.initials}
                color={item.avatarColor}
                size={44}
                isOnline={item.isOnline}
              />
              <View style={styles.meta}>
                <Text style={[typography.label, { color: colors.text }]}>{item.name}</Text>
                <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 1 }]}>
                  @{item.username} · {isDisabled ? 'Already in group' : item.about}
                </Text>
              </View>

              <View
                style={[
                  styles.checkCircle,
                  {
                    backgroundColor:
                      isSelected || isDisabled ? colors.primary : 'transparent',
                    borderColor: isSelected || isDisabled ? colors.primary : colors.border,
                  },
                ]}
              >
                {isSelected || isDisabled ? (
                  <Check size={14} color={colors.primaryText} strokeWidth={3} />
                ) : null}
              </View>
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <EmptyState
            icon={<Search size={26} color={colors.primary} />}
            title="No contacts found"
            description="Try searching with a different name or username."
            actionLabel={query.trim() ? 'Clear Search' : undefined}
            onAction={query.trim() ? () => setQuery('') : undefined}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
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
  chipsScroll: {
    maxHeight: 56,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  chipsContainer: {
    alignItems: 'center',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingLeft: 4,
    paddingRight: 10,
    paddingVertical: 4,
    gap: 6,
  },
  chipLabel: {
    fontSize: 13,
    fontWeight: '600',
    maxWidth: 110,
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
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
