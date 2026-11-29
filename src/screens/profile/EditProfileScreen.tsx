import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Camera, Check, X } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '../../components/common/Avatar';
import { getInitials } from '../../context/ChatContext';
import { useTheme } from '../../context/ThemeContext';
import { useUser } from '../../context/UserContext';
import { RootStackParamList } from '../../navigation/types';
import { pickGalleryImage } from '../../utils/imagePicker';

type Props = NativeStackScreenProps<RootStackParamList, 'EditProfile'>;

export function EditProfileScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const { profile, updateProfile } = useUser();
  const { colors, spacing, radius, typography } = theme;
  const insets = useSafeAreaInsets();

  const [name, setName] = useState(profile.name);
  const [username, setUsername] = useState(profile.username);
  const [about, setAbout] = useState(profile.about);
  const [avatarUri, setAvatarUri] = useState<string | null>(profile.avatarUri);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handlePickAvatar = async () => {
    const uri = await pickGalleryImage();
    if (uri) setAvatarUri(uri);
  };

  const handleSave = async () => {
    if (saving) return;
    const cleanName = name.trim();
    const cleanUsername = username.trim().replace(/^@+/, '').toLowerCase();
    const cleanAbout = about.trim() || 'Available on Chatsapp';

    if (!cleanName) {
      setErrorText('Display name is required.');
      return;
    }
    if (!cleanUsername || /\s/.test(cleanUsername)) {
      setErrorText('Enter a valid username without spaces.');
      return;
    }

    setSaving(true);
    setErrorText(null);
    try {
      await updateProfile({
        name: cleanName,
        username: cleanUsername,
        about: cleanAbout,
        avatarUri,
      });
      navigation.goBack();
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={{
          padding: spacing.md,
          paddingBottom: Math.max(insets.bottom, spacing.xl),
        }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.avatarSection}>
          <Pressable onPress={handlePickAvatar} style={styles.avatarWrap}>
            <Avatar
              initials={getInitials(name || profile.name)}
              color={colors.primary}
              uri={avatarUri}
              size={92}
            />
            <View
              style={[
                styles.cameraBadge,
                { backgroundColor: colors.primary, borderColor: colors.background },
              ]}
            >
              <Camera size={14} color={colors.primaryText} />
            </View>
          </Pressable>

          <View style={styles.photoActions}>
            <Pressable
              onPress={handlePickAvatar}
              style={({ pressed }) => [
                styles.photoBtn,
                {
                  backgroundColor: colors.surfaceElevated,
                  borderRadius: radius.full,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Text style={[typography.caption, { color: colors.text, fontWeight: '600' }]}>
                Choose Photo
              </Text>
            </Pressable>

            {avatarUri ? (
              <Pressable
                onPress={() => setAvatarUri(null)}
                style={({ pressed }) => [
                  styles.photoBtn,
                  {
                    backgroundColor: colors.dangerSoft,
                    borderRadius: radius.full,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <Text style={[typography.caption, { color: colors.danger, fontWeight: '600' }]}>
                  Remove
                </Text>
              </Pressable>
            ) : null}
          </View>
        </View>

        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.lg,
              padding: spacing.md,
            },
          ]}
        >
          <Text style={[styles.label, { color: colors.textSecondary }]}>Display Name</Text>
          <TextInput
            value={name}
            onChangeText={(v) => {
              setName(v);
              if (errorText) setErrorText(null);
            }}
            placeholder="Your name"
            placeholderTextColor={colors.textMuted}
            maxLength={50}
            style={[
              styles.input,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
                color: colors.text,
                borderRadius: radius.md,
              },
            ]}
          />

          <Text style={[styles.label, { color: colors.textSecondary, marginTop: 14 }]}>
            Username
          </Text>
          <TextInput
            value={username}
            onChangeText={(v) => {
              setUsername(v);
              if (errorText) setErrorText(null);
            }}
            placeholder="username"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            autoCorrect={false}
            maxLength={30}
            style={[
              styles.input,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
                color: colors.text,
                borderRadius: radius.md,
              },
            ]}
          />

          <Text style={[styles.label, { color: colors.textSecondary, marginTop: 14 }]}>About</Text>
          <TextInput
            value={about}
            onChangeText={setAbout}
            placeholder="Available on Chatsapp"
            placeholderTextColor={colors.textMuted}
            multiline
            maxLength={140}
            style={[
              styles.input,
              styles.textArea,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
                color: colors.text,
                borderRadius: radius.md,
              },
            ]}
          />

          {errorText ? (
            <Text style={[styles.errorText, { color: colors.danger }]}>{errorText}</Text>
          ) : null}
        </View>

        <View style={styles.actionsRow}>
          <Pressable
            onPress={() => navigation.goBack()}
            style={({ pressed }) => [
              styles.actionBtn,
              {
                backgroundColor: colors.surfaceElevated,
                borderRadius: radius.md,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <X size={17} color={colors.text} />
            <Text style={[typography.label, { color: colors.text, marginLeft: 6 }]}>Cancel</Text>
          </Pressable>

          <Pressable
            onPress={handleSave}
            disabled={saving}
            style={({ pressed }) => [
              styles.actionBtn,
              {
                backgroundColor: colors.primary,
                borderRadius: radius.md,
                opacity: pressed || saving ? 0.85 : 1,
              },
            ]}
          >
            <Check size={17} color={colors.primaryText} />
            <Text style={[typography.label, { color: colors.primaryText, marginLeft: 6 }]}>
              Save Changes
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  avatarSection: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  avatarWrap: {
    position: 'relative',
  },
  cameraBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  photoBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  card: {
    borderWidth: StyleSheet.hairlineWidth,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
  },
  textArea: {
    minHeight: 74,
    textAlignVertical: 'top',
  },
  errorText: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 10,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
  },
});
