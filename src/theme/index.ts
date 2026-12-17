/**
 * Hangul Quest design system.
 * Every screen pulls colours, spacing, radii, type and shadows from here
 * so the whole app stays visually consistent.
 */
import { Platform, type TextStyle, type ViewStyle } from 'react-native';

export const colors = {
  // Brand purples
  primary: '#7B61FF',
  primaryDark: '#5B45D6',
  primarySoft: '#B8A9FF',
  lavender: '#EEEAFE',
  lavenderDeep: '#DCD4FF',
  background: '#F6F3FF',

  // Neutrals
  white: '#FFFFFF',
  cream: '#FFF8EE',
  ink: '#1F1B4D', // main text, deep navy
  inkSoft: '#5D5A88',
  muted: '#9A96C2',
  border: '#E6E1FA',

  // Game tile palette (with a darker "edge" for the 3D look)
  coral: '#FF7B7B',
  coralDark: '#E05D5D',
  mint: '#4FD1A5',
  mintDark: '#2FB386',
  violet: '#8B7BF0',
  violetDark: '#6A56E0',
  sun: '#FFD166',
  sunDark: '#E8AE2E',
  sky: '#6EC6FF',
  skyDark: '#3FA6E6',
  peach: '#FFB38A',
  peachDark: '#F08E5C',

  // Feedback
  success: '#3CC48E',
  successSoft: '#DDF7EC',
  danger: '#FF6B6B',
  dangerSoft: '#FFE3E3',
  streak: '#FF8A3D',
  streakSoft: '#FFE9DA',
  xp: '#F5B400',
  xpSoft: '#FFF4D1',
} as const;

export type TileColor = 'coral' | 'mint' | 'violet' | 'sun' | 'sky' | 'peach';

export const tileColors: Record<TileColor, { face: string; edge: string; text: string }> = {
  coral: { face: colors.coral, edge: colors.coralDark, text: colors.white },
  mint: { face: colors.mint, edge: colors.mintDark, text: colors.white },
  violet: { face: colors.violet, edge: colors.violetDark, text: colors.white },
  sun: { face: colors.sun, edge: colors.sunDark, text: colors.ink },
  sky: { face: colors.sky, edge: colors.skyDark, text: colors.white },
  peach: { face: colors.peach, edge: colors.peachDark, text: colors.white },
};

export const spacing = { xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 } as const;

export const radius = { sm: 10, md: 16, lg: 22, xl: 28, pill: 999 } as const;

export const fonts = {
  regular: 'Nunito_500Medium',
  semibold: 'Nunito_700Bold',
  bold: 'Nunito_800ExtraBold',
  black: 'Nunito_900Black',
} as const;

const t = (fontFamily: string, fontSize: number, lineHeight: number, color: string = colors.ink): TextStyle => ({
  fontFamily,
  fontSize,
  lineHeight,
  color,
});

export const type = {
  display: t(fonts.black, 34, 40),
  title: t(fonts.black, 26, 32),
  heading: t(fonts.bold, 20, 26),
  subheading: t(fonts.bold, 17, 22),
  body: t(fonts.regular, 16, 22, colors.inkSoft),
  bodyBold: t(fonts.semibold, 16, 22),
  caption: t(fonts.semibold, 13, 18, colors.muted),
  overline: { ...t(fonts.bold, 13, 18, colors.muted), letterSpacing: 1.2, textTransform: 'uppercase' } as TextStyle,
  // Korean text uses the system font (Noto Sans CJK on Android, Apple SD Gothic on iOS)
  // because Nunito has no Hangul glyphs.
  korean: { fontSize: 28, lineHeight: 36, fontWeight: '800', color: colors.ink } as TextStyle,
} as const;

export function shadow(level: 1 | 2 | 3 = 1, color: string = '#5B45D6'): ViewStyle {
  const map = {
    1: { opacity: 0.08, radius: 8, y: 3, elevation: 2 },
    2: { opacity: 0.12, radius: 14, y: 6, elevation: 5 },
    3: { opacity: 0.18, radius: 22, y: 10, elevation: 9 },
  }[level];
  return Platform.select<ViewStyle>({
    web: { boxShadow: `0px ${map.y}px ${map.radius}px rgba(91,69,214,${map.opacity})` } as ViewStyle,
    default: {
      shadowColor: color,
      shadowOpacity: map.opacity,
      shadowRadius: map.radius,
      shadowOffset: { width: 0, height: map.y },
      elevation: map.elevation,
    },
  })!;
}
