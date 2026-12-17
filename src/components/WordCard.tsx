import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SpeakerIcon } from '@/components/icons';
import type { Word } from '@/data/content';
import { speakKorean } from '@/lib/feedback';
import { colors, fonts, radius, shadow, spacing, type } from '@/theme';

/**
 * The "discovered word" card: spelling, sound, meaning, audio,
 * example sentence and any pronunciation tips.
 */
export function WordCard({ word, showRomanization = true }: { word: Word; showRomanization?: boolean }) {
  const [playing, setPlaying] = useState<'word' | 'slow' | 'example' | null>(null);
  const [soundOff, setSoundOff] = useState(false);

  const play = (what: 'word' | 'slow' | 'example') => {
    const ok = speakKorean(what === 'example' ? word.example.ko : word.korean, {
      slow: what === 'slow',
      onDone: () => setPlaying(null),
    });
    setSoundOff(!ok);
    setPlaying(ok ? what : null);
  };

  return (
    <View style={styles.card}>
      <Text style={styles.korean} accessibilityLanguage="ko-KR">
        {word.korean}
      </Text>
      {showRomanization ? <Text style={styles.roman}>[{word.romanization}]</Text> : null}
      <Text style={styles.english}>{word.english}</Text>

      <View style={styles.audioRow}>
        <AudioButton label="Listen" active={playing === 'word'} onPress={() => play('word')} />
        <AudioButton label="Slow" emoji="🐢" active={playing === 'slow'} onPress={() => play('slow')} />
      </View>
      {soundOff ? <Text style={styles.soundOff}>Sound is off. Turn it on in Profile → Settings.</Text> : null}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Example: ${word.example.ko}. ${word.example.en}. Tap to listen`}
        onPress={() => play('example')}
        style={({ pressed }) => [styles.example, (pressed || playing === 'example') && { backgroundColor: colors.lavenderDeep }]}
      >
        <View style={styles.exampleText}>
          <Text style={styles.exampleKo}>{word.example.ko}</Text>
          <Text style={styles.exampleEn}>{word.example.en}</Text>
        </View>
        <SpeakerIcon color={colors.primary} size={20} />
      </Pressable>

      {word.soundNote ? (
        <View style={[styles.note, { backgroundColor: colors.xpSoft }]}>
          <Text style={styles.noteTitle}>🗣️ Sound tip</Text>
          <Text style={styles.noteText}>{word.soundNote}</Text>
        </View>
      ) : null}
      {word.tip ? (
        <View style={[styles.note, { backgroundColor: colors.successSoft }]}>
          <Text style={styles.noteTitle}>💡 Good to know</Text>
          <Text style={styles.noteText}>{word.tip}</Text>
        </View>
      ) : null}
    </View>
  );
}

function AudioButton({ label, emoji, active, onPress }: { label: string; emoji?: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label} pronunciation`}
      onPress={onPress}
      style={({ pressed }) => [styles.audio, (active || pressed) && styles.audioActive]}
    >
      {emoji ? <Text style={{ fontSize: 16 }}>{emoji}</Text> : <SpeakerIcon color={active ? colors.white : colors.primary} size={20} />}
      <Text style={[styles.audioText, active && { color: colors.white }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    ...shadow(2),
  },
  korean: { fontSize: 46, lineHeight: 58, fontWeight: '900', color: colors.ink, textAlign: 'center' },
  roman: { fontFamily: fonts.bold, fontSize: 16, color: colors.muted, marginTop: 2 },
  english: { fontFamily: fonts.black, fontSize: 24, color: colors.primary, marginTop: spacing.xs, textAlign: 'center' },
  audioRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg },
  audio: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.lg,
    height: 42,
    borderRadius: radius.pill,
    backgroundColor: colors.lavender,
  },
  audioActive: { backgroundColor: colors.primary },
  audioText: { fontFamily: fonts.bold, color: colors.primary, fontSize: 15 },
  soundOff: { ...type.caption, marginTop: spacing.sm, textAlign: 'center' },
  example: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    alignSelf: 'stretch',
    marginTop: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.lavender,
  },
  exampleText: { flex: 1 },
  exampleKo: { fontSize: 18, fontWeight: '700', color: colors.ink },
  exampleEn: { fontFamily: fonts.semibold, fontSize: 14, color: colors.inkSoft, marginTop: 2 },
  note: { alignSelf: 'stretch', marginTop: spacing.md, padding: spacing.md, borderRadius: radius.md },
  noteTitle: { fontFamily: fonts.black, fontSize: 13, color: colors.ink, marginBottom: 2 },
  noteText: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20, color: colors.inkSoft },
});
