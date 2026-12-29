# Hangul Quest

**Learn Korean. Connect letters. Unlock words.**

A puzzle game that teaches practical, survival Korean to international students living in South Korea. Players connect Korean letters (jamo) on a letter wheel to build syllable blocks, then whole words, and unlock each word's meaning, pronunciation, an example sentence and XP.

- Platform: Android first, iOS-ready (Expo + React Native + TypeScript)
- Expo SDK 58, React Native 0.88, Expo Router
- The profile (name, goal, XP, streak, levels, words, settings) is stored on the device (AsyncStorage), with a backup copy in case the main one is damaged. No account or backend yet.

## Run it

```bash
npm install
npx expo start          # then press "a" for an Android emulator, or scan the QR code with Expo Go (no ads there)
npx expo start --web    # play it in a browser
```

## Checks

```bash
npm run typecheck       # TypeScript
npx eslint src          # lint
npm test                # 33 unit tests: Hangul, puzzle, swipe wheel, keyboard, content, progress rules
npx expo export --platform android   # proves the Android bundle compiles
```

## How the game works

Before each level the player picks one of three ways to play (the last choice is remembered):

1. **Swipe Wheel**: the word's syllable blocks (plus a decoy or two) sit in a circle. Swipe through them in order in one stroke (or tap them) to spell the word: 한 → 글. One-syllable words use their letters instead (ㅁ → ㅜ → ㄹ). A wrong word shakes and resets. Hint, Mix and Clear buttons help.
2. **Letter Blocks**: each syllable is built from its letters on a grid of tiles with two look-alike decoys (ㅓ for ㅏ, ㅋ for ㄱ...), in writing order: first consonant → vowel → bottom consonant. Tap or swipe; the block forms live: ㅎ → 하 → 한.
3. **Hangul Keyboard**: a full, colourful Korean keyboard (standard 2-set layout, ⇧ for double consonants). Letters join into blocks as you type, exactly like a phone keyboard (ㄱ ㅗ ㅏ → 과). Press Check; blocks in the right place turn green.

Hearts: in Swipe Wheel and Letter Blocks each level starts with 3 hearts and a wrong answer costs one. In Hangul Keyboard the six tries play that role. When they run out, the player can watch a rewarded ad to carry on (3 new hearts, or 3 more tries), start the level over for free, or leave. If no ad can be shown, carrying on is free. See [docs/ads.md](docs/ads.md).

In every mode: wrong answers count as mistakes, a hint shows the next step, finishing a word saves it to **My Words** and gives XP (+10, +5 more with no mistakes or hints), and finishing a level's 3 words gives stars, a first-clear bonus (+20 XP) and unlocks the next level.

## Project layout

```
src/
  app/                      screens (Expo Router: every file is a route)
    _layout.tsx             root stack, fonts, splash, progress provider
    index.tsx               sends new players to onboarding, others home
    onboarding.tsx          welcome, how it works, Hangul blocks, goal + name
    (tabs)/home.tsx         greeting, streak, XP, daily quest, continue learning
    (tabs)/map.tsx          quest map: 9 units, 19 levels, locked/current/done
    (tabs)/vocabulary.tsx   saved words with search and unit filters
    (tabs)/profile.tsx      stats, achievements, settings, reset
    play/[levelId].tsx      mode picker, the game, word reveal, level complete
    word/[wordId].tsx       word details (audio, example, how it's built)
  components/               Mascot (Gabi), Tile, TileBoard (circle/grid + swipe), WordCard, Confetti, ui kit, icons
  components/modes/         WheelMode, BlocksMode, KeyboardMode
  data/content.ts           the vocabulary database: 57 hand-checked words, 9 units
  data/achievements.ts      12 achievements computed from progress
  lib/hangul.ts             Unicode Hangul composition / decomposition
  lib/puzzle.ts             letter-blocks engine (pure, tested)
  lib/connect.ts            swipe-wheel engine (pure, tested)
  lib/hearts.ts             hearts per level (pure, tested)
  lib/ads.native.ts         rewarded ads on phones (AdMob); ads.ts is the web version without ads
  lib/ime.ts                Korean keyboard engine: letters -> blocks (pure, tested)
  lib/progress.ts           XP, streak, daily quest, level results (pure, tested)
  lib/storage.ts            loads/saves the profile, with a backup copy (tested)
  lib/feedback.ts           haptics and Korean text-to-speech
  state/ProgressContext.tsx loads/saves progress on the device
  theme/index.ts            colours, spacing, type, shadows
```

## Pronunciation audio

Audio uses the phone's built-in Korean text-to-speech voice (`expo-speech`): free, offline, and no audio files to license. Most Android phones ship a Korean voice in Google's speech services. Recorded native-speaker audio can replace it later without changing the screens.

## Content

All 57 words are practical for life in Korea (greetings, restaurants, convenience stores, transport, campus, part-time jobs, healthcare, everyday talk). Romanization shows how a word **sounds** (Revised Romanization, split by syllable), and `soundNote` explains spelling vs. sound changes (e.g. 감사합니다 → gam-sa-ham-ni-da). A native Korean reviewer should check the content before a public launch.

## Roadmap

| Phase | Status |
| --- | --- |
| 1. Foundation: project, design system, navigation | Done |
| 2. Core: home, quest map, puzzle engine, word building, validation, level complete | Done |
| 3. Learning system: vocabulary database, pronunciation, audio, saved words, **review mode** | Mostly done; review quiz mode is next |
| 4. Gamification: XP, streaks, daily quests, achievements, local persistence | Mostly done; achievement pop-ups and streak reminders next |
| 5. Polish and testing: real Android device test, screen sizes, performance, Play Store prep | Not started |

### Known gaps

- Not yet run on a physical Android phone or emulator (built and tested in a phone-sized browser; the Android bundle compiles).
- No review/quiz mode for saved words yet.
- No notifications for streak reminders yet.
- App icon and splash still use Expo placeholders.
