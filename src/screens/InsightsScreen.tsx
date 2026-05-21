import React, { useState, useCallback, useMemo } from 'react';
import { View, StyleSheet, Text, ScrollView, Pressable, Dimensions } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Rect, Line, Text as SvgText } from 'react-native-svg';
import { format, startOfYear, endOfYear, eachDayOfInterval, getDay, parseISO, startOfWeek, addDays, getWeek, isSameDay } from 'date-fns';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../theme/ThemeProvider';
import { Text as Typography } from '../typography/Text';
import { EmptyState } from '../components/ui/EmptyState';
import { useHabitsStore } from '../store/habitsStore';
import { accentColors } from '../theme/colors';
import { Habit } from '../types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CELL_SIZE = 12;
const CELL_GAP = 2;
const WEEKS_TO_SHOW = 53;
const DAYS_IN_WEEK = 7;

interface HeatmapGridProps {
  habit: Habit;
  year: number;
}

function HeatmapGrid({ habit, year }: HeatmapGridProps) {
  const { colors } = useTheme();
  const habitColor = accentColors[habit.colorToken];
  const completions = useHabitsStore((state) => state.completions);
  const selectHabitsForDate = useHabitsStore((state) => state.selectHabitsForDate);

  const heatmapData = useMemo(() => {
    const start = startOfYear(new Date(year, 0, 1));
    const end = endOfYear(new Date(year, 0, 1));
    const days = eachDayOfInterval({ start, end });

    return days.map((day) => {
      const dateStr = format(day, 'yyyy-MM-dd');
      const habitsForDay = selectHabitsForDate(dateStr);
      const isScheduled = habitsForDay.some((h) => h.id === habit.id);
      const isCompleted = completions.some(
        (c) => c.habitId === habit.id && c.date === dateStr
      );

      let intensity = 0;
      if (isScheduled && isCompleted) intensity = 1;
      else if (isScheduled) intensity = 0;

      return {
        date: dateStr,
        dayOfWeek: getDay(day),
        week: getWeek(day),
        intensity,
        isScheduled,
      };
    });
  }, [year, habit.id, completions, selectHabitsForDate]);

  const maxWeek = Math.max(...heatmapData.map((d) => d.week));
  const svgWidth = (maxWeek + 1) * (CELL_SIZE + CELL_GAP) + 30;
  const svgHeight = DAYS_IN_WEEK * (CELL_SIZE + CELL_GAP) + 20;

  const getOpacity = (intensity: number) => {
    if (intensity === 0) return 0.1;
    if (intensity === 1) return 1;
    return 0.1;
  };

  return (
    <View style={styles.heatmapContainer}>
      <Svg width={svgWidth} height={svgHeight}>
        <Line x1={25} y1={10} x2={25} y2={svgHeight - 10} stroke={colors.border.subtle} strokeWidth={1} />
        <Line x1={25} y1={svgHeight - 10} x2={svgWidth} y2={svgHeight - 10} stroke={colors.border.subtle} strokeWidth={1} />

        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
          <SvgText
            key={day + index}
            x={0}
            y={20 + index * (CELL_SIZE + CELL_GAP) + CELL_SIZE - 2}
            fontSize={8}
            fill={colors.text.tertiary}
          >
            {day}
          </SvgText>
        ))}

        {heatmapData.map((cell) => {
          const x = 30 + cell.week * (CELL_SIZE + CELL_GAP);
          const y = 10 + cell.dayOfWeek * (CELL_SIZE + CELL_GAP);
          const fill = cell.isScheduled || cell.intensity > 0 ? habitColor : colors.border.subtle;
          const opacity = cell.intensity > 0 ? getOpacity(cell.intensity) : 0.15;

          return (
            <Rect
              key={cell.date}
              x={x}
              y={y}
              width={CELL_SIZE}
              height={CELL_SIZE}
              rx={2}
              fill={fill}
              opacity={opacity}
            />
          );
        })}
      </Svg>
    </View>
  );
}

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  sparklineData?: number[];
  color?: string;
  delay: number;
}

function StatCard({ title, value, subtitle, sparklineData, color, delay }: StatCardProps) {
  const { colors, spacing, radii } = useTheme();

  const maxSparkValue = sparklineData ? Math.max(...sparklineData, 1) : 1;

  return (
    <Animated.View
      entering={FadeInDown.delay(delay).duration(300)}
      style={[
        styles.statCard,
        {
          backgroundColor: colors.bg.elevated,
          borderRadius: radii.lg,
          padding: spacing.md,
        },
      ]}
    >
      <Typography variant="caption" color="secondary">
        {title}
      </Typography>
      <Typography variant="largeTitle" style={{ marginTop: spacing.xxs }}>
        {value}
      </Typography>
      {subtitle && (
        <Typography variant="caption" color="tertiary" style={{ marginTop: spacing.xxs }}>
          {subtitle}
        </Typography>
      )}
      {sparklineData && (
        <View style={styles.sparkline}>
          <Svg width="100%" height={30}>
            {sparklineData.map((value, index) => {
              const x = (index / (sparklineData.length - 1)) * 100;
              const y = 30 - (value / maxSparkValue) * 25;
              const nextY =
                index < sparklineData.length - 1
                  ? 30 - (sparklineData[index + 1] / maxSparkValue) * 25
                  : y;

              return (
                <Line
                  key={index}
                  x1={`${x}%`}
                  y1={y}
                  x2={`${((index + 1) / (sparklineData.length - 1)) * 100}%`}
                  y2={nextY}
                  stroke={color || colors.accent.primary}
                  strokeWidth={2}
                  strokeLinecap="round"
                />
              );
            })}
          </Svg>
        </View>
      )}
    </Animated.View>
  );
}

