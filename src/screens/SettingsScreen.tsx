import React, { useState, useCallback } from 'react';
import { View, StyleSheet, Text, ScrollView, Pressable, Switch, Alert, Share } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../theme/ThemeProvider';
import { ThemeMode } from '../theme/ThemeProvider';
import { Text as Typography } from '../typography/Text';
import { accentColors, AccentToken } from '../theme/colors';
import { useHabitsStore } from '../store/habitsStore';

const COLOR_OPTIONS: AccentToken[] = [
  'coral', 'emerald', 'amber', 'violet', 'sky', 'rose', 'teal', 'indigo',
];

interface SettingsRowProps {
  title: string;
  subtitle?: string;
  onPress?: () => void;
  rightElement?: React.ReactNode;
  danger?: boolean;
}

function SettingsRow({ title, subtitle, onPress, rightElement, danger }: SettingsRowProps) {
  const { colors, spacing } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.settingsRow,
        {
          backgroundColor: colors.bg.elevated,
          paddingVertical: spacing.md,
          paddingHorizontal: spacing.md,
          borderRadius: 12,
        },
      ]}
      accessibilityLabel={title}
      accessibilityRole="button"
    >
      <View style={{ flex: 1 }}>
        <Typography variant="body" color={danger ? 'danger' : 'primary'}>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="caption" color="secondary" style={{ marginTop: spacing.xxs }}>
            {subtitle}
          </Typography>
        )}
      </View>
      {rightElement}
    </Pressable>
  );
}

interface SettingsScreenProps {}

