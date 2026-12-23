/**
 * Rewarded ads: web version. Google's mobile ads only exist on phones, so
 * here there is never an ad and the player continues for free.
 * The phone version, with the same functions, is ads.native.ts.
 */

/**
 * earned: watched to the end. closed: left early, no reward.
 * unavailable: no ad could be shown (offline, none to show), which is never the player's fault.
 */
export type AdResult = 'earned' | 'closed' | 'unavailable';

export function prepareAds(): void {}

export async function showRewardedAd(): Promise<AdResult> {
  return 'unavailable';
}

/** Whether the law where the player lives requires a way to change their ad choices. */
export async function adChoicesRequired(): Promise<boolean> {
  return false;
}

export async function openAdChoices(): Promise<void> {}
