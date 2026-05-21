import { useMemo } from 'react';
import { useHabitsStore } from '../store/habitsStore';

export function useStreak(habitId: string) {
  const selectStreak = useHabitsStore((state) => state.selectStreak);
  return useMemo(() => selectStreak(habitId), [habitId, selectStreak]);
}
