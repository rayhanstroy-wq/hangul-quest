import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { MascotMood } from '@/components/Mascot';
import { Button } from '@/components/ui';
import { haptic } from '@/lib/feedback';
import { isVowel } from '@/lib/hangul';
import { composeKeys, KEY_ROWS, keysForWord, SHIFTED } from '@/lib/ime';
import { colors, fonts, spacing, tileColors, type TileColor } from '@/theme';
import { Coach, mistakeNote, Slots, ToolButton, Toolbar, type ModeProps } from './shared';

/**
 * Mode 3: Hangul Keyboard. A full, colourful Korean keyboard: type the word
 * letter by letter and watch the blocks form, then press Check.
 */
export function KeyboardMode({ word, width, onSolved }: ModeProps) {
  const target = useMemo(() => Array.from(word.korean), [word.korean]);
  const targetKeys = useMemo(() => keysForWord(word.korean), [word.korean]);
  const [keys, setKeys] = useState<string[]>([]);
  const [shift, setShift] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [hints, setHints] = useState(0);
  const [hintKey, setHintKey] = useState<string | null>(null);
  const [mood, setMood] = useState<MascotMood>('happy');
  const [shakeKey, setShakeKey] = useState(0);
  const [checked, setChecked] = useState<boolean[] | null>(null);
  const [solved, setSolved] = useState(false);

  const text = composeKeys(keys);
  const typed = Array.from(text);
  const maxKeys = targetKeys.length + 6;

  const press = (k: string) => {
    if (solved || keys.length >= maxKeys) return;
    haptic('select');
    setKeys((ks) => [...ks, k]);
    setShift(false);
    setHintKey(null);
    setChecked(null);
  };

  const back = () => {
    if (solved) return;
    haptic('light');
    setKeys((ks) => ks.slice(0, -1));
    setChecked(null);
  };

  const check = () => {
    if (solved || keys.length === 0) return;
    if (text === word.korean) {
      haptic('success');
      setSolved(true);
      setMood('cheer');
      setTimeout(() => onSolved({ mistakes, hints }), 650);
      return;
    }
    haptic('error');
    setMistakes((m) => m + 1);
    setShakeKey((n) => n + 1);
    setChecked(target.map((s, i) => typed[i] === s));
    setMood('sad');
    setTimeout(() => setMood('happy'), 1100);
  };

  const onHint = () => {
    if (solved) return;
    haptic('light');
    setHints((n) => n + 1);
    let ok = 0;
    while (ok < keys.length && keys[ok] === targetKeys[ok]) ok++;
    if (ok < keys.length) {
      setHintKey('⌫'); // something wrong was typed: delete first
      return;
    }
    const next = targetKeys[ok];
    if (!next) return;
    setHintKey(next);
    setShift(SHIFTED.has(next));
  };

  const coach = solved
    ? 'Perfect typing! 🎉'
    : mood === 'sad'
      ? checked && checked.some(Boolean)
        ? 'Close! Green blocks are right.'
        : 'Not quite. Fix it and check again.'
      : hintKey === '⌫'
        ? 'Something is off. Delete back first.'
        : keys.length === 0
          ? 'Type the word, letter by letter'
          : text.length >= target.length
            ? 'Looks done? Press Check!'
            : 'Keep typing…';

  // Show what is typed in the answer boxes, one syllable per box.
  const filled = solved ? target : typed.slice(0, target.length);
  const keyW = Math.floor((width - 9 * 5) / 10);

  return (
    <View style={styles.wrap}>
      <Slots
        count={target.length}
        filled={filled}
        active={typed.length < target.length ? typed.length : undefined}
        correct={checked ?? undefined}
        shakeKey={shakeKey}
      />
      {typed.length > target.length ? <Text style={styles.overflow}>Too many blocks: {text}</Text> : null}
      <Coach mood={mood} text={coach} />

      <View style={styles.keyboard}>
        {KEY_ROWS.map((row, r) => (
          <View key={r} style={styles.row}>
            {r === 2 ? <Key label="⇧" w={keyW * 1.35} color="violet" active={shift} onPress={() => setShift((s) => !s)} small /> : null}
            {row.map(([normal, shifted]) => {
              const k = shift ? shifted : normal;
              return <Key key={normal} label={k} w={keyW} color={keyColor(k)} hint={hintKey === k} onPress={() => press(k)} />;
            })}
            {r === 2 ? <Key label="⌫" w={keyW * 1.35} color="coral" hint={hintKey === '⌫'} onPress={back} small /> : null}
          </View>
        ))}
      </View>

      <View style={styles.actions}>
        <ToolButton label="💡 Hint" onPress={onHint} accent />
        <ToolButton label="Clear" onPress={() => !solved && (setKeys([]), setChecked(null))} />
        <View style={styles.flex}>
          <Button label="Check" size="md" variant="mint" onPress={check} disabled={keys.length === 0 || solved} />
        </View>
      </View>
      <Toolbar note={mistakeNote(mistakes, hints)}>{null}</Toolbar>
    </View>
  );
}

/** Consonants warm, vowels cool, so the two kinds are easy to tell apart. */
function keyColor(k: string): TileColor {
  if (isVowel(k)) return ['ㅗ', 'ㅛ', 'ㅜ', 'ㅠ', 'ㅡ'].includes(k) ? 'sky' : 'mint';
  return SHIFTED.has(k) ? 'violet' : ['ㅁ', 'ㄴ', 'ㅇ', 'ㄹ', 'ㅎ'].includes(k) ? 'peach' : 'coral';
}

function Key({
  label,
  w,
  color,
  onPress,
  hint,
  active,
  small,
}: {
  label: string;
  w: number;
  color: TileColor;
  onPress: () => void;
  hint?: boolean;
  active?: boolean;
  small?: boolean;
}) {
  const c = tileColors[color];
  const h = 50;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label === '⌫' ? 'Delete' : label === '⇧' ? 'Shift for double letters' : label}
      onPress={onPress}
      hitSlop={2}
    >
      {({ pressed }) => (
        <View style={{ width: w, height: h + 4 }}>
          <View style={[styles.keyEdge, { backgroundColor: c.edge, height: h }]} />
          <View
            style={[
              styles.keyFace,
              {
                height: h,
                backgroundColor: c.face,
                transform: [{ translateY: pressed || active ? 3 : 0 }],
                borderWidth: hint || active ? 3 : 0,
                borderColor: hint ? colors.sun : colors.white,
              },
            ]}
          >
            <Text style={[styles.keyText, { color: c.text, fontSize: small ? 18 : 21 }]} allowFontScaling={false}>
              {label}
            </Text>
          </View>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  wrap: { gap: spacing.md },
  overflow: { fontFamily: fonts.bold, fontSize: 13, color: colors.danger, textAlign: 'center' },
  keyboard: { gap: 6, backgroundColor: '#EFEBFF', borderRadius: 20, paddingVertical: 10, alignItems: 'center' },
  row: { flexDirection: 'row', gap: 5, justifyContent: 'center' },
  keyEdge: { position: 'absolute', left: 0, right: 0, top: 4, borderRadius: 10 },
  keyFace: { borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  keyText: { fontWeight: '800', includeFontPadding: false },
  actions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
