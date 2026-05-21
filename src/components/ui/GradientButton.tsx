import React, { memo, useCallback } from 'react';
import { StyleSheet, ViewStyle, TextStyle, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../theme/ThemeProvider';
import { PressableScale } from './PressableScale';

interface GradientButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  variant?: 'primary' | 'secondary';
  size?: 'small' | 'medium' | 'large';
}

const AnimatedLinearGradient = Animated.createAnimatedComponent(LinearGradient);

function GradientButtonComponent({
  title,
  onPress,
  disabled = false,
  style,
  textStyle,
  variant = 'primary',
  size = 'medium',
}: GradientButtonProps) {
  const { colors, radii, spacing } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = useCallback(() => {
    scale.value = withSpring(0.96, { damping: 15, stiffness: 300 });
  }, [scale]);

  const handlePressOut = useCallback(() => {
    scale.value = withSpring(1, { damping: 15, stiffness: 300 });
  }, [scale]);

  const handlePress = useCallback(() => {
    if (!disabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      onPress();
    }
  }, [disabled, onPress]);

  const sizeStyles = {
    small: { paddingVertical: spacing.xs, paddingHorizontal: spacing.md },
    medium: { paddingVertical: spacing.sm, paddingHorizontal: spacing.lg },
    large: { paddingVertical: spacing.md, paddingHorizontal: spacing.xl },
  };

  const gradientColors = disabled
    ? [colors.border.subtle, colors.border.subtle]
    : variant === 'primary'
    ? [colors.accent.primary, colors.accent.primary]
    : [colors.bg.elevated, colors.bg.elevated];

  return (
    <Animated.View style={[animatedStyle]}>
      <PressableScale onPress={handlePress} disabled={disabled} hapticOnPress={false}>
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[
            styles.button,
            sizeStyles[size],
            { borderRadius: radii.full },
            variant === 'secondary' && {
              borderWidth: 1,
              borderColor: colors.border.subtle,
            },
            disabled && { opacity: 0.5 },
            style,
          ]}
        >
          <Text
            style={[
              styles.text,
              variant === 'primary' && { color: '#FFFFFF' },
              variant === 'secondary' && { color: colors.text.primary },
              size === 'small' && { fontSize: 14 },
              size === 'large' && { fontSize: 18 },
              textStyle,
            ]}
          >
            {title}
          </Text>
        </LinearGradient>
      </PressableScale>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 120,
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export const GradientButton = memo(GradientButtonComponent);
