import React from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { useTheme } from '../../context/ThemeContext';

interface FloatingActionButtonProps {
  icon: React.ReactNode;
  onPress: () => void;
  accessibilityLabel: string;
}

export function FloatingActionButton({
  icon,
  onPress,
  accessibilityLabel,
}: FloatingActionButtonProps) {
  const { theme } = useTheme();
  const { colors, radius } = theme;

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [
        styles.fab,
        {
          backgroundColor: colors.primary,
          borderRadius: radius.lg,
          shadowColor: colors.primary,
          transform: [{ scale: pressed ? 0.94 : 1 }],
        },
      ]}
    >
      {icon}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 10,
    elevation: 6,
  },
});
