import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Bell,
  BellOff,
  Calendar,
  Camera,
  LogOut,
  Pencil,
  UserMinus,
  UserPlus,
  Users,
  X,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '../../components/common/Avatar';
import { EmptyState } from '../../components/common/EmptyState';
import { SectionHeader } from '../../components/common/SectionHeader';
import { SettingsItem } from '../../components/ui/SettingsItem';
import { getInitials, useChat } from '../../context/ChatContext';
import { useTheme } from '../../context/ThemeContext';
import { useUser } from '../../context/UserContext';
import { MOCK_CONTACTS } from '../../data/mockData';
import { RootStackParamList } from '../../navigation/types';
import { pickLocalImage } from '../../utils/imagePicker';

type Props = NativeStackScreenProps<RootStackParamList, 'GroupInfo'>;

export function GroupInfoScreen({ navigation, route }: Props) {
  const { groupId } = route.params;
  const { isDark, theme } = useTheme();
  const { profile } = useUser();
  const { colors, spacing, radius, typography } = theme;
  const insets = useSafeAreaInsets();

  const { getGroup, updateGroup, removeGroupMember, toggleGroupMute, leaveGroup } = useChat();
  const group = getGroup(groupId);

  const [editOpen, setEditOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editAvatarUri, setEditAvatarUri] = useState<string | null>(null);
  const [editError, setEditError] = useState<string | null>(null);

  const contactMembers = useMemo(() => {
    if (!group) return [];
    return group.memberIds
      .filter((id) => id !== profile.id)
      .map((id) => MOCK_CONTACTS.find((c) => c.id === id))
      .filter((c): c is NonNullable<typeof c> => Boolean(c));
  }, [group, profile.id]);

  if (!group) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <EmptyState
          icon={<Users size={28} color={colors.primary} />}
          title="Group not found"
          description="Unable to load group information."
          actionLabel="Go Back"
          onAction={() => navigation.goBack()}
        />
      </View>
    );
  }

  const openEditModal = () => {
    setEditName(group.name);
    setEditDesc(group.description);
    setEditAvatarUri(group.avatarUri);
    setEditError(null);
    setEditOpen(true);
  };

  const handlePickEditPhoto = async () => {
    const uri = await pickLocalImage();
    if (uri) setEditAvatarUri(uri);
  };

  const handleSaveEdit = () => {
    const trimmed = editName.trim();
    if (!trimmed) {
      setEditError('Group name is required.');
      return;
    }
    updateGroup(groupId, {
      name: trimmed,
      description: editDesc.trim(),
      avatarUri: editAvatarUri,
    });
    setEditOpen(false);
  };

  const handleConfirmRemove = (memberId: string, memberName: string) => {
    Alert.alert(
      'Remove Member',
      `Remove ${memberName} from ${group.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => removeGroupMember(groupId, memberId),
        },
      ]
    );
  };

  const handleConfirmLeave = () => {
    Alert.alert(
      'Leave Group',
      `Leave "${group.name}"? You will no longer be able to send messages in this group.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Leave Group',
          style: 'destructive',
          onPress: () => leaveGroup(groupId),
        },
      ]
    );
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, spacing.xl) }}
    >
      <View style={styles.hero}>
        <Avatar
          initials={group.initials}
          color={group.avatarColor}
          uri={group.avatarUri}
          size={88}
          shape="rounded"
        />
        <Text style={[typography.title, { color: colors.text, marginTop: spacing.md, textAlign: 'center' }]}>
          {group.name}
        </Text>
        <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 4 }]}>
          Group · {group.memberIds.length} member{group.memberIds.length === 1 ? '' : 's'}
        </Text>
        {group.description ? (
          <Text
            style={[
              typography.body,
              {
                color: colors.textSecondary,
                marginTop: spacing.sm,
                textAlign: 'center',
                paddingHorizontal: spacing.lg,
                fontSize: 14,
              },
            ]}
          >
            {group.description}
          </Text>
        ) : null}

        {!group.hasLeft ? (
          <View style={styles.actionRow}>
            <Pressable
              onPress={() => navigation.navigate('AddGroupMembers', { groupId })}
              style={({ pressed }) => [
                styles.pillBtn,
                {
                  backgroundColor: colors.primary,
                  borderRadius: radius.full,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <UserPlus size={15} color={colors.primaryText} />
              <Text style={[typography.label, { color: colors.primaryText, marginLeft: 6, fontSize: 14 }]}>
                Add Members
              </Text>
            </Pressable>

            <Pressable
              onPress={openEditModal}
              style={({ pressed }) => [
                styles.pillBtn,
                {
                  backgroundColor: colors.surfaceElevated,
                  borderColor: colors.border,
                  borderWidth: 1,
                  borderRadius: radius.full,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Pencil size={15} color={colors.text} />
              <Text style={[typography.label, { color: colors.text, marginLeft: 6, fontSize: 14 }]}>
                Edit Group
              </Text>
            </Pressable>
          </View>
        ) : null}
      </View>

      <SectionHeader title="Details & Notifications" />
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.md },
        ]}
      >
        <SettingsItem
          icon={<Calendar size={18} color={colors.primary} />}
          title="Created"
          subtitle={group.createdAt}
          showDivider
        />
        <SettingsItem
          icon={
            group.isMuted ? (
              <BellOff size={18} color={colors.primary} />
            ) : (
              <Bell size={18} color={colors.primary} />
            )
          }
          title="Mute notifications"
          subtitle={group.isMuted ? 'Group alerts muted' : 'Group alerts active'}
          trailing={
            <Switch
              value={group.isMuted}
              onValueChange={() => toggleGroupMute(groupId)}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={isDark ? colors.primaryText : '#FFFFFF'}
            />
          }
        />
      </View>

      <SectionHeader title="Members" rightText={`${group.memberIds.length}`} />
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.md },
        ]}
      >
        {!group.hasLeft ? (
          <View
            style={[
              styles.memberRow,
              contactMembers.length > 0 && {
                borderBottomWidth: StyleSheet.hairlineWidth,
                borderBottomColor: colors.border,
              },
            ]}
          >
            <Avatar
              initials={getInitials(profile.name)}
              color="#111111"
              size={42}
              uri={profile.avatarUri}
            />
            <View style={styles.memberMeta}>
              <Text style={[typography.label, { color: colors.text, fontSize: 15 }]}>
                {profile.name} (You)
              </Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>
                @{profile.username}
              </Text>
            </View>
            <View style={[styles.roleBadge, { backgroundColor: colors.surfaceElevated }]}>
              <Text style={[styles.roleText, { color: colors.text }]}>Creator</Text>
            </View>
          </View>
        ) : null}

        {contactMembers.map((member, index) => (
          <View
            key={member.id}
            style={[
              styles.memberRow,
              index < contactMembers.length - 1 && {
                borderBottomWidth: StyleSheet.hairlineWidth,
                borderBottomColor: colors.border,
              },
            ]}
          >
            <Avatar
              initials={member.initials}
              color={member.avatarColor}
              size={42}
              isOnline={member.isOnline}
            />
            <View style={styles.memberMeta}>
              <Text style={[typography.label, { color: colors.text, fontSize: 15 }]}>
                {member.name}
              </Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>
                @{member.username} · {member.about}
              </Text>
            </View>

            {!group.hasLeft ? (
              <Pressable
                accessibilityLabel={`Remove ${member.name}`}
                onPress={() => handleConfirmRemove(member.id, member.name)}
                hitSlop={8}
                style={({ pressed }) => [
                  styles.removeBtn,
                  {
                    backgroundColor: colors.dangerSoft,
                    opacity: pressed ? 0.75 : 1,
                  },
                ]}
              >
                <UserMinus size={16} color={colors.danger} />
              </Pressable>
            ) : null}
          </View>
        ))}

        {group.memberIds.length === 0 ? (
          <Text style={[typography.caption, styles.emptyMembers, { color: colors.textSecondary }]}>
            No active members remain in this group.
          </Text>
        ) : null}
      </View>

      <View style={styles.leaveSection}>
        {group.hasLeft ? (
          <View
            style={[
              styles.leftNote,
              { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.md },
            ]}
          >
            <Text style={[typography.caption, { color: colors.textSecondary, textAlign: 'center' }]}>
              You have left this group.
            </Text>
          </View>
        ) : (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.md },
            ]}
          >
            <SettingsItem
              icon={<LogOut size={18} color={colors.danger} />}
              title="Leave Group"
              subtitle="Stop receiving or sending new messages"
              onPress={handleConfirmLeave}
              destructive
            />
          </View>
        )}
      </View>

      <Modal
        visible={editOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setEditOpen(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setEditOpen(false)}>
          <Pressable
            style={[
              styles.modalCard,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
                borderRadius: radius.lg,
              },
            ]}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.modalHeader}>
              <Text style={[typography.heading, { color: colors.text, fontSize: 18 }]}>
                Edit Group
              </Text>
              <Pressable onPress={() => setEditOpen(false)} hitSlop={8}>
                <X size={20} color={colors.textSecondary} />
              </Pressable>
            </View>

            <View style={styles.editPhotoRow}>
              <Pressable onPress={handlePickEditPhoto} style={styles.photoWrap}>
                <Avatar
                  initials={getInitials(editName || group.name)}
                  color={group.avatarColor}
                  uri={editAvatarUri}
                  size={64}
                  shape="rounded"
                />
                <View
                  style={[
                    styles.cameraBadge,
                    { backgroundColor: colors.primary, borderColor: colors.background },
                  ]}
                >
                  <Camera size={12} color={colors.primaryText} />
                </View>
              </Pressable>
              <View style={styles.editPhotoActions}>
                <Pressable onPress={handlePickEditPhoto}>
                  <Text style={[typography.label, { color: colors.text, fontSize: 14 }]}>
                    Change group photo
                  </Text>
                </Pressable>
                {editAvatarUri ? (
                  <Pressable onPress={() => setEditAvatarUri(null)} style={{ marginTop: 4 }}>
                    <Text style={[typography.caption, { color: colors.danger }]}>Remove photo</Text>
                  </Pressable>
                ) : null}
              </View>
            </View>

            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Group Name *</Text>
            <TextInput
              value={editName}
              onChangeText={(value) => {
                setEditName(value);
                if (editError) setEditError(null);
              }}
              placeholder="Group name"
              placeholderTextColor={colors.textMuted}
              maxLength={60}
              style={[
                styles.input,
                {
                  backgroundColor: colors.surface,
                  borderColor: editError ? colors.danger : colors.border,
                  color: colors.text,
                  borderRadius: radius.md,
                },
              ]}
            />
            {editError ? (
              <Text style={[styles.errorText, { color: colors.danger }]}>{editError}</Text>
            ) : null}

            <Text style={[styles.fieldLabel, { color: colors.textSecondary, marginTop: 12 }]}>
              Description
            </Text>
            <TextInput
              value={editDesc}
              onChangeText={setEditDesc}
              placeholder="Optional group description"
              placeholderTextColor={colors.textMuted}
              multiline
              maxLength={200}
              style={[
                styles.input,
                styles.textArea,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  color: colors.text,
                  borderRadius: radius.md,
                },
              ]}
            />

            <View style={styles.modalButtons}>
              <Pressable
                onPress={() => setEditOpen(false)}
                style={[
                  styles.modalBtn,
                  { backgroundColor: colors.surfaceElevated, borderRadius: radius.md },
                ]}
              >
                <Text style={[typography.label, { color: colors.text }]}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleSaveEdit}
                style={[
                  styles.modalBtn,
                  { backgroundColor: colors.primary, borderRadius: radius.md },
                ]}
              >
                <Text style={[typography.label, { color: colors.primaryText }]}>Save</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  hero: {
    alignItems: 'center',
    paddingVertical: 22,
    paddingHorizontal: 16,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  pillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  card: {
    marginHorizontal: 16,
    marginBottom: 8,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  memberMeta: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  roleBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  roleText: {
    fontSize: 11,
    fontWeight: '700',
  },
  removeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyMembers: {
    padding: 16,
    textAlign: 'center',
  },
  leaveSection: {
    marginTop: 12,
  },
  leftNote: {
    marginHorizontal: 16,
    padding: 14,
    borderWidth: StyleSheet.hairlineWidth,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.48)',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  modalCard: {
    borderWidth: 1,
    padding: 18,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  editPhotoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  photoWrap: {
    position: 'relative',
  },
  cameraBadge: {
    position: 'absolute',
    right: -3,
    bottom: -3,
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editPhotoActions: {
    marginLeft: 14,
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
    minHeight: 72,
    textAlignVertical: 'top',
  },
  errorText: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  modalBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
  },
});
