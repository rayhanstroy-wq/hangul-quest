import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, PanResponder, StyleSheet, Text, View, type GestureResponderEvent, type HostInstance } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';
import { Tile } from '@/components/Tile';
import { colors, type TileColor } from '@/theme';

const PALETTE: TileColor[] = ['coral', 'mint', 'violet', 'sun', 'sky', 'peach'];

export interface BoardItem {
  id: string;
  label: string;
  sub?: string;
}

interface Props {
  items: BoardItem[];
  picked: string[];
  layout: 'circle' | 'grid';
  /** Width available for the board. */
  width: number;
  /** Text shown in the middle of the circle. */
  centre?: string;
  hintId?: string | null;
  shake: Record<string, number>;
  /** Called when a finger or tap reaches a tile not yet picked. `swiped` is true when reached by sliding. */
  onPick: (id: string, swiped: boolean) => void;
  /** Called when the finger lifts. */
  onRelease?: () => void;
}

/**
 * Letter or syllable tiles laid out in a circle or a grid. Players can tap
 * tiles one by one, or press one and swipe through the others to connect
 * them in a single stroke; a line follows the finger.
 */
export function TileBoard({ items, picked, layout, width, centre, hintId, shake, onPick, onRelease }: Props) {
  const isCircle = layout === 'circle';
  const cols = items.length <= 4 ? 2 : 3;
  const rows = Math.ceil(items.length / cols);
  const tileSize = isCircle
    ? Math.round(Math.min(78, width * (items.length > 5 ? 0.22 : 0.25)))
    : Math.round(Math.min(96, (width - 16 * (cols + 1)) / cols));
  const gap = isCircle ? 0 : Math.max(12, Math.round(tileSize * 0.16));
  const boardW = isCircle ? width : cols * tileSize + (cols - 1) * gap + 24;
  const boardH = isCircle ? width : rows * tileSize + (rows - 1) * gap + 30;
  const ringRadius = width / 2 - tileSize / 2 - 10;

  const positions = useMemo(
    () =>
      items.map((t, i) => {
        if (isCircle) {
          const angle = (2 * Math.PI * i) / items.length - Math.PI / 2;
          return { id: t.id, x: width / 2 + ringRadius * Math.cos(angle), y: width / 2 + ringRadius * Math.sin(angle) };
        }
        const r = Math.floor(i / cols);
        // centre a short last row
        const inRow = r === rows - 1 ? items.length - r * cols : cols;
        const c = i % cols;
        const rowW = inRow * tileSize + (inRow - 1) * gap;
        const x0 = (boardW - rowW) / 2;
        return { id: t.id, x: x0 + c * (tileSize + gap) + tileSize / 2, y: 12 + r * (tileSize + gap) + tileSize / 2 };
      }),
    [items, isCircle, width, ringRadius, cols, rows, tileSize, gap, boardW],
  );

  const boardRef = useRef<HostInstance>(null);
  const origin = useRef({ x: 0, y: 0 });
  const visited = useRef<Set<string>>(new Set());
  const gestureItems = useRef<string | null>(null);
  const [finger, setFinger] = useState<{ x: number; y: number } | null>(null);

  // Latest values for the touch handlers, which are created once.
  // Identifies the current set of tiles (a new set appears when a block is finished).
  const itemsKey = items.map((i) => `${i.id}:${i.label}`).join('|');
  const live = useRef({ positions, picked, onPick, onRelease, itemsKey, tileSize });
  useLayoutEffect(() => {
    live.current = { positions, picked, onPick, onRelease, itemsKey, tileSize };
  });

  const hitTest = (x: number, y: number): string | null => {
    const r = live.current.tileSize * 0.55;
    for (const p of live.current.positions) {
      if ((p.x - x) ** 2 + (p.y - y) ** 2 <= r * r) return p.id;
    }
    return null;
  };

  const tryPick = (x: number, y: number, swiped: boolean) => {
    // When the tiles change mid-swipe (a block finished), wait for the finger to lift.
    if (gestureItems.current !== live.current.itemsKey) return;
    const id = hitTest(x, y);
    if (id && !visited.current.has(id) && !live.current.picked.includes(id)) {
      visited.current.add(id);
      live.current.onPick(id, swiped);
    }
  };

  const local = (e: GestureResponderEvent) => ({
    x: e.nativeEvent.pageX - origin.current.x,
    y: e.nativeEvent.pageY - origin.current.y,
  });

  const end = () => {
    setFinger(null);
    visited.current = new Set();
    gestureItems.current = null;
    live.current.onRelease?.();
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
        gestureItems.current = live.current.itemsKey;
        const { pageX, pageY, locationX, locationY } = e.nativeEvent;
        origin.current = { x: pageX - locationX, y: pageY - locationY };
        boardRef.current?.measure((_x, _y, _w, _h, px, py) => {
          if (typeof px === 'number' && typeof py === 'number') origin.current = { x: px, y: py };
        });
        tryPick(locationX, locationY, false);
        setFinger({ x: locationX, y: locationY });
      },
      onPanResponderMove: (e) => {
        const p = local(e);
        setFinger(p);
        tryPick(p.x, p.y, true);
      },
      onPanResponderRelease: end,
      onPanResponderTerminate: end,
    }),
  );

  const pickedPoints = picked.map((id) => positions.find((p) => p.id === id)).filter((p): p is { id: string; x: number; y: number } => !!p);
  const last = pickedPoints[pickedPoints.length - 1];

  return (
    <View
      ref={boardRef}
      style={[
        styles.noSelect,
        isCircle ? styles.circle : styles.grid,
        { width: boardW, height: boardH, borderRadius: isCircle ? boardW / 2 : 28 },
      ]}
      {...responder.panHandlers}
    >
      {isCircle ? (
        <View pointerEvents="none" style={[styles.inner, { width: boardW - 24, height: boardW - 24, borderRadius: (boardW - 24) / 2 }]} />
      ) : null}
      <Svg width={boardW} height={boardH} style={StyleSheet.absoluteFill} pointerEvents="none">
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

      {isCircle && centre !== undefined ? (
        <View
          pointerEvents="none"
          style={[styles.centre, { width: tileSize * 1.5, height: tileSize * 1.5, borderRadius: tileSize * 0.45 }]}
        >
          <Text
            style={[styles.centreText, { fontSize: centre.length > 2 ? tileSize * 0.36 : tileSize * 0.62 }]}
            numberOfLines={1}
            adjustsFontSizeToFit
            allowFontScaling={false}
          >
            {centre || '?'}
          </Text>
        </View>
      ) : null}

      {items.map((t, i) => {
        const p = positions[i];
        return (
          <View
            key={t.id}
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: p.x - tileSize / 2,
              top: p.y - tileSize / 2 - tileSize * 0.04,
              zIndex: hintId === t.id ? 10 : 1,
            }}
          >
            {hintId === t.id ? <HintGlow size={tileSize} /> : null}
            <Tile
              label={t.label}
              sub={t.sub}
              color={PALETTE[i % PALETTE.length]}
              size={tileSize}
              active={picked.includes(t.id)}
              shakeKey={shake[t.id]}
              pop
            />
            {hintId === t.id ? <HintGlow size={tileSize} finger /> : null}
          </View>
        );
      })}
    </View>
  );
}

