import { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { SpeakerIcon } from '@/components/icons';
import { Mascot } from '@/components/Mascot';
import { Button, Screen } from '@/components/ui';
import { getWord, nextLevel, UNITS, unitOfWord, type Word } from '@/data/content';
import { speakKorean } from '@/lib/feedback';
import { useProgress } from '@/state/ProgressContext';
import { colors, fonts, radius, shadow, spacing, tileColors, type } from '@/theme';

export default function Vocabulary() {
  const { state } = useProgress();
  const [query, setQuery] = useState('');
  const [unitFilter, setUnitFilter] = useState<string | null>(null);

  const saved = useMemo(
    () =>
      state.savedWords
        .map(getWord)
        .filter((w): w is Word => !!w)
        .reverse(), // newest first
    [state.savedWords],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return saved.filter((w) => {
      if (unitFilter && unitOfWord(w.id)?.id !== unitFilter) return false;
      if (!q) return true;
      return (
        w.korean.includes(q) || w.english.toLowerCase().includes(q) || w.romanization.replace(/-/g, '').includes(q.replace(/[-\s]/g, ''))
      );
    });
  }, [saved, query, unitFilter]);

  const unitsWithWords = UNITS.filter((u) => saved.some((w) => unitOfWord(w.id)?.id === u.id));

  if (saved.length === 0) {
    const next = nextLevel(state.completedLevels, state.settings.preferredMode);
    return (
      <Screen>
        <View style={styles.empty}>
          <Mascot size={150} mood="wow" />
          <Text style={[type.title, { textAlign: 'center' }]}>Your word book is empty</Text>
          <Text style={[type.body, { textAlign: 'center' }]}>
            Every word you build in a puzzle is saved here with its meaning, sound and an example.
          </Text>
          <Button
            label="Build my first word"
            onPress={() => router.push({ pathname: '/play/[levelId]', params: { levelId: next.id } })}
            style={{ alignSelf: 'stretch', marginTop: spacing.md }}
          />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={type.title}>My Words</Text>
        <Text style={type.caption}>{saved.length} words unlocked</Text>
      </View>

      <View style={styles.searchWrap}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search Korean, English or sound"
          placeholderTextColor={colors.muted}
          style={styles.search}
          autoCorrect={false}
          autoCapitalize="none"
          accessibilityLabel="Search words"
        />
        {query ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => setQuery('')} hitSlop={10}>
            <Text style={styles.clear}>✕</Text>
          </Pressable>
        ) : null}
      </View>

      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          <FilterChip label="All" active={!unitFilter} onPress={() => setUnitFilter(null)} />
          {unitsWithWords.map((u) => (
            <FilterChip
              key={u.id}
              label={`${u.emoji} ${u.title}`}
              active={unitFilter === u.id}
              onPress={() => setUnitFilter(unitFilter === u.id ? null : u.id)}
            />
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(w) => w.id}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={<Text style={[type.body, { textAlign: 'center', marginTop: spacing.xl }]}>No words match "{query}".</Text>}
        renderItem={({ item }) => <WordRow word={item} showRomanization={state.settings.showRomanization} />}
      />
    </Screen>
  );
}

function FilterChip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[styles.filter, active && styles.filterActive]}
    >
      <Text style={[styles.filterText, active && { color: colors.white }]}>{label}</Text>
    </Pressable>
  );
}

function WordRow({ word, showRomanization }: { word: Word; showRomanization: boolean }) {
  const unit = unitOfWord(word.id);
  const accent = unit ? tileColors[unit.color].face : colors.primary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${word.korean}, ${word.english}. Open details`}
      onPress={() => router.push({ pathname: '/word/[wordId]', params: { wordId: word.id } })}
      style={({ pressed }) => [styles.row, pressed && { transform: [{ scale: 0.98 }] }]}
    >
      <View style={[styles.accent, { backgroundColor: accent }]} />
      <View style={styles.flex}>
        <Text style={styles.korean}>{word.korean}</Text>
        {showRomanization ? <Text style={styles.roman}>{word.romanization}</Text> : null}
        <Text style={styles.english}>{word.english}</Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Play pronunciation of ${word.korean}`}
        onPress={() => speakKorean(word.korean)}
        hitSlop={8}
        style={({ pressed }) => [styles.speak, pressed && { backgroundColor: colors.lavenderDeep }]}
      >
        <SpeakerIcon color={colors.primary} />
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { paddingHorizontal: spacing.xl, paddingTop: spacing.md },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.xl,
    marginTop: spacing.md,
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    height: 48,
    borderWidth: 2,
    borderColor: colors.border,
  },
  searchIcon: { fontSize: 16, marginRight: spacing.sm },
  search: { flex: 1, fontFamily: fonts.semibold, fontSize: 15, color: colors.ink, height: '100%' },
  clear: { fontFamily: fonts.black, color: colors.muted, fontSize: 16, paddingHorizontal: 4 },
  filters: { paddingHorizontal: spacing.xl, paddingVertical: spacing.md, gap: spacing.sm },
  filter: {
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.border,
  },
  filterActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  filterText: { fontFamily: fonts.bold, fontSize: 13, color: colors.inkSoft },
  list: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xxxl, gap: spacing.md },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
    overflow: 'hidden',
    ...shadow(1),
  },
  accent: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 6 },
  korean: { fontSize: 24, fontWeight: '800', color: colors.ink },
  roman: { fontFamily: fonts.bold, fontSize: 13, color: colors.muted },
  english: { fontFamily: fonts.semibold, fontSize: 15, color: colors.primary, marginTop: 2 },
  speak: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.md },
});