export default function SettingsScreen({}: SettingsScreenProps) {
  const { colors, spacing, radii, mode, setMode, accentColor, setAccentColor } = useTheme();
  const insets = useSafeAreaInsets();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const exportData = useHabitsStore((state) => state.exportData);
  const resetAllData = useHabitsStore((state) => state.resetAllData);

  const handleThemeChange = useCallback(
    (newMode: ThemeMode) => {
      Haptics.selectionAsync();
      setMode(newMode);
    },
    [setMode]
  );

  const handleColorChange = useCallback(
    (color: AccentToken) => {
      Haptics.selectionAsync();
      setAccentColor(color);
    },
    [setAccentColor]
  );

  const handleExportData = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const data = exportData();
    try {
      await Share.share({
        message: data,
        title: 'Habit Tracker Data',
      });
    } catch {
    }
  }, [exportData]);

  const handleResetData = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    Alert.alert(
      'Reset all data?',
      'This will permanently delete all your habits and progress. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Are you sure?',
              'All data will be lost forever.',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Yes, reset',
                  style: 'destructive',
                  onPress: () => {
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                    resetAllData();
                  },
                },
              ]
            );
          },
        },
      ]
    );
  }, [resetAllData]);

  const themeModes: { value: ThemeMode; label: string }[] = [
    { value: 'system', label: 'System' },
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
  ];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.bg.primary }]}
      contentContainerStyle={{
        paddingTop: insets.top + spacing.md,
        paddingBottom: insets.bottom + 100,
      }}
      showsVerticalScrollIndicator={false}
    >
      <View style={{ paddingHorizontal: spacing.md }}>
        <Typography variant="largeTitle" style={{ marginBottom: spacing.lg }}>
          Settings
        </Typography>

        <Animated.View entering={FadeInDown.duration(300)}>
          <Typography
            variant="caption"
            color="secondary"
            style={{ marginBottom: spacing.sm, marginLeft: spacing.xs }}
          >
            APPEARANCE
          </Typography>
          <View
            style={[
              styles.section,
              {
                backgroundColor: colors.bg.elevated,
                borderRadius: radii.md,
                padding: spacing.xs,
                marginBottom: spacing.lg,
              },
            ]}
          >
            {themeModes.map((item, index) => (
              <Pressable
                key={item.value}
                onPress={() => handleThemeChange(item.value)}
                style={[
                  styles.themeOption,
                  {
                    backgroundColor:
                      mode === item.value ? colors.accent.muted : 'transparent',
                    borderRadius: radii.sm,
                    paddingVertical: spacing.sm,
                    paddingHorizontal: spacing.md,
                  },
                ]}
              >
                <Typography
                  variant="body"
                  color={mode === item.value ? 'accent' : 'primary'}
                >
                  {item.label}
                </Typography>
                {mode === item.value && (
                  <Text style={{ fontSize: 16 }}>✓</Text>
                )}
              </Pressable>
            ))}
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).duration(300)}>
          <Typography
            variant="caption"
            color="secondary"
            style={{ marginBottom: spacing.sm, marginLeft: spacing.xs }}
          >
            ACCENT COLOR
          </Typography>
          <View
            style={[
              styles.section,
              {
                backgroundColor: colors.bg.elevated,
                borderRadius: radii.md,
                padding: spacing.md,
                marginBottom: spacing.lg,
              },
            ]}
          >
            <View style={styles.colorGrid}>
              {COLOR_OPTIONS.map((color) => (
                <Pressable
                  key={color}
                  onPress={() => handleColorChange(color)}
                  style={[
                    styles.colorButton,
                    {
                      backgroundColor: accentColors[color],
                      borderWidth: accentColor === color ? 3 : 0,
                      borderColor: colors.text.primary,
                      borderRadius: radii.full,
                    },
                  ]}
                  accessibilityLabel={`${color} accent color`}
                  accessibilityRole="button"
                />
              ))}
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200).duration(300)}>
          <Typography
            variant="caption"
            color="secondary"
            style={{ marginBottom: spacing.sm, marginLeft: spacing.xs }}
          >
            NOTIFICATIONS
          </Typography>
          <SettingsRow
            title="Enable notifications"
            subtitle="Get reminders for your habits"
            rightElement={
              <Switch
                value={notificationsEnabled}
                onValueChange={(value) => {
                  Haptics.selectionAsync();
                  setNotificationsEnabled(value);
                }}
                trackColor={{ false: colors.border.subtle, true: colors.accent.muted }}
                thumbColor={notificationsEnabled ? colors.accent.primary : colors.text.tertiary}
              />
            }
          />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(300).duration(300)} style={{ marginTop: spacing.lg }}>
          <Typography
            variant="caption"
            color="secondary"
            style={{ marginBottom: spacing.sm, marginLeft: spacing.xs }}
          >
            DATA
          </Typography>
          <View style={{ gap: spacing.sm }}>
            <SettingsRow
              title="Export data"
              subtitle="Save your habits as JSON"
              onPress={handleExportData}
              rightElement={<Text style={{ color: colors.text.tertiary }}>→</Text>}
            />
            <SettingsRow
              title="Reset all data"
              subtitle="Delete all habits and progress"
              onPress={handleResetData}
              danger
            />
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(400).duration(300)} style={{ marginTop: spacing.lg }}>
          <Typography
            variant="caption"
            color="secondary"
            style={{ marginBottom: spacing.sm, marginLeft: spacing.xs }}
          >
            ABOUT
          </Typography>
          <View
            style={[
              styles.aboutSection,
              {
                backgroundColor: colors.bg.elevated,
                borderRadius: radii.md,
                padding: spacing.md,
              },
            ]}
          >
            <Typography variant="headline">Habit Tracker</Typography>
            <Typography variant="caption" color="secondary" style={{ marginTop: spacing.xxs }}>
              Version 1.0.0
            </Typography>
            <Typography variant="caption" color="tertiary" style={{ marginTop: spacing.md }}>
              Built with Expo
            </Typography>
          </View>
        </Animated.View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  section: {
    gap: 2,
  },
  themeOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  colorGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  colorButton: {
    width: 36,
    height: 36,
  },
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  aboutSection: {
    alignItems: 'center',
  },
});