/**
 * A bright, pulsing golden halo with a pointing finger: makes the hinted tile
 * impossible to miss.
 */
function HintGlow({ size, finger }: { size: number; finger?: boolean }) {
  const pulse = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 520, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 520, easing: Easing.in(Easing.quad), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);
  const pad = 14;
  const box = { width: size + pad * 2, height: size + pad * 2, borderRadius: size * 0.42, left: -pad, top: -pad };
  if (finger) {
    return (
      <Animated.Text
        pointerEvents="none"
        style={[
          styles.hintFinger,
          { left: size * 0.62, top: size * 0.58 },
          { transform: [{ translateY: pulse.interpolate({ inputRange: [0, 1], outputRange: [6, -2] }) }] },
        ]}
      >
        👆
      </Animated.Text>
    );
  }
  return (
    <>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.hintHalo,
          box,
          {
            opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.55, 0.95] }),
            transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1.12] }) }],
          },
        ]}
      />
      <View pointerEvents="none" style={[styles.hintRing, box]} />
    </>
  );
}

const styles = StyleSheet.create({
  // stops the browser highlighting letters while swiping (web preview)
  noSelect: { userSelect: 'none' } as object,
  circle: { backgroundColor: '#EAE5FF', alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  grid: { backgroundColor: '#EFEBFF', alignSelf: 'center' },
  inner: { position: 'absolute', backgroundColor: '#F4F1FF' },
  centre: {
    position: 'absolute',
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.lavenderDeep,
    borderStyle: 'dashed',
    paddingHorizontal: 4,
  },
  centreText: { fontWeight: '900', color: colors.ink },
  hintHalo: {
    position: 'absolute',
    backgroundColor: colors.sun,
    shadowColor: colors.sun,
    shadowOpacity: 0.9,
    shadowRadius: 16,
    elevation: 8,
  },
  hintRing: { position: 'absolute', borderWidth: 4, borderColor: colors.sunDark },
  hintFinger: { position: 'absolute', fontSize: 30, zIndex: 5 },
});
