import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { TileBoard } from '@/components/TileBoard';
import type { MascotMood } from '@/components/Mascot';
import { connectHint, correctPrefix, createConnect, isSolved, type ConnectPuzzle } from '@/lib/connect';
import { haptic } from '@/lib/feedback';
import { jamoSound, previewSyllable } from '@/lib/hangul';
import { shuffle } from '@/lib/puzzle';
import { spacing } from '@/theme';
import { Coach, mistakeNote, Slots, SYLLABLE_POOL, ToolButton, Toolbar, type ModeProps } from './shared';

/**
 * Mode 1: Swipe Wheel. The word's blocks sit in a circle with a decoy or
 * two; swipe through them in order (or tap them) to spell the word.
 */
export function WheelMode({ word, width, onSolved }: ModeProps) {
  const [puzzle, setPuzzle] = useState<ConnectPuzzle>(() => createConnect(word.korean, SYLLABLE_POOL, Math.random, word.romanization));
  const [picked, setPicked] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [hints, setHints] = useState(0);
  const [hintId, setHintId] = useState<string | null>(null);
  const [shake, setShake] = useState<Record<string, number>>({});
  const [mood, setMood] = useState<MascotMood>('happy');
  const [solved, setSolved] = useState(false);
  const pickedRef = useRef<string[]>([]);

  const labelOf = (id: string) => puzzle.items.find((i) => i.id === id)?.label ?? '';
  const labels = picked.map(labelOf);
  const letters = puzzle.unit === 'letters';

  const setPath = (next: string[]) => {
    pickedRef.current = next;
    setPicked(next);
  };

  const fail = (path: string[]) => {
    haptic('error');
    setMistakes((m) => m + 1);
    setShake((s) => {
      const n = { ...s };
      for (const id of path) n[id] = (n[id] ?? 0) + 1;
      return n;
    });
    setMood('sad');
    setTimeout(() => {
      setPath([]);
      setMood('happy');
    }, 420);
  };

  const onPick = (id: string) => {
    if (solved) return;
    const path = [...pickedRef.current, id];
    setPath(path);
    setHintId(null);
    haptic('select');
    if (path.length === puzzle.target.length) {
      const ls = path.map(labelOf);
      if (isSolved(ls, puzzle.target)) {
        haptic('success');
        setSolved(true);
        setMood('cheer');
        setTimeout(() => onSolved({ mistakes, hints }), 550);
      } else {
        fail(path);
      }
    }
  };

  /** Finger lifted: a wrong partial swipe starts over; a right one can be finished by tapping. */
  const onRelease = () => {
    const path = pickedRef.current;
    if (solved || path.length === 0 || path.length >= puzzle.target.length) return;
    if (path.length > 1 && correctPrefix(path.map(labelOf), puzzle.target) < path.length) fail(path);
  };

  const onHint = () => {
    if (solved) return;
    const h = connectHint(puzzle, pickedRef.current);
    haptic('light');
    setHints((n) => n + 1);
    if (!h) {
      setPath([]); // wrong start: clear, then hint the first block
      const first = connectHint(puzzle, []);
      setHintId(first?.id ?? null);
      return;
    }
    setHintId(h.id);
  };

  const onShuffle = () => {
    haptic('light');
    setPath([]);
    setPuzzle((p) => ({ ...p, items: shuffle(p.items) }));
  };

  const coach = solved
    ? 'You got it! 🎉'
    : mood === 'sad'
      ? 'Not quite. Try again!'
      : picked.length === 0
        ? letters
          ? 'Swipe the letters to build the block'
          : 'Swipe the blocks in order to spell the word'
        : 'Keep going…';

  return (
    <View style={styles.wrap}>
      {letters ? (
        <Slots count={1} filled={solved ? [word.korean] : []} active={0} activeText={previewSyllable(labels)} />
      ) : (
        <Slots count={puzzle.target.length} filled={solved ? puzzle.target : labels} active={labels.length} />
      )}
      <Coach mood={mood} text={coach} />
      <TileBoard
        layout="circle"
        width={width}
        items={puzzle.items.map((i) => ({
          id: i.id,
          label: i.label,
          sub: letters ? jamoSound(i.label, i.label === puzzle.target[0] ? 'initial' : 'any') : i.sound,
        }))}
        picked={picked}
        centre={letters ? previewSyllable(labels) : labels.join('')}
        hintId={hintId}
        shake={shake}
        onPick={onPick}
        onRelease={onRelease}
      />
      <Toolbar note={mistakeNote(mistakes, hints)}>
        <ToolButton label="💡 Hint" onPress={onHint} accent />
        <ToolButton label="🔀 Mix" onPress={onShuffle} />
        <ToolButton label="↺ Clear" onPress={() => setPath([])} />
      </Toolbar>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md },
});
