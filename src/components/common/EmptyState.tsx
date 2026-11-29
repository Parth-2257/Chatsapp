import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../../context/ThemeContext';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  const { theme } = useTheme();
  const { colors, spacing, radius, typography } = theme;

  return (
    <View style={[styles.container, { padding: spacing.lg }]}>
      <View
        style={[
          styles.iconWrap,
          {
            backgroundColor: colors.primarySoft,
            borderRadius: radius.full,
            marginBottom: spacing.md,
          },
        ]}
      >
        {icon}
      </View>
      <Text style={[typography.heading, { color: colors.text, marginBottom: spacing.xs }]}>
        {title}
      </Text>
      <Text style={[typography.body, styles.description, { color: colors.textSecondary }]}>
        {description}
      </Text>
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          style={({ pressed }) => [
            styles.button,
            {
              backgroundColor: colors.primarySoft,
              borderRadius: radius.full,
              marginTop: spacing.md,
              paddingHorizontal: spacing.md,
              paddingVertical: spacing.sm,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <Text style={[typography.label, { color: colors.primary }]}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrap: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
  description: {
    textAlign: 'center',
    maxWidth: 280,
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
