# Hangul Quest

**Learn Korean. Connect letters. Unlock words.**

A puzzle game that teaches practical, survival Korean to international students living in South Korea. Players connect Korean letters (jamo) on a letter wheel to build syllable blocks, then whole words, and unlock each word's meaning, pronunciation, an example sentence and XP.

- Platform: Android first, iOS-ready (Expo + React Native + TypeScript)
- Expo SDK 58, React Native 0.88, Expo Router
- Progress is stored on the device (AsyncStorage). No account or backend yet.

## Run it

```bash
npm install
npx expo start          # then press "a" for an Android emulator, or scan the QR code with Expo Go
npx expo start --web    # play it in a browser
```

## Checks

```bash
npm run typecheck       # TypeScript
npx eslint src          # lint
npm test                # 24 unit tests: Hangul engine, puzzle engine, content, progress rules
npx expo export --platform android   # proves the Android bundle compiles
```

## How the game works

1. The player is shown a meaning ("Hello") and hears the word.
2. Each syllable block is built on a wheel of letters: its own letters plus two look-alike decoys (ㅓ for ㅏ, ㅋ for ㄱ...).
3. Letters must be connected in writing order (first consonant → vowel → bottom consonant). Tap them one by one, or swipe through them in one stroke. The centre of the wheel shows the block forming live: ㅎ → 하 → 한.
4. Wrong letters shake and count as mistakes; a hint highlights the next letter.
5. Finishing a word saves it to **My Words**, gives XP (+10, +5 more with no mistakes) and counts toward the daily quest.
6. Finishing a level's 3 words gives stars (based on perfect words), a first-clear bonus (+20 XP) and unlocks the next level.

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
    play/[levelId].tsx      the puzzle game, word reveal, level complete
    word/[wordId].tsx       word details (audio, example, how it's built)
  components/               Mascot (Gabi), Tile, LetterWheel, WordCard, Confetti, ui kit, icons
  data/content.ts           the vocabulary database: 57 hand-checked words, 9 units
  data/achievements.ts      12 achievements computed from progress
  lib/hangul.ts             Unicode Hangul composition / decomposition
  lib/puzzle.ts             puzzle engine (pure, tested)
  lib/progress.ts           XP, streak, daily quest, level results (pure, tested)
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
