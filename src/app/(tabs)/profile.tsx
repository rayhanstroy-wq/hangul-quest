import { useEffect, useState } from 'react';
import { Alert, Linking, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Mascot } from '@/components/Mascot';
import { EditProfile } from '@/components/EditProfile';
import { Card, ProgressBar, Screen } from '@/components/ui';
import { GOAL_LABEL } from '@/data/goals';
import { ACHIEVEMENTS, isUnlocked } from '@/data/achievements';
import { ALL_LEVELS, WORDS } from '@/data/content';
import { VoiceCheck } from '@/components/VoiceCheck';
import { adChoicesRequired, openAdChoices } from '@/lib/ads';
import { currentStreak, rankFor, type Settings } from '@/lib/progress';
import { useProgress } from '@/state/ProgressContext';
import { colors, fonts, radius, spacing, type } from '@/theme';

const PRIVACY_POLICY_URL = 'https://claude.ai/artifact/PFeWDBoSDkH9LqqTvfVyJP';

export default function Profile() {
  const { state, update, reset } = useProgress();
  const [confirming, setConfirming] = useState(false);
  const [editing, setEditing] = useState(false);
  const [showAdChoices, setShowAdChoices] = useState(false);
  useEffect(() => {
    void adChoicesRequired().then(setShowAdChoices);
  }, []);
  const { rank, into, needed } = rankFor(state.xp);
  const unlockedCount = ACHIEVEMENTS.filter((a) => isUnlocked(a, state)).length;

  const setSetting = (key: keyof Settings, value: boolean) => update((s) => ({ ...s, settings: { ...s.settings, [key]: value } }));

  const doReset = async () => {
    await reset();
    router.replace('/onboarding');
  };

  const askReset = () => {
    if (Platform.OS === 'web') {
      setConfirming(true);
      return;
    }
    Alert.alert('Reset all progress?', 'Your XP, streak, levels and saved words will be erased. This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: () => void doReset() },
    ]);
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {/* Identity */}
        <View style={styles.hero}>
          <View style={styles.avatar}>
            <Mascot size={96} bounce={false} />
          </View>
          <Text style={type.title}>{state.name || 'Hangul Explorer'}</Text>
          <Text style={styles.goal}>{GOAL_LABEL[state.goal]}</Text>
          {editing ? null : (
            <Pressable accessibilityRole="button" onPress={() => setEditing(true)} style={styles.editBtn}>
              <Text style={styles.editText}>Edit profile</Text>
            </Pressable>
          )}
          <View style={styles.rankRow}>
            <Text style={styles.rank}>Rank {rank}</Text>
            <ProgressBar progress={into / needed} color={colors.xp} track={colors.xpSoft} style={styles.flex} />
            <Text style={type.caption}>
              {into}/{needed}
            </Text>
          </View>
        </View>

        {editing ? (
          <EditProfile
            name={state.name}
            goal={state.goal}
            onCancel={() => setEditing(false)}
            onSave={(changes) => {
              update((s) => ({ ...s, ...changes }));
              setEditing(false);
            }}
          />
        ) : null}

        {/* Stats */}
        <View style={styles.grid}>
          <Stat emoji="⭐" value={state.xp} label="Total XP" bg={colors.xpSoft} />
          <Stat emoji="🔥" value={currentStreak(state)} label="Day streak" bg={colors.streakSoft} />
          <Stat
            emoji="🚩"
            value={`${Object.keys(state.completedLevels).length}/${ALL_LEVELS.length}`}
            label="Levels cleared"
            bg={colors.lavender}
          />
          <Stat emoji="📚" value={`${state.savedWords.length}/${WORDS.length}`} label="Words learned" bg={colors.successSoft} />
        </View>

        {/* Achievements */}
        <View style={styles.sectionHead}>
          <Text style={type.heading}>Achievements</Text>
          <Text style={type.caption}>
            {unlockedCount}/{ACHIEVEMENTS.length}
          </Text>
        </View>
        <View style={styles.badges}>
          {ACHIEVEMENTS.map((a) => {
            const [cur, target] = a.progress(state);
            const on = cur >= target;
            return (
              <View
                key={a.id}
                style={[styles.badge, !on && styles.badgeLocked]}
                accessible
                accessibilityLabel={`${a.title}: ${a.description}. ${on ? 'Unlocked' : `${Math.min(cur, target)} of ${target}`}`}
              >
                <Text style={[styles.badgeEmoji, !on && { opacity: 0.35 }]}>{a.emoji}</Text>
                <Text style={styles.badgeTitle} numberOfLines={1}>
                  {a.title}
                </Text>
                <Text style={styles.badgeDesc} numberOfLines={2}>
                  {a.description}
                </Text>
                {!on ? <ProgressBar progress={cur / target} height={6} style={{ alignSelf: 'stretch', marginTop: 6 }} /> : null}
              </View>
            );
          })}
        </View>

        {/* Settings */}
        <Text style={[type.heading, { marginTop: spacing.xl, marginBottom: spacing.md }]}>Settings</Text>
        <Card style={{ paddingVertical: spacing.xs }}>
          <SettingRow
            label="Pronunciation audio"
            sub="Korean voice for words and sentences"
            value={state.settings.sound}
            onChange={(v) => setSetting('sound', v)}
          />
          <SettingRow
            label="Vibration"
            sub="Feel taps and correct answers"
            value={state.settings.haptics}
            onChange={(v) => setSetting('haptics', v)}
          />
          <SettingRow
            label="Show romanization"
            sub="English letters under Korean (e.g. han-geul)"
            value={state.settings.showRomanization}
            onChange={(v) => setSetting('showRomanization', v)}
            last
          />
        </Card>

        <View style={{ marginTop: spacing.md }}>
          <VoiceCheck />
        </View>

        <Card style={{ marginTop: spacing.md }}>
          <Text style={type.subheading}>Daily goal</Text>
          <View style={styles.targetRow}>
            {[3, 5, 10].map((n) => (
              <Pressable
                key={n}
                accessibilityRole="radio"
                accessibilityState={{ selected: state.dailyTarget === n }}
                onPress={() => update((s) => ({ ...s, dailyTarget: n }))}
                style={[styles.target, state.dailyTarget === n && styles.targetOn]}
              >
                <Text style={[styles.targetText, state.dailyTarget === n && { color: colors.white }]}>{n} words</Text>
              </Pressable>
            ))}
          </View>
        </Card>

        {confirming ? (
          <Card style={styles.danger}>
            <Text style={type.subheading}>Erase all progress?</Text>
            <Text style={type.body}>XP, streak, levels and saved words will be erased. This cannot be undone.</Text>
            <View style={styles.confirmRow}>
              <Pressable
                accessibilityRole="button"
                onPress={() => setConfirming(false)}
                style={[styles.confirmBtn, { backgroundColor: colors.lavender }]}
              >
                <Text style={[styles.confirmText, { color: colors.primary }]}>Cancel</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => void doReset()}
                style={[styles.confirmBtn, { backgroundColor: colors.danger }]}
              >
                <Text style={[styles.confirmText, { color: colors.white }]}>Erase</Text>
              </Pressable>
            </View>
          </Card>
        ) : (
          <Pressable accessibilityRole="button" onPress={askReset} style={styles.resetLink}>
            <Text style={styles.resetText}>Reset progress</Text>
          </Pressable>
        )}
        <Pressable
          accessibilityRole="link"
          onPress={() => void Linking.openURL(PRIVACY_POLICY_URL).catch(() => {})}
          style={styles.privacyLink}
        >
          <Text style={styles.privacyText}>Privacy policy</Text>
        </Pressable>
        {showAdChoices ? (
          <Pressable accessibilityRole="button" onPress={() => void openAdChoices().catch(() => {})} style={styles.privacyLink}>
            <Text style={styles.privacyText}>Ad privacy choices</Text>
          </Pressable>
        ) : null}
        <Text style={styles.version}>Hangul Quest · v1.0.0 · Progress is saved on this device</Text>
      </ScrollView>
    </Screen>
  );
}

