/**
 * Rewarded ads (Google AdMob): phone version.
 *
 * Google's test ads are shown unless the build sets the real ad unit in
 * EXPO_PUBLIC_ADMOB_REWARDED_ANDROID. See docs/ads.md.
 */
import { Platform } from 'react-native';
import type { RewardedAd } from 'react-native-google-mobile-ads';
import type { AdResult } from './ads';

export type { AdResult };

const LIVE_UNIT = Platform.OS === 'android' ? process.env.EXPO_PUBLIC_ADMOB_REWARDED_ANDROID : undefined;
const LOAD_TIMEOUT_MS = 10_000;
/** Google drops a loaded ad after an hour; replace it a little earlier. */
const MAX_AGE_MS = 55 * 60_000;

// Loaded on demand: Expo Go does not contain the ads module, and the game must still open there.
const sdk = () => import('react-native-google-mobile-ads');

let starting: Promise<boolean> | null = null;
let loading: Promise<RewardedAd | null> | null = null;
let loadedAt = 0;

/** Asks for ad consent where the law requires it, then starts the ads SDK. False means no ads. */
async function start(): Promise<boolean> {
  try {
    const { default: mobileAds, AdsConsent, MaxAdContentRating } = await sdk();
    // Fails offline; the last known answer below still counts.
    await AdsConsent.gatherConsent().catch(() => {});
    const { canRequestAds } = await AdsConsent.getConsentInfo();
    // Google's sample app has no consent form of its own, so test ads do not wait for one.
    if (!canRequestAds && LIVE_UNIT) return false;
    await mobileAds().setRequestConfiguration({ maxAdContentRating: MaxAdContentRating.PG });
    await mobileAds().initialize();
    return true;
  } catch {
    return false;
  }
}

async function load(): Promise<RewardedAd | null> {
  starting ??= start();
  if (!(await starting)) {
    starting = null; // try again next time, e.g. once back online
    return null;
  }
  const { AdEventType, RewardedAd, RewardedAdEventType, TestIds } = await sdk();
  const ad = RewardedAd.createForAdRequest(LIVE_UNIT || TestIds.REWARDED);
  return new Promise((resolve) => {
    const offs: (() => void)[] = [];
    const done = (result: RewardedAd | null) => {
      offs.forEach((off) => off());
      if (result) loadedAt = Date.now();
      resolve(result);
    };
    offs.push(ad.addAdEventListener(RewardedAdEventType.LOADED, () => done(ad)));
    offs.push(ad.addAdEventListener(AdEventType.ERROR, () => done(null)));
    ad.load();
  });
}

/** Loads the next ad in the background, unless one is already loaded or on its way. */
function nextAd(): Promise<RewardedAd | null> {
  if (loadedAt && Date.now() - loadedAt > MAX_AGE_MS) {
    loading = null;
    loadedAt = 0;
  }
  loading ??= load()
    .catch(() => null)
    .then((ad) => {
      if (!ad) loading = null;
      return ad;
    });
  return loading;
}

export function prepareAds(): void {
  void nextAd();
}

export async function showRewardedAd(): Promise<AdResult> {
  const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), LOAD_TIMEOUT_MS));
  const ad = await Promise.race([nextAd(), timeout]);
  if (!ad) return 'unavailable';

  // An ad can only be shown once.
  loading = null;
  loadedAt = 0;
  const { AdEventType, RewardedAdEventType } = await sdk();
  const result = await new Promise<AdResult>((resolve) => {
    let earned = false;
    const offs: (() => void)[] = [];
    const done = (r: AdResult) => {
      offs.forEach((off) => off());
      resolve(r);
    };
    offs.push(ad.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => (earned = true)));
    offs.push(ad.addAdEventListener(AdEventType.CLOSED, () => done(earned ? 'earned' : 'closed')));
    offs.push(ad.addAdEventListener(AdEventType.ERROR, () => done(earned ? 'earned' : 'unavailable')));
    ad.show().catch(() => done(earned ? 'earned' : 'unavailable'));
  });
  prepareAds();
  return result;
}

export async function adChoicesRequired(): Promise<boolean> {
  try {
    const { AdsConsent, AdsConsentPrivacyOptionsRequirementStatus } = await sdk();
    const info = await AdsConsent.getConsentInfo();
    return info.privacyOptionsRequirementStatus === AdsConsentPrivacyOptionsRequirementStatus.REQUIRED;
  } catch {
    return false;
  }
}

export async function openAdChoices(): Promise<void> {
  const { AdsConsent } = await sdk();
  await AdsConsent.showPrivacyOptionsForm();
}
