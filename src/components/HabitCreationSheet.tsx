import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import BottomSheet, { BottomSheetView, BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  FadeInRight,
  FadeOutLeft,
  SlideInRight,
} from 'react-native-reanimated';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../theme/ThemeProvider';
import { Text as Typography } from '../typography/Text';
import { GradientButton } from './ui/GradientButton';
import { accentColors, AccentToken } from '../theme/colors';
import { HabitFrequency } from '../types';
import { useHabitsStore } from '../store/habitsStore';

const EMOJI_GRID = [
  '📚', '💧', '🚶', '🧘', '😴', '✍️',
  '🏃', '💪', '🥗', '🍎', '☕', '🎯',
  '💻', '📝', '🎨', '🎵', '🌱', '💤',
  '🧹', '📱', '⏰', '🧊', '🌞', '🌙',
  '🦷', '🚿', '🛁', '📖', '🎮', '🏋️',
];

const COLOR_OPTIONS: AccentToken[] = [
  'coral', 'emerald', 'amber', 'violet', 'sky', 'rose', 'teal', 'indigo',
];

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface HabitCreationSheetProps {
  isVisible: boolean;
  onClose: () => void;
  editHabit?: {
    id: string;
    name: string;
    emoji: string;
    colorToken: AccentToken;
    frequency: HabitFrequency;
    reminderTime: string | null;
  } | null;
}

type Step = 'name' | 'emoji' | 'color' | 'frequency' | 'reminder' | 'review';

const STEPS: Step[] = ['name', 'emoji', 'color', 'frequency', 'reminder', 'review'];
const STEP_LABELS: Record<Step, string> = {
  name: 'Name',
  emoji: 'Icon',
  color: 'Color',
  frequency: 'Schedule',
  reminder: 'Reminder',
  review: 'Review',
};

