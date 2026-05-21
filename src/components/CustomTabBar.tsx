import React, { memo, useCallback } from 'react';
import { View, StyleSheet, Text, Pressable } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../theme/ThemeProvider';

type TabName = 'Today' | 'Insights' | 'Settings';

interface TabBarProps {
  activeTab: TabName;
  onTabPress: (tab: TabName) => void;
}

interface TabItemProps {
  name: TabName;
  icon: string;
  isActive: boolean;
  onPress: () => void;
}

const TAB_ITEMS: { name: TabName; icon: string }[] = [
  { name: 'Today', icon: '🏠' },
  { name: 'Insights', icon: '📊' },
  { name: 'Settings', icon: '⚙️' },
];

function TabItem({ name, icon, isActive, onPress }: TabItemProps) {
  const { colors, spacing } = useTheme();
  const scale = useSharedValue(1);

  const handlePressIn = useCallback(() => {
    scale.value = withSpring(0.9, { damping: 15, stiffness: 300 });
  }, [scale]);

  const handlePressOut = useCallback(() => {
    scale.value = withSpring(1, { damping: 15, stiffness: 300 });
  }, [scale]);

  const handlePress = useCallback(() => {
    Haptics.selectionAsync();
    onPress();
  }, [onPress]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Pressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={styles.tabItem}
      accessibilityLabel={name}
      accessibilityRole="tab"
      accessibilityState={{ selected: isActive }}
    >
      <Animated.View style={animatedStyle}>
        <View
          style={[
            styles.tabContent,
            {
              backgroundColor: isActive ? colors.accent.muted : 'transparent',
              borderRadius: 16,
              paddingVertical: spacing.xs,
              paddingHorizontal: spacing.md,
            },
          ]}
        >
          <Text style={{ fontSize: isActive ? 24 : 20 }}>{icon}</Text>
          <Animated.Text
            style={[
              styles.tabLabel,
              {
                color: isActive ? colors.accent.primary : colors.text.tertiary,
                marginLeft: spacing.xxs,
                fontWeight: isActive ? '600' : '400',
              },
            ]}
          >
            {name}
          </Animated.Text>
        </View>
      </Animated.View>
    </Pressable>
  );
}

export const CustomTabBar = memo(function CustomTabBar({ activeTab, onTabPress }: TabBarProps) {
  const { colors, spacing, radii } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { bottom: insets.bottom + 8 }]}>
      <BlurView
        intensity={60}
        tint={colors.bg.secondary === '#0B0B0F' ? 'dark' : 'light'}
        style={[
          styles.blur,
          {
            backgroundColor: colors.bg.secondary + 'CC',
            borderRadius: radii.full,
            marginHorizontal: spacing.md,
            paddingVertical: spacing.xs,
            paddingHorizontal: spacing.xs,
          },
        ]}
      >
        <View style={styles.tabsContainer}>
          {TAB_ITEMS.map((item) => (
            <TabItem
              key={item.name}
              name={item.name}
              icon={item.icon}
              isActive={activeTab === item.name}
              onPress={() => onTabPress(item.name)}
            />
          ))}
        </View>
      </BlurView>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 100,
  },
  blur: {
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 5,
  },
  tabsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  tabItem: {
    minWidth: 90,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 14,
  },
});
