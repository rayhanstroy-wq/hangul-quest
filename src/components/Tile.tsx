import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, fonts, tileColors, type TileColor } from '@/theme';

interface TileProps {
  label: string;
  sub?: string;
  color?: TileColor;
  size?: number;
  /** Pressed in / selected look. */
  active?: boolean;
  /** Greyed-out and non-interactive. */
  used?: boolean;
  /** Pop in when first shown. */
  pop?: boolean;
  /** Shake once whenever this number changes (wrong answer). */
  shakeKey?: number;
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Chunky 3D letter tile used for consonants, vowels and syllable blocks.
 */
export function Tile({
  label,
  sub,
  color = 'violet',
  size = 72,
  active,
  used,
  pop,
  shakeKey,
  onPress,
  accessibilityLabel,
  style,
}: TileProps) {
  const scale = useState(() => new Animated.Value(pop ? 0.4 : 1))[0];
  const shake = useState(() => new Animated.Value(0))[0];
  const first = useRef(true);

  useEffect(() => {
    if (pop) Animated.spring(scale, { toValue: 1, friction: 5, tension: 140, useNativeDriver: true }).start();
  }, [pop, scale]);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (shakeKey === undefined) return;
    shake.setValue(0);
    Animated.timing(shake, { toValue: 1, duration: 360, easing: Easing.linear, useNativeDriver: true }).start();
  }, [shakeKey, shake]);

  const translateX = shake.interpolate({
    inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1],
    outputRange: [0, -8, 8, -6, 6, 0],
  });

  const c = used ? { face: '#E4E0F5', edge: '#CFC9EA', text: '#B3AED6' } : tileColors[color];
  const depth = Math.round(size * 0.08);
  const content = (
    <Animated.View style={[{ width: size, height: size + depth, transform: [{ scale }, { translateX }] }, style]}>
      <View style={[styles.edge, { backgroundColor: c.edge, top: depth, height: size, borderRadius: size * 0.28 }]} />
      <View
        style={[
          styles.face,
          {
            height: size,
            borderRadius: size * 0.28,
            backgroundColor: c.face,
            transform: [{ translateY: active ? depth * 0.7 : 0 }],
            borderWidth: active ? 3 : 0,
            borderColor: colors.white,
          },
        ]}
      >
        <View style={[styles.shine, { borderRadius: size * 0.2 }]} />
        <Text style={[styles.label, { color: c.text, fontSize: size * 0.46, lineHeight: size * 0.56 }]} allowFontScaling={false}>
          {label}
        </Text>
        {sub ? (
          <Text style={[styles.sub, { color: c.text, fontSize: Math.max(11, size * 0.17) }]} allowFontScaling={false}>
            {sub}
          </Text>
        ) : null}
      </View>
    </Animated.View>
  );

  if (!onPress) return content;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!used, selected: !!active }}
      disabled={used}
      onPress={onPress}
      hitSlop={4}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  edge: { position: 'absolute', left: 0, right: 0 },
  face: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  shine: {
    position: 'absolute',
    top: 5,
    left: 8,
    right: 8,
    height: '28%',
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  label: { fontWeight: '800', includeFontPadding: false, textAlign: 'center' },
  sub: { fontFamily: fonts.bold, opacity: 0.92, marginTop: 1 },
});