export default function HabitCreationSheet({
  isVisible,
  onClose,
  editHabit,
}: HabitCreationSheetProps) {
  const { colors, spacing, radii } = useTheme();
  const bottomSheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ['90%'], []);

  const [currentStep, setCurrentStep] = useState<Step>('name');
  const [name, setName] = useState(editHabit?.name || '');
  const [emoji, setEmoji] = useState(editHabit?.emoji || '📚');
  const [colorToken, setColorToken] = useState<AccentToken>(editHabit?.colorToken || 'coral');
  const [frequencyKind, setFrequencyKind] = useState<'daily' | 'weekly' | 'interval'>('daily');
  const [selectedDays, setSelectedDays] = useState<number[]>([]);
  const [intervalDays, setIntervalDays] = useState(2);
  const [reminderTime, setReminderTime] = useState<Date | null>(null);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const addHabit = useHabitsStore((state) => state.addHabit);
  const updateHabit = useHabitsStore((state) => state.updateHabit);

  useEffect(() => {
    if (isVisible) {
      bottomSheetRef.current?.expand();
      setCurrentStep('name');
      if (editHabit) {
        setName(editHabit.name);
        setEmoji(editHabit.emoji);
        setColorToken(editHabit.colorToken);
        if (editHabit.frequency.kind === 'weekly') {
          setFrequencyKind('weekly');
          setSelectedDays(editHabit.frequency.daysOfWeek);
        } else if (editHabit.frequency.kind === 'interval') {
          setFrequencyKind('interval');
          setIntervalDays(editHabit.frequency.everyNDays);
        }
        if (editHabit.reminderTime) {
          const [hours, minutes] = editHabit.reminderTime.split(':').map(Number);
          const date = new Date();
          date.setHours(hours, minutes);
          setReminderTime(date);
        }
      }
    } else {
      bottomSheetRef.current?.close();
    }
  }, [isVisible, editHabit]);

  const handleClose = useCallback(() => {
    setName('');
    setEmoji('📚');
    setColorToken('coral');
    setFrequencyKind('daily');
    setSelectedDays([]);
    setIntervalDays(2);
    setReminderTime(null);
    onClose();
  }, [onClose]);

  const handleNext = useCallback(() => {
    Haptics.selectionAsync();
    const currentIndex = STEPS.indexOf(currentStep);
    if (currentIndex < STEPS.length - 1) {
      setCurrentStep(STEPS[currentIndex + 1]);
    }
  }, [currentStep]);

  const handleBack = useCallback(() => {
    Haptics.selectionAsync();
    const currentIndex = STEPS.indexOf(currentStep);
    if (currentIndex > 0) {
      setCurrentStep(STEPS[currentIndex - 1]);
    }
  }, [currentStep]);

  const handleSave = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    let frequency: HabitFrequency;
    if (frequencyKind === 'daily') {
      frequency = { kind: 'daily' };
    } else if (frequencyKind === 'weekly') {
      frequency = { kind: 'weekly', daysOfWeek: selectedDays };
    } else {
      frequency = { kind: 'interval', everyNDays: intervalDays };
    }

    const reminderTimeStr = reminderTime
      ? `${reminderTime.getHours().toString().padStart(2, '0')}:${reminderTime.getMinutes().toString().padStart(2, '0')}`
      : null;

    if (editHabit) {
      updateHabit(editHabit.id, {
        name,
        emoji,
        colorToken,
        frequency,
        reminderTime: reminderTimeStr,
      });
    } else {
      addHabit({
        name,
        emoji,
        colorToken,
        frequency,
        reminderTime: reminderTimeStr,
      });
    }

    handleClose();
  }, [
    name,
    emoji,
    colorToken,
    frequencyKind,
    selectedDays,
    intervalDays,
    reminderTime,
    editHabit,
    addHabit,
    updateHabit,
    handleClose,
  ]);

  const canProceed = useMemo(() => {
    switch (currentStep) {
      case 'name':
        return name.trim().length > 0;
      case 'emoji':
        return emoji.length > 0;
      case 'color':
        return true;
      case 'frequency':
        return frequencyKind !== 'weekly' || selectedDays.length > 0;
      case 'reminder':
        return true;
      case 'review':
        return true;
      default:
        return false;
    }
  }, [currentStep, name, emoji, frequencyKind, selectedDays]);

  const renderBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.6}
      />
    ),
    []
  );

  const renderStepIndicator = () => (
    <View style={[styles.stepIndicator, { backgroundColor: colors.bg.secondary }]}>
      {STEPS.map((step, index) => {
        const isActive = step === currentStep;
        const isPast = STEPS.indexOf(currentStep) > index;
        return (
          <View
            key={step}
            style={[
              styles.stepDot,
              {
                backgroundColor: isActive
                  ? colors.accent.primary
                  : isPast
                  ? colors.accent.muted
                  : colors.border.subtle,
                width: isActive ? 24 : 8,
                borderRadius: isActive ? 4 : 4,
              },
            ]}
          />
        );
      })}
    </View>
  );

  const renderNameStep = () => (
    <Animated.View entering={FadeInRight} exiting={FadeOutLeft} style={styles.stepContent}>
      <Typography variant="largeTitle" align="center" style={{ marginBottom: spacing.lg }}>
        What habit do you{'\n'}want to build?
      </Typography>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="e.g., Read for 15 minutes"
        placeholderTextColor={colors.text.tertiary}
        autoFocus
        style={[
          styles.nameInput,
          {
            color: colors.text.primary,
            borderColor: colors.border.subtle,
            borderRadius: radii.md,
            padding: spacing.md,
          },
        ]}
        maxLength={50}
      />
      {name.length > 0 && (
        <Typography variant="caption" color="secondary" align="center" style={{ marginTop: spacing.xs }}>
          {name.length}/50
        </Typography>
      )}
    </Animated.View>
  );

  const renderEmojiStep = () => (
    <Animated.View entering={FadeInRight} exiting={FadeOutLeft} style={styles.stepContent}>
      <Typography variant="largeTitle" align="center" style={{ marginBottom: spacing.lg }}>
        Pick an icon
      </Typography>
      <View style={styles.emojiGrid}>
        {EMOJI_GRID.map((e) => (
          <Pressable
            key={e}
            onPress={() => {
              Haptics.selectionAsync();
              setEmoji(e);
            }}
            style={[
              styles.emojiButton,
              {
                backgroundColor: emoji === e ? colors.accent.muted : colors.bg.elevated,
                borderColor: emoji === e ? colors.accent.primary : colors.border.subtle,
                borderRadius: radii.md,
              },
            ]}
          >
            <Text style={styles.emojiText}>{e}</Text>
          </Pressable>
        ))}
      </View>
    </Animated.View>
  );

  const renderColorStep = () => (
    <Animated.View entering={FadeInRight} exiting={FadeOutLeft} style={styles.stepContent}>
      <Typography variant="largeTitle" align="center" style={{ marginBottom: spacing.lg }}>
        Choose a color
      </Typography>
      <View style={styles.colorGrid}>
        {COLOR_OPTIONS.map((color) => (
          <Pressable
            key={color}
            onPress={() => {
              Haptics.selectionAsync();
              setColorToken(color);
            }}
            style={[
              styles.colorButton,
              {
                backgroundColor: accentColors[color],
                borderRadius: radii.full,
                borderWidth: colorToken === color ? 3 : 0,
                borderColor: colors.text.primary,
              },
            ]}
          />
        ))}
      </View>
    </Animated.View>
  );

  const renderFrequencyStep = () => (
    <Animated.View entering={FadeInRight} exiting={FadeOutLeft} style={styles.stepContent}>
      <Typography variant="largeTitle" align="center" style={{ marginBottom: spacing.lg }}>
        How often?
      </Typography>

      <View style={styles.frequencyOptions}>
        {(['daily', 'weekly', 'interval'] as const).map((option) => (
          <Pressable
            key={option}
            onPress={() => {
              Haptics.selectionAsync();
              setFrequencyKind(option);
            }}
            style={[
              styles.frequencyOption,
              {
                backgroundColor:
                  frequencyKind === option ? colors.accent.muted : colors.bg.elevated,
                borderColor:
                  frequencyKind === option ? colors.accent.primary : colors.border.subtle,
                borderRadius: radii.md,
                padding: spacing.md,
              },
            ]}
          >
            <Typography
              variant="headline"
              color={frequencyKind === option ? 'accent' : 'primary'}
            >
              {option === 'daily' ? 'Every day' : option === 'weekly' ? 'Specific days' : 'Every N days'}
            </Typography>
          </Pressable>
        ))}
      </View>

      {frequencyKind === 'weekly' && (
        <View style={styles.daysContainer}>
          <Typography variant="body" color="secondary" style={{ marginBottom: spacing.sm }}>
            Select days
          </Typography>
          <View style={styles.daysRow}>
            {DAYS_OF_WEEK.map((day, index) => {
              const isSelected = selectedDays.includes(index);
              return (
                <Pressable
                  key={day}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setSelectedDays((prev) =>
                      prev.includes(index) ? prev.filter((d) => d !== index) : [...prev, index]
                    );
                  }}
                  style={[
                    styles.dayButton,
                    {
                      backgroundColor: isSelected ? colors.accent.primary : colors.bg.elevated,
                      borderRadius: radii.full,
                    },
                  ]}
                >
                  <Typography
                    variant="caption"
                    color={isSelected ? 'primary' : 'secondary'}
                    weight="medium"
                  >
                    {day}
                  </Typography>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}

      {frequencyKind === 'interval' && (
        <View style={styles.intervalContainer}>
          <Typography variant="body" color="secondary" style={{ marginBottom: spacing.sm }}>
            Repeat every
          </Typography>
          <View style={styles.intervalRow}>
            <Pressable
              onPress={() => {
                Haptics.selectionAsync();
                setIntervalDays((prev) => Math.max(2, prev - 1));
              }}
              style={[
                styles.intervalButton,
                { backgroundColor: colors.bg.elevated, borderRadius: radii.full },
              ]}
            >
              <Text style={{ fontSize: 24 }}>-</Text>
            </Pressable>
            <Typography variant="display" style={{ marginHorizontal: spacing.xl }}>
              {intervalDays}
            </Typography>
            <Pressable
              onPress={() => {
                Haptics.selectionAsync();
                setIntervalDays((prev) => Math.min(30, prev + 1));
              }}
              style={[
                styles.intervalButton,
                { backgroundColor: colors.bg.elevated, borderRadius: radii.full },
              ]}
            >
              <Text style={{ fontSize: 24 }}>+</Text>
            </Pressable>
          </View>
          <Typography variant="caption" color="secondary">
            days
          </Typography>
        </View>
      )}
    </Animated.View>
  );

  const renderReminderStep = () => (
    <Animated.View entering={FadeInRight} exiting={FadeOutLeft} style={styles.stepContent}>
      <Typography variant="largeTitle" align="center" style={{ marginBottom: spacing.lg }}>
        Set a reminder?
      </Typography>
      <Typography variant="body" color="secondary" align="center" style={{ marginBottom: spacing.xl }}>
        We'll send you a notification at this time each day
      </Typography>

      {reminderTime ? (
        <Pressable
          onPress={() => setShowTimePicker(true)}
          style={[
            styles.timeButton,
            { backgroundColor: colors.accent.muted, borderRadius: radii.md, padding: spacing.lg },
          ]}
        >
          <Text style={styles.timeEmoji}>⏰</Text>
          <Typography variant="title">
            {reminderTime.getHours().toString().padStart(2, '0')}:
            {reminderTime.getMinutes().toString().padStart(2, '0')}
          </Typography>
        </Pressable>
      ) : (
        <GradientButton
          title="Add reminder"
          onPress={() => setShowTimePicker(true)}
          variant="secondary"
          size="large"
        />
      )}

      {reminderTime && (
        <Pressable onPress={() => setReminderTime(null)} style={{ marginTop: spacing.md }}>
          <Typography variant="callout" color="danger">
            Remove reminder
          </Typography>
        </Pressable>
      )}

      {showTimePicker && (
        <DateTimePicker
          value={reminderTime || new Date()}
          mode="time"
          is24Hour
          display="spinner"
          onChange={(_, date) => {
            setShowTimePicker(false);
            if (date) setReminderTime(date);
          }}
        />
      )}
    </Animated.View>
  );

  const renderReviewStep = () => {
    const habitColor = accentColors[colorToken];
    const frequencyText =
      frequencyKind === 'daily'
        ? 'Every day'
        : frequencyKind === 'weekly'
        ? `${selectedDays.length} days/week`
        : `Every ${intervalDays} days`;

    return (
      <Animated.View entering={FadeInRight} exiting={FadeOutLeft} style={styles.stepContent}>
        <Typography variant="largeTitle" align="center" style={{ marginBottom: spacing.lg }}>
          Looking good!
        </Typography>

        <View
          style={[
            styles.reviewCard,
            {
              backgroundColor: colors.bg.elevated,
              borderRadius: radii.lg,
              padding: spacing.lg,
            },
          ]}
        >
          <View style={[styles.reviewEmoji, { backgroundColor: `${habitColor}20`, borderRadius: radii.full }]}>
            <Text style={{ fontSize: 40 }}>{emoji}</Text>
          </View>
          <Typography variant="title" style={{ marginTop: spacing.md }}>
            {name}
          </Typography>
          <View style={styles.reviewDetails}>
            <View style={styles.reviewRow}>
              <Text style={styles.reviewLabel}>Color</Text>
              <View style={[styles.reviewColor, { backgroundColor: habitColor }]} />
            </View>
            <View style={styles.reviewRow}>
              <Text style={styles.reviewLabel}>Schedule</Text>
              <Typography variant="callout" color="secondary">
                {frequencyText}
              </Typography>
            </View>
            {reminderTime && (
              <View style={styles.reviewRow}>
                <Text style={styles.reviewLabel}>Reminder</Text>
                <Typography variant="callout" color="secondary">
                  {reminderTime.getHours().toString().padStart(2, '0')}:
                  {reminderTime.getMinutes().toString().padStart(2, '0')}
                </Typography>
              </View>
            )}
          </View>
        </View>
      </Animated.View>
    );
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 'name':
        return renderNameStep();
      case 'emoji':
        return renderEmojiStep();
      case 'color':
        return renderColorStep();
      case 'frequency':
        return renderFrequencyStep();
      case 'reminder':
        return renderReminderStep();
      case 'review':
        return renderReviewStep();
    }
  };

  const currentStepIndex = STEPS.indexOf(currentStep);

  return (
    <BottomSheet
      ref={bottomSheetRef}
      index={-1}
      snapPoints={snapPoints}
      enablePanDownToClose
      onClose={handleClose}
      backdropComponent={renderBackdrop}
      backgroundStyle={{ backgroundColor: colors.bg.primary }}
      handleIndicatorStyle={{ backgroundColor: colors.border.subtle }}
    >
      <BottomSheetView style={styles.container}>
        {renderStepIndicator()}

        <View style={styles.stepLabelContainer}>
          <Typography variant="caption" color="secondary">
            Step {currentStepIndex + 1} of {STEPS.length}: {STEP_LABELS[currentStep]}
          </Typography>
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.content}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {renderCurrentStep()}
          </ScrollView>

          <View style={[styles.footer, { padding: spacing.md, paddingBottom: spacing.xl }]}>
            {currentStepIndex > 0 && (
              <Pressable onPress={handleBack} style={{ marginRight: spacing.md }}>
                <Typography variant="body" color="secondary">
                  Back
                </Typography>
              </Pressable>
            )}
            <View style={{ flex: 1 }} />
            {currentStepIndex < STEPS.length - 1 ? (
              <GradientButton
                title="Continue"
                onPress={handleNext}
                disabled={!canProceed}
              />
            ) : (
              <GradientButton
                title={editHabit ? 'Save changes' : 'Create habit'}
                onPress={handleSave}
              />
            )}
          </View>
        </KeyboardAvoidingView>
      </BottomSheetView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  stepIndicator: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  stepDot: {
    height: 8,
  },
  stepLabelContainer: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
  },
  stepContent: {
    flex: 1,
    paddingTop: 20,
  },
  nameInput: {
    fontSize: 24,
    borderWidth: 2,
    textAlign: 'center',
  },
  emojiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
  },
  emojiButton: {
    width: 56,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
  },
  emojiText: {
    fontSize: 28,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 16,
  },
  colorButton: {
    width: 48,
    height: 48,
  },
  frequencyOptions: {
    gap: 12,
  },
  frequencyOption: {
    borderWidth: 2,
  },
  daysContainer: {
    marginTop: 24,
  },
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dayButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  intervalContainer: {
    alignItems: 'center',
    marginTop: 24,
  },
  intervalRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  intervalButton: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  timeEmoji: {
    fontSize: 28,
  },
  reviewCard: {
    alignItems: 'center',
  },
  reviewEmoji: {
    width: 80,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
  },
  reviewDetails: {
    width: '100%',
    marginTop: 20,
    gap: 12,
  },
  reviewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reviewLabel: {
    fontSize: 14,
    color: '#6B6B6B',
  },
  reviewColor: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
