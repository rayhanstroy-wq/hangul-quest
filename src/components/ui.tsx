import { useEffect, type ReactNode, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { colors, fonts, radius, shadow, spacing, type } from '@/theme';
import { haptic } from '@/lib/feedback';

/* ------------------------------------------------------------------ */
/* Screen: lavender gradient background with safe-area padding          */
/* ------------------------------------------------------------------ */

export function Screen({
  children,
  edges = ['top'],
  gradient = [colors.background, '#FBF7FF', colors.cream],
  style,
}: {
  children: ReactNode;
  edges?: Edge[];
  gradient?: readonly [string, string, ...string[]];
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <LinearGradient colors={gradient} style={styles.flex} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
      <SafeAreaView edges={edges} style={[styles.flex, style]}>
        {children}
      </SafeAreaView>
    </LinearGradient>
  );
}

/* ------------------------------------------------------------------ */
/* Button: chunky 3D pill that presses down                             */
/* ------------------------------------------------------------------ */

type ButtonVariant = 'primary' | 'gold' | 'mint' | 'ghost' | 'white';

const BUTTON_COLORS: Record<ButtonVariant, { face: string; edge: string; text: string }> = {
  primary: { face: colors.primary, edge: colors.primaryDark, text: colors.white },
  gold: { face: colors.sun, edge: colors.sunDark, text: colors.ink },
  mint: { face: colors.mint, edge: colors.mintDark, text: colors.white },
  white: { face: colors.white, edge: colors.lavenderDeep, text: colors.primary },
  ghost: { face: colors.lavender, edge: colors.lavenderDeep, text: colors.primaryDark },
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled,
  icon,
  style,
  size = 'lg',
  accessibilityHint,
}: {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  icon?: ReactNode;
  style?: StyleProp<ViewStyle>;
  size?: 'md' | 'lg';
  accessibilityHint?: string;
}) {
  const c = disabled ? { face: '#D9D5EE', edge: '#C3BEDF', text: '#FFFFFF' } : BUTTON_COLORS[variant];
  const height = size === 'lg' ? 58 : 46;
  const depth = size === 'lg' ? 5 : 4;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={() => {
        haptic('light');
        onPress();
      }}
      style={[{ height: height + depth }, style]}
    >
      {({ pressed }) => (
        <View style={{ flex: 1 }}>
          <View style={[styles.buttonEdge, { backgroundColor: c.edge, top: depth, height }]} />
          <View style={[styles.buttonFace, { backgroundColor: c.face, height, transform: [{ translateY: pressed ? depth : 0 }] }]}>
            {icon}
            <Text style={[styles.buttonText, { color: c.text, fontSize: size === 'lg' ? 18 : 16 }]}>{label}</Text>
          </View>
        </View>
      )}
    </Pressable>
  );
}

/* ------------------------------------------------------------------ */
/* Card                                                                 */
/* ------------------------------------------------------------------ */

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

/* ------------------------------------------------------------------ */
/* ProgressBar: animates to the new value                               */
/* ------------------------------------------------------------------ */

export function ProgressBar({
  progress,
  height = 12,
  color = colors.primary,
  track = colors.lavenderDeep,
  style,
}: {
  progress: number; // 0..1
  height?: number;
  color?: string;
  track?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const value = useState(() => new Animated.Value(0))[0];
  const clamped = Math.max(0, Math.min(1, progress));
  useEffect(() => {
    Animated.timing(value, {
      toValue: clamped,
      duration: 600,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [clamped, value]);
  const width = value.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}
      style={[{ height, borderRadius: height / 2, backgroundColor: track, overflow: 'hidden' }, style]}
    >
      <Animated.View style={{ width, height: '100%', borderRadius: height / 2, backgroundColor: color }}>
        <View style={[styles.barShine, { height: height / 3, borderRadius: height }]} />
      </Animated.View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Chip: small rounded stat (streak, XP)                                */
/* ------------------------------------------------------------------ */

export function Chip({
  icon,
  label,
  bg = colors.xpSoft,
  color = colors.ink,
  style,
}: {
  icon?: string;
  label: string;
  bg?: string;
  color?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.chip, { backgroundColor: bg }, style]}>
      {icon ? <Text style={styles.chipIcon}>{icon}</Text> : null}
      <Text style={[styles.chipText, { color }]}>{label}</Text>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Text helpers                                                         */
/* ------------------------------------------------------------------ */

export function Title({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[type.title, style]}>{children}</Text>;
}

export function Body({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[type.body, style]}>{children}</Text>;
}

/** Round back/close button used in screen headers. */
export function IconButton({
  glyph,
  onPress,
  label,
  style,
}: {
  glyph: string;
  onPress: () => void;
  label: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [styles.iconButton, pressed && { opacity: 0.7, transform: [{ scale: 0.95 }] }, style]}
    >
      <Text style={styles.iconGlyph}>{glyph}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  buttonEdge: { position: 'absolute', left: 0, right: 0, borderRadius: radius.pill },
  buttonFace: {
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
  },
  buttonText: { fontFamily: fonts.black, letterSpacing: 0.3 },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...shadow(1),
  },
  barShine: {
    position: 'absolute',
    top: 2,
    left: 6,
    right: 6,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  chipIcon: { fontSize: 15 },
  chipText: { fontFamily: fonts.bold, fontSize: 15 },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconGlyph: { fontFamily: fonts.black, fontSize: 22, color: colors.primary, marginTop: -2 },
});
