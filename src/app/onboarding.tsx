import { useEffect, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Mascot } from '@/components/Mascot';
import { Tile } from '@/components/Tile';
import { Body, Button, Card, Screen, Title } from '@/components/ui';
import { composeSyllable, jamoSound } from '@/lib/hangul';
import { haptic } from '@/lib/feedback';
import type { GoalId } from '@/lib/progress';
import { useProgress } from '@/state/ProgressContext';
import { colors, fonts, radius, spacing, type, type TileColor } from '@/theme';

const GOALS: { id: GoalId; emoji: string; title: string; sub: string }[] = [
  { id: 'daily-life', emoji: '🏙️', title: 'Everyday life in Korea', sub: 'Food, shopping, getting around' },
  { id: 'university', emoji: '🎓', title: 'University life', sub: 'Classes, professors, campus' },
  { id: 'work', emoji: '☕', title: 'Part-time work', sub: 'Talk with bosses and customers' },
  { id: 'friends', emoji: '💬', title: 'Making Korean friends', sub: 'Small talk and daily chat' },
];

const TARGETS = [
  { value: 3, label: 'Casual', sub: '3 words a day' },
  { value: 5, label: 'Regular', sub: '5 words a day' },
  { value: 10, label: 'Serious', sub: '10 words a day' },
];

const STEPS = 4;

export default function Onboarding() {
  const { update } = useProgress();
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState<GoalId>('daily-life');
  const [target, setTarget] = useState(5);
  const [name, setName] = useState('');

  const fade = useState(() => new Animated.Value(1))[0];
  const go = (next: number) => {
    Animated.timing(fade, { toValue: 0, duration: 140, useNativeDriver: true }).start(() => {
      setStep(next);
      Animated.timing(fade, { toValue: 1, duration: 220, useNativeDriver: true }).start();
    });
  };

  const finish = () => {
    haptic('success');
    update((s) => ({ ...s, onboarded: true, goal, dailyTarget: target, name: name.trim().slice(0, 24) }));
    router.replace('/home');
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <View style={styles.topBar}>
        {step > 0 ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => go(step - 1)} hitSlop={12}>
            <Text style={styles.back}>‹ Back</Text>
          </Pressable>
        ) : (
          <View />
        )}
        <View style={styles.dots}>
          {Array.from({ length: STEPS }, (_, i) => (
            <View key={i} style={[styles.dot, i === step && styles.dotActive, i < step && styles.dotDone]} />
          ))}
        </View>
      </View>

      <Animated.View style={[styles.flex, { opacity: fade }]}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {step === 0 && <Welcome />}
          {step === 1 && <HowItWorks />}
          {step === 2 && <BlockLesson />}
          {step === 3 && <GoalStep goal={goal} setGoal={setGoal} target={target} setTarget={setTarget} name={name} setName={setName} />}
        </ScrollView>
      </Animated.View>

      <View style={styles.footer}>
        {step < STEPS - 1 ? (
          <Button label={step === 0 ? "Let's go!" : 'Continue'} onPress={() => go(step + 1)} />
        ) : (
          <Button label="Start learning" variant="gold" onPress={finish} />
        )}
      </View>
    </Screen>
  );
}

/* ------------------------------------------------------------------ */

function Welcome() {
  return (
    <View style={styles.center}>
      <Mascot size={190} mood="happy" />
      <Text style={styles.hello}>안녕하세요!</Text>
      <Title style={styles.centerText}>Welcome to Hangul Quest</Title>
      <Text style={styles.slogan}>Learn Korean. Connect letters. Unlock words.</Text>
      <Body style={[styles.centerText, { marginTop: spacing.md }]}>
        I'm Gabi! I'll help you learn the Korean you actually need for life in Korea, one puzzle at a time.
      </Body>
    </View>
  );
}

