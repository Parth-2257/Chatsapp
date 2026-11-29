import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowRight } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ContactPickerList } from '../../components/chat/ContactPickerList';
import { useTheme } from '../../context/ThemeContext';
import { MOCK_CONTACTS } from '../../data/mockData';
import { RootStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'NewGroup'>;

export function NewGroupScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const { colors, spacing, radius, typography } = theme;
  const insets = useSafeAreaInsets();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const handleToggleContact = (contactId: string) => {
    setSelectedIds((prev) =>
      prev.includes(contactId) ? prev.filter((id) => id !== contactId) : [...prev, contactId]
    );
  };

  const canProceed = selectedIds.length > 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ContactPickerList
        contacts={MOCK_CONTACTS}
        selectedIds={selectedIds}
        onToggleContact={handleToggleContact}
      />

      <View
        style={[
          styles.footer,
          {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            paddingHorizontal: spacing.md,
            paddingBottom: Math.max(insets.bottom, spacing.md),
          },
        ]}
      >
        <View>
          <Text style={[typography.label, { color: colors.text }]}>
            {selectedIds.length === 0
              ? 'Select members'
              : `${selectedIds.length} member${selectedIds.length === 1 ? '' : 's'} selected`}
          </Text>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>
            Choose at least 1 contact to continue
          </Text>
        </View>

        <Pressable
          disabled={!canProceed}
          onPress={() => navigation.navigate('GroupDetailsSetup', { memberIds: selectedIds })}
          style={({ pressed }) => [
            styles.nextBtn,
            {
              backgroundColor: canProceed ? colors.primary : colors.surfaceElevated,
              borderRadius: radius.full,
              opacity: pressed && canProceed ? 0.85 : 1,
            },
          ]}
        >
          <Text
            style={[
              typography.label,
              { color: canProceed ? colors.primaryText : colors.textMuted },
            ]}
          >
            Next
          </Text>
          <ArrowRight
            size={17}
            color={canProceed ? colors.primaryText : colors.textMuted}
            style={styles.nextIcon}
          />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  nextIcon: {
    marginLeft: 6,
  },
});
