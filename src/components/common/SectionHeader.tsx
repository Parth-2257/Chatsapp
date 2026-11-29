import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../../context/ThemeContext';

interface SectionHeaderProps {
  title: string;
  rightText?: string;
}

export function SectionHeader({ title, rightText }: SectionHeaderProps) {
  const { theme } = useTheme();
  const { colors, spacing } = theme;

  return (
    <View style={[styles.row, { paddingHorizontal: spacing.md, paddingVertical: spacing.sm }]}>
      <Text style={[styles.title, { color: colors.textSecondary }]}>{title}</Text>
      {rightText ? (
        <Text style={[styles.right, { color: colors.textMuted }]}>{rightText}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  right: {
    fontSize: 12,
    fontWeight: '500',
  },
});
