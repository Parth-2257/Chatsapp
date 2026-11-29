import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { UserPlus } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ContactPickerList } from '../../components/chat/ContactPickerList';
import { EmptyState } from '../../components/common/EmptyState';
import { useChat } from '../../context/ChatContext';
import { useTheme } from '../../context/ThemeContext';
import { MOCK_CONTACTS } from '../../data/mockData';
import { RootStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'AddGroupMembers'>;

export function AddGroupMembersScreen({ navigation, route }: Props) {
  const { groupId } = route.params;
  const { getGroup, addGroupMembers } = useChat();
  const { theme } = useTheme();
  const { colors, spacing, radius, typography } = theme;
  const insets = useSafeAreaInsets();

  const group = getGroup(groupId);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  if (!group) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <EmptyState
          icon={<UserPlus size={28} color={colors.primary} />}
          title="Group not found"
          description="Unable to load group details."
          actionLabel="Go Back"
          onAction={() => navigation.goBack()}
        />
      </View>
    );
  }

  const handleToggleContact = (contactId: string) => {
    if (group.memberIds.includes(contactId)) return;
    setSelectedIds((prev) =>
      prev.includes(contactId) ? prev.filter((id) => id !== contactId) : [...prev, contactId]
    );
  };

  const handleConfirmAdd = () => {
    if (selectedIds.length === 0) return;
    addGroupMembers(groupId, selectedIds);
    navigation.goBack();
  };

  const canAdd = selectedIds.length > 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ContactPickerList
        contacts={MOCK_CONTACTS}
        selectedIds={selectedIds}
        disabledIds={group.memberIds}
        onToggleContact={handleToggleContact}
      />

      <View
        style={[
          styles.footer,
          {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            paddingHorizontal: spacing.md,
            paddingBottom: Math.max(insets.bottom, spacing.md),
          },
        ]}
      >
        <Text style={[typography.caption, { color: colors.textSecondary }]}>
          {selectedIds.length === 0
            ? 'Select contacts to add'
            : `${selectedIds.length} new member${selectedIds.length === 1 ? '' : 's'} selected`}
        </Text>

        <Pressable
          disabled={!canAdd}
          onPress={handleConfirmAdd}
          style={({ pressed }) => [
            styles.addBtn,
            {
              backgroundColor: canAdd ? colors.primary : colors.surfaceElevated,
              borderRadius: radius.full,
              opacity: pressed && canAdd ? 0.85 : 1,
            },
          ]}
        >
          <UserPlus
            size={16}
            color={canAdd ? colors.primaryText : colors.textMuted}
            style={styles.icon}
          />
          <Text
            style={[
              typography.label,
              { color: canAdd ? colors.primaryText : colors.textMuted },
            ]}
          >
            Add
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  icon: {
    marginRight: 6,
  },
});
