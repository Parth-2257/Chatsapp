import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../../context/ThemeContext';

interface EmptyTabStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

export function EmptyTabState({ icon, title, description }: EmptyTabStateProps) {
  const { theme } = useTheme();
  const { colors, spacing, radius, typography } = theme;

  return (
    <View style={[styles.container, { backgroundColor: colors.background, padding: spacing.lg }]}>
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
});
