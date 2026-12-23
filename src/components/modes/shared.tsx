import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Mascot, type MascotMood } from '@/components/Mascot';
import { Tile } from '@/components/Tile';
import { WORDS, type GameMode, type Word } from '@/data/content';
import { colors, fonts, radius, spacing } from '@/theme';

export type { GameMode };

export const MODES: { id: GameMode; emoji: string; title: string; words: string; description: string }[] = [
  {
    id: 'wheel',
    emoji: '🌀',
    title: 'Swipe Wheel',
    words: 'Every word',
    description: 'Swipe through the blocks in the circle to spell the whole word.',
  },
  {
    id: 'blocks',
    emoji: '🧩',
    title: 'Letter Blocks',
    words: 'Short words',
    description: 'Build each block from its letters: consonant, vowel, bottom letter.',
  },
  {
    id: 'keyboard',
    emoji: '⌨️',
    title: 'Keyboard',
    words: 'Long words',
    description: 'Guess the long word on a full Korean keyboard. Six tries!',
  },
];

export const MODE_TITLE: Record<GameMode, string> = { wheel: 'Swipe Wheel', blocks: 'Letter Blocks', keyboard: 'Hangul Keyboard' };

/** Every syllable in the vocabulary: decoys for the swipe wheel. */
export const SYLLABLE_POOL = Array.from(new Set(WORDS.flatMap((w) => Array.from(w.korean))));

export interface ModeProps {
  word: Word;
  width: number;
  /** Called once when the word is built. */
  onSolved: (result: { mistakes: number; hints: number }) => void;
  /** Called on every wrong answer: costs a heart. */
  onMistake: () => void;
}

export function Coach({ mood, text }: { mood: MascotMood; text: string }) {
  return (
    <View style={styles.coach}>
      <Mascot size={50} mood={mood} bounce={false} />
      <Text style={styles.coachText}>{text}</Text>
    </View>
  );
}

/** Answer boxes, one per syllable. */
export function Slots({
  count,
  filled,
  active,
  activeText,
  correct,
  shakeKey,
}: {
  count: number;
  filled: string[];
  active?: number;
  activeText?: string;
  correct?: boolean[];
  shakeKey?: number;
}) {
  const size = count <= 3 ? 56 : count === 4 ? 50 : 44;
  return (
    <View style={styles.slots}>
      {Array.from({ length: count }, (_, i) => {
        const text = filled[i] ?? (i === active ? activeText : '');
        const done = !!filled[i];
        return (
          <View
            key={i}
            style={[styles.slot, { minWidth: size, minHeight: size + 6 }, i === active && styles.slotActive, done && styles.slotDone]}
          >
            {done ? (
              <Tile label={filled[i]} color={correct?.[i] === false ? 'violet' : 'mint'} size={size} pop shakeKey={shakeKey} />
            ) : (
              <Text style={[styles.slotText, { fontSize: size * 0.5 }]}>{text || (i === active ? '?' : '')}</Text>
            )}
          </View>
        );
      })}
    </View>
  );
}

export function ToolButton({ label, onPress, accent }: { label: string; onPress: () => void; accent?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.tool, accent && { backgroundColor: colors.xpSoft }, pressed && { transform: [{ scale: 0.95 }] }]}
    >
      <Text style={styles.toolText}>{label}</Text>
    </Pressable>
  );
}

export function Toolbar({ children, note }: { children: ReactNode; note: string }) {
  return (
    <View style={styles.toolbar}>
      <View style={styles.toolRow}>{children}</View>
      <Text style={styles.note}>{note}</Text>
    </View>
  );
}

export function mistakeNote(mistakes: number, hints: number) {
  if (mistakes === 0 && hints === 0) return 'Perfect so far ✨';
  const parts = [`${mistakes} mistake${mistakes === 1 ? '' : 's'}`];
  if (hints) parts.push(`${hints} hint${hints === 1 ? '' : 's'}`);
  return parts.join(' · ');
}

const styles = StyleSheet.create({
  coach: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, justifyContent: 'center' },
  coachText: { fontFamily: fonts.bold, fontSize: 15, color: colors.inkSoft, flexShrink: 1 },
  slots: { flexDirection: 'row', justifyContent: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  slot: {
    borderRadius: 18,
    borderWidth: 2.5,
    borderStyle: 'dashed',
    borderColor: colors.lavenderDeep,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  slotActive: { borderColor: colors.primary, backgroundColor: colors.white, borderStyle: 'solid' },
  slotDone: { borderWidth: 0 },
  slotText: { fontWeight: '900', color: colors.ink },
  toolbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  toolRow: { flexDirection: 'row', gap: spacing.sm },
  tool: { backgroundColor: colors.lavender, paddingHorizontal: spacing.md, paddingVertical: 10, borderRadius: radius.pill },
  toolText: { fontFamily: fonts.black, color: colors.ink, fontSize: 14 },
  note: { fontFamily: fonts.semibold, fontSize: 12, color: colors.muted, flexShrink: 1, textAlign: 'right' },
});
