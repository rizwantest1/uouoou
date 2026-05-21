import React, { memo, useCallback, useRef } from 'react';
import { View, StyleSheet, Text, Pressable } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withSpring,
  interpolateColor,
  runOnJS,
  Easing,
} from 'react-native-reanimated';
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../theme/ThemeProvider';
import { accentColors, AccentToken } from '../theme/colors';
import { Habit } from '../types';
import { Text as Typography } from '../typography/Text';

interface HabitRowProps {
  habit: Habit;
  isCompleted: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onArchive: () => void;
}

const SWIPE_THRESHOLD = 80;

function HabitRowComponent({
  habit,
  isCompleted,
  onToggle,
  onEdit,
  onArchive,
}: HabitRowProps) {
  const { colors, spacing, radii } = useTheme();
  const translateX = useSharedValue(0);
  const checkScale = useSharedValue(isCompleted ? 1 : 0);
  const rowBgOpacity = useSharedValue(isCompleted ? 1 : 0);

  const habitColor = accentColors[habit.colorToken];

  const handleToggle = useCallback(() => {
    Haptics.notificationAsync(
      isCompleted
        ? Haptics.NotificationFeedbackType.Warning
        : Haptics.NotificationFeedbackType.Success
    );
    onToggle();
  }, [isCompleted, onToggle]);

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      translateX.value = Math.max(-160, Math.min(0, event.translationX));
    })
    .onEnd(() => {
      if (translateX.value < -SWIPE_THRESHOLD) {
        translateX.value = withSpring(-160, { damping: 20, stiffness: 200 });
      } else {
        translateX.value = withSpring(0, { damping: 20, stiffness: 200 });
      }
    });

  const tapGesture = Gesture.Tap().onEnd(() => {
    if (translateX.value < -10) {
      translateX.value = withSpring(0, { damping: 20, stiffness: 200 });
    }
  });

  const composedGesture = Gesture.Race(panGesture, tapGesture);

  React.useEffect(() => {
    checkScale.value = withSpring(isCompleted ? 1 : 0, {
      damping: 12,
      stiffness: 180,
    });
    rowBgOpacity.value = withTiming(isCompleted ? 1 : 0, {
      duration: 250,
      easing: Easing.bezier(0.4, 0, 0.2, 1),
    });
  }, [isCompleted, checkScale, rowBgOpacity]);

  const rowAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const checkAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
    opacity: checkScale.value,
  }));

  const bgFillAnimatedStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      rowBgOpacity.value,
      [0, 1],
      ['transparent', `${habitColor}15`]
    ),
  }));

  const actionAnimatedStyle = useAnimatedStyle(() => ({
    opacity: translateX.value < -20 ? 1 : 0,
  }));

  const handleEdit = useCallback(() => {
    Haptics.selectionAsync();
    translateX.value = withSpring(0, { damping: 20, stiffness: 200 });
    onEdit();
  }, [onEdit, translateX]);

  const handleArchive = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    translateX.value = withSpring(0, { damping: 20, stiffness: 200 });
    onArchive();
  }, [onArchive, translateX]);

  const getFrequencyLabel = () => {
    switch (habit.frequency.kind) {
      case 'daily':
        return 'Daily';
      case 'weekly':
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        return habit.frequency.daysOfWeek.map((d) => days[d]).join(', ');
      case 'interval':
        return `Every ${habit.frequency.everyNDays} days`;
    }
  };

  return (
    <View style={styles.wrapper}>
      <Animated.View
        style={[
          styles.actionsContainer,
          { paddingVertical: spacing.xs },
          actionAnimatedStyle,
        ]}
      >
        <Pressable
          onPress={handleEdit}
          style={[styles.actionButton, { backgroundColor: colors.sky }]}
          accessibilityLabel="Edit habit"
          accessibilityRole="button"
        >
          <Text style={styles.actionText}>Edit</Text>
        </Pressable>
        <Pressable
          onPress={handleArchive}
          style={[styles.actionButton, { backgroundColor: colors.danger }]}
          accessibilityLabel="Archive habit"
          accessibilityRole="button"
        >
          <Text style={styles.actionText}>Archive</Text>
        </Pressable>
      </Animated.View>

      <GestureDetector gesture={composedGesture}>
        <Animated.View style={[rowAnimatedStyle, bgFillAnimatedStyle]}>
          <Pressable
            onPress={handleToggle}
            style={[
              styles.row,
              {
                backgroundColor: colors.bg.elevated,
                borderRadius: radii.md,
                paddingVertical: spacing.md,
                paddingHorizontal: spacing.md,
                marginHorizontal: spacing.md,
              },
            ]}
            accessibilityLabel={`${habit.name}, ${isCompleted ? 'completed' : 'not completed'}`}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: isCompleted }}
          >
            <View
              style={[
                styles.emojiCircle,
                {
                  backgroundColor: `${habitColor}15`,
                  borderRadius: radii.full,
                },
              ]}
            >
              <Text style={styles.emoji}>{habit.emoji}</Text>
            </View>

            <View style={[styles.content, { marginLeft: spacing.sm }]}>
              <Typography
                variant="headline"
                numberOfLines={1}
                style={[
                  isCompleted && {
                    textDecorationLine: 'line-through',
                    opacity: 0.6,
                  },
                ]}
              >
                {habit.name}
              </Typography>
              <Typography
                variant="caption"
                color="secondary"
                numberOfLines={1}
              >
                {getFrequencyLabel()}
              </Typography>
            </View>

            <View style={styles.checkContainer}>
              <Pressable
                onPress={handleToggle}
                style={[
                  styles.checkButton,
                  {
                    borderColor: isCompleted ? habitColor : colors.border.strong,
                    backgroundColor: isCompleted ? habitColor : 'transparent',
                    borderRadius: radii.full,
                  },
                ]}
                accessibilityLabel={isCompleted ? 'Mark as incomplete' : 'Mark as complete'}
                accessibilityRole="button"
              >
                <Animated.View style={checkAnimatedStyle}>
                  <Text style={styles.checkIcon}>✓</Text>
                </Animated.View>
              </Pressable>
            </View>
          </Pressable>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
    marginBottom: 8,
  },
  actionsContainer: {
    position: 'absolute',
    right: 16,
    top: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionButton: {
    width: 70,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
  },
  actionText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  emojiCircle: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 24,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  checkContainer: {
    marginLeft: 12,
  },
  checkButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
  },
  checkIcon: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
});

export const HabitRow = memo(HabitRowComponent);
