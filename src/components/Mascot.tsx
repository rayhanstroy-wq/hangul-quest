import { useEffect, useState } from 'react';
import { Animated, Easing, type ViewStyle } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

export type MascotMood = 'happy' | 'cheer' | 'wow' | 'sad';

interface Props {
  size?: number;
  mood?: MascotMood;
  /** Gentle floating animation. */
  bounce?: boolean;
  style?: ViewStyle;
}

const BODY = '#8B7BF0';
const BODY_EDGE = '#6D5BE6';
const FACE = '#FFF8EE';
const INK = '#1F1B4D';
const CHEEK = '#FFAFAF';
const SPROUT = '#5ED6B0';
const STAR = '#FFD166';
const STAR_EDGE = '#F0B032';

/**
 * Gabi, the Hangul Quest mascot: a friendly purple block with a ㅏ-shaped
 * sprout and a star. Drawn in SVG so it stays crisp at any size.
 */
export function Mascot({ size = 140, mood = 'happy', bounce = true, style }: Props) {
  const float = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    if (!bounce) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(float, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(float, { toValue: 0, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [bounce, float]);

  const translateY = float.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.05] });
  const armsUp = mood === 'cheer';

  return (
    <Animated.View style={[{ width: size, height: size }, style, { transform: [{ translateY }] }]}>
      <Svg width={size} height={size} viewBox="0 0 200 200">
        {/* shadow */}
        <Ellipse cx="100" cy="188" rx="58" ry="7" fill="#1F1B4D" opacity={0.1} />
        {/* arms */}
        {armsUp ? (
          <G>
            <Path d="M40 100 C 24 86, 22 66, 30 52" stroke={BODY_EDGE} strokeWidth={12} strokeLinecap="round" fill="none" />
            <Circle cx="30" cy="48" r="9" fill="#B8A9FF" />
            <Path d="M160 100 C 176 86, 178 66, 170 52" stroke={BODY_EDGE} strokeWidth={12} strokeLinecap="round" fill="none" />
            <Circle cx="170" cy="48" r="9" fill="#B8A9FF" />
          </G>
        ) : (
          <G>
            <Path d="M40 112 C 22 102, 18 82, 26 68" stroke={BODY_EDGE} strokeWidth={12} strokeLinecap="round" fill="none" />
            <Circle cx="26" cy="64" r="9" fill="#B8A9FF" />
            <Path d="M160 118 C 174 126, 178 140, 176 152" stroke={BODY_EDGE} strokeWidth={12} strokeLinecap="round" fill="none" />
          </G>
        )}
        {/* feet */}
        <Rect x="64" y="160" width="26" height="22" rx="11" fill={BODY_EDGE} />
        <Rect x="110" y="160" width="26" height="22" rx="11" fill={BODY_EDGE} />
        {/* body */}
        <Rect x="38" y="50" width="124" height="120" rx="40" fill={BODY} stroke={BODY_EDGE} strokeWidth={4} />
        <Path d="M56 72 Q 64 60, 80 58" stroke="#FFFFFF" strokeOpacity={0.45} strokeWidth={6} strokeLinecap="round" fill="none" />
        {/* face */}
        <Rect x="56" y="76" width="88" height="70" rx="26" fill={FACE} />
        {/* sprout shaped like the vowel ㅏ, plus a star */}
        <Path d="M100 50 V 22" stroke={SPROUT} strokeWidth={9} strokeLinecap="round" />
        <Path d="M104 36 H 118" stroke={SPROUT} strokeWidth={9} strokeLinecap="round" />
        <Path
          d="M128 8 L132.5 17.5 L143 18.8 L135.3 26 L137.3 36.4 L128 31.3 L118.7 36.4 L120.7 26 L113 18.8 L123.5 17.5 Z"
          fill={STAR}
          stroke={STAR_EDGE}
          strokeWidth={2}
          strokeLinejoin="round"
        />
        {/* cheeks */}
        <Ellipse cx="70" cy="120" rx="9" ry="5.5" fill={CHEEK} opacity={0.85} />
        <Ellipse cx="130" cy="120" rx="9" ry="5.5" fill={CHEEK} opacity={0.85} />
        <Face mood={mood} />
      </Svg>
    </Animated.View>
  );
}

function Face({ mood }: { mood: MascotMood }) {
  switch (mood) {
    case 'cheer':
      return (
        <G>
          <Path d="M73 104 Q 80 96, 87 104" stroke={INK} strokeWidth={4.5} strokeLinecap="round" fill="none" />
          <Path d="M113 104 Q 120 96, 127 104" stroke={INK} strokeWidth={4.5} strokeLinecap="round" fill="none" />
          <Path d="M88 118 Q 100 136, 112 118 Z" fill={INK} />
          <Path d="M93 124 Q 100 131, 107 124 Z" fill="#FF8A8A" />
        </G>
      );
    case 'wow':
      return (
        <G>
          <Ellipse cx="80" cy="102" rx="6" ry="8" fill={INK} />
          <Ellipse cx="120" cy="102" rx="6" ry="8" fill={INK} />
          <Circle cx="82" cy="99" r="2.2" fill="#FFF" />
          <Circle cx="122" cy="99" r="2.2" fill="#FFF" />
          <Ellipse cx="100" cy="126" rx="6" ry="7" fill={INK} />
        </G>
      );
    case 'sad':
      return (
        <G>
          <Ellipse cx="80" cy="104" rx="5.5" ry="7" fill={INK} />
          <Ellipse cx="120" cy="104" rx="5.5" ry="7" fill={INK} />
          <Path d="M90 130 Q 100 122, 110 130" stroke={INK} strokeWidth={4} strokeLinecap="round" fill="none" />
        </G>
      );
    default:
      return (
        <G>
          <Ellipse cx="80" cy="102" rx="6" ry="8" fill={INK} />
          <Ellipse cx="120" cy="102" rx="6" ry="8" fill={INK} />
          <Circle cx="82" cy="99" r="2.2" fill="#FFF" />
          <Circle cx="122" cy="99" r="2.2" fill="#FFF" />
          <Path d="M89 122 Q 100 132, 111 122" stroke={INK} strokeWidth={4} strokeLinecap="round" fill="none" />
        </G>
      );
  }
}
