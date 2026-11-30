import { useNavigation } from '@react-navigation/native';
import { Camera, CircleDashed, Plus } from 'lucide-react-native';
import React from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '../../components/common/AppHeader';
import { Avatar } from '../../components/common/Avatar';
import { EmptyState } from '../../components/common/EmptyState';
import { SectionHeader } from '../../components/common/SectionHeader';
import { getInitials, useChat } from '../../context/ChatContext';
import { useTheme } from '../../context/ThemeContext';
import { useUser } from '../../context/UserContext';
import { MainTabCompositeNav } from '../../navigation/types';
import { StatusUpdate } from '../../types/chat';

type UpdateRow =
  | { kind: 'section'; id: string; title: string; count: number }
  | { kind: 'item'; id: string; update: StatusUpdate };

export function UpdatesScreen() {
  const navigation = useNavigation<MainTabCompositeNav<'Updates'>>();
  const { theme } = useTheme();
  const { profile } = useUser();
  const { statuses } = useChat();
  const { colors, spacing, radius, typography } = theme;

  const recent = statuses.filter((item) => !item.viewed);
  const viewed = statuses.filter((item) => item.viewed);
  const orderedIds = [...recent, ...viewed].map((item) => item.id);

  const rows: UpdateRow[] = [
    ...(recent.length > 0
      ? [
          { kind: 'section' as const, id: 'sec-recent', title: 'Recent Updates', count: recent.length },
          ...recent.map((update) => ({ kind: 'item' as const, id: update.id, update })),
        ]
      : []),
    ...(viewed.length > 0
      ? [
          { kind: 'section' as const, id: 'sec-viewed', title: 'Viewed Updates', count: viewed.length },
          ...viewed.map((update) => ({ kind: 'item' as const, id: update.id, update })),
        ]
      : []),
  ];

  const handleAddStatus = () => {
    Alert.alert(
      'My Status',
      'Publishing custom status updates is outside this local prototype. Tap any contact update below to open the full-screen status viewer.'
    );
  };

  const handleViewStatus = (item: StatusUpdate) => {
    navigation.navigate('StatusViewer', {
      statusId: item.id,
      statusIds: orderedIds,
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <AppHeader
        title="Updates"
        subtitle="Local status feed"
        actions={[
          {
            icon: <Camera size={21} color={colors.text} />,
            onPress: handleAddStatus,
            accessibilityLabel: 'Add status update',
          },
        ]}
      />

      <FlatList
        data={rows}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <Pressable
            onPress={handleAddStatus}
            style={({ pressed }) => [
              styles.myStatusCard,
              {
                backgroundColor: pressed ? colors.surfaceElevated : colors.surface,
                borderColor: colors.border,
                borderRadius: radius.md,
                margin: spacing.md,
                padding: 14,
              },
            ]}
          >
            <View style={styles.avatarWrap}>
              <Avatar
                initials={getInitials(profile.name)}
                color={colors.primary}
                size={52}
                uri={profile.avatarUri}
              />
              <View
                style={[
                  styles.addBadge,
                  { backgroundColor: colors.primary, borderColor: colors.surface },
                ]}
              >
                <Plus size={13} color={colors.primaryText} strokeWidth={3} />
              </View>
            </View>

            <View style={styles.meta}>
              <Text style={[typography.label, { color: colors.text }]}>My Status</Text>
              <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]}>
                Tap to add status update
              </Text>
            </View>

            <View
              style={[
                styles.addButton,
                { backgroundColor: colors.primarySoft, borderRadius: radius.full },
              ]}
            >
              <Text style={[styles.addButtonText, { color: colors.primary }]}>Add</Text>
            </View>
          </Pressable>
        }
        renderItem={({ item }) => {
          if (item.kind === 'section') {
            return <SectionHeader title={item.title} rightText={`${item.count}`} />;
          }
          const { update } = item;
          return (
            <Pressable
              onPress={() => handleViewStatus(update)}
              style={({ pressed }) => [
                styles.updateRow,
                {
                  backgroundColor: pressed ? colors.surfaceElevated : colors.surface,
                  borderColor: colors.border,
                  borderRadius: radius.md,
                  marginHorizontal: spacing.md,
                  marginVertical: 4,
                  paddingHorizontal: 14,
                  paddingVertical: 11,
                },
              ]}
            >
              <Avatar
                initials={update.initials}
                color={update.avatarColor}
                size={50}
                ringColor={update.viewed ? colors.textMuted : colors.primary}
              />
              <View style={styles.meta}>
                <Text style={[typography.label, { color: colors.text }]}>{update.contactName}</Text>
                <Text
                  style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]}
                  numberOfLines={1}
                >
                  {update.caption} · {update.timestamp}
                </Text>
              </View>
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <EmptyState
            icon={<CircleDashed size={28} color={colors.primary} />}
            title="No status updates yet"
            description="Recent and viewed updates from your contacts will show up here."
          />
        }
        contentContainerStyle={rows.length === 0 ? styles.emptyContainer : styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  myStatusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
  avatarWrap: {
    position: 'relative',
  },
  addBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  meta: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  addButton: {
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  addButtonText: {
    fontSize: 13,
    fontWeight: '700',
  },
  updateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
  listContent: {
    paddingBottom: 24,
  },
  emptyContainer: {
    flexGrow: 1,
  },
});
