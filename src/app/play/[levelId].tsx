import { useEffect, useMemo, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Confetti } from '@/components/Confetti';
import { SpeakerIcon } from '@/components/icons';
import { BlocksMode } from '@/components/modes/BlocksMode';
import { KeyboardMode } from '@/components/modes/KeyboardMode';
import { MODE_TITLE } from '@/components/modes/shared';
import { WheelMode } from '@/components/modes/WheelMode';
import { OutOfHearts } from '@/components/OutOfHearts';
import { Mascot } from '@/components/Mascot';
import { Button, Chip, IconButton, ProgressBar, Screen } from '@/components/ui';
import { VoiceCheck } from '@/components/VoiceCheck';
import { WordCard } from '@/components/WordCard';
import { newlyUnlocked, type Achievement } from '@/data/achievements';
import { getLevel, getPathUnit, getUnit, getWord, isLevelUnlocked, levelAfter, type Word } from '@/data/content';
import { prepareAds } from '@/lib/ads';
import { haptic, speakKorean } from '@/lib/feedback';
import { EXTRA_GUESSES } from '@/lib/guess';
import { loseHeart, MAX_HEARTS } from '@/lib/hearts';
import { recordLevelComplete, recordWordBuilt, XP_LEVEL_BONUS, type ProgressState } from '@/lib/progress';
import { useProgress } from '@/state/ProgressContext';
import { colors, fonts, radius, shadow, spacing, type } from '@/theme';

type Phase = 'build' | 'reveal' | 'complete';

interface WordResult {
  wordId: string;
  perfect: boolean;
  xp: number;
}

export default function Play() {
  const { levelId } = useLocalSearchParams<{ levelId: string }>();
  const { state } = useProgress();
  const level = getLevel(String(levelId));
  const [attempt, setAttempt] = useState(0);
  const close = () => (router.canGoBack() ? router.back() : router.replace('/map'));

  if (!level) {
    return (
      <Screen edges={['top', 'bottom']}>
        <View style={styles.centerFill}>
          <Mascot size={120} mood="sad" />
          <Text style={type.heading}>This level doesn't exist</Text>
          <Button label="Back to the map" onPress={() => router.replace('/map')} />
        </View>
      </Screen>
    );
  }
  if (!isLevelUnlocked(level.id, state.completedLevels)) {
    return (
      <Screen edges={['top', 'bottom']}>
        <View style={styles.centerFill}>
          <Mascot size={120} mood="sad" />
          <Text style={type.heading}>This level is still locked</Text>
          <Text style={[type.body, { textAlign: 'center' }]}>Clear the level before it on the quest map first.</Text>
          <Button label="Back to the map" onPress={close} />
        </View>
      </Screen>
    );
  }
  return <Game key={`${level.id}-${attempt}`} levelId={level.id} onClose={close} onRestart={() => setAttempt((a) => a + 1)} />;
}

/* ------------------------------------------------------------------ */

