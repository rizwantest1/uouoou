import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  ScrollView,
  Text,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
  FadeInDown,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Lottie from 'lottie-react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../theme/ThemeProvider';
import { Text as Typography } from '../typography/Text';
import { GradientButton } from '../components/ui/GradientButton';
import { HabitChip } from '../components/ui/HabitChip';
import { useHabitsStore } from '../store/habitsStore';
import { AccentToken } from '../theme/colors';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const PRESET_HABITS = [
  { emoji: '📚', label: 'Read', color: 'emerald' as AccentToken },
  { emoji: '💧', label: 'Hydrate', color: 'sky' as AccentToken },
  { emoji: '🚶', label: 'Walk', color: 'amber' as AccentToken },
  { emoji: '🧘', label: 'Meditate', color: 'violet' as AccentToken },
  { emoji: '😴', label: 'Sleep early', color: 'indigo' as AccentToken },
  { emoji: '✍️', label: 'Journal', color: 'rose' as AccentToken },
];

interface OnboardingScreenProps {
  onComplete: () => void;
}

interface PageIndicatorProps {
  total: number;
  current: number;
}

function PageIndicator({ total, current }: PageIndicatorProps) {
  const { colors } = useTheme();

  return (
    <View style={styles.pageIndicator}>
      {Array.from({ length: total }, (_, i) => (
        <View
          key={i}
          style={[
            styles.dot,
            {
              backgroundColor:
                i === current ? colors.accent.primary : colors.border.subtle,
              width: i === current ? 24 : 8,
              borderRadius: i === current ? 4 : 4,
            },
          ]}
        />
      ))}
    </View>
  );
}

interface WelcomeSlideProps {
  scrollX: Animated.SharedValue<number>;
}

function WelcomeSlide({ scrollX }: WelcomeSlideProps) {
  const { spacing } = useTheme();
  const insets = useSafeAreaInsets();

  const parallaxStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: interpolate(scrollX.value, [0, SCREEN_WIDTH], [0, -30]) }],
    opacity: interpolate(scrollX.value, [0, SCREEN_WIDTH], [1, 0.5]),
  }));

  return (
    <View style={[styles.slide, { paddingTop: insets.top + 40 }]}>
      <Animated.View style={[styles.heroContent, parallaxStyle]}>
        <Typography variant="display" align="center" style={{ marginBottom: spacing.md }}>
          Small habits.{'\n'}Big change.
        </Typography>
        <Typography variant="body" color="secondary" align="center">
          Build lasting habits with daily tracking,{'\n'}streaks, and beautiful insights.
        </Typography>
      </Animated.View>
      <View style={styles.lottieContainer}>
        <Lottie
          source={require('../../assets/confetti.json')}
          autoPlay
          loop
          style={styles.lottie}
        />
      </View>
    </View>
  );
}

interface FeatureCardProps {
  icon: string;
  title: string;
  description: string;
  delay: number;
}

function FeatureCard({ icon, title, description, delay }: FeatureCardProps) {
  const { colors, spacing, radii } = useTheme();

  return (
    <Animated.View
      entering={FadeInDown.delay(delay).duration(400)}
      style={[
        styles.featureCard,
        {
          backgroundColor: colors.bg.elevated,
          borderRadius: radii.lg,
          padding: spacing.md,
          marginBottom: spacing.sm,
        },
      ]}
    >
      <Text style={styles.featureIcon}>{icon}</Text>
      <View style={{ flex: 1, marginLeft: spacing.md }}>
        <Typography variant="headline" style={{ marginBottom: spacing.xxs }}>
          {title}
        </Typography>
        <Typography variant="callout" color="secondary">
          {description}
        </Typography>
      </View>
    </Animated.View>
  );
}

