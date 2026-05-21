import { useMemo } from 'react';
import { useHabitsStore } from '../store/habitsStore';

export function useHeatmap(habitId: string, year: number) {
  const selectHeatmapData = useHabitsStore((state) => state.selectHeatmapData);
  return useMemo(() => selectHeatmapData(habitId, year), [habitId, year, selectHeatmapData]);
}
