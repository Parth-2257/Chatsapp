import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Megaphone, Plus, Users } from 'lucide-react-native';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Avatar } from '../../components/common/Avatar';
import { useTheme } from '../../context/ThemeContext';
import { RootStackParamList } from '../../navigation/types';

type PlaceholderRouteName = 'NewBroadcast' | 'CommunityDetails' | 'NewCommunity';

interface RouteMeta {
  title: string;
  description: string;
  renderIcon: (color: string) => React.ReactNode;
}

const ROUTE_META: Record<PlaceholderRouteName, RouteMeta> = {
  NewBroadcast: {
    title: 'New Broadcast',
    description:
      'Bulk broadcast lists require multi-recipient delivery and are outside this local prototype scope.',
    renderIcon: (c) => <Megaphone size={30} color={c} />,
  },
  CommunityDetails: {
    title: 'Community Details',
    description:
      'Community directory preview. Group discussions and creation are handled in the Chats tab.',
    renderIcon: (c) => <Users size={30} color={c} />,
  },
  NewCommunity: {
    title: 'New Community',
    description:
      'Use New Group in the Chats tab to create and manage multi-member local groups.',
    renderIcon: (c) => <Plus size={30} color={c} />,
  },
};

export function FeaturePlaceholderScreen({ route }: NativeStackScreenProps<RootStackParamList>) {
  const { theme } = useTheme();
  const { colors, spacing, radius, typography } = theme;
  const meta = ROUTE_META[route.name as PlaceholderRouteName];

  const community =
    route.name === 'CommunityDetails'
      ? (route.params as RootStackParamList['CommunityDetails']).community
      : undefined;

  const heading = community?.name ?? meta.title;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { padding: spacing.lg }]}
    >
      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderRadius: radius.lg,
            padding: spacing.lg,
          },
        ]}
      >
        <View style={styles.center}>
          {community ? (
            <Avatar
              initials={community.initials}
              color={community.avatarColor}
              size={64}
              shape="rounded"
            />
          ) : (
            <View
              style={[
                styles.iconBadge,
                { backgroundColor: colors.primarySoft, borderRadius: radius.full },
              ]}
            >
              {meta.renderIcon(colors.primary)}
            </View>
          )}

          <Text
            style={[
              typography.heading,
              { color: colors.text, marginTop: spacing.md, textAlign: 'center' },
            ]}
          >
            {heading}
          </Text>

          <Text
            style={[
              typography.body,
              { color: colors.textSecondary, marginTop: spacing.xs, textAlign: 'center' },
            ]}
          >
            {meta.description}
          </Text>
        </View>

        {community ? (
          <View
            style={[
              styles.detailBox,
              {
                backgroundColor: colors.surfaceElevated,
                borderRadius: radius.md,
                marginTop: spacing.md,
              },
            ]}
          >
            <Text style={[typography.caption, { color: colors.text, fontWeight: '600' }]}>
              {community.memberCount} members · {community.groups.length} associated groups
            </Text>
            <Text style={[typography.body, { color: colors.textSecondary, marginTop: 4, fontSize: 14 }]}>
              {community.description}
            </Text>
            {community.groups.map((g) => (
              <View key={g.id} style={[styles.groupItem, { borderTopColor: colors.border }]}>
                <Text style={[typography.label, { color: colors.text, fontSize: 13 }]}>
                  # {g.name}
                </Text>
                <Text style={[typography.caption, { color: colors.textSecondary }]}>
                  {g.lastMessage}
                </Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  card: {
    borderWidth: StyleSheet.hairlineWidth,
  },
  center: {
    alignItems: 'center',
  },
  iconBadge: {
    width: 68,
    height: 68,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailBox: {
    padding: 14,
  },
  groupItem: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 8,
    marginTop: 8,
  },
});
