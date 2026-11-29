import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AtSign, Info, Pencil, Phone, QrCode, User } from 'lucide-react-native';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Avatar } from '../../components/common/Avatar';
import { SettingsItem } from '../../components/ui/SettingsItem';
import { useTheme } from '../../context/ThemeContext';
import { RootStackParamList } from '../../navigation/types';
import { DEMO_USER } from '../../types/user';

export function ProfileScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { theme } = useTheme();
  const { colors, spacing, radius, typography } = theme;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ padding: spacing.md, paddingBottom: spacing.xl }}
    >
      <View style={styles.hero}>
        <Avatar initials="AM" color={colors.primary} size={96} uri={DEMO_USER.avatarUri} />
        <Text style={[typography.title, { color: colors.text, marginTop: spacing.md }]}>
          {DEMO_USER.name}
        </Text>
        <Text style={[typography.body, { color: colors.primary, fontWeight: '600', marginTop: 2 }]}>
          @{DEMO_USER.username}
        </Text>

        <Pressable
          onPress={() => navigation.navigate('EditProfile')}
          style={({ pressed }) => [
            styles.editButton,
            {
              backgroundColor: colors.primary,
              borderRadius: radius.full,
              marginTop: spacing.md,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          <Pencil size={15} color={colors.primaryText} />
          <Text style={[typography.label, { color: colors.primaryText, marginLeft: 8 }]}>
            Edit Profile
          </Text>
        </Pressable>
      </View>

      <View
        style={[
          styles.qrCard,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderRadius: radius.lg,
            padding: spacing.lg,
            marginBottom: spacing.md,
          },
        ]}
      >
        <View
          style={[
            styles.qrBox,
            { backgroundColor: colors.primarySoft, borderRadius: radius.md },
          ]}
        >
          <QrCode size={68} color={colors.primary} strokeWidth={1.6} />
        </View>
        <Text style={[typography.label, { color: colors.text, marginTop: spacing.sm }]}>
          Chatsapp QR Code
        </Text>
        <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]}>
          Share @{DEMO_USER.username} locally (preview placeholder)
        </Text>
      </View>

      <View
        style={[
          styles.infoCard,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderRadius: radius.md,
          },
        ]}
      >
        <SettingsItem
          icon={<User size={18} color={colors.primary} />}
          title="Display name"
          subtitle={DEMO_USER.name}
          showDivider
        />
        <SettingsItem
          icon={<AtSign size={18} color={colors.primary} />}
          title="Username"
          subtitle={`@${DEMO_USER.username}`}
          showDivider
        />
        <SettingsItem
          icon={<Info size={18} color={colors.primary} />}
          title="About"
          subtitle={DEMO_USER.about}
          showDivider
        />
        <SettingsItem
          icon={<Phone size={18} color={colors.primary} />}
          title="Phone number"
          subtitle={DEMO_USER.phone}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  hero: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  qrCard: {
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
  },
  qrBox: {
    width: 112,
    height: 112,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoCard: {
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
});
