import { create } from 'zustand';
import { persist, createJSONStorage, StateStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { format, parseISO, differenceInDays, startOfDay, isToday, isBefore, isAfter, addDays } from 'date-fns';
import { Habit, Completion, HabitsState, HabitFrequency } from '../types';
import { AccentToken } from '../theme/colors';

const STORAGE_KEY = '@habit_tracker_habits';

type MigrationFn = (state: unknown) => HabitsState;

const migrations: Record<number, MigrationFn> = {
  1: (state) => state as HabitsState,
};

const asyncStorageAdapter: StateStorage = {
  getItem: async (name: string): Promise<string | null> => {
    return AsyncStorage.getItem(name);
  },
  setItem: async (name: string, value: string): Promise<void> => {
    await AsyncStorage.setItem(name, value);
  },
  removeItem: async (name: string): Promise<void> => {
    await AsyncStorage.removeItem(name);
  },
};

interface HabitsStore extends HabitsState {
  addHabit: (habit: Omit<Habit, 'id' | 'createdAt' | 'archivedAt'>) => string;
  updateHabit: (id: string, updates: Partial<Habit>) => void;
  archiveHabit: (id: string) => void;
  deleteHabit: (id: string) => void;
  reorderHabits: (fromIndex: number, toIndex: number) => void;
  toggleCompletion: (habitId: string, date: string) => boolean;
  isCompleted: (habitId: string, date: string) => boolean;
  selectHabitsForDate: (date: string) => Habit[];
  selectStreak: (habitId: string) => { current: number; longest: number };
  selectCompletionRate: (habitId: string, rangeDays: number) => number;
  selectHeatmapData: (habitId: string, year: number) => { date: string; intensity: number }[];
  selectTodayProgress: () => { completed: number; total: number };
  exportData: () => string;
  resetAllData: () => void;
}

export const useHabitsStore = create<HabitsStore>()(
  persist(
    (set, get) => ({
      version: 1,
      habits: [],
      completions: [],

      addHabit: (habitData) => {
        const id = `habit_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
        const habit: Habit = {
          ...habitData,
          id,
          createdAt: new Date().toISOString(),
          archivedAt: null,
        };
        set((state) => ({
          habits: [...state.habits, habit],
        }));
        return id;
      },

      updateHabit: (id, updates) => {
        set((state) => ({
          habits: state.habits.map((h) => (h.id === id ? { ...h, ...updates } : h)),
        }));
      },

      archiveHabit: (id) => {
        set((state) => ({
          habits: state.habits.map((h) =>
            h.id === id ? { ...h, archivedAt: new Date().toISOString() } : h
          ),
        }));
      },

      deleteHabit: (id) => {
        set((state) => ({
          habits: state.habits.filter((h) => h.id !== id),
          completions: state.completions.filter((c) => c.habitId !== id),
        }));
      },

      reorderHabits: (fromIndex, toIndex) => {
        set((state) => {
          const newHabits = [...state.habits];
          const [removed] = newHabits.splice(fromIndex, 1);
          newHabits.splice(toIndex, 0, removed);
          return { habits: newHabits };
        });
      },

      toggleCompletion: (habitId, date) => {
        const state = get();
        const existing = state.completions.find(
          (c) => c.habitId === habitId && c.date === date
        );
        if (existing) {
          set((state) => ({
            completions: state.completions.filter((c) => c.id !== existing.id),
          }));
          return false;
        } else {
          const completion: Completion = {
            habitId,
            date,
            completedAt: new Date().toISOString(),
          };
          set((state) => ({
            completions: [...state.completions, completion],
          }));
          return true;
        }
      },

      isCompleted: (habitId, date) => {
        const state = get();
        return state.completions.some((c) => c.habitId === habitId && c.date === date);
      },

      selectHabitsForDate: (date) => {
        const state = get();
        const targetDate = parseISO(date);
        return state.habits.filter((habit) => {
          if (habit.archivedAt) {
            const archivedDate = parseISO(habit.archivedAt);
            if (isBefore(archivedDate, targetDate)) return false;
          }
          const createdDate = parseISO(habit.createdAt);
          if (isAfter(createdDate, targetDate)) return false;

          const { frequency } = habit;
          if (frequency.kind === 'daily') return true;
          if (frequency.kind === 'weekly') {
            const dayOfWeek = targetDate.getDay();
            return frequency.daysOfWeek.includes(dayOfWeek);
          }
          if (frequency.kind === 'interval') {
            const daysSinceCreation = differenceInDays(targetDate, createdDate);
            return daysSinceCreation % frequency.everyNDays === 0;
          }
          return false;
        });
      },

      selectStreak: (habitId) => {
        const state = get();
        const habitCompletions = state.completions
          .filter((c) => c.habitId === habitId)
          .map((c) => c.date)
          .sort()
          .reverse();

        if (habitCompletions.length === 0) return { current: 0, longest: 0 };

        let current = 0;
        let longest = 0;
        let streak = 0;
        let prevDate: Date | null = null;

        const today = format(startOfDay(new Date()), 'yyyy-MM-dd');
        const yesterday = format(addDays(startOfDay(new Date()), -1), 'yyyy-MM-dd');

        for (const dateStr of habitCompletions) {
          if (dateStr === today || dateStr === yesterday) {
            if (prevDate === null) {
              streak = 1;
            } else {
              const prev = parseISO(prevDate);
              const curr = parseISO(dateStr);
              const diff = differenceInDays(prev, curr);
              if (diff === 1) {
                streak++;
              } else {
                streak = 1;
              }
            }
            if (dateStr === today || dateStr === yesterday) {
              current = streak;
            }
            prevDate = dateStr;
          }
        }

        streak = 0;
        prevDate = null;

        for (const dateStr of habitCompletions) {
          if (prevDate === null) {
            streak = 1;
          } else {
            const prev = parseISO(prevDate);
            const curr = parseISO(dateStr);
            const diff = differenceInDays(prev, curr);
            if (diff === 1) {
              streak++;
            } else {
              streak = 1;
            }
          }
          longest = Math.max(longest, streak);
          prevDate = dateStr;
        }

        return { current, longest };
      },

      selectCompletionRate: (habitId, rangeDays) => {
        const state = get();
        const today = startOfDay(new Date());
        let completed = 0;
        let total = 0;

        for (let i = 0; i < rangeDays; i++) {
          const date = format(addDays(today, -i), 'yyyy-MM-dd');
          const habitsForDate = state.selectHabitsForDate(date);
          if (habitsForDate.some((h) => h.id === habitId)) {
            total++;
            if (state.isCompleted(habitId, date)) {
              completed++;
            }
          }
        }

        return total > 0 ? (completed / total) * 100 : 0;
      },

      selectHeatmapData: (habitId, year) => {
        const state = get();
        const result: { date: string; intensity: number }[] = [];
        const startDate = new Date(year, 0, 1);
        const endDate = new Date(year, 11, 31);

        let currentDate = startDate;
        while (isBefore(currentDate, endDate) || format(currentDate, 'yyyy-MM-dd') === format(endDate, 'yyyy-MM-dd')) {
          const dateStr = format(currentDate, 'yyyy-MM-dd');
          const habitsForDate = state.selectHabitsForDate(dateStr);
          const isScheduled = habitsForDate.some((h) => h.id === habitId);

          if (isScheduled) {
            const completed = state.isCompleted(habitId, dateStr);
            result.push({
              date: dateStr,
              intensity: completed ? 1 : 0,
            });
          }
          currentDate = addDays(currentDate, 1);
        }

        return result;
      },

      selectTodayProgress: () => {
        const state = get();
        const today = format(new Date(), 'yyyy-MM-dd');
        const todayHabits = state.selectHabitsForDate(today);
        const activeHabits = todayHabits.filter((h) => !h.archivedAt);
        const completed = activeHabits.filter((h) => state.isCompleted(h.id, today)).length;
        return { completed, total: activeHabits.length };
      },

      exportData: () => {
        const state = get();
        return JSON.stringify({ version: state.version, habits: state.habits, completions: state.completions }, null, 2);
      },

      resetAllData: () => {
        set({ version: 1, habits: [], completions: [] });
      },
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => asyncStorageAdapter),
      version: 1,
      migrate: (persistedState, persistedVersion) => {
        if (persistedVersion === undefined || persistedVersion === 1) {
          return persistedState as HabitsState;
        }
        const migrationFn = migrations[persistedVersion];
        if (!migrationFn) {
          return { version: 1, habits: [], completions: [] };
        }
        return migrationFn(persistedState);
      },
    }
  )
);
