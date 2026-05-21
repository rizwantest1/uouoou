import { AccentToken } from '../theme/colors';

export type HabitFrequency =
  | { kind: 'daily' }
  | { kind: 'weekly'; daysOfWeek: number[] }
  | { kind: 'interval'; everyNDays: number };

export interface Habit {
  id: string;
  name: string;
  emoji: string;
  colorToken: AccentToken;
  frequency: HabitFrequency;
  reminderTime: string | null;
  createdAt: string;
  archivedAt: string | null;
}

export interface Completion {
  habitId: string;
  date: string;
  completedAt: string;
}

export type HabitsStateV1 = {
  version: 1;
  habits: Habit[];
  completions: Completion[];
};

export type HabitsState = HabitsStateV1;

export type OnboardingSlide = 'welcome' | 'howItWorks' | 'firstHabit';

export type HabitCreationStep =
  | 'name'
  | 'emoji'
  | 'color'
  | 'frequency'
  | 'reminder'
  | 'review';

export interface StreakInfo {
  current: number;
  longest: number;
}

export interface HeatmapCell {
  date: string;
  count: number;
  maxCount: number;
}

export type TabRoute = 'Today' | 'Insights' | 'Settings';
