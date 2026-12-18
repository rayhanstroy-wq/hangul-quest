import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import type { GameMode } from '@/data/content';
import { colors, fonts, radius, shadow } from '@/theme';
import { MODES } from './shared';

/** Three-way switch between the game modes. Each mode has its own level path. */
export function ModeSwitch({ mode, onChange, style }: { mode: GameMode; onChange: (m: GameMode) => void; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.wrap, style]} accessibilityRole="tablist">
      {MODES.map((m) => {
        const on = m.id === mode;
        return (
          <Pressable
            key={m.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={`${m.title}: ${m.words}`}
            onPress={() => onChange(m.id)}
            style={({ pressed }) => [styles.item, on && styles.itemOn, pressed && { transform: [{ scale: 0.96 }] }]}
          >
            <Text style={styles.emoji}>{m.emoji}</Text>
            <Text style={[styles.title, on && styles.titleOn]} numberOfLines={1} adjustsFontSizeToFit>
              {m.title}
            </Text>
            <Text style={[styles.sub, on && styles.subOn]} numberOfLines={1}>
              {m.words}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', backgroundColor: colors.lavender, borderRadius: radius.lg, padding: 4, gap: 4 },
  item: { flex: 1, alignItems: 'center', paddingVertical: 8, paddingHorizontal: 4, borderRadius: radius.md },
  itemOn: { backgroundColor: colors.white, ...shadow(1) },
  emoji: { fontSize: 20 },
  title: { fontFamily: fonts.black, fontSize: 13, color: colors.inkSoft, marginTop: 2 },
  titleOn: { color: colors.primary },
  sub: { fontFamily: fonts.semibold, fontSize: 10, color: colors.muted },
  subOn: { color: colors.inkSoft },
});
