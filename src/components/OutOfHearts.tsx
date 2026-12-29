import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Mascot } from '@/components/Mascot';
import { Button } from '@/components/ui';
import { showRewardedAd } from '@/lib/ads';
import { colors, fonts, radius, shadow, spacing, type } from '@/theme';

type Step = 'ask' | 'loading' | 'closed-early' | 'no-ad';

/**
 * Covers the puzzle when the player has made too many mistakes. Watching an
 * ad is always a choice, as Google requires: starting the level over is free.
 */
export function OutOfHearts({
  title,
  reward,
  onContinue,
  onRestart,
  onLeave,
}: {
  title: string;
  /** What the ad gives, e.g. "3 hearts". */
  reward: string;
  onContinue: () => void;
  onRestart: () => void;
  onLeave: () => void;
}) {
  const [step, setStep] = useState<Step>('ask');
  const open = useRef(true);
  const fade = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    open.current = true;
    Animated.timing(fade, { toValue: 1, duration: 250, useNativeDriver: true }).start();
    return () => {
      open.current = false;
    };
  }, [fade]);

  const watch = async () => {
    setStep('loading');
    const result = await showRewardedAd();
    if (!open.current) return;
    if (result === 'earned') onContinue();
    else setStep(result === 'closed' ? 'closed-early' : 'no-ad');
  };

  const text = {
    ask: `Watch a short ad to get ${reward} and carry on from here, or start this level over for free.`,
    loading: 'Getting your ad ready…',
    'closed-early': `The ad was closed before the end, so there is no reward yet. Watch one to the end to get ${reward}.`,
    'no-ad': `There is no ad to show right now, so ${reward} are on us!`,
  }[step];

  return (
    <Animated.View style={[styles.backdrop, { opacity: fade }]} accessibilityViewIsModal>
      <View style={styles.card}>
        <Mascot size={110} mood={step === 'no-ad' ? 'cheer' : 'sad'} />
        <Text style={type.title} accessibilityRole="header">
          {title}
        </Text>
        <Text style={styles.text}>{text}</Text>
        {step === 'loading' ? (
          <ActivityIndicator size="large" color={colors.primary} style={styles.spinner} />
        ) : (
          <View style={styles.buttons}>
            {step === 'no-ad' ? (
              <Button label="Keep playing" variant="gold" onPress={onContinue} />
            ) : (
              <>
                <Button label="▶ Watch ad" variant="gold" onPress={() => void watch()} />
                <Button label="Start level over" variant="ghost" onPress={onRestart} />
              </>
            )}
            <Pressable accessibilityRole="button" onPress={onLeave} style={styles.leave}>
              <Text style={styles.leaveText}>Leave level</Text>
            </Pressable>
          </View>
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
    zIndex: 10,
    elevation: 10,
    backgroundColor: 'rgba(31,27,77,0.55)',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  card: {
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    padding: spacing.xl,
    alignSelf: 'center',
    width: '100%',
    maxWidth: 400,
    ...shadow(3),
  },
  text: { ...type.body, textAlign: 'center' },
  spinner: { marginVertical: spacing.xl },
  buttons: { alignSelf: 'stretch', gap: spacing.sm, marginTop: spacing.xs },
  leave: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  leaveText: { fontFamily: fonts.bold, fontSize: 15, color: colors.inkSoft },
});
