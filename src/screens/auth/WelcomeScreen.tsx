import { ArrowRight, MessageCircle, ShieldCheck } from 'lucide-react-native';
import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getInitials } from '../../context/ChatContext';
import { useTheme } from '../../context/ThemeContext';
import { useUser } from '../../context/UserContext';

interface WelcomeScreenProps {
  onContinueAsDemo: () => Promise<void>;
}

export function WelcomeScreen({ onContinueAsDemo }: WelcomeScreenProps) {
  const { theme } = useTheme();
  const { profile } = useUser();
  const { colors, spacing, radius, typography } = theme;
  const [submitting, setSubmitting] = useState(false);

  const handleContinue = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      await onContinueAsDemo();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <View style={[styles.container, { padding: spacing.lg }]}>
        <View style={styles.hero}>
          <View
            style={[
              styles.logoBadge,
              {
                backgroundColor: colors.primarySoft,
                borderRadius: radius.lg,
                marginBottom: spacing.md,
              },
            ]}
          >
            <MessageCircle size={40} color={colors.primary} strokeWidth={2.2} />
          </View>

          <Text style={[typography.title, { color: colors.text }]}>Chatsapp</Text>
          <Text
            style={[
              typography.body,
              styles.subtitle,
              { color: colors.textSecondary, marginTop: spacing.xs },
            ]}
          >
            Fast, clean messaging prototype built for local exploration.
          </Text>
        </View>

        <View
          style={[
            styles.demoCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.lg,
              padding: spacing.md,
            },
          ]}
        >
          <View style={styles.demoRow}>
            <View
              style={[
                styles.avatar,
                { backgroundColor: colors.primary, borderRadius: radius.full },
              ]}
            >
              <Text style={[typography.label, { color: colors.primaryText }]}>
                {getInitials(profile.name)}
              </Text>
            </View>
            <View style={styles.demoMeta}>
              <Text style={[typography.label, { color: colors.text }]}>{profile.name}</Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>
                @{profile.username} · {profile.about}
              </Text>
            </View>
          </View>

          <View style={[styles.localNote, { marginTop: spacing.sm }]}>
            <ShieldCheck size={16} color={colors.primary} />
            <Text style={[typography.caption, { color: colors.textSecondary, marginLeft: 6 }]}>
              Local demo profile stored securely on device
            </Text>
          </View>
        </View>

        <Pressable
          onPress={handleContinue}
          disabled={submitting}
          style={({ pressed }) => [
            styles.ctaButton,
            {
              backgroundColor: colors.primary,
              borderRadius: radius.md,
              paddingVertical: spacing.md,
              opacity: pressed || submitting ? 0.85 : 1,
            },
          ]}
        >
          {submitting ? (
            <ActivityIndicator color={colors.primaryText} />
          ) : (
            <View style={styles.ctaContent}>
              <Text style={[typography.label, { color: colors.primaryText }]}>
                Continue as Demo User
              </Text>
              <ArrowRight size={18} color={colors.primaryText} style={styles.ctaIcon} />
            </View>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: 'space-between',
  },
  hero: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoBadge: {
    width: 84,
    height: 84,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtitle: {
    textAlign: 'center',
    maxWidth: 290,
  },
  demoCard: {
    borderWidth: 1,
    marginBottom: 16,
  },
  demoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  demoMeta: {
    flex: 1,
  },
  localNote: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ctaButton: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  ctaContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ctaIcon: {
    marginLeft: 8,
  },
});
