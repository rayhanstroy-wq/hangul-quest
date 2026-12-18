import { useEffect, useState } from 'react';
import { AppState, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { findKoreanVoice, openVoiceSettings, refreshKoreanVoice, speakKorean } from '@/lib/feedback';
import { colors, fonts, radius, spacing } from '@/theme';

type Status = 'checking' | 'ready' | 'missing';

/** Whether the phone has a Korean voice; looks again when the player comes back to the app. */
export function useKoreanVoice(): [Status, () => void] {
  const [status, setStatus] = useState<Status>('checking');
  const check = (fresh: boolean) => {
    void (fresh ? refreshKoreanVoice() : findKoreanVoice()).then((v) => setStatus(v ? 'ready' : 'missing'));
  };
  useEffect(() => {
    check(false);
    const sub = AppState.addEventListener('change', (s) => s === 'active' && check(true));
    return () => sub.remove();
  }, []);
  return [status, () => check(true)];
}

/**
 * Korean voice status. Natural Korean audio comes from the phone's own Korean
 * text-to-speech voice; when it is missing, explains how to install it.
 * With `onlyWhenMissing`, shows nothing while the voice is fine.
 */
export function VoiceCheck({ onlyWhenMissing }: { onlyWhenMissing?: boolean }) {
  const [status, recheck] = useKoreanVoice();
  if (status === 'checking' || (onlyWhenMissing && status === 'ready')) return null;

  if (status === 'ready') {
    return (
      <View style={[styles.card, styles.ok]}>
        <Text style={styles.title}>🔊 Native Korean voice is ready</Text>
        <Text style={styles.body}>Words and sentences are read by your phone's Korean voice.</Text>
        <Pressable accessibilityRole="button" onPress={() => speakKorean('안녕하세요. 만나서 반가워요.')} style={styles.btn}>
          <Text style={styles.btnText}>▶ Test the voice</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.card, styles.warn]}>
      <Text style={styles.title}>🗣️ Get the native Korean voice</Text>
      <Text style={styles.body}>
        Your phone doesn't have a Korean voice yet, so words can sound robotic or English. Install it once (free):
      </Text>
      <Text style={styles.steps}>
        1. Tap the button below.{'\n'}2. Next to the voice engine (e.g. Google or Samsung), tap ⚙️.{'\n'}3. Tap "Install voice data", choose
        Korean (한국어) and download it.{'\n'}4. Come back here.
      </Text>
      <View style={styles.row}>
        {Platform.OS === 'android' ? (
          <Pressable accessibilityRole="button" onPress={() => void openVoiceSettings()} style={[styles.btn, styles.btnMain]}>
            <Text style={[styles.btnText, { color: colors.white }]}>Open voice settings</Text>
          </Pressable>
        ) : null}
        <Pressable accessibilityRole="button" onPress={recheck} style={styles.btn}>
          <Text style={styles.btnText}>Check again</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, padding: spacing.lg, gap: 6 },
  ok: { backgroundColor: colors.successSoft },
  warn: { backgroundColor: colors.xpSoft },
  title: { fontFamily: fonts.black, fontSize: 15, color: colors.ink },
  body: { fontFamily: fonts.semibold, fontSize: 13, lineHeight: 18, color: colors.inkSoft },
  steps: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 20, color: colors.ink },
  row: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap', marginTop: 4 },
  btn: {
    alignSelf: 'flex-start',
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: 10,
    marginTop: 4,
  },
  btnMain: { backgroundColor: colors.primary },
  btnText: { fontFamily: fonts.black, fontSize: 14, color: colors.primary },
});
