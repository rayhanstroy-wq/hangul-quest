import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, View, type HostInstance, type ScrollViewInstance } from 'react-native';
import { router } from 'expo-router';
import { CheckIcon, LockIcon } from '@/components/icons';
import { Chip, ProgressBar, Screen } from '@/components/ui';
import { ModeSwitch } from '@/components/modes/ModeSwitch';
import { isLevelUnlocked, nextLevel, PATH_LEVELS, PATHS, type GameMode, type Level, type Unit } from '@/data/content';
import { haptic } from '@/lib/feedback';
import type { LevelResult } from '@/lib/progress';
import { useProgress } from '@/state/ProgressContext';
import { colors, fonts, radius, shadow, spacing, tileColors, type } from '@/theme';

/** Horizontal offsets that make the path wind left and right. */
const WIGGLE = [0, 70, 0, -70];

export default function QuestMap() {
  const { state, update } = useProgress();
  const scroll = useRef<ScrollViewInstance>(null);
  const [toast, setToast] = useState<string | null>(null);
  const mode = state.settings.preferredMode;
  const levels = PATH_LEVELS[mode];
  const current = nextLevel(state.completedLevels, mode);
  const doneLevels = levels.filter((l) => state.completedLevels[l.id]);
  const done = doneLevels.length;
  const stars = doneLevels.reduce((n, l) => n + state.completedLevels[l.id].stars, 0);
  const setMode = (m: GameMode) => {
    if (m === mode) return;
    haptic('select');
    update((s) => ({ ...s, settings: { ...s.settings, preferredMode: m } }));
  };

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(id);
  }, [toast]);

  let globalIndex = 0;

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.flex}>
          <Text style={type.title}>Quest Map</Text>
          <Text style={type.caption}>
            {done} of {levels.length} levels cleared
          </Text>
        </View>
        <Chip icon="⭐" label={`${stars}/${levels.length * 3}`} />
      </View>
      <ModeSwitch mode={mode} onChange={setMode} style={styles.modeSwitch} />
      <ProgressBar progress={done / levels.length} style={styles.topBar} />

      <ScrollView key={mode} ref={scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {PATHS[mode].map((unit) => {
          const nodes = unit.levels.map((level) => {
            const i = globalIndex++;
            return (
              <LevelNode
                key={level.id}
                level={level}
                unit={unit}
                offset={WIGGLE[i % WIGGLE.length]}
                result={state.completedLevels[level.id]}
                unlocked={isLevelUnlocked(level.id, state.completedLevels)}
                isCurrent={level.id === current.id && !state.completedLevels[level.id]}
                showConnector={i > 0}
                onLockedPress={() => setToast('Finish the level before this one to unlock it 🔒')}
                onCurrentLayout={(y) => scroll.current?.scrollTo({ y: Math.max(0, y - 340), animated: true })}
              />
            );
          });
          return (
            <View key={unit.id}>
              <UnitBanner unit={unit} completed={unit.levels.filter((l) => state.completedLevels[l.id]).length} />
              {nodes}
            </View>
          );
        })}
        <View style={styles.endCard}>
          <Text style={styles.endEmoji}>🏆</Text>
          <Text style={type.subheading}>More quests are on the way</Text>
          <Text style={[type.caption, { textAlign: 'center' }]}>New places in Korea unlock as the word list grows.</Text>
        </View>
      </ScrollView>

      {toast ? (
        <View style={styles.toast} pointerEvents="none">
          <Text style={styles.toastText}>{toast}</Text>
        </View>
      ) : null}
    </Screen>
  );
}

function UnitBanner({ unit, completed }: { unit: Unit; completed: number }) {
  const c = tileColors[unit.color];
  return (
    <View style={[styles.banner, { backgroundColor: c.face, borderBottomColor: c.edge }]}>
      <Text style={styles.bannerEmoji}>{unit.emoji}</Text>
      <View style={styles.flex}>
        <Text style={[styles.bannerOver, { color: c.text }]}>UNIT {unit.number}</Text>
        <Text style={[styles.bannerTitle, { color: c.text }]}>{unit.title}</Text>
        <Text style={[styles.bannerSub, { color: c.text }]}>{unit.subtitle}</Text>
      </View>
      <Text style={[styles.bannerCount, { color: c.text }]}>
        {completed}/{unit.levels.length}
      </Text>
    </View>
  );
}

