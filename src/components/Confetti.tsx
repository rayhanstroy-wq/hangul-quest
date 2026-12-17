import { useEffect, useMemo, useState } from 'react';
import { Animated, Easing, StyleSheet, useWindowDimensions, View } from 'react-native';
import { seededRng } from '@/lib/puzzle';
import { colors } from '@/theme';

const COLORS = [colors.coral, colors.mint, colors.violet, colors.sun, colors.sky, colors.peach, colors.white];

/** A burst of falling confetti for celebrations. Plays once on mount. */
export function Confetti({ count = 46, duration = 2600 }: { count?: number; duration?: number }) {
  const { width, height } = useWindowDimensions();
  const progress = useState(() => new Animated.Value(0))[0];

  const pieces = useMemo(() => {
    const rand = seededRng(count * 7919 + Math.round(width));
    return Array.from({ length: count }, (_, i) => ({
      key: i,
      x: rand() * width,
      drift: (rand() - 0.5) * 160,
      delay: rand() * 0.25,
      size: 7 + rand() * 8,
      round: rand() > 0.6,
      spin: (rand() > 0.5 ? 1 : -1) * (360 + rand() * 540),
      color: COLORS[i % COLORS.length],
    }));
  }, [count, width]);

  useEffect(() => {
    Animated.timing(progress, { toValue: 1, duration, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  }, [progress, duration]);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {pieces.map((p) => {
        const t = progress.interpolate({ inputRange: [0, p.delay, 1], outputRange: [0, 0, 1], extrapolate: 'clamp' });
        const translateY = t.interpolate({ inputRange: [0, 1], outputRange: [-40, height * 0.95] });
        const translateX = t.interpolate({ inputRange: [0, 1], outputRange: [0, p.drift] });
        const rotate = t.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${p.spin}deg`] });
        const opacity = t.interpolate({ inputRange: [0, 0.05, 0.85, 1], outputRange: [0, 1, 1, 0] });
        return (
          <Animated.View
            key={p.key}
            style={{
              position: 'absolute',
              left: p.x,
              top: 0,
              width: p.size,
              height: p.round ? p.size : p.size * 0.5,
              borderRadius: p.round ? p.size / 2 : 2,
              backgroundColor: p.color,
              opacity,
              transform: [{ translateX }, { translateY }, { rotate }],
            }}
          />
        );
      })}
    </View>
  );
}