function Stat({ emoji, value, label, bg }: { emoji: string; value: number | string; label: string; bg: string }) {
  return (
    <View style={[styles.stat, { backgroundColor: bg }]}>
      <Text style={styles.statEmoji}>{emoji}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={type.caption}>{label}</Text>
    </View>
  );
}

function SettingRow({
  label,
  sub,
  value,
  onChange,
  last,
}: {
  label: string;
  sub: string;
  value: boolean;
  onChange: (v: boolean) => void;
  last?: boolean;
}) {
  return (
    <View style={[styles.settingRow, !last && styles.settingBorder]}>
      <View style={styles.flex}>
        <Text style={type.bodyBold}>{label}</Text>
        <Text style={type.caption}>{sub}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: colors.lavenderDeep, true: colors.primary }}
        thumbColor={colors.white}
        accessibilityLabel={label}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: spacing.xl, paddingBottom: spacing.xxxl },
  hero: { alignItems: 'center', gap: 4 },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: colors.white,
    marginBottom: spacing.sm,
  },
  goal: { fontFamily: fonts.bold, color: colors.primary, fontSize: 14 },
  editBtn: { paddingHorizontal: spacing.lg, minHeight: 44, justifyContent: 'center' },
  editText: { fontFamily: fonts.bold, color: colors.primary, fontSize: 14, textDecorationLine: 'underline' },
  rankRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, alignSelf: 'stretch', marginTop: spacing.md },
  rank: { fontFamily: fonts.black, color: colors.xp, fontSize: 15 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, marginTop: spacing.xl },
  stat: { width: '47%', flexGrow: 1, borderRadius: radius.lg, padding: spacing.lg },
  statEmoji: { fontSize: 22 },
  statValue: { fontFamily: fonts.black, fontSize: 24, color: colors.ink, marginTop: 4 },
  sectionHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  badge: {
    width: '31%',
    flexGrow: 1,
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 2,
    borderColor: colors.sun,
  },
  badgeLocked: { borderColor: colors.border },
  badgeEmoji: { fontSize: 30 },
  badgeTitle: { fontFamily: fonts.black, fontSize: 13, color: colors.ink, marginTop: 4 },
  badgeDesc: { fontFamily: fonts.regular, fontSize: 11, color: colors.inkSoft, textAlign: 'center', marginTop: 2 },
  settingRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  settingBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  targetRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  target: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: radius.pill, backgroundColor: colors.lavender },
  targetOn: { backgroundColor: colors.primary },
  targetText: { fontFamily: fonts.bold, color: colors.primary, fontSize: 14 },
  resetLink: { alignSelf: 'center', marginTop: spacing.xl, padding: spacing.sm },
  resetText: { fontFamily: fonts.bold, color: colors.danger, fontSize: 14 },
  danger: { marginTop: spacing.xl, gap: spacing.sm, borderWidth: 2, borderColor: colors.dangerSoft },
  confirmRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  confirmBtn: { flex: 1, height: 44, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  confirmText: { fontFamily: fonts.black, fontSize: 15 },
  privacyLink: { alignSelf: 'center', marginTop: spacing.sm, padding: spacing.sm, minHeight: 44, justifyContent: 'center' },
  privacyText: { fontFamily: fonts.bold, color: colors.primary, fontSize: 14, textDecorationLine: 'underline' },
  version: { ...type.caption, textAlign: 'center', marginTop: spacing.xs },
});
