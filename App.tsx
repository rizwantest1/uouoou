import React, { useState, useCallback, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider, useTheme } from './src/theme/ThemeProvider';
import OnboardingScreen from './src/screens/OnboardingScreen';
import TodayScreen from './src/screens/TodayScreen';
import InsightsScreen from './src/screens/InsightsScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import HabitCreationSheet from './src/components/HabitCreationSheet';
import { CustomTabBar } from './src/components/CustomTabBar';
import { Habit } from './src/types';
import { AccentToken } from './src/theme/colors';

type TabName = 'Today' | 'Insights' | 'Settings';

const reportDebug = (
  hypothesisId: 'A' | 'B' | 'C' | 'D' | 'E',
  location: string,
  msg: string,
  data: Record<string, unknown> = {}
) => {
  fetch('http://127.0.0.1:7777/event', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      sessionId: 'web-blank-screen',
      runId: 'pre-fix',
      hypothesisId,
      location,
      msg: `[DEBUG] ${msg}`,
      data,
      ts: Date.now(),
    }),
  }).catch(() => {});
};

function AppContent() {
  const { colors, isDark } = useTheme();
  const [isOnboardingCompleted, setIsOnboardingCompleted] = useState(false);
  const [activeTab, setActiveTab] = useState<TabName>('Today');
  const [isSheetVisible, setIsSheetVisible] = useState(false);
  const [editingHabit, setEditingHabit] = useState<{
    id: string;
    name: string;
    emoji: string;
    colorToken: AccentToken;
    frequency: import('./src/types').HabitFrequency;
    reminderTime: string | null;
  } | null>(null);

  const handleOnboardingComplete = useCallback(() => {
    setIsOnboardingCompleted(true);
  }, []);

  const handleAddHabit = useCallback(() => {
    setEditingHabit(null);
    setIsSheetVisible(true);
  }, []);

  const handleEditHabit = useCallback((habit: Habit) => {
    setEditingHabit({
      id: habit.id,
      name: habit.name,
      emoji: habit.emoji,
      colorToken: habit.colorToken,
      frequency: habit.frequency,
      reminderTime: habit.reminderTime,
    });
    setIsSheetVisible(true);
  }, []);

  const handleCloseSheet = useCallback(() => {
    setIsSheetVisible(false);
    setEditingHabit(null);
  }, []);

  const handleTabPress = useCallback((tab: TabName) => {
    setActiveTab(tab);
  }, []);

  useEffect(() => {
    // #region debug-point A:app-content-mounted
    reportDebug('A', 'App.tsx:AppContent', 'AppContent mounted', {
      isOnboardingCompleted,
      activeTab,
      isSheetVisible,
      hasEditingHabit: Boolean(editingHabit),
    });
    // #endregion
  }, []);

  useEffect(() => {
    // #region debug-point A:app-content-state
    reportDebug('A', 'App.tsx:AppContent', 'AppContent state changed', {
      isOnboardingCompleted,
      activeTab,
      isSheetVisible,
      hasEditingHabit: Boolean(editingHabit),
    });
    // #endregion
  }, [activeTab, editingHabit, isOnboardingCompleted, isSheetVisible]);

  const renderScreen = () => {
    // #region debug-point C:render-screen
    reportDebug('C', 'App.tsx:renderScreen', 'Rendering active screen', {
      activeTab,
    });
    // #endregion
    switch (activeTab) {
      case 'Today':
        return (
          <TodayScreen
            onAddHabit={handleAddHabit}
            onEditHabit={handleEditHabit}
          />
        );
      case 'Insights':
        return <InsightsScreen />;
      case 'Settings':
        return <SettingsScreen />;
    }
  };

  if (!isOnboardingCompleted) {
    // #region debug-point A:onboarding-branch
    reportDebug('A', 'App.tsx:onboarding', 'Rendering onboarding branch', {
      isDark,
      backgroundColor: colors.bg.primary,
    });
    // #endregion
    return (
      <>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <OnboardingScreen onComplete={handleOnboardingComplete} />
      </>
    );
  }

  // #region debug-point C:main-branch
  reportDebug('C', 'App.tsx:main', 'Rendering main branch', {
    isDark,
    activeTab,
    backgroundColor: colors.bg.primary,
  });
  // #endregion
  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <View style={[styles.container, { backgroundColor: colors.bg.primary }]}>
        {renderScreen()}
        <CustomTabBar activeTab={activeTab} onTabPress={handleTabPress} />
        <HabitCreationSheet
          isVisible={isSheetVisible}
          onClose={handleCloseSheet}
          editHabit={editingHabit}
        />
      </View>
    </>
  );
}

export default function App() {
  useEffect(() => {
    // #region debug-point B:app-root-mounted
    reportDebug('B', 'App.tsx:App', 'App root mounted');
    // #endregion
  }, []);

  return (
    <GestureHandlerRootView style={styles.container}>
      <SafeAreaProvider>
        <ThemeProvider>
          <AppContent />
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
