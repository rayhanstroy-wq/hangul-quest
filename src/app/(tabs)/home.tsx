import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Mascot } from '@/components/Mascot';
import { Button, Card, Chip, ProgressBar, Screen } from '@/components/ui';
import { ModeSwitch } from '@/components/modes/ModeSwitch';
import { getUnit, nextLevel, PATH_LEVELS, UNITS, WORDS, type GameMode } from '@/data/content';
import { haptic } from '@/lib/feedback';
import { addDays, claimDailyQuest, currentStreak, dailyQuestReady, dateKey, rankFor, rollDay } from '@/lib/progress';
import { useProgress } from '@/state/ProgressContext';
import { colors, fonts, radius, shadow, spacing, type } from '@/theme';

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function Home() {
  const { state, update } = useProgress();
  const today = dateKey();
  const daily = rollDay(state, today).daily;
  const streak = currentStreak(state, today);
  const { rank, into, needed } = rankFor(state.xp);
  const mode = state.settings.preferredMode;
  const levels = PATH_LEVELS[mode];
  const next = nextLevel(state.completedLevels, mode);
  const unit = getUnit(next.unitId)!;
  const doneCount = levels.filter((l) => state.completedLevels[l.id]).length;
  const allDone = doneCount >= levels.length;
  const setMode = (m: GameMode) => {
    haptic('select');
    update((s) => ({ ...s, settings: { ...s.settings, preferredMode: m } }));
  };
  const questReady = dailyQuestReady(state, today);

  // Last 7 days, oldest first, for the streak row.
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  const active = new Set(state.activeDays);

  const mascotLine = questReady
    ? 'You did it! Claim your daily reward!'
    : daily.wordsBuilt === 0
      ? streak > 0
        ? `Keep your ${streak}-day streak alive today!`
        : "Let's build your first word today!"
      : daily.questClaimed
        ? 'Daily quest done. 대박! Want to keep going?'
        : `${state.dailyTarget - daily.wordsBuilt} more word${state.dailyTarget - daily.wordsBuilt === 1 ? '' : 's'} for today's quest!`;

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.flex}>
            <Text style={type.caption}>{greeting()}</Text>
            <Text style={type.title} numberOfLines={1}>
              {state.name ? `${state.name}!` : '안녕! 👋'}
            </Text>
          </View>
          <Chip icon="🔥" label={String(streak)} bg={colors.streakSoft} color={colors.streak} />
          <Chip icon="⭐" label={String(state.xp)} />
        </View>

        {/* Mascot + speech bubble */}
        <View style={styles.hero}>
          <Mascot size={118} mood={questReady || daily.questClaimed ? 'cheer' : 'happy'} />
          <View style={styles.bubble}>
            <Text style={styles.bubbleText}>{mascotLine}</Text>
            <View style={styles.bubbleTail} />
          </View>
        </View>

        {/* Continue learning */}
        <Card style={styles.continueCard}>
          <ModeSwitch mode={mode} onChange={setMode} style={{ marginBottom: spacing.md }} />
          <View style={styles.rowBetween}>
            <Text style={styles.unitTag}>
              {unit.emoji} Unit {unit.number} · {unit.title}
            </Text>
            <Text style={type.caption}>
              {doneCount}/{levels.length} levels
            </Text>
          </View>
          <Text style={[type.heading, { marginTop: spacing.xs }]}>
            {allDone ? 'Every level cleared! 🎉' : `Level ${next.index}: ${next.title}`}
          </Text>
          <ProgressBar progress={doneCount / levels.length} style={{ marginVertical: spacing.md }} />
          <Button
            label={allDone ? 'Replay a level' : doneCount === 0 ? 'Start learning' : 'Continue learning'}
            onPress={() => (allDone ? router.push('/map') : router.push({ pathname: '/play/[levelId]', params: { levelId: next.id } }))}
          />
        </Card>

        {/* Daily quest */}
        <Card style={styles.questCard}>
          <View style={styles.rowBetween}>
            <Text style={type.subheading}>🎯 Daily quest</Text>
            <Text style={styles.reward}>+50 XP</Text>
          </View>
          <Text style={[type.body, { marginTop: 4 }]}>Build {state.dailyTarget} words today</Text>
          <View style={styles.questRow}>
            <ProgressBar
              progress={daily.wordsBuilt / state.dailyTarget}
              color={daily.questClaimed ? colors.success : colors.primary}
              style={styles.flex}
            />
            <Text style={styles.questCount}>
              {Math.min(daily.wordsBuilt, state.dailyTarget)}/{state.dailyTarget}
            </Text>
            <Text style={styles.gift}>{daily.questClaimed ? '✅' : '🎁'}</Text>
          </View>
          {questReady ? (
            <Button
              label="Claim +50 XP"
              variant="gold"
              size="md"
              style={{ marginTop: spacing.md }}
              onPress={() => {
                haptic('success');
                update((s) => claimDailyQuest(s, today).state);
              }}
            />
          ) : null}
        </Card>

        {/* Streak week */}
        <Card>
          <View style={styles.rowBetween}>
            <Text style={type.subheading}>🔥 {streak}-day streak</Text>
            <Text style={type.caption}>Best: {state.bestStreak}</Text>
          </View>
          <View style={styles.weekRow}>
            {week.map((d) => {
              const on = active.has(d);
              const isToday = d === today;
              const [y, m, dd] = d.split('-').map(Number);
              const label = DAY_LABELS[new Date(y, m - 1, dd).getDay()];
              return (
                <View key={d} style={styles.dayCol}>
                  <View style={[styles.dayDot, on && styles.dayDotOn, isToday && !on && styles.dayDotToday]}>
                    <Text style={[styles.dayCheck, !on && { color: colors.muted }]}>{on ? '✓' : isToday ? '•' : ''}</Text>
                  </View>
                  <Text style={[styles.dayLabel, isToday && { color: colors.primary }]}>{label}</Text>
                </View>
              );
            })}
          </View>
        </Card>

        {/* Shortcuts */}
        <View style={styles.shortcuts}>
          <Shortcut
            emoji="📚"
            title="My words"
            sub={`${state.savedWords.length} saved`}
            bg={colors.lavender}
            onPress={() => router.push('/vocabulary')}
          />
          <Shortcut
            emoji="🏅"
            title={`Rank ${rank}`}
            sub={`${into}/${needed} XP to next`}
            bg={colors.xpSoft}
            onPress={() => router.push('/profile')}
          />
        </View>

        <Text style={styles.footnote}>
          {UNITS.length} topics · {WORDS.length} everyday words · 3 ways to play
        </Text>
      </ScrollView>
    </Screen>
  );
}

