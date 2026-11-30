import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { ImageOff, X } from 'lucide-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '../../components/common/Avatar';
import { useChat } from '../../context/ChatContext';
import { RootStackParamList } from '../../navigation/types';
import { StatusUpdate } from '../../types/chat';

const STORY_DURATION_MS = 5000;

type Props = NativeStackScreenProps<RootStackParamList, 'StatusViewer'>;

export function StatusViewerScreen({ navigation, route }: Props) {
  const { statusId, statusIds } = route.params;
  const { statuses, markStatusViewed } = useChat();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();

  // Freeze ordered sequence at open time so marking items viewed doesn't shift indices mid-session.
  const [sequence] = useState<StatusUpdate[]>(() => {
    const byId = new Map(statuses.map((s) => [s.id, s]));
    const ordered = statusIds
      .map((id) => byId.get(id))
      .filter((s): s is StatusUpdate => Boolean(s));
    return ordered.length > 0 ? ordered : statuses;
  });

  const [currentIndex, setCurrentIndex] = useState(() => {
    const idx = sequence.findIndex((s) => s.id === statusId);
    return idx >= 0 ? idx : 0;
  });
  const [isPaused, setIsPaused] = useState(false);
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});

  const progressAnim = useRef(new Animated.Value(0)).current;
  const progressValueRef = useRef(0);
  const holdActiveRef = useRef(false);
  const animRef = useRef<Animated.CompositeAnimation | null>(null);

  const currentStatus = sequence[currentIndex];

  const closeViewer = useCallback(() => {
    animRef.current?.stop();
    navigation.goBack();
  }, [navigation]);

  const startAnimation = useCallback(
    (fromValue: number) => {
      animRef.current?.stop();
      progressAnim.setValue(fromValue);
      const remaining = Math.max(150, Math.round(STORY_DURATION_MS * (1 - fromValue)));
      const anim = Animated.timing(progressAnim, {
        toValue: 1,
        duration: remaining,
        easing: Easing.linear,
        useNativeDriver: false,
      });
      animRef.current = anim;
      anim.start(({ finished }) => {
        if (!finished) return;
        setCurrentIndex((idx) => {
          if (idx < sequence.length - 1) {
            return idx + 1;
          }
          navigation.goBack();
          return idx;
        });
      });
    },
    [navigation, progressAnim, sequence.length]
  );

  useEffect(() => {
    const id = progressAnim.addListener(({ value }) => {
      progressValueRef.current = value;
    });
    return () => {
      progressAnim.removeListener(id);
      animRef.current?.stop();
    };
  }, [progressAnim]);

  useEffect(() => {
    if (!currentStatus) {
      closeViewer();
      return;
    }
    markStatusViewed(currentStatus.id);
    progressValueRef.current = 0;
    setIsPaused(false);
    startAnimation(0);
  }, [closeViewer, currentIndex, currentStatus, markStatusViewed, startAnimation]);

  const goNext = () => {
    animRef.current?.stop();
    if (currentIndex < sequence.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      navigation.goBack();
    }
  };

  const goPrev = () => {
    animRef.current?.stop();
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    } else {
      progressValueRef.current = 0;
      startAnimation(0);
    }
  };

  const handleLongPress = () => {
    holdActiveRef.current = true;
    setIsPaused(true);
    animRef.current?.stop();
  };

  const handlePressOut = () => {
    if (!holdActiveRef.current) return;
    holdActiveRef.current = false;
    setIsPaused(false);
    startAnimation(progressValueRef.current);
  };

  const handleTap = (locationX: number) => {
    if (holdActiveRef.current) return;
    if (locationX < screenWidth * 0.35) {
      goPrev();
    } else {
      goNext();
    }
  };

  if (!currentStatus) {
    return null;
  }

  const isImageBroken = Boolean(failedIds[currentStatus.id]);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {isImageBroken ? (
        <View style={styles.fallbackContainer}>
          <ImageOff size={36} color="#A3A3A3" />
          <Text style={styles.fallbackTitle}>Status image unavailable</Text>
          <Text style={styles.fallbackSubtitle}>
            Tap right to continue or close the viewer.
          </Text>
        </View>
      ) : (
        <Image
          source={currentStatus.imageSource}
          style={styles.media}
          resizeMode="cover"
          onError={() =>
            setFailedIds((prev) => ({ ...prev, [currentStatus.id]: true }))
          }
        />
      )}

      <Pressable
        style={StyleSheet.absoluteFill}
        delayLongPress={180}
        onLongPress={handleLongPress}
        onPressOut={handlePressOut}
        onPress={(e) => handleTap(e.nativeEvent.locationX)}
      />

      <View
        pointerEvents="box-none"
        style={[styles.topOverlay, { paddingTop: Math.max(insets.top, 16) + 6 }]}
      >
        <View style={styles.progressRow}>
          {sequence.map((item, idx) => {
            const widthStyle =
              idx < currentIndex
                ? '100%'
                : idx > currentIndex
                ? '0%'
                : progressAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0%', '100%'],
                  });

            return (
              <View key={item.id} style={styles.progressTrack}>
                <Animated.View style={[styles.progressFill, { width: widthStyle }]} />
              </View>
            );
          })}
        </View>

        <View style={styles.headerRow}>
          <View style={styles.authorRow}>
            <Avatar
              initials={currentStatus.initials}
              color={currentStatus.avatarColor}
              size={40}
            />
            <View style={styles.authorMeta}>
              <Text style={styles.authorName} numberOfLines={1}>
                {currentStatus.contactName}
              </Text>
              <Text style={styles.timestamp} numberOfLines={1}>
                {currentStatus.timestamp}
              </Text>
            </View>
          </View>

          <View style={styles.headerActions}>
            {isPaused ? (
              <View style={styles.pausedPill}>
                <Text style={styles.pausedText}>Paused</Text>
              </View>
            ) : null}

            <Pressable
              accessibilityLabel="Close status viewer"
              onPress={closeViewer}
              hitSlop={10}
              style={({ pressed }) => [styles.closeBtn, { opacity: pressed ? 0.7 : 1 }]}
            >
              <X size={22} color="#FFFFFF" />
            </Pressable>
          </View>
        </View>
      </View>

      <View
        pointerEvents="none"
        style={[
          styles.bottomOverlay,
          { paddingBottom: Math.max(insets.bottom, 20) + 12 },
        ]}
      >
        {currentStatus.caption ? (
          <Text style={styles.caption}>{currentStatus.caption}</Text>
        ) : null}
        <Text style={styles.counter}>
          {currentIndex + 1} / {sequence.length} · Tap sides to navigate · Hold to pause
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  media: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  fallbackContainer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: '#111111',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  fallbackTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '600',
    marginTop: 12,
  },
  fallbackSubtitle: {
    color: '#A3A3A3',
    fontSize: 13,
    marginTop: 4,
    textAlign: 'center',
  },
  topOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 14,
    paddingBottom: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  progressRow: {
    flexDirection: 'row',
    gap: 5,
    marginBottom: 12,
  },
  progressTrack: {
    flex: 1,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.32)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 2,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  authorRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 10,
  },
  authorMeta: {
    flex: 1,
    marginLeft: 10,
  },
  authorName: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  timestamp: {
    color: '#D4D4D4',
    fontSize: 12,
    marginTop: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pausedPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  pausedText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.58)',
    alignItems: 'center',
  },
  caption: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 22,
  },
  counter: {
    color: '#D4D4D4',
    fontSize: 11,
    marginTop: 8,
    textAlign: 'center',
  },
});
