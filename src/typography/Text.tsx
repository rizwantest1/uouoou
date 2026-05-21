import React, { memo } from 'react';
import { Text as RNText, TextProps as RNTextProps, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

type TextVariant = 'display' | 'largeTitle' | 'title' | 'headline' | 'body' | 'callout' | 'caption';

type TextProps = RNTextProps & {
  variant?: TextVariant;
  color?: 'primary' | 'secondary' | 'tertiary' | 'accent' | 'success' | 'warning' | 'danger';
  weight?: 'regular' | 'medium' | 'semibold' | 'bold';
  align?: 'left' | 'center' | 'right';
  numberOfLines?: number;
  children: React.ReactNode;
};

function TextComponent({
  variant = 'body',
  color = 'primary',
  weight,
  align = 'left',
  numberOfLines,
  style,
  children,
  ...props
}: TextProps) {
  const { typography, colors } = useTheme();

  const variantStyle = typography[variant];
  const colorValue = colors.text[color] || colors.text.primary;

  return (
    <RNText
      style={[
        styles.base,
        {
          fontSize: variantStyle.fontSize,
          fontWeight: weight || variantStyle.fontWeight,
          lineHeight: variantStyle.lineHeight,
          color: colorValue,
          textAlign: align,
        },
        style,
      ]}
      numberOfLines={numberOfLines}
      {...props}
    >
      {children}
    </RNText>
  );
}

const styles = StyleSheet.create({
  base: {
    fontFamily: 'System',
  },
});

export const Text = memo(TextComponent);
