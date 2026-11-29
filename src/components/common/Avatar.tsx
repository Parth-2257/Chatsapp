import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../../context/ThemeContext';

interface AvatarProps {
  initials: string;
  color?: string;
  uri?: string | null;
  size?: number;
  shape?: 'circle' | 'rounded';
  isOnline?: boolean;
  ringColor?: string;
}

export function Avatar({
  initials,
  color,
  uri,
  size = 48,
  shape = 'circle',
  isOnline = false,
  ringColor,
}: AvatarProps) {
  const { theme } = useTheme();
  const bg = color ?? theme.colors.primary;
  const borderRadius = shape === 'circle' ? size / 2 : Math.round(size * 0.3);
  const innerSize = ringColor ? size - 6 : size;
  const innerRadius = shape === 'circle' ? innerSize / 2 : Math.round(innerSize * 0.28);

  return (
    <View
      style={[
        styles.outer,
        {
          width: size,
          height: size,
          borderRadius,
          borderColor: ringColor ?? 'transparent',
          borderWidth: ringColor ? 2 : 0,
        },
      ]}
    >
      {uri ? (
        <Image
          source={{ uri }}
          style={{ width: innerSize, height: innerSize, borderRadius: innerRadius }}
        />
      ) : (
        <View
          style={[
            styles.fallback,
            {
              width: innerSize,
              height: innerSize,
              borderRadius: innerRadius,
              backgroundColor: bg,
            },
          ]}
        >
          <Text
            style={[
              styles.initials,
              { fontSize: Math.max(12, Math.round(innerSize * 0.36)) },
            ]}
          >
            {initials}
          </Text>
        </View>
      )}
      {isOnline ? (
        <View
          style={[
            styles.onlineDot,
            {
              backgroundColor: theme.colors.accent,
              borderColor: theme.colors.surface,
            },
          ]}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: '#FFFFFF',
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  onlineDot: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 13,
    height: 13,
    borderRadius: 7,
    borderWidth: 2,
  },
});
