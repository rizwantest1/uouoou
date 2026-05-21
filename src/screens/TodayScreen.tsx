import React, { useCallback, useRef, useMemo } from 'react';
import {
  View,
  StyleSheet,
  Text,
  Pressable,
  RefreshControl,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { format } from 'date-fns';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../theme/ThemeProvider';
import { Text as Typography } from '../typography/Text';
import { ProgressRing } from '../components/ui/ProgressRing';
import { EmptyState } from '../components/ui/EmptyState';
import { HabitRow } from '../components/HabitRow';
import HabitCelebration from '../components/HabitCelebration';
import { useHabitsStore } from '../store/habitsStore';
import { useGreeting } from '../hooks/useGreeting';
import { Habit } from '../types';

interface TodayScreenProps {
  onAddHabit: () => void;
  onEditHabit: (habit: Habit) => void;
}

export default function TodayScreen({ onAddHabit, onEditHabit }: TodayScreenProps) {
  const { colors, spacing, radii } = useTheme();
  const insets = useSafeAreaInsets();
  const greeting = useGreeting();
  const celebrationRef = useRef<{ play: (streak: number) => void }>(null);
  const [refreshing, setRefreshing] = React.useState(false);

  const today = useMemo(() => format(new Date(), 'yyyy-MM-dd'), []);
  const dateLabel = useMemo(() => format(new Date(), 'EEEE, MMMM d'), []);

  const habits = useHabitsStore((state) => state.habits);
  const selectHabitsForDate = useHabitsStore((state) => state.selectHabitsForDate);
  const isCompleted = useHabitsStore((state) => state.isCompleted);
  const toggleCompletion = useHabitsStore((state) => state.toggleCompletion);
  const archiveHabit = useHabitsStore((state) => state.archiveHabit);
  const selectStreak = useHabitsStore((state) => state.selectStreak);
  const selectTodayProgress = useHabitsStore((state) => state.selectTodayProgress);

  const todayHabits = useMemo(
    () => selectHabitsForDate(today).filter((h) => !h.archivedAt),
    [today, selectHabitsForDate]
  );

  const progress = useMemo(() => selectTodayProgress(), [selectTodayProgress]);
  const progressPercent = progress.total > 0 ? progress.completed / progress.total : 0;

  const overallStreak = useMemo(() => {
    if (todayHabits.length === 0) return 0;
    let maxStreak = 0;
    todayHabits.forEach((habit) => {
      const streak = selectStreak(habit.id);
      maxStreak = Math.max(maxStreak, streak.current);
    });
    return maxStreak;
  }, [todayHabits, selectStreak]);

  const handleToggle = useCallback(
    (habitId: string) => {
      const wasCompleted = isCompleted(habitId, today);
      toggleCompletion(habitId, today);

      if (!wasCompleted) {
        const streak = selectStreak(habitId);
        celebrationRef.current?.play(streak.current);
      }
    },
    [today, isCompleted, toggleCompletion, selectStreak]
  );

  const handleArchive = useCallback(
    (habitId: string) => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      archiveHabit(habitId);
    },
    [archiveHabit]
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 500);
  }, []);

  const renderItem = useCallback(
    ({ item, index }: { item: Habit; index: number }) => (
      <Animated.View entering={FadeInDown.delay(index * 40).duration(300)}>
        <HabitRow
          habit={item}
          isCompleted={isCompleted(item.id, today)}
          onToggle={() => handleToggle(item.id)}
          onEdit={() => onEditHabit(item)}
          onArchive={() => handleArchive(item.id)}
        />
      </Animated.View>
    ),
    [today, isCompleted, handleToggle, handleArchive, onEditHabit]
  );

  const ListHeader = useMemo(
    () => (
      <View style={[styles.header, { paddingTop: insets.top + spacing.md }]}>
        <View style={styles.headerTop}>
          <View>
            <Typography variant="headline" color="secondary">
              {greeting}
            </Typography>
            <Typography variant="caption" color="tertiary">
              {dateLabel}
            </Typography>
          </View>
          <Pressable
            style={[styles.settingsButton, { backgroundColor: colors.bg.elevated }]}
            accessibilityLabel="Settings"
            accessibilityRole="button"
          >
            <Text style={{ fontSize: 20 }}>⚙️</Text>
          </Pressable>
        </View>

        <Animated.View
          entering={FadeInDown.duration(400)}
          style={[
            styles.progressCard,
            {
              backgroundColor: colors.bg.elevated,
              borderRadius: radii.lg,
              padding: spacing.lg,
              marginTop: spacing.lg,
            },
          ]}
        >
          <View style={styles.progressContent}>
            <ProgressRing progress={progressPercent} size={100} strokeWidth={8}>
              <Typography variant="title">
                {progress.completed}/{progress.total}
              </Typography>
              <Typography variant="caption" color="secondary">
                done
              </Typography>
            </ProgressRing>
            <View style={[styles.streakInfo, { marginLeft: spacing.xl }]}>
              <Text style={styles.streakEmoji}>🔥</Text>
              <Typography variant="display">{overallStreak}</Typography>
              <Typography variant="caption" color="secondary">
                day streak
              </Typography>
            </View>
          </View>
        </Animated.View>

        <Typography
          variant="headline"
          style={{ marginTop: spacing.xl, marginBottom: spacing.sm, marginHorizontal: spacing.md }}
        >
          Today
        </Typography>
      </View>
    ),
    [greeting, dateLabel, progress, progressPercent, overallStreak, colors, spacing, radii, insets]
  );

  const ListEmpty = useMemo(
    () => (
      <EmptyState
        title="Nothing scheduled"
        description="Add a habit to start tracking your daily progress"
        actionLabel="Add habit"
        onAction={onAddHabit}
        icon={<Text style={{ fontSize: 64 }}>📝</Text>}
      />
    ),
    [onAddHabit]
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.bg.primary }]}>
      <HabitCelebration ref={celebrationRef} />

      <FlashList
        data={todayHabits}
        renderItem={renderItem}
        estimatedItemSize={80}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={ListEmpty}
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.accent.primary}
          />
        }
      />

      <Animated.View
        entering={FadeInDown.delay(300)}
        style={[
          styles.fab,
          {
            bottom: insets.bottom + 90,
            backgroundColor: colors.accent.primary,
            borderRadius: radii.full,
            padding: spacing.md,
          },
        ]}
      >
        <Pressable
          onPress={onAddHabit}
          style={styles.fabPressable}
          accessibilityLabel="Add new habit"
          accessibilityRole="button"
        >
          <Text style={styles.fabIcon}>+</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  settingsButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressCard: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  progressContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  streakInfo: {
    alignItems: 'center',
  },
  streakEmoji: {
    fontSize: 32,
  },
  fab: {
    position: 'absolute',
    right: 20,
    width: 56,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  fabPressable: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fabIcon: {
    fontSize: 32,
    color: '#FFFFFF',
    fontWeight: '300',
  },
});