interface InsightsScreenProps {}

export default function InsightsScreen({}: InsightsScreenProps) {
  const { colors, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const [selectedHabitId, setSelectedHabitId] = useState<string | null>(null);

  const habits = useHabitsStore((state) => state.habits);
  const completions = useHabitsStore((state) => state.completions);
  const selectStreak = useHabitsStore((state) => state.selectStreak);
  const selectCompletionRate = useHabitsStore((state) => state.selectCompletionRate);

  const activeHabits = useMemo(
    () => habits.filter((h) => !h.archivedAt),
    [habits]
  );

  const selectedHabit = useMemo(
    () => activeHabits.find((h) => h.id === selectedHabitId) || activeHabits[0] || null,
    [activeHabits, selectedHabitId]
  );

  const currentYear = new Date().getFullYear();

  const stats = useMemo(() => {
    if (!selectedHabit) return null;

    const streak = selectStreak(selectedHabit.id);
    const monthRate = selectCompletionRate(selectedHabit.id, 30);
    const allTimeCompletions = completions.filter(
      (c) => c.habitId === selectedHabit.id
    ).length;

    const last30Days = Array.from({ length: 30 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (29 - i));
      const dateStr = format(date, 'yyyy-MM-dd');
      const dayCompletions = completions.filter(
        (c) => c.habitId === selectedHabit.id && c.date === dateStr
      );
      return dayCompletions.length > 0 ? 1 : 0;
    });

    return {
      currentStreak: streak.current,
      longestStreak: streak.longest,
      monthRate: Math.round(monthRate),
      allTimeCompletions,
      last30Days,
    };
  }, [selectedHabit, completions, selectStreak, selectCompletionRate]);

  const handleSelectHabit = useCallback(
    (habitId: string) => {
      Haptics.selectionAsync();
      setSelectedHabitId(habitId);
    },
    []
  );

  if (activeHabits.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: colors.bg.primary }]}>
        <EmptyState
          title="No insights yet"
          description="Add some habits to start tracking your progress"
          icon={<Text style={{ fontSize: 64 }}>📊</Text>}
        />
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.bg.primary }]}
      contentContainerStyle={{ paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + 100 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={{ paddingHorizontal: spacing.md }}>
        <Typography variant="largeTitle" style={{ marginBottom: spacing.lg }}>
          Insights
        </Typography>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.habitChips}
          contentContainerStyle={{ gap: spacing.xs }}
        >
          {activeHabits.map((habit) => {
            const isSelected = habit.id === selectedHabit?.id;
            const habitColor = accentColors[habit.colorToken];
            return (
              <Pressable
                key={habit.id}
                onPress={() => handleSelectHabit(habit.id)}
                style={[
                  styles.habitChip,
                  {
                    backgroundColor: isSelected ? habitColor : colors.bg.elevated,
                    borderRadius: radii.full,
                    paddingVertical: spacing.xs,
                    paddingHorizontal: spacing.md,
                  },
                ]}
              >
                <Text style={{ fontSize: 16 }}>{habit.emoji}</Text>
                <Typography
                  variant="callout"
                  weight="medium"
                  style={{ marginLeft: spacing.xxs }}
                  color={isSelected ? 'primary' : 'secondary'}
                >
                  {habit.name}
                </Typography>
              </Pressable>
            );
          })}
        </ScrollView>

        {selectedHabit && stats && (
          <>
            <Animated.View
              entering={FadeInDown.duration(400)}
              style={[
                styles.heatmapCard,
                {
                  backgroundColor: colors.bg.elevated,
                  borderRadius: radii.lg,
                  padding: spacing.md,
                  marginTop: spacing.lg,
                },
              ]}
            >
              <Typography variant="headline" style={{ marginBottom: spacing.md }}>
                {currentYear} Activity
              </Typography>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <HeatmapGrid habit={selectedHabit} year={currentYear} />
              </ScrollView>
              <View style={styles.heatmapLegend}>
                <Typography variant="caption" color="tertiary">
                  Less
                </Typography>
                <View style={[styles.legendCell, { backgroundColor: colors.border.subtle, opacity: 0.3 }]} />
                <View style={[styles.legendCell, { backgroundColor: accentColors[selectedHabit.colorToken], opacity: 0.3 }]} />
                <View style={[styles.legendCell, { backgroundColor: accentColors[selectedHabit.colorToken], opacity: 0.6 }]} />
                <View style={[styles.legendCell, { backgroundColor: accentColors[selectedHabit.colorToken] }]} />
                <Typography variant="caption" color="tertiary">
                  More
                </Typography>
              </View>
            </Animated.View>

            <View style={styles.statsGrid}>
              <StatCard
                title="Current Streak"
                value={stats.currentStreak}
                subtitle="days"
                color={colors.streak.primary}
                delay={0}
              />
              <StatCard
                title="Longest Streak"
                value={stats.longestStreak}
                subtitle="days"
                color={colors.streak.primary}
                delay={100}
              />
              <StatCard
                title="This Month"
                value={`${stats.monthRate}%`}
                sparklineData={stats.last30Days}
                color={accentColors[selectedHabit.colorToken]}
                delay={200}
              />
              <StatCard
                title="All Time"
                value={stats.allTimeCompletions}
                subtitle="completions"
                delay={300}
              />
            </View>
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  habitChips: {
    marginBottom: 8,
  },
  habitChip: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heatmapCard: {
    marginBottom: 16,
  },
  heatmapContainer: {
    paddingVertical: 8,
  },
  heatmapLegend: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    marginTop: 8,
  },
  legendCell: {
    width: 12,
    height: 12,
    borderRadius: 2,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    width: '47%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  sparkline: {
    marginTop: 8,
    height: 30,
  },
});
