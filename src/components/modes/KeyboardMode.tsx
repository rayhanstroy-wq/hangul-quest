import { useEffect, useMemo, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { Mascot, type MascotMood } from '@/components/Mascot';
import { Button } from '@/components/ui';
import { haptic } from '@/lib/feedback';
import { EXTRA_GUESSES, keyStates, MAX_GUESSES, scoreGuess, type BlockScore, type KeyState } from '@/lib/guess';
import { isSyllable, isVowel, jamoSound, romanizeSyllable } from '@/lib/hangul';
import { composeKeys, KEY_ROWS, keysForWord, SHIFTED } from '@/lib/ime';
import { colors, fonts, radius, spacing, tileColors, type TileColor } from '@/theme';
import { mistakeNote, type ModeProps } from './shared';

interface Guess {
  blocks: string[];
  scores: BlockScore[];
}

/**
 * Mode 3: Hangul Keyboard. A guess-the-word game for long words: type the
 * whole word on a full Korean keyboard and press Check. Each block turns
 * green (right spot), yellow (in the word, wrong spot) or grey (not in the
 * word), and used letters fade on the keyboard. Six tries per word; when they
 * run out, the level screen offers a way to continue, which adds more tries.
 */
export function KeyboardMode({
  word,
  width,
  onSolved,
  onOutOfTries,
  continues,
}: Omit<ModeProps, 'onMistake'> & {
  onOutOfTries: () => void;
  /** How many times the player has continued on this word. */
  continues: number;
}) {
  const target = useMemo(() => Array.from(word.korean), [word.korean]);
  const targetKeys = useMemo(() => keysForWord(word.korean), [word.korean]);
  const n = target.length;

  const [guesses, setGuesses] = useState<Guess[]>([]);
  const [keys, setKeys] = useState<string[]>([]);
  const [shift, setShift] = useState(false);
  const [hints, setHints] = useState(0);
  const [hintKey, setHintKey] = useState<string | null>(null);
  const [mood, setMood] = useState<MascotMood>('happy');
  const [message, setMessage] = useState<string | null>(null);
  const [shakeRow, setShakeRow] = useState(0);
  const [finished, setFinished] = useState(false);
  const [area, setArea] = useState({ w: width, h: 320 });

  const maxGuesses = MAX_GUESSES + continues * EXTRA_GUESSES;
  const outOfTries = !finished && guesses.length >= maxGuesses;
  const locked = finished || outOfTries;

  const typed = Array.from(composeKeys(keys));
  const states = useMemo(
    () =>
      keyStates(
        guesses.map((g) => g.blocks),
        target,
      ),
    [guesses, target],
  );
  const mistakes = guesses.filter((g) => g.scores.some((sc) => sc !== 'right')).length;

  const press = (k: string) => {
    if (locked || keys.length >= targetKeys.length + 8) return;
    haptic('select');
    setKeys((ks) => [...ks, k]);
    setShift(false);
    setHintKey(null);
    setMessage(null);
  };

  const back = () => {
    if (locked) return;
    haptic('light');
    setKeys((ks) => ks.slice(0, -1));
    setHintKey(null);
  };

  const check = () => {
    if (locked) return;
    if (typed.length !== n || !typed.every(isSyllable)) {
      haptic('error');
      setShakeRow((x) => x + 1);
      setMessage(typed.length > n ? `Too long: the word has ${n} blocks` : `Fill all ${n} blocks first`);
      return;
    }
    const scores = scoreGuess(typed, target);
    const next = [...guesses, { blocks: typed, scores }];
    setGuesses(next);
    setKeys([]);
    setHintKey(null);
    if (scores.every((sc) => sc === 'right')) {
      haptic('success');
      setFinished(true);
      setMood('cheer');
      setMessage(next.length === 1 ? 'First try! Amazing! 🎉' : 'You got it! 🎉');
      setTimeout(() => onSolved({ mistakes: next.length - 1, hints }), 1100);
      return;
    }
    haptic('error');
    if (next.length >= maxGuesses) {
      setMood('sad');
      setTimeout(() => setMood('happy'), 1100);
      setMessage('So close! Use what you learned and try again.');
      setTimeout(onOutOfTries, 1100); // let the last row flip first
      return;
    }
    const right = scores.filter((sc) => sc === 'right').length;
    setMood(right > 0 ? 'wow' : 'sad');
    setTimeout(() => setMood('happy'), 1100);
    setMessage(
      right > 0
        ? `${right} block${right === 1 ? '' : 's'} in the right spot. Keep going!`
        : scores.some((sc) => sc === 'present')
          ? 'Yellow blocks are in the word, but in another spot.'
          : 'None of those blocks are in the word. Try again!',
    );
  };

  const onHint = () => {
    if (locked) return;
    haptic('light');
    setHints((h) => h + 1);
    let ok = 0;
    while (ok < keys.length && keys[ok] === targetKeys[ok]) ok++;
    if (ok < keys.length) {
      setHintKey('⌫');
      setMessage('Something is off. Delete back first.');
      return;
    }
    const next = targetKeys[ok];
    if (!next) {
      setHintKey('check');
      setMessage('That is it! Press Check.');
      return;
    }
    setHintKey(next);
    setShift(SHIFTED.has(next));
    setMessage(SHIFTED.has(next) ? 'Shift is on: press the glowing key.' : 'Press the glowing key.');
  };

  // Grid: one row per try, one cell per block, sized to fit the space it has.
  const gap = 6;
  const cell = Math.floor(Math.max(30, Math.min(66, (area.w - gap * (n - 1)) / n, (area.h - gap * (MAX_GUESSES - 1)) / MAX_GUESSES)));
  // After a continue the oldest rows scroll away to make room for the new tries.
  const firstRow = maxGuesses - MAX_GUESSES;
  const rows = Array.from({ length: MAX_GUESSES }, (_, r) => firstRow + r);
  const currentRow = locked ? -1 : guesses.length;

  const coach = message ?? (keys.length === 0 ? `Type the ${n}-block word, then press Check` : `${mistakeNote(mistakes, hints)}`);

  // Keyboard: always the full width of the screen.
  const keyGap = 4;
  const keyW = Math.floor((width - 12 - keyGap * 9) / 10);

  return (
    <View style={styles.wrap}>
      <View style={styles.gridArea} onLayout={(e) => setArea({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
        <View style={{ gap }}>
          {rows.map((r) => {
            const g = guesses[r];
            const isCurrent = r === currentRow;
            const blocks = g ? g.blocks : isCurrent ? typed.slice(0, n) : [];
            return (
              <ShakeRow key={r} shakeKey={isCurrent ? shakeRow : 0} gap={gap}>
                {Array.from({ length: n }, (_, i) => (
                  <Cell
                    key={i}
                    size={cell}
                    text={blocks[i] ?? ''}
                    score={g?.scores[i]}
                    active={isCurrent && i === Math.min(typed.length, n - 1)}
                    delay={i * 90}
                  />
                ))}
              </ShakeRow>
            );
          })}
        </View>
      </View>

      <View style={styles.coach}>
        <Mascot size={40} mood={mood} bounce={false} />
        <Text style={styles.coachText} numberOfLines={2}>
          {coach}
        </Text>
      </View>

      <View style={[styles.keyboard, { width }]}>
        {KEY_ROWS.map((row, r) => (
          <View key={r} style={[styles.row, { gap: keyGap }]}>
            {r === 2 ? (
              <Key label="⇧" sub="double" w={keyW * 1.4} color="violet" active={shift} onPress={() => setShift((x) => !x)} />
            ) : null}
            {row.map(([normal, shifted]) => {
              const k = shift ? shifted : normal;
              return (
                <Key
                  key={normal}
                  label={k}
                  sub={jamoSound(k)}
                  w={keyW}
                  color={keyColor(k)}
                  state={states[k]}
                  hint={hintKey === k}
                  onPress={() => press(k)}
                />
              );
            })}
            {r === 2 ? <Key label="⌫" sub="delete" w={keyW * 1.4} color="coral" hint={hintKey === '⌫'} onPress={back} /> : null}
          </View>
        ))}
        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Hint"
            onPress={onHint}
            style={({ pressed }) => [styles.tool, styles.toolHint, pressed && styles.pressed]}
          >
            <Text style={styles.toolText}>💡 Hint</Text>
          </Pressable>
          <View style={styles.flex}>
            <Button label="Check" size="md" variant="mint" onPress={check} disabled={keys.length === 0 || locked} />
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear"
            onPress={() => !locked && (setKeys([]), setHintKey(null))}
            style={({ pressed }) => [styles.tool, pressed && styles.pressed]}
          >
            <Text style={styles.toolText}>Clear</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

/** Consonants warm, vowels cool, so the two kinds are easy to tell apart. */
function keyColor(k: string): TileColor {
  if (isVowel(k)) return ['ㅗ', 'ㅛ', 'ㅜ', 'ㅠ', 'ㅡ'].includes(k) ? 'sky' : 'mint';
  return SHIFTED.has(k) ? 'violet' : ['ㅁ', 'ㄴ', 'ㅇ', 'ㄹ', 'ㅎ'].includes(k) ? 'peach' : 'coral';
}

const SCORE_STYLE: Record<BlockScore, { bg: string; edge: string; text: string }> = {
  right: { bg: colors.mint, edge: colors.mintDark, text: colors.white },
  present: { bg: colors.sun, edge: colors.sunDark, text: colors.ink },
  absent: { bg: '#C9C3E6', edge: '#ADA6D6', text: colors.white },
};

/** One block of the grid: the Korean block with its sound underneath. */
function Cell({ size, text, score, active, delay }: { size: number; text: string; score?: BlockScore; active: boolean; delay: number }) {
  const flip = useState(() => new Animated.Value(score ? 0 : 1))[0];
  const pop = useState(() => new Animated.Value(1))[0];

  useEffect(() => {
    if (!score) return;
    flip.setValue(0);
    Animated.timing(flip, { toValue: 1, duration: 320, delay, easing: Easing.out(Easing.back(1.6)), useNativeDriver: true }).start();
  }, [score, flip, delay]);

  useEffect(() => {
    if (!text || score) return;
    pop.setValue(0.82);
    Animated.spring(pop, { toValue: 1, friction: 4, tension: 160, useNativeDriver: true }).start();
  }, [text, score, pop]);

  const s = score ? SCORE_STYLE[score] : null;
  const sound = text ? (isSyllable(text) ? romanizeSyllable(text) : jamoSound(text)) : '';
  return (
    <Animated.View
      style={[
        styles.cell,
        {
          width: size,
          height: size,
          borderRadius: size * 0.24,
          backgroundColor: s ? s.bg : colors.white,
          borderColor: s ? s.edge : active ? colors.primary : text ? colors.primarySoft : colors.lavenderDeep,
          borderWidth: s ? 0 : active ? 3 : 2,
          borderBottomWidth: s ? 4 : active ? 3 : 2,
          transform: [{ scale: score ? flip.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) : pop }],
        },
      ]}
    >
      <Text style={[styles.cellText, { fontSize: size * 0.44, color: s ? s.text : colors.ink }]} allowFontScaling={false}>
        {text}
      </Text>
      {sound ? (
        <Text style={[styles.cellSub, { fontSize: Math.max(9, size * 0.19), color: s ? s.text : colors.muted }]} allowFontScaling={false}>
          {sound}
        </Text>
      ) : null}
    </Animated.View>
  );
}

function ShakeRow({ shakeKey, gap, children }: { shakeKey: number; gap: number; children: React.ReactNode }) {
  const x = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    if (!shakeKey) return;
    Animated.sequence([10, -10, 7, -7, 0].map((v) => Animated.timing(x, { toValue: v, duration: 55, useNativeDriver: true }))).start();
  }, [shakeKey, x]);
  return <Animated.View style={[styles.gridRow, { gap, transform: [{ translateX: x }] }]}>{children}</Animated.View>;
}

function Key({
  label,
  sub,
  w,
  color,
  onPress,
  state,
  hint,
  active,
}: {
  label: string;
  sub?: string;
  w: number;
  color: TileColor;
  onPress: () => void;
  state?: KeyState;
  hint?: boolean;
  active?: boolean;
}) {
  const c = tileColors[color];
  const h = 50;
  const miss = state === 'miss';
  const glow = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    if (!hint) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 1, duration: 480, useNativeDriver: true }),
        Animated.timing(glow, { toValue: 0, duration: 480, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => {
      loop.stop();
      glow.setValue(0);
    };
  }, [hint, glow]);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label === '⌫' ? 'Delete' : label === '⇧' ? 'Shift for double letters' : `${label}, ${sub}`}
      onPress={onPress}
      hitSlop={2}
      style={{ zIndex: hint ? 5 : 1 }}
    >
      {({ pressed }) => (
        <Animated.View
          style={{
            width: w,
            height: h + 4,
            transform: [{ scale: glow.interpolate({ inputRange: [0, 1], outputRange: [1, 1.18] }) }],
          }}
        >
          {hint ? (
            <Animated.View style={[styles.keyHalo, { opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }]} />
          ) : null}
          <View style={[styles.keyEdge, { backgroundColor: miss ? '#C8C2E2' : c.edge, height: h }]} />
          <View
            style={[
              styles.keyFace,
              {
                height: h,
                backgroundColor: miss ? '#E4E0F5' : c.face,
                transform: [{ translateY: pressed || active ? 3 : 0 }],
                borderWidth: hint ? 3 : active ? 2 : 0,
                borderColor: hint ? colors.sunDark : colors.white,
              },
            ]}
          >
            <Text
              style={[styles.keyText, { color: miss ? colors.muted : c.text, fontSize: label.length > 1 ? 15 : 20 }]}
              allowFontScaling={false}
            >
              {label}
            </Text>
            {sub ? (
              <Text style={[styles.keySub, { color: miss ? colors.muted : c.text }]} allowFontScaling={false} numberOfLines={1}>
                {sub}
              </Text>
            ) : null}
            {state === 'hit' ? <View style={styles.hitDot} /> : null}
          </View>
        </Animated.View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  wrap: { flex: 1, alignItems: 'center' },
  gridArea: { flex: 1, alignSelf: 'stretch', marginHorizontal: spacing.lg, alignItems: 'center', justifyContent: 'center', minHeight: 180 },
  gridRow: { flexDirection: 'row', justifyContent: 'center' },
  cell: { alignItems: 'center', justifyContent: 'center' },
  cellText: { fontWeight: '900', includeFontPadding: false },
  cellSub: { fontFamily: fonts.bold, marginTop: -1 },
  coach: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.lg, paddingVertical: 6, minHeight: 52 },
  coachText: { fontFamily: fonts.bold, fontSize: 14, color: colors.inkSoft, flexShrink: 1 },
  keyboard: {
    backgroundColor: '#E9E4FF',
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingTop: 12,
    paddingHorizontal: 6,
    paddingBottom: 6,
    gap: 7,
  },
  row: { flexDirection: 'row', justifyContent: 'center' },
  keyEdge: { position: 'absolute', left: 0, right: 0, top: 4, borderRadius: 9 },
  keyFace: { borderRadius: 9, alignItems: 'center', justifyContent: 'center', paddingTop: 1 },
  keyText: { fontWeight: '800', includeFontPadding: false, lineHeight: 22 },
  keySub: { fontFamily: fonts.bold, fontSize: 9, opacity: 0.9, marginTop: -1 },
  keyHalo: { position: 'absolute', left: -6, right: -6, top: -6, bottom: -6, borderRadius: 14, backgroundColor: colors.sun },
  hitDot: { position: 'absolute', top: 3, right: 3, width: 7, height: 7, borderRadius: 4, backgroundColor: colors.white },
  actions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: 4, paddingHorizontal: 2 },
  tool: { backgroundColor: colors.white, paddingHorizontal: spacing.lg, paddingVertical: 12, borderRadius: radius.pill },
  toolHint: { backgroundColor: colors.xpSoft },
  toolText: { fontFamily: fonts.black, color: colors.ink, fontSize: 14 },
  pressed: { transform: [{ scale: 0.95 }] },
});
