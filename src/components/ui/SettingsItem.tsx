import { ChevronRight } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../../context/ThemeContext';

interface SettingsItemProps {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  trailing?: React.ReactNode;
  showDivider?: boolean;
  destructive?: boolean;
}

export function SettingsItem({
  icon,
  title,
  subtitle,
  onPress,
  trailing,
  showDivider = false,
  destructive = false,
}: SettingsItemProps) {
  const { theme } = useTheme();
  const { colors, spacing, radius, typography } = theme;

  return (
    <Pressable
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          paddingHorizontal: spacing.md,
          paddingVertical: 13,
          backgroundColor: pressed && onPress ? colors.surfaceElevated : 'transparent',
          borderBottomWidth: showDivider ? StyleSheet.hairlineWidth : 0,
          borderBottomColor: colors.border,
        },
      ]}
    >
      <View
        style={[
          styles.iconBox,
          {
            backgroundColor: destructive ? 'rgba(220, 38, 38, 0.12)' : colors.primarySoft,
            borderRadius: radius.sm,
          },
        ]}
      >
        {icon}
      </View>

      <View style={styles.textBlock}>
        <Text
          style={[
            typography.body,
            {
              color: destructive ? colors.danger : colors.text,
              fontWeight: '500',
              fontSize: 15,
            },
          ]}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 1 }]}>
            {subtitle}
          </Text>
        ) : null}
      </View>

      {trailing ?? (onPress ? <ChevronRight size={18} color={colors.textMuted} /> : null)}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  textBlock: {
    flex: 1,
  },
});
