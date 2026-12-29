import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { TileBoard } from '@/components/TileBoard';
import type { MascotMood } from '@/components/Mascot';
import { haptic } from '@/lib/feedback';
import { jamoSound } from '@/lib/hangul';
import { applyHint, createPuzzle, currentPreview, hintTile, pickTile, type PuzzleState } from '@/lib/puzzle';
import { spacing } from '@/theme';
import { Coach, mistakeNote, Slots, ToolButton, Toolbar, type ModeProps } from './shared';

/**
 * Mode 2: Letter Blocks. Each syllable block is built from its letters,
 * laid out as a grid of tiles: first consonant, vowel, then bottom letter.
 */
export function BlocksMode({ word, width, onSolved, onMistake }: ModeProps) {
  const [puzzle, setPuzzle] = useState<PuzzleState>(() => createPuzzle(word.korean));
  const [shake, setShake] = useState<Record<string, number>>({});
  const [hintId, setHintId] = useState<string | null>(null);
  const [mood, setMood] = useState<MascotMood>('happy');

  const onPick = (tileId: string, swiped: boolean) => {
    if (puzzle.done) return;
    const { state: next, result } = pickTile(puzzle, tileId);
    // Sliding across a wrong tile on the way to the right one is not a mistake.
    if (result === 'wrong' && swiped) return;
    setPuzzle(next);
    if (result === 'wrong') {
      haptic('error');
      onMistake();
      setShake((s) => ({ ...s, [tileId]: (s[tileId] ?? 0) + 1 }));
      setMood('sad');
      setTimeout(() => setMood('happy'), 900);
      return;
    }
    if (result === 'ignored') return;
    setHintId(null);
    if (result === 'correct') haptic('select');
    else if (result === 'block-complete') {
      haptic('medium');
      setMood('wow');
      setTimeout(() => setMood('happy'), 700);
    } else if (result === 'word-complete') {
      haptic('success');
      setMood('cheer');
      setTimeout(() => onSolved({ mistakes: next.mistakes, hints: next.hintsUsed }), 550);
    }
  };

  const onHint = () => {
    const t = hintTile(puzzle);
    if (!t) return;
    haptic('light');
    setHintId(t.id);
    setPuzzle((p) => applyHint(p));
  };

  const target = puzzle.blocks[puzzle.blockIndex] ?? [];
  const step = puzzle.picked.length;
  const coach = puzzle.done
    ? 'You built it! 🎉'
    : mood === 'sad'
      ? 'Not that one. Try another letter!'
      : step === 0
        ? 'Start with the first consonant'
        : step === 1
          ? 'Now pick the vowel'
          : 'Add the bottom consonant';

  return (
    <View style={styles.wrap}>
      <Slots
        count={puzzle.blocks.length}
        filled={puzzle.built}
        active={puzzle.done ? -1 : puzzle.blockIndex}
        activeText={currentPreview(puzzle)}
      />
      <Coach mood={mood} text={coach} />
      <TileBoard
        layout="grid"
        width={width}
        items={puzzle.tiles.map((t) => ({
          id: t.id,
          label: t.jamo,
          sub: jamoSound(t.jamo, t.jamo === target[0] ? 'initial' : t.jamo === target[2] ? 'final' : 'any'),
        }))}
        picked={puzzle.picked}
        hintId={hintId}
        shake={shake}
        onPick={onPick}
      />
      <Toolbar note={mistakeNote(puzzle.mistakes, puzzle.hintsUsed)}>
        <ToolButton label="💡 Hint" onPress={onHint} accent />
      </Toolbar>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md },
});
