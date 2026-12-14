import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Moon, Sun } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';

export default function ThemeToggleButton() {
  const { isDark, toggleTheme } = useTheme();

  const iconScale = useSharedValue(1);
  const iconRotate = useSharedValue(0);

  const iconAnimStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: iconScale.value },
      { rotate: `${iconRotate.value}deg` },
    ],
  }));

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    iconScale.value = withSequence(
      withTiming(0.72, { duration: 90 }),
      withSpring(1, { damping: 14, stiffness: 260 })
    );
    iconRotate.value = withSequence(
      withTiming(isDark ? 35 : -35, { duration: 110 }),
      withSpring(0, { damping: 15, stiffness: 220 })
    );

    toggleTheme();
  };

  return (
    <Pressable
      onPress={handlePress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={
        isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'
      }
      style={({ pressed }) => [
        styles.circleBtn,
        isDark ? styles.circleBtnDark : styles.circleBtnLight,
        pressed && styles.pressed,
      ]}
    >
      <Animated.View style={iconAnimStyle}>
        {isDark ? (
          <Moon size={17} color="#FB923C" strokeWidth={2.2} />
        ) : (
          <Sun size={18} color="#EA580C" strokeWidth={2.2} />
        )}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  circleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleBtnDark: {
    backgroundColor: '#141110',
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  circleBtnLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E7E5E4',
  },
  pressed: {
    transform: [{ scale: 0.93 }],
    opacity: 0.88,
  },
});
