import React, { useEffect, useRef } from 'react';
import { Animated, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '../../context/ThemeContext';

export interface OverflowMenuItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  onPress: () => void;
}

interface OverflowMenuProps {
  visible: boolean;
  items: OverflowMenuItem[];
  onClose: () => void;
}

export function OverflowMenu({ visible, items, onClose }: OverflowMenuProps) {
  const { theme } = useTheme();
  const { colors, radius, typography } = theme;
  const insets = useSafeAreaInsets();
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      fade.setValue(0);
      Animated.timing(fade, {
        toValue: 1,
        duration: 140,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, fade]);

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Animated.View
          style={[
            styles.menu,
            {
              top: insets.top + 52,
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.md,
              shadowColor: colors.shadow,
              opacity: fade,
              transform: [
                {
                  scale: fade.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.95, 1],
                  }),
                },
              ],
            },
          ]}
        >
          {items.map((item, index) => (
            <Pressable
              key={item.id}
              onPress={() => {
                onClose();
                item.onPress();
              }}
              style={({ pressed }) => [
                styles.item,
                index < items.length - 1 && {
                  borderBottomWidth: StyleSheet.hairlineWidth,
                  borderBottomColor: colors.border,
                },
                { backgroundColor: pressed ? colors.surfaceElevated : 'transparent' },
              ]}
            >
              <View style={styles.icon}>{item.icon}</View>
              <Text style={[typography.body, { color: colors.text, fontSize: 15 }]}>
                {item.label}
              </Text>
            </Pressable>
          ))}
        </Animated.View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
  },
  menu: {
    position: 'absolute',
    right: 16,
    width: 220,
    borderWidth: 1,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 8,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    paddingHorizontal: 14,
  },
  icon: {
    marginRight: 12,
  },
});