function LevelNode({
  level,
  unit,
  offset,
  result,
  unlocked,
  isCurrent,
  showConnector,
  onLockedPress,
  onCurrentLayout,
}: {
  level: Level;
  unit: Unit;
  offset: number;
  result?: LevelResult;
  unlocked: boolean;
  isCurrent: boolean;
  showConnector: boolean;
  onLockedPress: () => void;
  onCurrentLayout: (y: number) => void;
}) {
  const pulse = useState(() => new Animated.Value(0))[0];
  const scrolled = useRef(false);
  const nodeRef = useRef<HostInstance>(null);

  useEffect(() => {
    if (!isCurrent) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 900, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 900, easing: Easing.in(Easing.quad), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [isCurrent, pulse]);

  const completed = !!result;
  const size = isCurrent ? 84 : 70;
  const face = completed ? colors.mint : isCurrent ? colors.primary : '#D8D3F0';
  const edge = completed ? colors.mintDark : isCurrent ? colors.primaryDark : '#C2BCE3';
  const ringScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.18] });
  const ringOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.45, 0.1] });

  const onPress = () => {
    if (!unlocked) {
      haptic('error');
      onLockedPress();
      return;
    }
    haptic('medium');
    router.push({ pathname: '/play/[levelId]', params: { levelId: level.id } });
  };

  return (
    <View
      ref={nodeRef}
      style={styles.nodeWrap}
      onLayout={() => {
        if (isCurrent && !scrolled.current) {
          scrolled.current = true;
          // Bring the current level into view when the map opens.
          nodeRef.current?.measureInWindow((_x, y) => onCurrentLayout(y));
        }
      }}
    >
      {showConnector ? (
        <View style={styles.connector}>
          {[0, 1, 2].map((d) => (
            <View key={d} style={[styles.connectorDot, completed && { backgroundColor: colors.mint }]} />
          ))}
        </View>
      ) : null}
      <View style={[styles.nodeRow, { transform: [{ translateX: offset }] }]}>
        {isCurrent ? (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.ring,
              {
                width: size + 26,
                height: size + 26,
                borderRadius: (size + 26) / 2,
                opacity: ringOpacity,
                transform: [{ scale: ringScale }],
              },
            ]}
          />
        ) : null}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Level ${level.index}, ${unit.title}, ${level.title}. ${
            completed ? `Completed with ${result.stars} stars` : unlocked ? 'Ready to play' : 'Locked'
          }`}
          onPress={onPress}
        >
          {({ pressed }) => (
            <View style={{ width: size, height: size + 6 }}>
              <View style={[styles.nodeEdge, { width: size, height: size, borderRadius: size / 2, backgroundColor: edge }]} />
              <View
                style={[
                  styles.nodeFace,
                  {
                    width: size,
                    height: size,
                    borderRadius: size / 2,
                    backgroundColor: face,
                    transform: [{ translateY: pressed ? 5 : 0 }],
                  },
                ]}
              >
                {completed ? (
                  <CheckIcon color={colors.white} size={34} />
                ) : unlocked ? (
                  <Text style={[styles.nodeNumber, { fontSize: isCurrent ? 34 : 28 }]}>{level.index}</Text>
                ) : (
                  <LockIcon color="#A7A0D2" size={26} />
                )}
              </View>
            </View>
          )}
        </Pressable>
        {isCurrent ? (
          <View style={[styles.hereTag, offset > 0 ? { right: size + 18 } : { left: size + 18 }]}>
            <Text style={styles.hereText} numberOfLines={1}>
              You are here
            </Text>
          </View>
        ) : null}
      </View>
      <View style={[styles.nodeLabel, { transform: [{ translateX: offset }] }]}>
        <Text style={[styles.nodeTitle, !unlocked && { color: colors.muted }]} numberOfLines={1}>
          {level.title}
        </Text>
        {completed ? (
          <Text style={styles.stars}>
            {'★'.repeat(result.stars)}
            <Text style={{ color: colors.lavenderDeep }}>{'★'.repeat(3 - result.stars)}</Text>
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.xl, paddingTop: spacing.md },
  modeSwitch: { marginHorizontal: spacing.xl, marginTop: spacing.md },
  topBar: { marginHorizontal: spacing.xl, marginTop: spacing.md },
  content: { padding: spacing.xl, paddingBottom: 80 },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderBottomWidth: 5,
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  bannerEmoji: { fontSize: 32 },
  bannerOver: { fontFamily: fonts.black, fontSize: 11, letterSpacing: 1.2, opacity: 0.85 },
  bannerTitle: { fontFamily: fonts.black, fontSize: 20 },
  bannerSub: { fontFamily: fonts.semibold, fontSize: 13, opacity: 0.9 },
  bannerCount: { fontFamily: fonts.black, fontSize: 16 },
  nodeWrap: { alignItems: 'center' },
  connector: { alignItems: 'center', gap: 6, paddingVertical: 8 },
  connectorDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.lavenderDeep },
  nodeRow: { alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', backgroundColor: colors.primarySoft, top: -13 },
  nodeEdge: { position: 'absolute', top: 6 },
  nodeFace: { alignItems: 'center', justifyContent: 'center' },
  nodeNumber: { fontFamily: fonts.black, color: colors.white },
  hereTag: {
    position: 'absolute',
    width: 104,
    alignItems: 'center',
    top: 24,
    backgroundColor: colors.ink,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  hereText: { fontFamily: fonts.black, color: colors.white, fontSize: 13 },
  nodeLabel: { alignItems: 'center', marginTop: 4 },
  nodeTitle: { fontFamily: fonts.bold, fontSize: 13, color: colors.inkSoft, maxWidth: 160 },
  stars: { color: colors.xp, fontSize: 14, letterSpacing: 2 },
  endCard: {
    marginTop: spacing.xxl,
    alignItems: 'center',
    gap: 4,
    padding: spacing.xl,
    borderRadius: radius.lg,
    backgroundColor: colors.white,
    ...shadow(1),
  },
  endEmoji: { fontSize: 36 },
  toast: {
    position: 'absolute',
    bottom: spacing.xl,
    left: spacing.xl,
    right: spacing.xl,
    backgroundColor: colors.ink,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: 'center',
  },
  toastText: { fontFamily: fonts.bold, color: colors.white, fontSize: 14 },
});
