/**
 * Device feedback: haptics (vibration) and Korean text-to-speech.
 *
 * Pronunciation uses the phone's built-in Korean voice through expo-speech.
 * It is free, works offline once the voice is installed, and needs no audio
 * files. Settings (sound / vibration on or off) are applied with configure().
 */
import { Platform } from 'react-native';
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

/** Reads Korean text aloud. Returns false when sound is turned off. */
export function speakKorean(text: string, opts: { slow?: boolean; onDone?: () => void } = {}): boolean {
  if (!soundOn) return false;
  void Speech.stop();
  Speech.speak(text, {
    language: 'ko-KR',
    rate: opts.slow ? 0.6 : 0.9,
    onDone: opts.onDone,
    onStopped: opts.onDone,
    onError: () => opts.onDone?.(),
  });
  return true;
}

/** True when the device has at least one Korean voice installed. */
export async function hasKoreanVoice(): Promise<boolean> {
  try {
    const voices = await Speech.getAvailableVoicesAsync();
    return voices.some((v) => v.language?.toLowerCase().startsWith('ko'));
  } catch {
    return false;
  }
}
