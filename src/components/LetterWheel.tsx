import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { PanResponder, StyleSheet, Text, View, type GestureResponderEvent, type HostInstance } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';
import { Tile } from '@/components/Tile';
import { jamoSound } from '@/lib/hangul';
import type { PuzzleTile } from '@/lib/puzzle';
import { colors, type TileColor } from '@/theme';

const PALETTE: TileColor[] = ['coral', 'mint', 'violet', 'sun', 'sky', 'peach'];

interface Props {
  tiles: PuzzleTile[];
  picked: string[];
  preview: string;
  size: number;
  hintId?: string | null;
  shake: Record<string, number>;
  /** Which slot each letter goes in, for the sound hint (ㅇ is silent at the start). */
  positionOf: (tile: PuzzleTile) => 'initial' | 'final' | 'any';
  onPick: (tileId: string) => void;
}

/**
 * The circular letter board. Players can tap letters one by one, or press
 * on a letter and swipe through the others to connect them in one stroke.
 */
export function LetterWheel({ tiles, picked, preview, size, hintId, shake, positionOf, onPick }: Props) {
  const tileSize = Math.round(Math.min(78, size * 0.25));
  const radius = size / 2 - tileSize / 2 - 10;
  const origin = useRef({ x: 0, y: 0 });
  const wheelRef = useRef<HostInstance>(null);
  const [finger, setFinger] = useState<{ x: number; y: number } | null>(null);
  const visited = useRef<Set<string>>(new Set());

  const positions = useMemo(
    () =>
      tiles.map((t, i) => {
        const angle = (2 * Math.PI * i) / tiles.length - Math.PI / 2;
        return { id: t.id, x: size / 2 + radius * Math.cos(angle), y: size / 2 + radius * Math.sin(angle) };
      }),
    [tiles, size, radius],
  );

  // Latest values for the gesture handlers (they are created once).
  const live = useRef({ positions, picked, onPick, tiles, tileSize });
  useLayoutEffect(() => {
    live.current = { positions, picked, onPick, tiles, tileSize };
  });
  // The tile set a swipe started on. When a block finishes mid-swipe the wheel
  // refills with new letters; they must not be picked until the finger lifts.
  const gestureTiles = useRef<PuzzleTile[] | null>(null);

  const hitTest = (x: number, y: number): string | null => {
    const r = live.current.tileSize * 0.55;
    for (const p of live.current.positions) {
      if ((p.x - x) ** 2 + (p.y - y) ** 2 <= r * r) return p.id;
    }
    return null;
  };

  const local = (e: GestureResponderEvent) => ({
    x: e.nativeEvent.pageX - origin.current.x,
    y: e.nativeEvent.pageY - origin.current.y,
  });

  const tryPick = (x: number, y: number) => {
    if (gestureTiles.current !== live.current.tiles) return;
    const id = hitTest(x, y);
    if (id && !visited.current.has(id) && !live.current.picked.includes(id)) {
      visited.current.add(id);
      live.current.onPick(id);
    }
  };

  // The handlers only read refs inside touch callbacks, never during render.
  // eslint-disable-next-line react-hooks/refs
  const [responder] = useState(() =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        visited.current = new Set();
        gestureTiles.current = live.current.tiles;
        // Re-measure in case the screen scrolled or resized.
        const { pageX, pageY, locationX, locationY } = e.nativeEvent;
        origin.current = { x: pageX - locationX, y: pageY - locationY };
        wheelRef.current?.measure((_x, _y, _w, _h, px, py) => {
          if (typeof px === 'number' && typeof py === 'number') origin.current = { x: px, y: py };
        });
        tryPick(locationX, locationY);
        setFinger({ x: locationX, y: locationY });
      },
      onPanResponderMove: (e) => {
        const p = local(e);
        setFinger(p);
        tryPick(p.x, p.y);
      },
      onPanResponderRelease: () => {
        setFinger(null);
        visited.current = new Set();
      },
      onPanResponderTerminate: () => {
        setFinger(null);
        visited.current = new Set();
      },
    }),
  );

  const pickedPoints = picked.map((id) => positions.find((p) => p.id === id)).filter((p): p is { id: string; x: number; y: number } => !!p);
  const last = pickedPoints[pickedPoints.length - 1];

  return (
    <View
      ref={wheelRef}
      style={[styles.wheel, styles.noSelect, { width: size, height: size, borderRadius: size / 2 }]}
      {...responder.panHandlers}
      accessible={false}
    >
      <View pointerEvents="none" style={[styles.inner, { width: size - 24, height: size - 24, borderRadius: (size - 24) / 2 }]} />
      <Svg width={size} height={size} style={StyleSheet.absoluteFill} pointerEvents="none">
        {pickedPoints.slice(1).map((p, i) => (
          <Line
            key={p.id}
            x1={pickedPoints[i].x}
            y1={pickedPoints[i].y}
            x2={p.x}
            y2={p.y}
            stroke={colors.sun}
            strokeWidth={12}
            strokeLinecap="round"
            opacity={0.9}
          />
        ))}
        {last && finger ? (
          <Line
            x1={last.x}
            y1={last.y}
            x2={finger.x}
            y2={finger.y}
            stroke={colors.sun}
            strokeWidth={10}
            strokeLinecap="round"
            opacity={0.6}
          />
        ) : null}
        {pickedPoints.map((p) => (
          <Circle key={`dot-${p.id}`} cx={p.x} cy={p.y} r={8} fill={colors.sunDark} />
        ))}
      </Svg>

      {/* live preview of the block in the centre */}
      <View pointerEvents="none" style={[styles.center, { width: tileSize * 1.5, height: tileSize * 1.5, borderRadius: tileSize * 0.45 }]}>
        <Text style={[styles.preview, { fontSize: tileSize * 0.62 }]} allowFontScaling={false}>
          {preview || '?'}
        </Text>
      </View>

      {tiles.map((t, i) => {
        const p = positions[i];
        const isPicked = picked.includes(t.id);
        return (
          <View
            key={t.id}
            pointerEvents="none"
            style={{ position: 'absolute', left: p.x - tileSize / 2, top: p.y - tileSize / 2 - tileSize * 0.04 }}
          >
            {hintId === t.id ? (
              <View style={[styles.hintGlow, { width: tileSize + 16, height: tileSize + 16, borderRadius: tileSize * 0.35 }]} />
            ) : null}
            <Tile
              label={t.jamo}
              sub={jamoSound(t.jamo, positionOf(t))}
              color={PALETTE[i % PALETTE.length]}
              size={tileSize}
              active={isPicked}
              shakeKey={shake[t.id]}
              pop
            />
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wheel: {
    backgroundColor: '#EAE5FF',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  // stops the browser highlighting letters while swiping (web preview)
  noSelect: { userSelect: 'none' } as object,
  inner: { position: 'absolute', backgroundColor: '#F4F1FF' },
  center: {
    position: 'absolute',
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.lavenderDeep,
    borderStyle: 'dashed',
  },
  preview: { fontWeight: '900', color: colors.ink },
  hintGlow: {
    position: 'absolute',
    left: -8,
    top: -8,
    backgroundColor: colors.sun,
    opacity: 0.55,
  },
});
