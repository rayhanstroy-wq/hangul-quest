# Rewarded ads (Google AdMob)

When a player runs out of hearts (or keyboard tries) they can watch an ad to carry on. `src/components/OutOfHearts.tsx` is the screen, `src/lib/ads.native.ts` talks to AdMob through `react-native-google-mobile-ads`.

## Rules the screen follows

[AdMob's rewarded ad policy](https://support.google.com/admob/answer/7313578) requires that the player chooses to watch, that the reward is stated first, and that saying no does not block the app. So:

- The ad only starts from the "Watch ad" button, with the reward stated right above it.
- "Start level over" is always there and free.
- If no ad can be shown, the player gets the reward anyway.

## Test ads and real ads

Every build shows Google's test ads, which earn nothing, until the real IDs are set:

1. `app.json`, plugin `react-native-google-mobile-ads`: replace `androidAppId` (Google's sample ID) with the AdMob app ID (`ca-app-pub-…~…`).
2. `eas.json`, `production` profile only: `"env": { "EXPO_PUBLIC_ADMOB_REWARDED_ANDROID": "ca-app-pub-…/…" }`, the rewarded ad unit ID.

Neither ID is a secret. Keep the `preview` profile without the variable: tapping real ads in your own app can get the AdMob account suspended.

Do both together. In AdMob, also create the European consent message (Privacy & messaging), because real ads are not requested without consent where it is required.

## Google Play

A version with ads needs, before it is uploaded: "Contains ads" set to yes, the advertising ID declaration, new Data safety answers, and the updated privacy policy.
