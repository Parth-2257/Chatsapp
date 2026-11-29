import { CommonActions } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Camera, Check, X } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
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
import { getInitials, useChat } from '../../context/ChatContext';
import { useTheme } from '../../context/ThemeContext';
import { MOCK_CONTACTS } from '../../data/mockData';
import { RootStackParamList } from '../../navigation/types';
import { pickLocalImage } from '../../utils/imagePicker';

type Props = NativeStackScreenProps<RootStackParamList, 'GroupDetailsSetup'>;

export function GroupDetailsSetupScreen({ navigation, route }: Props) {
  const { memberIds } = route.params;
  const { createGroup } = useChat();
  const { theme } = useTheme();
  const { colors, spacing, radius, typography } = theme;
  const insets = useSafeAreaInsets();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const selectedMembers = useMemo(
    () => MOCK_CONTACTS.filter((c) => memberIds.includes(c.id)),
    [memberIds]
  );

  const handlePickPhoto = async () => {
    const uri = await pickLocalImage();
    if (uri) {
      setAvatarUri(uri);
    }
  };

  const handleCreate = () => {
    if (submitting) return;
    const trimmedName = name.trim();
    if (!trimmedName) {
      setErrorText('Please enter a group name.');
      return;
    }

    setSubmitting(true);
    setErrorText(null);
    const groupId = createGroup({
      name: trimmedName,
      description: description.trim(),
      avatarUri,
      memberIds,
    });

    navigation.dispatch(
      CommonActions.reset({
        index: 1,
        routes: [{ name: 'MainTabs' }, { name: 'GroupChat', params: { groupId } }],
      })
    );
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { padding: spacing.md, paddingBottom: Math.max(insets.bottom, spacing.lg) },
        ]}
        keyboardShouldPersistTaps="handled"
      >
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
          <View style={styles.photoRow}>
            <Pressable
              accessibilityLabel="Select group photo"
              onPress={handlePickPhoto}
              style={styles.photoWrap}
            >
              <Avatar
                initials={getInitials(name || 'Group')}
                color="#262626"
                uri={avatarUri}
                size={68}
                shape="rounded"
              />
              <View
                style={[
                  styles.cameraBadge,
                  { backgroundColor: colors.primary, borderColor: colors.surface },
                ]}
              >
                <Camera size={13} color={colors.primaryText} />
              </View>
            </Pressable>

            <View style={styles.photoMeta}>
              <Text style={[typography.label, { color: colors.text }]}>Group photo</Text>
              <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]}>
                Tap to pick a local image
              </Text>
              {avatarUri ? (
                <Pressable
                  onPress={() => setAvatarUri(null)}
                  style={styles.removePhotoRow}
                >
                  <X size={13} color={colors.danger} />
                  <Text style={[styles.removePhotoText, { color: colors.danger }]}>
                    Remove photo
                  </Text>
                </Pressable>
              ) : null}
            </View>
          </View>

          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Group Name *</Text>
          <TextInput
            value={name}
            onChangeText={(value) => {
              setName(value);
              if (errorText) setErrorText(null);
            }}
            placeholder="e.g. Weekend Study Group"
            placeholderTextColor={colors.textMuted}
            maxLength={60}
            style={[
              styles.input,
              {
                backgroundColor: colors.background,
                borderColor: errorText ? colors.danger : colors.border,
                color: colors.text,
                borderRadius: radius.md,
              },
            ]}
          />
          {errorText ? (
            <Text style={[styles.errorText, { color: colors.danger }]}>{errorText}</Text>
          ) : null}

          <Text style={[styles.fieldLabel, { color: colors.textSecondary, marginTop: 14 }]}>
            Description (optional)
          </Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="What is this group about?"
            placeholderTextColor={colors.textMuted}
            multiline
            maxLength={200}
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
        </View>

        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.lg,
              padding: spacing.md,
              marginTop: spacing.md,
            },
          ]}
        >
          <Text style={[typography.label, { color: colors.text, marginBottom: 10 }]}>
            Members ({selectedMembers.length + 1})
          </Text>
          <Text style={[typography.caption, { color: colors.textSecondary, marginBottom: 12 }]}>
            Includes You (Alex Morgan) as group creator
          </Text>

          <View style={styles.memberGrid}>
            {selectedMembers.map((member) => (
              <View
                key={member.id}
                style={[
                  styles.memberChip,
                  {
                    backgroundColor: colors.surfaceElevated,
                    borderColor: colors.border,
                    borderRadius: radius.full,
                  },
                ]}
              >
                <Avatar initials={member.initials} color={member.avatarColor} size={24} />
                <Text style={[styles.memberName, { color: colors.text }]} numberOfLines={1}>
                  {member.name}
                </Text>
              </View>
            ))}
          </View>
        </View>

        <Pressable
          onPress={handleCreate}
          disabled={submitting}
          style={({ pressed }) => [
            styles.createBtn,
            {
              backgroundColor: colors.primary,
              borderRadius: radius.md,
              marginTop: spacing.lg,
              opacity: pressed || submitting ? 0.85 : 1,
            },
          ]}
        >
          <Check size={18} color={colors.primaryText} strokeWidth={2.5} />
          <Text style={[typography.label, { color: colors.primaryText, marginLeft: 8 }]}>
            Create Group
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  card: {
    borderWidth: StyleSheet.hairlineWidth,
  },
  photoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  photoWrap: {
    position: 'relative',
  },
  cameraBadge: {
    position: 'absolute',
    right: -3,
    bottom: -3,
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoMeta: {
    flex: 1,
    marginLeft: 14,
  },
  removePhotoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 4,
  },
  removePhotoText: {
    fontSize: 12,
    fontWeight: '600',
  },
  fieldLabel: {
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
    minHeight: 76,
    textAlignVertical: 'top',
  },
  errorText: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 6,
  },
  memberGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  memberChip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingLeft: 4,
    paddingRight: 10,
    paddingVertical: 4,
    gap: 6,
  },
  memberName: {
    fontSize: 13,
    fontWeight: '500',
    maxWidth: 120,
  },
  createBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
  },
});
