/**
 * Device feedback: haptics (vibration) and Korean text-to-speech.
 *
 * Pronunciation uses the phone's built-in Korean voice through expo-speech.
 * It is free, works offline once the voice is installed, and needs no audio
 * files. Settings (sound / vibration on or off) are applied with configure().
 */
import { Linking, Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech';

let soundOn = true;
let hapticsOn = true;

export function configureFeedback(opts: { sound: boolean; haptics: boolean }) {
  soundOn = opts.sound;
  hapticsOn = opts.haptics;
  if (!soundOn) void Speech.stop();
}

type HapticKind = 'light' | 'medium' | 'success' | 'error' | 'select';

export function haptic(kind: HapticKind = 'light') {
  if (!hapticsOn || Platform.OS === 'web') return;
  const run = (): Promise<void> => {
    switch (kind) {
      case 'success':
        return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      case 'error':
        return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      case 'select':
        return Haptics.selectionAsync();
      case 'medium':
        return Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      default:
        return Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };
  run().catch(() => {});
}

/* ------------------------------------------------------------------ */
/* Korean voice                                                         */
/* ------------------------------------------------------------------ */

/**
 * The phone's best Korean voice. Phones often have several; without picking
 * one explicitly, some fall back to an English voice that mangles Korean.
 * Preference: high-quality voices first, and ones that work offline.
 */
let koreanVoice: string | undefined;
let voiceLookup: Promise<string | undefined> | null = null;

function rankVoice(v: Speech.Voice): number {
  let score = 0;
  if (v.quality === Speech.VoiceQuality.Enhanced) score += 4;
  const id = v.identifier.toLowerCase();
  if (id.includes('local')) score += 2; // works without internet
  if (id.includes('network')) score += 1; // natural, but needs internet
  if (v.language.toLowerCase().replace('_', '-') === 'ko-kr') score += 1;
  return score;
}

export function findKoreanVoice(): Promise<string | undefined> {
  if (!voiceLookup) {
    voiceLookup = Speech.getAvailableVoicesAsync()
      .then((voices) => {
        const ko = voices.filter((v) => v.language?.toLowerCase().startsWith('ko'));
        ko.sort((a, b) => rankVoice(b) - rankVoice(a));
        koreanVoice = ko[0]?.identifier;
        return koreanVoice;
      })
      .catch(() => undefined);
  }
  return voiceLookup;
}

/** Looks again, e.g. after the player installed a Korean voice. */
export function refreshKoreanVoice(): Promise<string | undefined> {
  voiceLookup = null;
  koreanVoice = undefined;
  return findKoreanVoice();
}

/** True when the device has at least one Korean voice installed. */
export async function hasKoreanVoice(): Promise<boolean> {
  return !!(await findKoreanVoice());
}

/** Opens the phone's text-to-speech settings, where a Korean voice can be downloaded (Android). */
export async function openVoiceSettings(): Promise<boolean> {
  if (Platform.OS !== 'android') return false;
  try {
    await Linking.sendIntent('com.android.settings.TTS_SETTINGS');
    return true;
  } catch {
    try {
      await Linking.openSettings();
      return true;
    } catch {
      return false;
    }
  }
}

/** Reads Korean text aloud with a native Korean voice. Returns false when sound is turned off. */
export function speakKorean(text: string, opts: { slow?: boolean; onDone?: () => void } = {}): boolean {
  if (!soundOn) return false;
  void Speech.stop();
  const say = () =>
    Speech.speak(text, {
      language: 'ko-KR',
      voice: koreanVoice,
      rate: opts.slow ? 0.6 : 0.88,
      pitch: 1,
      onDone: opts.onDone,
      onStopped: opts.onDone,
      onError: () => opts.onDone?.(),
    });
  if (voiceLookup) say();
  else void findKoreanVoice().then(say);
  return true;
}