function Game({ levelId, onClose, onRestart }: { levelId: string; onClose: () => void; onRestart: () => void }) {
  const { state, update } = useProgress();
  const level = getLevel(levelId)!;
  const unit = getUnit(level.unitId)!;
  const words = useMemo(() => level.wordIds.map(getWord).filter((w): w is Word => !!w), [level]);
  const { width } = useWindowDimensions();

  const [startState] = useState<ProgressState>(state);
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>('build');
  const mode = level.mode;
  const [results, setResults] = useState<WordResult[]>([]);
  const [levelXp, setLevelXp] = useState(0);
  const [stars, setStars] = useState(0);
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [outOfTries, setOutOfTries] = useState(false); // keyboard mode has tries instead of hearts
  const [continues, setContinues] = useState(0); // on the current word

  const word = words[index];
  const overall = (index + (phase === 'reveal' ? 1 : 0)) / words.length;
  const boardWidth = Math.min(width - spacing.xl * 2, 380);

  // Remember the mode being played, so Home and the map open on it next time.
  useEffect(() => {
    if (state.settings.preferredMode !== mode) update((s) => ({ ...s, settings: { ...s.settings, preferredMode: mode } }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  // Have an ad ready before it is needed, so continuing is quick.
  useEffect(() => prepareAds(), []);

  const stuck = phase === 'build' && (mode === 'keyboard' ? outOfTries : hearts === 0);
  const onContinueLevel = () => {
    setHearts(MAX_HEARTS);
    setOutOfTries(false);
    setContinues((c) => c + 1);
  };

  const onSolved = ({ mistakes, hints }: { mistakes: number; hints: number }) => {
    const penalty = mistakes + hints;
    const gained = recordWordBuilt(state, word.id, penalty).xpGained;
    update((s) => recordWordBuilt(s, word.id, penalty).state);
    setResults((r) => [...r, { wordId: word.id, perfect: penalty === 0, xp: gained }]);
    setPhase('reveal');
    speakKorean(word.korean);
  };

  const onContinue = () => {
    if (index + 1 < words.length) {
      setIndex(index + 1);
      setContinues(0);
      setPhase('build');
      return;
    }
    const perfectCount = results.filter((r) => r.perfect).length;
    const outcome = recordLevelComplete(state, level.id, perfectCount, words.length);
    update((s) => recordLevelComplete(s, level.id, perfectCount, words.length).state);
    setLevelXp(results.reduce((n, r) => n + r.xp, 0) + outcome.xpGained);
    setStars(outcome.stars);
    setPhase('complete');
    haptic('success');
  };

  if (phase === 'complete') {
    return (
      <LevelComplete
        levelId={level.id}
        words={words}
        results={results}
        xp={levelXp}
        stars={stars}
        achievements={newlyUnlocked(startState, state)}
        onClose={onClose}
      />
    );
  }

  const header = (
    <View style={styles.header}>
      <IconButton glyph="✕" label="Leave level" onPress={onClose} />
      <View style={styles.headerMid}>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {unit.emoji} Level {level.index} · {MODE_TITLE[mode]}
        </Text>
        <ProgressBar progress={overall} height={10} color={colors.coral} />
      </View>
      {phase === 'build' && mode !== 'keyboard' ? (
        <View accessible accessibilityLabel={`${hearts} of ${MAX_HEARTS} hearts left`}>
          <Chip icon="❤️" label={String(hearts)} bg={colors.dangerSoft} />
        </View>
      ) : (
        <Chip icon="⭐" label={String(state.xp)} />
      )}
    </View>
  );

  if (phase === 'reveal') {
    const last = results[results.length - 1];
    return (
      <Screen edges={['top', 'bottom']}>
        {header}
        <ScrollView contentContainerStyle={styles.revealContent}>
          <View style={styles.revealTop}>
            <Mascot size={96} mood="cheer" />
            <View>
              <Text style={styles.unlocked}>Word unlocked!</Text>
              <Text style={type.caption}>{last?.perfect ? 'Perfect, no mistakes! 🎯' : 'Nice work! Saved to My Words.'}</Text>
            </View>
          </View>
          <WordCard word={word} showRomanization={state.settings.showRomanization} />
          {state.settings.sound ? <VoiceCheck onlyWhenMissing /> : null}
          <XpPill xp={last?.xp ?? 0} />
        </ScrollView>
        <View style={styles.footer}>
          <Button
            label={index + 1 < words.length ? 'Next word' : 'Finish level'}
            variant={index + 1 < words.length ? 'primary' : 'gold'}
            onPress={onContinue}
          />
        </View>
      </Screen>
    );
  }

  const listenButton = (small?: boolean) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Hear the word"
      onPress={() => speakKorean(word.korean)}
      style={({ pressed }) => [styles.listen, small && styles.listenSmall, pressed && { transform: [{ scale: 0.94 }] }]}
    >
      <SpeakerIcon color={colors.white} size={small ? 20 : 24} />
    </Pressable>
  );

  const outOfHearts = stuck ? (
    <OutOfHearts
      title={mode === 'keyboard' ? 'Out of tries' : 'Out of hearts'}
      reward={mode === 'keyboard' ? `${EXTRA_GUESSES} more tries` : `${MAX_HEARTS} hearts`}
      onContinue={onContinueLevel}
      onRestart={onRestart}
      onLeave={onClose}
    />
  ) : null;

  if (mode === 'keyboard') {
    // The keyboard takes the whole bottom of the screen; the guess grid fills the middle.
    return (
      <Screen edges={['top', 'bottom']}>
        {header}
        <View style={styles.promptCompact}>
          <View style={styles.flex}>
            <Text style={styles.overline}>
              Word {index + 1} of {words.length} · Guess the Korean for
            </Text>
            <Text style={styles.meaningSmall} numberOfLines={2}>
              {word.english}
            </Text>
            {state.settings.showRomanization ? <Text style={styles.roman}>sounds like "{word.romanization}"</Text> : null}
          </View>
          {listenButton(true)}
        </View>
        <KeyboardMode
          key={word.id}
          word={word}
          width={width}
          onSolved={onSolved}
          onOutOfTries={() => setOutOfTries(true)}
          continues={continues}
        />
        {outOfHearts}
      </Screen>
    );
  }

  const ModeView = mode === 'wheel' ? WheelMode : BlocksMode;
  return (
    <Screen edges={['top', 'bottom']}>
      {header}
      <ScrollView contentContainerStyle={styles.buildContent} scrollEnabled={false} keyboardShouldPersistTaps="handled">
        <View style={styles.promptCard}>
          <View style={styles.flex}>
            <Text style={styles.overline}>
              Word {index + 1} of {words.length} · Build the Korean for
            </Text>
            <Text style={styles.meaning}>{word.english}</Text>
            {state.settings.showRomanization ? <Text style={styles.roman}>sounds like "{word.romanization}"</Text> : null}
          </View>
          {listenButton()}
        </View>
        <ModeView key={`${word.id}-${mode}`} word={word} width={boardWidth} onSolved={onSolved} onMistake={() => setHearts(loseHeart)} />
      </ScrollView>
      {outOfHearts}
    </Screen>
  );
}

/* ------------------------------------------------------------------ */

function XpPill({ xp }: { xp: number }) {
  const scale = useState(() => new Animated.Value(0.3))[0];
  useEffect(() => {
    Animated.spring(scale, { toValue: 1, friction: 4, tension: 120, useNativeDriver: true }).start();
  }, [scale]);
  return (
    <Animated.View style={[styles.xpPill, { transform: [{ scale }] }]}>
      <Text style={styles.xpText}>⭐ +{xp} XP</Text>
    </Animated.View>
  );
}

function StarRow({ stars }: { stars: number }) {
  const anims = useState(() => [0, 1, 2].map(() => new Animated.Value(0)))[0];
  useEffect(() => {
    Animated.stagger(
      220,
      anims.map((a) => Animated.spring(a, { toValue: 1, friction: 4, tension: 110, useNativeDriver: true })),
    ).start();
  }, [anims]);
  return (
    <View style={styles.starRow}>
      {anims.map((a, i) => (
        <Animated.Text
          key={i}
          style={[
            styles.star,
            i === 1 && { fontSize: 64, marginTop: -14 },
            {
              opacity: i < stars ? 1 : 0.25,
              transform: [{ scale: a }, { rotate: a.interpolate({ inputRange: [0, 1], outputRange: ['-60deg', '0deg'] }) }],
            },
          ]}
        >
          ⭐
        </Animated.Text>
      ))}
    </View>
  );
}

function LevelComplete({
  levelId,
  words,
  results,
  xp,
  stars,
  achievements,
  onClose,
}: {
  levelId: string;
  words: Word[];
  results: WordResult[];
  xp: number;
  stars: number;
  achievements: Achievement[];
  onClose: () => void;
}) {
  const { state } = useProgress();
  const level = getLevel(levelId)!;
  const unit = getPathUnit(level.mode, level.unitId)!;
  const perfect = results.filter((r) => r.perfect).length;
  const next = levelAfter(levelId);
  const unitDone = unit.levels.filter((l) => state.completedLevels[l.id]).length;
  const nextUnit = next && next.unitId !== unit.id ? getUnit(next.unitId) : undefined;

  const rise = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    Animated.timing(rise, { toValue: 1, duration: 600, easing: Easing.out(Easing.back(1.4)), useNativeDriver: true }).start();
  }, [rise]);

  return (
    <Screen edges={['top', 'bottom']} gradient={['#7B61FF', '#6A50E8', '#4B37B8']}>
      <ScrollView contentContainerStyle={styles.completeContent}>
        <Mascot size={130} mood="cheer" />
        <Animated.Text
          style={[
            styles.completeTitle,
            { opacity: rise, transform: [{ translateY: rise.interpolate({ inputRange: [0, 1], outputRange: [30, 0] }) }] },
          ]}
        >
          Level Complete!
        </Animated.Text>
        <StarRow stars={stars} />

        <View style={styles.completeCard}>
          <View style={styles.statsRow}>
            <Stat label="XP earned" value={`+${xp}`} color={colors.xp} />
            <View style={styles.statDivider} />
            <Stat label="Perfect words" value={`${perfect}/${words.length}`} color={colors.success} />
            <View style={styles.statDivider} />
            <Stat label="New words" value={String(words.length)} color={colors.primary} />
          </View>

          <View style={styles.learned}>
            {words.map((w) => (
              <View key={w.id} style={styles.learnedChip}>
                <Text style={styles.learnedKo}>{w.korean}</Text>
                <Text style={styles.learnedEn} numberOfLines={1}>
                  {w.english}
                </Text>
              </View>
            ))}
          </View>

          <View style={styles.unitProgress}>
            <View style={styles.rowBetween}>
              <Text style={type.bodyBold}>
                {unit.emoji} {unit.title}
              </Text>
              <Text style={type.caption}>
                {unitDone}/{unit.levels.length} levels
              </Text>
            </View>
            <ProgressBar progress={unitDone / unit.levels.length} color={colors.mint} style={{ marginTop: spacing.sm }} />
            <Text style={[type.caption, { marginTop: spacing.sm }]}>
              {nextUnit
                ? `Unit cleared! Next stop: ${nextUnit.emoji} ${nextUnit.title}`
                : next
                  ? `Next: Level ${next.index} · ${next.title}`
                  : 'You finished every level. Amazing!'}
            </Text>
          </View>
          <Text style={styles.bonusNote}>Includes the +{XP_LEVEL_BONUS} XP first-clear bonus when it's your first time.</Text>
        </View>

        {achievements.length > 0 ? (
          <View style={styles.achieveWrap}>
            <Text style={styles.achieveTitle}>🏅 Achievement unlocked!</Text>
            {achievements.map((a) => (
              <View key={a.id} style={styles.achieveRow}>
                <Text style={{ fontSize: 28 }}>{a.emoji}</Text>
                <View style={styles.flex}>
                  <Text style={type.subheading}>{a.title}</Text>
                  <Text style={type.caption}>{a.description}</Text>
                </View>
              </View>
            ))}
          </View>
        ) : null}
      </ScrollView>
      <View style={styles.footer}>
        {next ? (
          <Button
            label={`Next level (${next.index}) ›`}
            variant="gold"
            onPress={() => router.replace({ pathname: '/play/[levelId]', params: { levelId: next.id } })}
          />
        ) : (
          <Button label="Back to the map" variant="gold" onPress={() => router.replace('/map')} />
        )}
        <Pressable accessibilityRole="button" onPress={onClose} style={styles.secondary}>
          <Text style={styles.secondaryText}>Back to the map</Text>
        </Pressable>
      </View>
      <Confetti />
    </Screen>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={styles.stat}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  centerFill: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.xl },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
  headerMid: { flex: 1, gap: 6 },
  headerTitle: { fontFamily: fonts.bold, fontSize: 13, color: colors.inkSoft },
  buildContent: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: spacing.md, gap: spacing.md },
  promptCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...shadow(1),
  },
  overline: { ...type.overline, fontSize: 11, color: colors.primary },
  meaning: { fontFamily: fonts.black, fontSize: 24, lineHeight: 30, color: colors.ink, marginTop: 2 },
  roman: { fontFamily: fonts.bold, fontSize: 14, color: colors.muted, marginTop: 2 },
  promptCompact: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    ...shadow(1),
  },
  meaningSmall: { fontFamily: fonts.black, fontSize: 20, lineHeight: 25, color: colors.ink, marginTop: 2 },
  listenSmall: { width: 44, height: 44, borderRadius: 22 },
  listen: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slots: { flexDirection: 'row', justifyContent: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  slot: {
    minWidth: 56,
    minHeight: 62,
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
  coach: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, justifyContent: 'center' },
  coachText: { fontFamily: fonts.bold, fontSize: 15, color: colors.inkSoft },
  swipeHint: { ...type.caption, textAlign: 'center' },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.md,
  },
  hintBtn: { backgroundColor: colors.xpSoft, paddingHorizontal: spacing.lg, paddingVertical: 10, borderRadius: radius.pill },
  hintText: { fontFamily: fonts.black, color: colors.ink, fontSize: 15 },
  chooseContent: { padding: spacing.xl, gap: spacing.md },
  modeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 2,
    borderColor: colors.border,
    ...shadow(1),
  },
  modeCardOn: { borderColor: colors.primary },
  modeIcon: { width: 56, height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  modeEmoji: { fontSize: 28 },
  modeDesc: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18, color: colors.inkSoft, marginTop: 2 },
  lastPlayed: { fontFamily: fonts.black, fontSize: 10, color: colors.primary, textAlign: 'center' },
  chev: { fontFamily: fonts.black, fontSize: 26, color: colors.muted },
  revealContent: { padding: spacing.xl, gap: spacing.lg },
  revealTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  unlocked: { fontFamily: fonts.black, fontSize: 24, color: colors.primary },
  xpPill: {
    alignSelf: 'center',
    backgroundColor: colors.sun,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderBottomWidth: 4,
    borderBottomColor: colors.sunDark,
  },
  xpText: { fontFamily: fonts.black, fontSize: 22, color: colors.ink },
  footer: { paddingHorizontal: spacing.xl, paddingBottom: spacing.md, paddingTop: spacing.sm, gap: spacing.xs },
  completeContent: { alignItems: 'center', padding: spacing.xl, paddingTop: spacing.xxl, gap: spacing.md },
  completeTitle: {
    fontFamily: fonts.black,
    fontSize: 40,
    color: colors.sun,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.18)',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 0,
  },
  starRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  star: { fontSize: 48 },
  completeCard: { alignSelf: 'stretch', backgroundColor: colors.white, borderRadius: radius.xl, padding: spacing.xl, gap: spacing.lg },
  statsRow: { flexDirection: 'row', alignItems: 'center' },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { fontFamily: fonts.black, fontSize: 26 },
  statLabel: { fontFamily: fonts.bold, fontSize: 12, color: colors.muted },
  statDivider: { width: 1, height: 36, backgroundColor: colors.border },
  learned: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'center' },
  learnedChip: {
    minWidth: '30%',
    flexGrow: 1,
    backgroundColor: colors.lavender,
    borderRadius: radius.md,
    padding: spacing.sm,
    alignItems: 'center',
  },
  learnedKo: { fontSize: 18, fontWeight: '800', color: colors.ink },
  learnedEn: { fontFamily: fonts.semibold, fontSize: 11, color: colors.inkSoft },
  unitProgress: {},
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  bonusNote: { ...type.caption, fontSize: 11, textAlign: 'center' },
  achieveWrap: { alignSelf: 'stretch', backgroundColor: colors.xpSoft, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.sm },
  achieveTitle: { fontFamily: fonts.black, fontSize: 16, color: colors.ink },
  achieveRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  secondary: { alignItems: 'center', padding: spacing.sm },
  secondaryText: { fontFamily: fonts.bold, color: colors.white, fontSize: 15 },
});