function Shortcut({ emoji, title, sub, bg, onPress }: { emoji: string; title: string; sub: string; bg: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${sub}`}
      onPress={onPress}
      style={({ pressed }) => [styles.shortcut, { backgroundColor: bg }, pressed && { transform: [{ scale: 0.97 }] }]}
    >
      <Text style={styles.shortcutEmoji}>{emoji}</Text>
      <Text style={type.subheading}>{title}</Text>
      <Text style={type.caption}>{sub}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: spacing.xl, paddingBottom: spacing.xxxl, gap: spacing.lg },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  hero: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginVertical: -spacing.xs },
  bubble: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...shadow(1),
  },
  bubbleTail: {
    position: 'absolute',
    left: -8,
    top: '50%',
    marginTop: -8,
    width: 16,
    height: 16,
    backgroundColor: colors.white,
    transform: [{ rotate: '45deg' }],
  },
  bubbleText: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 21, color: colors.ink },
  continueCard: { paddingBottom: spacing.lg },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  unitTag: { fontFamily: fonts.bold, fontSize: 13, color: colors.primary },
  questCard: {},
  reward: { fontFamily: fonts.black, color: colors.xp, fontSize: 14 },
  questRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.md },
  questCount: { fontFamily: fonts.black, fontSize: 16, color: colors.ink },
  gift: { fontSize: 24 },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.md },
  dayCol: { alignItems: 'center', gap: 4 },
  dayDot: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayDotOn: { backgroundColor: colors.success },
  dayDotToday: { borderWidth: 2, borderColor: colors.primarySoft },
  dayCheck: { fontFamily: fonts.black, color: colors.white, fontSize: 16 },
  dayLabel: { fontFamily: fonts.bold, fontSize: 11, color: colors.muted },
  shortcuts: { flexDirection: 'row', gap: spacing.md },
  shortcut: { flex: 1, borderRadius: radius.lg, padding: spacing.lg, gap: 2 },
  shortcutEmoji: { fontSize: 26, marginBottom: 4 },
  footnote: { ...type.caption, textAlign: 'center' },
});