/** Animated demo: ㅎ + ㅏ + ㄴ → 한, ㄱ + ㅡ + ㄹ → 글, then 한글. */
function HowItWorks() {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setPhase((p) => (p + 1) % 10), 750);
    return () => clearInterval(id);
  }, []);

  const first = ['ㅎ', 'ㅏ', 'ㄴ'];
  const second = ['ㄱ', 'ㅡ', 'ㄹ'];
  const colorsFor: TileColor[] = ['coral', 'mint', 'violet'];

  const row = (letters: string[], startPhase: number, result: string) => {
    const shown = Math.max(0, Math.min(3, phase - startPhase + 1));
    const done = phase >= startPhase + 3;
    return (
      <View style={styles.demoRow}>
        {letters.map((l, i) =>
          i < shown ? (
            <Tile key={l} label={l} sub={jamoSound(l, i === 0 ? 'initial' : 'final')} color={colorsFor[i]} size={56} pop />
          ) : (
            <View key={l} style={styles.demoEmpty} />
          ),
        )}
        <Text style={styles.arrow}>→</Text>
        {done ? <Tile label={result} color="sun" size={64} pop /> : <View style={[styles.demoEmpty, { width: 64, height: 69 }]} />}
      </View>
    );
  };

  return (
    <View>
      <Text style={styles.overline}>How it works</Text>
      <Title>Connect letters to build Korean words</Title>
      <Card style={styles.demoCard}>
        {row(first, 0, composeSyllable('ㅎ', 'ㅏ', 'ㄴ')!)}
        {row(second, 4, composeSyllable('ㄱ', 'ㅡ', 'ㄹ')!)}
        <View style={[styles.wordResult, { opacity: phase >= 8 ? 1 : 0.15 }]}>
          <Text style={styles.wordKo}>한글</Text>
          <Text style={styles.wordEn}>han-geul · "Hangul, the Korean alphabet"</Text>
        </View>
      </Card>
      <View style={styles.steps}>
        {[
          ['🧩', 'Connect letters into syllable blocks'],
          ['📖', 'Unlock the word, its meaning and an example'],
          ['🔊', 'Hear how a native speaker says it'],
          ['⭐', 'Earn XP, keep your streak, unlock new places'],
        ].map(([icon, text]) => (
          <View key={text} style={styles.stepRow}>
            <Text style={styles.stepIcon}>{icon}</Text>
            <Text style={styles.stepText}>{text}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function BlockLesson() {
  return (
    <View>
      <Text style={styles.overline}>Never seen Hangul? Perfect.</Text>
      <Title>Korean is written in blocks</Title>
      <Body style={{ marginTop: spacing.sm }}>
        Each block is one syllable. It always has a consonant, then a vowel. Some blocks add a consonant at the bottom.
      </Body>

      <Card style={styles.lessonCard}>
        <View style={styles.formula}>
          <Tile label="ㄱ" sub="g" color="coral" size={52} />
          <Text style={styles.plus}>+</Text>
          <Tile label="ㅏ" sub="a" color="mint" size={52} />
          <Text style={styles.plus}>=</Text>
          <Tile label="가" sub="ga" color="sun" size={60} />
        </View>
        <Text style={styles.lessonNote}>consonant + vowel</Text>
        <View style={[styles.formula, { marginTop: spacing.lg }]}>
          <Tile label="ㄱ" sub="g" color="coral" size={44} />
          <Text style={styles.plus}>+</Text>
          <Tile label="ㅏ" sub="a" color="mint" size={44} />
          <Text style={styles.plus}>+</Text>
          <Tile label="ㅁ" sub="m" color="violet" size={44} />
          <Text style={styles.plus}>=</Text>
          <Tile label="감" sub="gam" color="sun" size={52} />
        </View>
        <Text style={styles.lessonNote}>consonant + vowel + bottom consonant</Text>
      </Card>

      <Card style={[styles.tipCard]}>
        <Text style={styles.tipTitle}>💡 Gabi's tip</Text>
        <Body>Every tile shows its sound underneath, so you can start right away. No memorizing first!</Body>
      </Card>
    </View>
  );
}

function GoalStep(props: {
  goal: GoalId;
  setGoal: (g: GoalId) => void;
  target: number;
  setTarget: (n: number) => void;
  name: string;
  setName: (s: string) => void;
}) {
  return (
    <View>
      <Text style={styles.overline}>Make it yours</Text>
      <Title>Why are you learning Korean?</Title>
      <View style={{ gap: spacing.sm, marginTop: spacing.lg }}>
        {GOALS.map((g) => {
          const selected = props.goal === g.id;
          return (
            <Pressable
              key={g.id}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              onPress={() => {
                haptic('select');
                props.setGoal(g.id);
              }}
              style={[styles.option, selected && styles.optionSelected]}
            >
              <Text style={styles.optionEmoji}>{g.emoji}</Text>
              <View style={styles.flex}>
                <Text style={styles.optionTitle}>{g.title}</Text>
                <Text style={styles.optionSub}>{g.sub}</Text>
              </View>
              <View style={[styles.radio, selected && styles.radioOn]} />
            </Pressable>
          );
        })}
      </View>

      <Text style={[type.heading, { marginTop: spacing.xl }]}>Daily goal</Text>
      <View style={styles.targetRow}>
        {TARGETS.map((t) => {
          const selected = props.target === t.value;
          return (
            <Pressable
              key={t.value}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              onPress={() => {
                haptic('select');
                props.setTarget(t.value);
              }}
              style={[styles.target, selected && styles.optionSelected]}
            >
              <Text style={styles.optionTitle}>{t.label}</Text>
              <Text style={styles.optionSub}>{t.sub}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={[type.heading, { marginTop: spacing.xl }]}>What should Gabi call you?</Text>
      <TextInput
        value={props.name}
        onChangeText={props.setName}
        placeholder="Your name (optional)"
        placeholderTextColor={colors.muted}
        maxLength={24}
        autoCapitalize="words"
        returnKeyType="done"
        style={styles.input}
        accessibilityLabel="Your name"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  topBar: {
    height: 48,
    paddingHorizontal: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  back: { fontFamily: fonts.bold, fontSize: 16, color: colors.primary },
  dots: { flexDirection: 'row', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.lavenderDeep },
  dotActive: { width: 22, backgroundColor: colors.primary },
  dotDone: { backgroundColor: colors.primarySoft },
  content: { padding: spacing.xl, paddingBottom: spacing.xxl, flexGrow: 1 },
  footer: { paddingHorizontal: spacing.xl, paddingBottom: spacing.lg, paddingTop: spacing.sm },
  center: { alignItems: 'center', justifyContent: 'center', flex: 1, paddingTop: spacing.xl },
  centerText: { textAlign: 'center' },
  hello: { fontSize: 22, fontWeight: '800', color: colors.primary, marginTop: spacing.lg, marginBottom: spacing.xs },
  slogan: { fontFamily: fonts.bold, fontSize: 16, color: colors.primary, marginTop: spacing.sm, textAlign: 'center' },
  overline: { ...type.overline, color: colors.primary, marginBottom: spacing.xs },
  demoCard: { marginTop: spacing.lg, gap: spacing.md, alignItems: 'center' },
  demoRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 72 },
  demoEmpty: {
    width: 56,
    height: 60,
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.lavenderDeep,
  },
  arrow: { fontFamily: fonts.black, fontSize: 22, color: colors.muted, marginHorizontal: 2 },
  wordResult: { alignItems: 'center', marginTop: spacing.xs },
  wordKo: { fontSize: 34, fontWeight: '900', color: colors.ink },
  wordEn: { fontFamily: fonts.bold, color: colors.primary, fontSize: 14 },
  steps: { marginTop: spacing.lg, gap: spacing.sm },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  stepIcon: { fontSize: 20, width: 28, textAlign: 'center' },
  stepText: { ...type.bodyBold, flex: 1 },
  lessonCard: { marginTop: spacing.lg, alignItems: 'center', paddingVertical: spacing.xl },
  formula: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  plus: { fontFamily: fonts.black, fontSize: 22, color: colors.muted },
  lessonNote: { ...type.caption, marginTop: spacing.sm },
  tipCard: { marginTop: spacing.lg, backgroundColor: colors.xpSoft },
  tipTitle: { ...type.subheading, marginBottom: spacing.xs },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.border,
  },
  optionSelected: { borderColor: colors.primary, backgroundColor: colors.lavender },
  optionEmoji: { fontSize: 26 },
  optionTitle: { fontFamily: fonts.bold, fontSize: 16, color: colors.ink },
  optionSub: { fontFamily: fonts.regular, fontSize: 13, color: colors.inkSoft, marginTop: 2 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.lavenderDeep },
  radioOn: { borderColor: colors.primary, backgroundColor: colors.primary, borderWidth: 6 },
  targetRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  target: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.border,
  },
  input: {
    marginTop: spacing.md,
    height: 52,
    borderRadius: radius.md,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    fontFamily: fonts.semibold,
    fontSize: 16,
    color: colors.ink,
  },
});
