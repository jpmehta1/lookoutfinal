/**
 * AnimatedGlow - Rotating gradient glow effect
 * Creates a beautiful animated blur glow behind elements
 */

import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  interpolate,
  Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

interface AnimatedGlowProps {
  size?: number;
  colors?: readonly [string, string, ...string[]];
  duration?: number;
}

export default function AnimatedGlow({
  size = 250,
  colors = ['rgba(76, 201, 240, 0.4)', 'rgba(58, 80, 107, 0.3)', 'rgba(76, 201, 240, 0.2)'] as const,
  duration = 4000,
}: AnimatedGlowProps) {
  const rotation = useSharedValue(0);

  useEffect(() => {
    rotation.value = withRepeat(
      withTiming(360, {
        duration,
        easing: Easing.linear,
      }),
      -1,
      false
    );
  }, [duration]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ rotate: `${rotation.value}deg` }],
    };
  });

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Animated.View style={[styles.glowContainer, animatedStyle]}>
        <LinearGradient
          colors={colors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.gradient, { width: size, height: size }]}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  glowContainer: {
    width: '100%',
    height: '100%',
  },
  gradient: {
    borderRadius: 999,
    opacity: 0.8,
  },
});
