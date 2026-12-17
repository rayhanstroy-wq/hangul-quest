/**
 * Hangul Quest learning content.
 *
 * Kept deliberately small and hand-checked: practical Korean for
 * international students living in South Korea.
 *
 * romanization: how the word SOUNDS, in Revised Romanization, split by
 *               syllable. Where Korean spelling and sound differ, soundNote
 *               explains why (e.g. 감사합니다 is said "gam-sa-ham-ni-da").
 */
import type { TileColor } from '@/theme';

export interface Word {
  id: string;
  korean: string;
  romanization: string;
  english: string;
  example: { ko: string; en: string };
  soundNote?: string;
  tip?: string;
}

export interface Level {
  id: string;
  unitId: string;
  number: number; // position inside the unit, from 1
  title: string;
  wordIds: string[];
}

export interface Unit {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  emoji: string;
  color: TileColor;
  levels: Level[];
}

const w = (
  id: string,
  korean: string,
  romanization: string,
  english: string,
  exKo: string,
  exEn: string,
  extra: Pick<Word, 'soundNote' | 'tip'> = {},
): Word => ({ id, korean, romanization, english, example: { ko: exKo, en: exEn }, ...extra });

export const WORDS: Word[] = [
  // 1. Hangul fundamentals
  w('ai', '아이', 'a-i', 'child', '아이가 웃어요.', 'The child is smiling.', {
    tip: 'ㅇ at the start of a block is silent. It just holds the place before a vowel.',
  }),
  w('uyu', '우유', 'u-yu', 'milk', '우유 하나 주세요.', 'One milk, please.'),
  w('oi', '오이', 'o-i', 'cucumber', '오이를 좋아해요.', 'I like cucumbers.'),
  w('hangeul', '한글', 'han-geul', 'Hangul (the Korean alphabet)', '한글은 재미있어요.', 'Hangul is fun.', {
    tip: 'A third letter at the bottom of a block is called batchim (받침).',
  }),
  w('sarang', '사랑', 'sa-rang', 'love', '사랑해요.', 'I love you.', {
    tip: 'ㅇ at the bottom of a block sounds like "ng".',
  }),
  w('mul', '물', 'mul', 'water', '물 좀 주세요.', 'Some water, please.'),
  w('nara', '나라', 'na-ra', 'country', '어느 나라에서 왔어요?', 'Which country are you from?'),
  w('gogi', '고기', 'go-gi', 'meat', '고기를 먹어요.', 'I eat meat.'),
  w('bab', '밥', 'bap', 'rice / a meal', '밥 먹었어요?', 'Have you eaten?', {
    tip: 'Koreans often ask "밥 먹었어요?" as a friendly way to say hi.',
    soundNote: 'ㅂ at the end of a block sounds like a soft "p".',
  }),

  // 2. Greetings and introductions
  w('annyeong', '안녕하세요', 'an-nyeong-ha-se-yo', 'Hello', '안녕하세요, 만나서 반가워요.', 'Hello, nice to meet you.'),
  w('gamsa', '감사합니다', 'gam-sa-ham-ni-da', 'Thank you', '도와주셔서 감사합니다.', 'Thank you for helping me.', {
    soundNote: 'ㅂ before ㄴ sounds like ㅁ, so 합니다 is said "ham-ni-da".',
  }),
  w('ne', '네', 'ne', 'Yes', '네, 알겠습니다.', 'Yes, I understand.'),
  w('joesong', '죄송합니다', 'joe-song-ham-ni-da', "I'm sorry", '늦어서 죄송합니다.', "I'm sorry I'm late.", {
    soundNote: 'ㅂ before ㄴ sounds like ㅁ, so 합니다 is said "ham-ni-da".',
  }),
  w('ireum', '이름', 'i-reum', 'name', '이름이 뭐예요?', "What's your name?"),
  w('haksaeng', '학생', 'hak-saeng', 'student', '저는 유학생이에요.', "I'm an international student.", {
    soundNote: 'After ㄱ, the ㅅ in 생 sounds tense, like "ss".',
  }),

  // 3. Food and restaurant ordering
  w('juseyo', '주세요', 'ju-se-yo', 'Please give me', '김치찌개 하나 주세요.', 'One kimchi stew, please.', {
    tip: 'Put 주세요 after almost anything to ask for it politely.',
  }),
  w('menyu', '메뉴', 'me-nyu', 'menu', '메뉴 좀 주세요.', 'Could I have the menu, please?'),
  w('masisseoyo', '맛있어요', 'ma-si-sseo-yo', "It's delicious", '이거 정말 맛있어요!', 'This is really delicious!', {
    soundNote: 'The ㅅ at the bottom of 맛 slides into the next block: "ma-si-sseo-yo".',
  }),
  w('gyesan', '계산', 'gye-san', 'paying the bill', '계산해 주세요.', 'The bill, please.'),
  w('pojang', '포장', 'po-jang', 'takeout (to go)', '포장해 주세요.', 'To go, please.'),
  w('maewoyo', '매워요', 'mae-wo-yo', "It's spicy", '너무 매워요.', "It's too spicy."),

  // 4. Shopping and convenience stores
  w('eolmayeyo', '얼마예요', 'eol-ma-ye-yo', 'How much is it?', '이거 얼마예요?', 'How much is this?'),
  w('bongtu', '봉투', 'bong-tu', 'bag (shopping bag)', '봉투 필요하세요?', 'Do you need a bag?', {
    tip: 'Stores charge a little for bags, so the cashier often asks this.',
  }),
  w('kadeu', '카드', 'ka-deu', 'card (payment)', '카드로 계산할게요.', "I'll pay by card."),
  w('yeongsujeung', '영수증', 'yeong-su-jeung', 'receipt', '영수증 드릴까요?', 'Would you like the receipt?'),
  w('pyeonuijeom', '편의점', 'pyeo-ni-jeom', 'convenience store', '편의점이 어디에 있어요?', 'Where is the convenience store?', {
    soundNote: 'The ㄴ slides into 의, and 의 here sounds like "i": "pyeo-ni-jeom".',
  }),
  w('hyeongeum', '현금', 'hyeon-geum', 'cash', '현금으로 할게요.', "I'll pay in cash."),

  // 5. Transportation
  w('beoseu', '버스', 'beo-seu', 'bus', '버스 정류장이 어디예요?', 'Where is the bus stop?'),
  w('jihacheol', '지하철', 'ji-ha-cheol', 'subway', '지하철로 학교에 가요.', 'I go to school by subway.'),
  w('taeksi', '택시', 'taek-si', 'taxi', '택시를 탈게요.', "I'll take a taxi."),
  w('yeok', '역', 'yeok', 'station', '다음 역에서 내려요.', 'I get off at the next station.'),
  w('naeryeoyo', '내려요', 'nae-ryeo-yo', "I'm getting off", '여기서 내려요.', "I'm getting off here."),
  w('gyotongkadeu', '교통카드', 'gyo-tong-ka-deu', 'transit card', '교통카드를 충전하고 싶어요.', 'I want to top up my transit card.'),

  // 6. University life
  w('sueop', '수업', 'su-eop', 'class', '수업이 몇 시에 시작해요?', 'What time does class start?'),
  w('gyosunim', '교수님', 'gyo-su-nim', 'professor', '교수님, 질문이 있어요.', 'Professor, I have a question.', {
    tip: '님 is a polite title. Always add it when you speak to a professor.',
  }),
  w('doseogwan', '도서관', 'do-seo-gwan', 'library', '도서관에서 공부해요.', 'I study at the library.'),
  w('siheom', '시험', 'si-heom', 'exam', '내일 시험이 있어요.', 'I have an exam tomorrow.'),
  w('gwaje', '과제', 'gwa-je', 'assignment', '과제는 언제까지예요?', 'When is the assignment due?'),
  w('gisuksa', '기숙사', 'gi-suk-sa', 'dormitory', '저는 기숙사에 살아요.', 'I live in the dorm.'),

  // 7. Part-time jobs
  w('areubaiteu', '아르바이트', 'a-reu-ba-i-teu', 'part-time job', '카페에서 아르바이트해요.', 'I work part-time at a cafe.', {
    tip: 'People often shorten it to 알바 (al-ba).',
  }),
  w('sigeup', '시급', 'si-geup', 'hourly wage', '시급이 얼마예요?', "What's the hourly wage?"),
  w('sajangnim', '사장님', 'sa-jang-nim', 'boss (shop owner)', '사장님, 내일 쉬어도 돼요?', 'Boss, may I take tomorrow off?'),
  w('chulgeun', '출근', 'chul-geun', 'going to work', '아홉 시에 출근해요.', 'I start work at nine.'),
  w('toegeun', '퇴근', 'toe-geun', 'leaving work', '몇 시에 퇴근해요?', 'What time do you finish work?'),
  w('sonnim', '손님', 'son-nim', 'customer', '오늘 손님이 많아요.', 'There are a lot of customers today.'),

  // 8. Healthcare and emergencies
  w('byeongwon', '병원', 'byeong-won', 'hospital / clinic', '병원에 가야 해요.', 'I need to go to the hospital.'),
  w('yakguk', '약국', 'yak-guk', 'pharmacy', '근처에 약국이 있어요?', 'Is there a pharmacy nearby?'),
  w('apayo', '아파요', 'a-pa-yo', 'It hurts / I feel sick', '머리가 아파요.', 'I have a headache.'),
  w('dowajuseyo', '도와주세요', 'do-wa-ju-se-yo', 'Please help me', '길을 잃었어요. 도와주세요.', "I'm lost. Please help me."),
  w('gamgi', '감기', 'gam-gi', 'a cold', '감기에 걸렸어요.', 'I caught a cold.'),
  w('eunggeupsil', '응급실', 'eung-geup-sil', 'emergency room', '응급실이 어디예요?', 'Where is the emergency room?', {
    tip: 'In an emergency in Korea, call 119 for an ambulance or fire, and 112 for the police.',
  }),

  // 9. Everyday conversations
  w('gwaenchanayo', '괜찮아요', 'gwaen-cha-na-yo', "It's okay / I'm fine", '괜찮아요, 걱정하지 마세요.', "It's okay, don't worry.", {
    soundNote: 'The ㅎ in ㄶ goes silent before a vowel: "gwaen-cha-na-yo".',
  }),
  w('mollayo', '몰라요', 'mol-la-yo', "I don't know", '잘 몰라요.', "I don't really know."),
  w('cheoncheonhi', '천천히', 'cheon-cheon-hi', 'slowly', '천천히 말해 주세요.', 'Please speak slowly.', {
    tip: 'One of the most useful phrases when people speak too fast!',
  }),
  w('chingu', '친구', 'chin-gu', 'friend', '한국 친구를 사귀고 싶어요.', 'I want to make Korean friends.'),
  w('eodiyeyo', '어디예요', 'eo-di-ye-yo', 'Where is it?', '화장실이 어디예요?', 'Where is the restroom?'),
  w('joayo', '좋아요', 'jo-a-yo', 'Good / I like it', '네, 좋아요!', 'Yes, sounds good!', {
    soundNote: 'ㅎ at the bottom of 좋 is silent before a vowel: "jo-a-yo".',
  }),
];

