import React, { memo } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from '../../typography/Text';
import { GradientButton } from './GradientButton';
import { useTheme } from '../../theme/ThemeProvider';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

function EmptyStateComponent({
  title,
  description,
  actionLabel,
  onAction,
  icon,
}: EmptyStateProps) {
  const { spacing } = useTheme();

  return (
    <View style={styles.container}>
      {icon && <View style={styles.iconContainer}>{icon}</View>}
      <Text variant="headline" align="center" style={{ marginBottom: spacing.xs }}>
        {title}
      </Text>
      <Text
        variant="body"
        color="secondary"
        align="center"
        style={{ marginBottom: spacing.lg, maxWidth: 280 }}
      >
        {description}
      </Text>
      {actionLabel && onAction && (
        <GradientButton title={actionLabel} onPress={onAction} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  iconContainer: {
    marginBottom: 24,
  },
});

export const EmptyState = memo(EmptyStateComponent);
