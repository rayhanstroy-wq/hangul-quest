# Rewarded ads (Google AdMob)

When a player runs out of hearts (or keyboard tries) they can watch an ad to carry on. `src/components/OutOfHearts.tsx` is the screen, `src/lib/ads.native.ts` talks to AdMob through `react-native-google-mobile-ads`.

## Rules the screen follows

[AdMob's rewarded ad policy](https://support.google.com/admob/answer/7313578) requires that the player chooses to watch, that the reward is stated first, and that saying no does not block the app. So:

- The ad only starts from the "Watch ad" button, with the reward stated right above it.
- "Start level over" is always there and free.
- If no ad can be shown, the player gets the reward anyway.

## Test ads and real ads

- `app.json` holds the AdMob app ID (Android). The iOS one is still Google's sample.
- `eas.json` sets the real rewarded ad unit for the `production` profile only. `preview` and local builds have no unit, so they show Google's test ads, which earn nothing. Keep it that way: tapping real ads in your own app can get the AdMob account suspended.

Neither ID is a secret.

Still to do in AdMob before a release with ads:

1. The owner completes the payment profile (AdMob does not review apps without it).
2. Create the European consent message (Privacy & messaging). It needs the public privacy policy link. Without it `canRequestAds` can stay false and production builds would show no ads.
3. Once the app is public on Google Play, link the store listing to the AdMob app to start Google's review.

## Google Play

A version with ads needs, before it is uploaded: "Contains ads" set to yes, the advertising ID declaration, new Data safety answers, and the updated privacy policy.
