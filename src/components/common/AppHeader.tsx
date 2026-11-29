import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '../../context/ThemeContext';

export interface HeaderAction {
  icon: React.ReactNode;
  onPress: () => void;
  accessibilityLabel: string;
}

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  branded?: boolean;
  actions?: HeaderAction[];
}

export function AppHeader({ title, subtitle, branded = false, actions = [] }: AppHeaderProps) {
  const { theme } = useTheme();
  const { colors, spacing, radius } = theme;
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.wrapper,
        {
          paddingTop: insets.top + spacing.sm,
          paddingHorizontal: spacing.md,
          paddingBottom: spacing.sm + 4,
          backgroundColor: colors.surface,
          borderBottomColor: colors.border,
        },
      ]}
    >
      <View style={styles.row}>
        <View style={styles.titleBlock}>
          <View style={styles.brandRow}>
            {branded ? (
              <View style={[styles.brandDot, { backgroundColor: colors.primary }]} />
            ) : null}
            <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
          </View>
          {subtitle ? (
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{subtitle}</Text>
          ) : null}
        </View>

        {actions.length > 0 ? (
          <View style={styles.actionsRow}>
            {actions.map((action) => (
              <Pressable
                key={action.accessibilityLabel}
                accessibilityLabel={action.accessibilityLabel}
                onPress={action.onPress}
                style={({ pressed }) => [
                  styles.iconButton,
                  {
                    backgroundColor: pressed ? colors.surfaceElevated : 'transparent',
                    borderRadius: radius.full,
                  },
                ]}
              >
                {action.icon}
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleBlock: {
    flex: 1,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  iconButton: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