const lvl = (unitId: string, number: number, title: string, wordIds: string[]): Level => ({
  id: `${unitId}-${number}`,
  unitId,
  number,
  title,
  wordIds,
});

export const UNITS: Unit[] = [
  {
    id: 'hangul',
    number: 1,
    title: 'Hangul Basics',
    subtitle: 'Build your first blocks',
    emoji: '🔤',
    color: 'violet',
    levels: [
      lvl('hangul', 1, 'First vowels', ['ai', 'uyu', 'oi']),
      lvl('hangul', 2, 'Consonant + vowel', ['nara', 'gogi', 'bab']),
      lvl('hangul', 3, 'Bottom letters', ['hangeul', 'sarang', 'mul']),
    ],
  },
  {
    id: 'greetings',
    number: 2,
    title: 'Greetings',
    subtitle: 'Say hello and introduce yourself',
    emoji: '👋',
    color: 'coral',
    levels: [
      lvl('greetings', 1, 'Polite basics', ['ne', 'annyeong', 'gamsa']),
      lvl('greetings', 2, 'About me', ['ireum', 'haksaeng', 'joesong']),
    ],
  },
  {
    id: 'food',
    number: 3,
    title: 'Ordering Food',
    subtitle: 'Restaurants and cafes',
    emoji: '🍜',
    color: 'peach',
    levels: [
      lvl('food', 1, 'At the table', ['juseyo', 'menyu', 'masisseoyo']),
      lvl('food', 2, 'Paying up', ['gyesan', 'pojang', 'maewoyo']),
    ],
  },
  {
    id: 'shopping',
    number: 4,
    title: 'Shopping',
    subtitle: 'Convenience stores and markets',
    emoji: '🛒',
    color: 'mint',
    levels: [
      lvl('shopping', 1, 'At the counter', ['eolmayeyo', 'bongtu', 'kadeu']),
      lvl('shopping', 2, 'Store run', ['pyeonuijeom', 'hyeongeum', 'yeongsujeung']),
    ],
  },
  {
    id: 'transport',
    number: 5,
    title: 'Getting Around',
    subtitle: 'Buses, subways and taxis',
    emoji: '🚌',
    color: 'sky',
    levels: [
      lvl('transport', 1, 'Ways to travel', ['beoseu', 'taeksi', 'jihacheol']),
      lvl('transport', 2, 'On the move', ['yeok', 'naeryeoyo', 'gyotongkadeu']),
    ],
  },
  {
    id: 'university',
    number: 6,
    title: 'Campus Life',
    subtitle: 'Classes, exams and dorms',
    emoji: '🎓',
    color: 'violet',
    levels: [
      lvl('university', 1, 'On campus', ['sueop', 'gyosunim', 'doseogwan']),
      lvl('university', 2, 'Study time', ['siheom', 'gwaje', 'gisuksa']),
    ],
  },
  {
    id: 'work',
    number: 7,
    title: 'Part-time Jobs',
    subtitle: 'Talk with your boss and customers',
    emoji: '☕',
    color: 'sun',
    levels: [
      lvl('work', 1, 'Getting the job', ['sigeup', 'sajangnim', 'areubaiteu']),
      lvl('work', 2, 'On shift', ['chulgeun', 'toegeun', 'sonnim']),
    ],
  },
  {
    id: 'health',
    number: 8,
    title: 'Health & Help',
    subtitle: 'Clinics, pharmacies, emergencies',
    emoji: '🏥',
    color: 'coral',
    levels: [
      lvl('health', 1, 'Feeling sick', ['apayo', 'yakguk', 'byeongwon']),
      lvl('health', 2, 'Getting help', ['gamgi', 'dowajuseyo', 'eunggeupsil']),
    ],
  },
  {
    id: 'everyday',
    number: 9,
    title: 'Everyday Talk',
    subtitle: 'Small talk that keeps you going',
    emoji: '💬',
    color: 'mint',
    levels: [
      lvl('everyday', 1, 'Survival phrases', ['mollayo', 'cheoncheonhi', 'gwaenchanayo']),
      lvl('everyday', 2, 'Making friends', ['chingu', 'joayo', 'eodiyeyo']),
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Lookups                                                              */
/* ------------------------------------------------------------------ */

const WORD_MAP = new Map(WORDS.map((x) => [x.id, x]));

export const ALL_LEVELS: Level[] = UNITS.flatMap((u) => u.levels);

export function getWord(id: string): Word | undefined {
  return WORD_MAP.get(id);
}

export function getLevel(id: string): Level | undefined {
  return ALL_LEVELS.find((l) => l.id === id);
}

export function getUnit(id: string): Unit | undefined {
  return UNITS.find((u) => u.id === id);
}

export function unitOfWord(wordId: string): Unit | undefined {
  return UNITS.find((u) => u.levels.some((l) => l.wordIds.includes(wordId)));
}

/** A level is playable when it's the first one or the one before it is done. */
export function isLevelUnlocked(levelId: string, completed: Record<string, unknown>): boolean {
  const index = ALL_LEVELS.findIndex((l) => l.id === levelId);
  if (index <= 0) return index === 0;
  return Boolean(completed[ALL_LEVELS[index - 1].id]);
}

/** The first level the player hasn't finished yet (or the last level). */
export function nextLevel(completed: Record<string, unknown>): Level {
  return ALL_LEVELS.find((l) => !completed[l.id]) ?? ALL_LEVELS[ALL_LEVELS.length - 1];
}
