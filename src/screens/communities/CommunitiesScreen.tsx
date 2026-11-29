import { useNavigation } from '@react-navigation/native';
import { ChevronRight, Hash, Plus, Users } from 'lucide-react-native';
import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '../../components/common/AppHeader';
import { Avatar } from '../../components/common/Avatar';
import { EmptyState } from '../../components/common/EmptyState';
import { SectionHeader } from '../../components/common/SectionHeader';
import { useTheme } from '../../context/ThemeContext';
import { MOCK_COMMUNITIES } from '../../data/mockData';
import { MainTabCompositeNav } from '../../navigation/types';
import { Community } from '../../types/chat';

export function CommunitiesScreen() {
  const navigation = useNavigation<MainTabCompositeNav<'Communities'>>();
  const { theme } = useTheme();
  const { colors, spacing, radius, typography } = theme;

  const renderCommunity = ({ item }: { item: Community }) => (
    <Pressable
      onPress={() => navigation.navigate('CommunityDetails', { community: item })}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: pressed ? colors.surfaceElevated : colors.surface,
          borderColor: colors.border,
          borderRadius: radius.md,
          marginHorizontal: spacing.md,
          marginBottom: 12,
          padding: 14,
        },
      ]}
    >
      <View style={styles.cardHeader}>
        <Avatar initials={item.initials} color={item.avatarColor} size={48} shape="rounded" />
        <View style={styles.cardMeta}>
          <Text style={[typography.label, { color: colors.text }]}>{item.name}</Text>
          <Text style={[typography.caption, { color: colors.primary, fontWeight: '600', marginTop: 2 }]}>
            {item.memberCount} members · {item.groups.length} groups
          </Text>
        </View>
        <ChevronRight size={18} color={colors.textMuted} />
      </View>

      <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 10 }]}>
        {item.description}
      </Text>

      <View style={[styles.groupsBox, { borderTopColor: colors.border, marginTop: 12, paddingTop: 10 }]}>
        {item.groups.map((group) => (
          <View key={group.id} style={styles.groupRow}>
            <View
              style={[
                styles.groupIcon,
                { backgroundColor: colors.primarySoft, borderRadius: radius.sm },
              ]}
            >
              <Hash size={14} color={colors.primary} />
            </View>
            <View style={styles.groupText}>
              <View style={styles.groupTop}>
                <Text style={[styles.groupName, { color: colors.text }]} numberOfLines={1}>
                  {group.name}
                </Text>
                <Text style={[styles.groupTime, { color: colors.textMuted }]}>{group.timestamp}</Text>
              </View>
              <Text style={[styles.groupMsg, { color: colors.textSecondary }]} numberOfLines={1}>
                {group.lastMessage}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </Pressable>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <AppHeader
        title="Communities"
        subtitle="Shared spaces & announcement groups"
        actions={[
          {
            icon: <Plus size={22} color={colors.text} />,
            onPress: () => navigation.navigate('NewCommunity'),
            accessibilityLabel: 'New community',
          },
        ]}
      />

      <FlatList
        data={MOCK_COMMUNITIES}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <View>
            <Pressable
              onPress={() => navigation.navigate('NewCommunity')}
              style={({ pressed }) => [
                styles.newCard,
                {
                  backgroundColor: pressed ? colors.surfaceElevated : colors.surface,
                  borderColor: colors.border,
                  borderRadius: radius.md,
                  margin: spacing.md,
                  marginBottom: spacing.sm,
                  padding: 14,
                },
              ]}
            >
              <View
                style={[
                  styles.newIcon,
                  { backgroundColor: colors.primarySoft, borderRadius: radius.md },
                ]}
              >
                <Plus size={22} color={colors.primary} />
              </View>
              <View style={styles.cardMeta}>
                <Text style={[typography.label, { color: colors.text }]}>New Community</Text>
                <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]}>
                  Organize topic groups and announcements
                </Text>
              </View>
              <ChevronRight size={18} color={colors.textMuted} />
            </Pressable>

            <SectionHeader title="Your Communities" rightText={`${MOCK_COMMUNITIES.length}`} />
          </View>
        }
        renderItem={renderCommunity}
        ListEmptyComponent={
          <EmptyState
            icon={<Users size={28} color={colors.primary} />}
            title="No communities yet"
            description="Create a community to connect related groups."
          />
        }
        contentContainerStyle={MOCK_COMMUNITIES.length === 0 ? styles.emptyContainer : styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  newCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
  newIcon: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    borderWidth: StyleSheet.hairlineWidth,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardMeta: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  groupsBox: {
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 8,
  },
  groupRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  groupIcon: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  groupText: {
    flex: 1,
  },
  groupTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  groupName: {
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
    marginRight: 8,
  },
  groupTime: {
    fontSize: 11,
  },
  groupMsg: {
    fontSize: 12,
    marginTop: 1,
  },
  listContent: {
    paddingBottom: 24,
  },
  emptyContainer: {
    flexGrow: 1,
  },
});
