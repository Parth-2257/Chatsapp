import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Building2, Globe, Mail, MapPin, MessageCircle, Phone } from 'lucide-react-native';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Avatar } from '../../components/common/Avatar';
import { SettingsItem } from '../../components/ui/SettingsItem';
import { useChat } from '../../context/ChatContext';
import { useTheme } from '../../context/ThemeContext';
import { RootStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'ContactProfile'>;

export function ContactProfileScreen({ navigation, route }: Props) {
  const { contact } = route.params;
  const { startOrOpenConversation } = useChat();
  const { theme } = useTheme();
  const { colors, spacing, radius, typography } = theme;

  const handleStartChat = () => {
    const conversationId = startOrOpenConversation(contact);
    navigation.replace('IndividualChat', { conversationId });
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ padding: spacing.md, paddingBottom: spacing.xl }}
    >
      <View style={styles.hero}>
        <Avatar
          initials={contact.initials}
          color={contact.avatarColor}
          size={88}
          isOnline={contact.isOnline}
        />
        <Text style={[typography.title, { color: colors.text, marginTop: spacing.md, textAlign: 'center' }]}>
          {contact.name}
        </Text>
        <Text style={[typography.body, { color: colors.textSecondary, marginTop: 2 }]}>
          @{contact.username}
        </Text>

        <Pressable
          onPress={handleStartChat}
          style={({ pressed }) => [
            styles.messageBtn,
            {
              backgroundColor: colors.primary,
              borderRadius: radius.full,
              marginTop: spacing.md,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          <MessageCircle size={17} color={colors.primaryText} />
          <Text style={[typography.label, { color: colors.primaryText, marginLeft: 8 }]}>
            Message
          </Text>
        </Pressable>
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
        {contact.email ? (
          <SettingsItem
            icon={<Mail size={18} color={colors.primary} />}
            title="Email"
            subtitle={contact.email}
            showDivider={Boolean(contact.phone || contact.company || contact.city || contact.website)}
          />
        ) : null}
        {contact.phone ? (
          <SettingsItem
            icon={<Phone size={18} color={colors.primary} />}
            title="Phone"
            subtitle={contact.phone}
            showDivider={Boolean(contact.company || contact.city || contact.website)}
          />
        ) : null}
        {contact.company ? (
          <SettingsItem
            icon={<Building2 size={18} color={colors.primary} />}
            title="Organization"
            subtitle={contact.company}
            showDivider={Boolean(contact.city || contact.website)}
          />
        ) : null}
        {contact.city ? (
          <SettingsItem
            icon={<MapPin size={18} color={colors.primary} />}
            title="City"
            subtitle={contact.city}
            showDivider={Boolean(contact.website)}
          />
        ) : null}
        {contact.website ? (
          <SettingsItem
            icon={<Globe size={18} color={colors.primary} />}
            title="Website"
            subtitle={contact.website}
          />
        ) : null}
      </View>

      <Text style={[typography.caption, styles.sourceNote, { color: colors.textMuted }]}>
        {contact.isRemote
          ? 'Retrieved from JSONPlaceholder public contacts API for local prototype use.'
          : 'Local sample contact.'}
      </Text>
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
  messageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingVertical: 11,
  },
  infoCard: {
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  sourceNote: {
    textAlign: 'center',
    marginTop: 16,
  },
});
