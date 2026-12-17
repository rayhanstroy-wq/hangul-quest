import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { WordCard } from '@/components/WordCard';
import { Button, IconButton, Screen } from '@/components/ui';
import { getWord, unitOfWord } from '@/data/content';
import { wordToJamo } from '@/lib/hangul';
import { Tile } from '@/components/Tile';
import { useProgress } from '@/state/ProgressContext';
import { colors, spacing, type, type TileColor } from '@/theme';

const PALETTE: TileColor[] = ['coral', 'mint', 'violet', 'sky', 'peach', 'sun'];

/** Full details for one saved word, opened from My Words. */
export default function WordDetail() {
  const { wordId } = useLocalSearchParams<{ wordId: string }>();
  const { state } = useProgress();
  const word = getWord(String(wordId));
  const close = () => (router.canGoBack() ? router.back() : router.replace('/vocabulary'));

  if (!word) {
    return (
      <Screen edges={['top', 'bottom']}>
        <View style={styles.missing}>
          <Text style={type.heading}>Word not found</Text>
          <Button label="Back to my words" onPress={close} />
        </View>
      </Screen>
    );
  }

  const unit = unitOfWord(word.id);
  const blocks = wordToJamo(word.korean);

  return (
    <Screen edges={['top', 'bottom']}>
      <View style={styles.header}>
        <IconButton glyph="✕" label="Close" onPress={close} />
        <Text style={type.caption}>{unit ? `${unit.emoji} ${unit.title}` : ''}</Text>
        <View style={{ width: 44 }} />
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <WordCard word={word} showRomanization={state.settings.showRomanization} />

        <Text style={[type.subheading, { marginTop: spacing.xl }]}>How it's built</Text>
        <View style={styles.blocks}>
          {blocks.map((letters, i) => (
            <View key={i} style={styles.block}>
              <View style={styles.letters}>
                {letters.map((l, j) => (
                  <Tile key={j} label={l} color={PALETTE[j % PALETTE.length]} size={34} />
                ))}
              </View>
              <Text style={styles.syllable}>{Array.from(word.korean.replace(/\s/g, ''))[i]}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
  },
  content: { padding: spacing.xl, paddingBottom: spacing.xxxl },
  blocks: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, marginTop: spacing.md },
  block: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: spacing.sm,
    alignItems: 'center',
    gap: 4,
  },
  letters: { flexDirection: 'row', gap: 4 },
  syllable: { fontSize: 22, fontWeight: '800', color: colors.ink },
  missing: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.lg, padding: spacing.xl },
});