function HowItWorksSlide() {
  const { spacing } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.slide, { paddingTop: insets.top + 60 }]}>
      <Typography variant="largeTitle" align="center" style={{ marginBottom: spacing.xxl }}>
        How it works
      </Typography>
      <View style={{ paddingHorizontal: spacing.lg }}>
        <FeatureCard
          icon="✓"
          title="Track"
          description="Check off habits daily with satisfying animations"
          delay={0}
        />
        <FeatureCard
          icon="🔥"
          title="Streak"
          description="Build momentum with streak tracking and milestones"
          delay={100}
        />
        <FeatureCard
          icon="📊"
          title="Reflect"
          description="See your progress with beautiful heatmaps and stats"
          delay={200}
        />
      </View>
    </View>
  );
}

interface FirstHabitSlideProps {
  selectedHabits: string[];
  onSelectHabit: (habit: string) => void;
  onStartTracking: () => void;
}

function FirstHabitSlide({
  selectedHabits,
  onSelectHabit,
  onStartTracking,
}: FirstHabitSlideProps) {
  const { spacing } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.slide, { paddingTop: insets.top + 60 }]}>
      <Typography variant="largeTitle" align="center" style={{ marginBottom: spacing.sm }}>
        Pick your first habit
      </Typography>
      <Typography variant="body" color="secondary" align="center" style={{ marginBottom: spacing.xxl }}>
        Choose one to get started, you can add more later
      </Typography>
      <View style={[styles.habitsGrid, { paddingHorizontal: spacing.lg }]}>
        {PRESET_HABITS.map((habit) => (
          <HabitChip
            key={habit.label}
            emoji={habit.emoji}
            label={habit.label}
            selected={selectedHabits.includes(habit.label)}
            onPress={() => onSelectHabit(habit.label)}
            style={{ marginBottom: spacing.sm, minWidth: '45%' }}
          />
        ))}
      </View>
      <View style={[styles.ctaContainer, { paddingHorizontal: spacing.lg, marginTop: spacing.xl }]}>
        <GradientButton
          title="Start tracking"
          onPress={onStartTracking}
          size="large"
          disabled={selectedHabits.length === 0}
        />
      </View>
    </View>
  );
}

export default function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const scrollRef = useRef<ScrollView>(null);
  const scrollX = useSharedValue(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [selectedHabits, setSelectedHabits] = useState<string[]>([]);
  const addHabit = useHabitsStore((state) => state.addHabit);

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      scrollX.value = event.nativeEvent.contentOffset.x;
      const page = Math.round(event.nativeEvent.contentOffset.x / SCREEN_WIDTH);
      if (page !== currentPage) {
        setCurrentPage(page);
      }
    },
    [currentPage, scrollX]
  );

  const handleSelectHabit = useCallback((habit: string) => {
    Haptics.selectionAsync();
    setSelectedHabits((prev) =>
      prev.includes(habit) ? prev.filter((h) => h !== habit) : [...prev, habit]
    );
  }, []);

  const handleStartTracking = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    selectedHabits.forEach((habitLabel) => {
      const preset = PRESET_HABITS.find((h) => h.label === habitLabel);
      if (preset) {
        addHabit({
          name: habitLabel,
          emoji: preset.emoji,
          colorToken: preset.color,
          frequency: { kind: 'daily' },
          reminderTime: null,
        });
      }
    });
    onComplete();
  }, [selectedHabits, addHabit, onComplete]);

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        decelerationRate="fast"
        snapToInterval={SCREEN_WIDTH}
      >
        <WelcomeSlide scrollX={scrollX} />
        <HowItWorksSlide />
        <FirstHabitSlide
          selectedHabits={selectedHabits}
          onSelectHabit={handleSelectHabit}
          onStartTracking={handleStartTracking}
        />
      </ScrollView>
      <View style={styles.pageIndicatorContainer}>
        <PageIndicator total={3} current={currentPage} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  slide: {
    width: SCREEN_WIDTH,
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  heroContent: {
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  lottieContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 40,
  },
  lottie: {
    width: 300,
    height: 300,
  },
  pageIndicatorContainer: {
    position: 'absolute',
    bottom: 50,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  pageIndicator: {
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    height: 8,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  featureIcon: {
    fontSize: 28,
    width: 48,
    height: 48,
    textAlign: 'center',
  },
  habitsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  ctaContainer: {
    width: '100%',
    alignItems: 'center',
  },
});
