import React, { forwardRef, useImperativeHandle, useCallback, useRef } from 'react';
import { View, StyleSheet, Dimensions, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withDelay,
  runOnJS,
  Easing,
} from 'react-native-reanimated';
import Lottie from 'lottie-react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const MILESTONES = [3, 7, 30, 100];

export interface HabitCelebrationHandle {
  play: (streak: number) => void;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
  velocityX: number;
  velocityY: number;
}

const PARTICLE_COLORS = ['#FF6B5B', '#F5A524', '#0F9D58', '#6366F1', '#F43F5E'];

interface ConfettiPieceProps {
  delay: number;
  startX: number;
  color: string;
}

function ConfettiPiece({ delay, startX, color }: ConfettiPieceProps) {
  const translateY = useSharedValue(-50);
  const translateX = useSharedValue(startX);
  const rotate = useSharedValue(0);
  const opacity = useSharedValue(1);

  React.useEffect(() => {
    const targetX = startX + (Math.random() - 0.5) * 200;
    translateY.value = withDelay(
      delay,
      withTiming(SCREEN_HEIGHT + 100, { duration: 2000, easing: Easing.out(Easing.quad) })
    );
    translateX.value = withDelay(
      delay,
      withTiming(targetX, { duration: 2000, easing: Easing.out(Easing.quad) })
    );
    rotate.value = withDelay(
      delay,
      withTiming(360 * (Math.random() > 0.5 ? 1 : -1) * 3, { duration: 2000 })
    );
    opacity.value = withDelay(
      delay + 1500,
      withTiming(0, { duration: 500 })
    );
  }, [delay, startX, translateY, translateX, rotate, opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { translateX: translateX.value },
      { rotate: `${rotate.value}deg` },
    ],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.confetti,
        { backgroundColor: color },
        animatedStyle,
      ]}
    />
  );
}

interface MilestoneBannerProps {
  streak: number;
  onComplete: () => void;
}

function MilestoneBanner({ streak, onComplete }: MilestoneBannerProps) {
  const { colors } = require('../theme/ThemeProvider').useTheme();
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);

  React.useEffect(() => {
    scale.value = withSpring(1, { damping: 10, stiffness: 200 });
    opacity.value = withTiming(1, { duration: 200 });
    const timer = setTimeout(() => {
      opacity.value = withTiming(0, { duration: 300 });
      scale.value = withTiming(0, { duration: 300 }, () => {
        runOnJS(onComplete)();
      });
    }, 2000);
    return () => clearTimeout(timer);
  }, [scale, opacity, onComplete]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[styles.banner, animatedStyle]}>
      <Text style={styles.bannerEmoji}>🔥</Text>
      <Text style={styles.bannerText}>
        {streak} Day Streak!
      </Text>
      <Text style={styles.bannerSubtext}>Keep it up!</Text>
    </Animated.View>
  );
}

const HabitCelebration = forwardRef<HabitCelebrationHandle>((_, ref) => {
  const lottieRef = useRef<Lottie>(null);
  const [showConfetti, setShowConfetti] = React.useState(false);
  const [milestoneStreak, setMilestoneStreak] = React.useState<number | null>(null);

  const handlePlay = useCallback((streak: number) => {
    const isMilestone = MILESTONES.includes(streak);
    if (isMilestone) {
      setMilestoneStreak(streak);
      setShowConfetti(true);
    }
    lottieRef.current?.play();
  }, []);

  const handleBannerComplete = useCallback(() => {
    setMilestoneStreak(null);
    setShowConfetti(false);
  }, []);

  useImperativeHandle(ref, () => ({
    play: handlePlay,
  }));

  const confettiPieces = React.useMemo(() => {
    return Array.from({ length: 30 }, (_, i) => ({
      id: i,
      delay: Math.random() * 500,
      startX: Math.random() * SCREEN_WIDTH,
      color: PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)],
    }));
  }, []);

  return (
    <View style={styles.container} pointerEvents="none">
      <Lottie
        ref={lottieRef}
        source={require('../../assets/confetti.json')}
        style={styles.lottie}
        loop={false}
        autoPlay={false}
      />
      {showConfetti &&
        confettiPieces.map((piece) => (
          <ConfettiPiece
            key={piece.id}
            delay={piece.delay}
            startX={piece.startX}
            color={piece.color}
          />
        ))}
      {milestoneStreak !== null && (
        <MilestoneBanner
          streak={milestoneStreak}
          onComplete={handleBannerComplete}
        />
      )}
    </View>
  );
});

HabitCelebration.displayName = 'HabitCelebration';

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1000,
  },
  lottie: {
    position: 'absolute',
    width: SCREEN_WIDTH,
    height: SCREEN_WIDTH,
    top: (SCREEN_HEIGHT - SCREEN_WIDTH) / 2 - 50,
    left: 0,
  },
  confetti: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 2,
  },
  banner: {
    position: 'absolute',
    top: SCREEN_HEIGHT * 0.3,
    left: SCREEN_WIDTH * 0.1,
    right: SCREEN_WIDTH * 0.1,
    backgroundColor: '#1E1E24',
    borderRadius: 20,
    paddingVertical: 24,
    paddingHorizontal: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  bannerEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  bannerText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  bannerSubtext: {
    fontSize: 16,
    color: '#A0A0A0',
  },
});

export default HabitCelebration;
