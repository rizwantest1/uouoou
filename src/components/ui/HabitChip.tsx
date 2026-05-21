import React, { memo, useCallback } from 'react';
import { StyleSheet, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Text } from '../../typography/Text';
import { useTheme } from '../../theme/ThemeProvider';

interface HabitChipProps {
  emoji: string;
  label: string;
  selected?: boolean;
  onPress: () => void;
  style?: ViewStyle;
}

function HabitChipComponent({
  emoji,
  label,
  selected = false,
  onPress,
  style,
}: HabitChipProps) {
  const { colors, spacing, radii } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = useCallback(() => {
    scale.value = withSpring(0.95, { damping: 15, stiffness: 300 });
  }, [scale]);

  const handlePressOut = useCallback(() => {
    scale.value = withSpring(1, { damping: 15, stiffness: 300 });
  }, [scale]);

  const handlePress = useCallback(() => {
    Haptics.selectionAsync();
    scale.value = withSpring(1.1, { damping: 10, stiffness: 400 }, () => {
      scale.value = withSpring(1, { damping: 15, stiffness: 300 });
    });
    onPress();
  }, [onPress, scale]);

  return (
    <Animated.View style={animatedStyle}>
      <Animated.View
        onTouchStart={handlePressIn}
        onTouchEnd={handlePressOut}
        onTouchCancel={handlePressOut}
        style={[
          styles.chip,
          {
            backgroundColor: selected ? colors.accent.muted : colors.bg.elevated,
            borderColor: selected ? colors.accent.primary : colors.border.subtle,
            borderRadius: radii.lg,
            paddingVertical: spacing.sm,
            paddingHorizontal: spacing.md,
          },
          style,
        ]}
      >
        <Text style={styles.emoji}>{emoji}</Text>
        <Text
          variant="callout"
          weight="medium"
          color={selected ? 'accent' : 'primary'}
          style={{ marginLeft: spacing.xs }}
        >
          {label}
        </Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
  },
  emoji: {
    fontSize: 20,
  },
});

export const HabitChip = memo(HabitChipComponent);
