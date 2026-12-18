/**
 * The Hangul Quest word list: about 470 common, practical words for
 * international students living in South Korea, grouped by topic.
 *
 * One word per line:
 *
 *   korean | romanization | English | example (Korean) | example (English) | notes
 *
 * - korean may end in #id to keep an older, fixed id (saved words use it).
 *   Otherwise the id comes from the romanization.
 * - romanization: how the word SOUNDS, split by syllable (one part per block).
 * - notes (optional): "tip: ..." and/or "sound: ...", separated by " ;; ".
 *
 * Words inside a topic are in teaching order: easier first.
 */

export const WORD_LISTS: Record<string, string> = {
  hangul: `
아이#ai | a-i | child | 아이가 웃어요. | The child is smiling. | tip: ㅇ at the start of a block is silent. It just holds the place before a vowel.
우유#uyu | u-yu | milk | 우유 하나 주세요. | One milk, please.
오이#oi | o-i | cucumber | 오이를 좋아해요. | I like cucumbers.
여우 | yeo-u | fox | 여우가 귀여워요. | The fox is cute.
나무 | na-mu | tree | 나무가 커요. | The tree is big.
나라#nara | na-ra | country | 어느 나라에서 왔어요? | Which country are you from?
고기#gogi | go-gi | meat | 고기를 먹어요. | I eat meat.
가구 | ga-gu | furniture | 가구를 샀어요. | I bought furniture.
바다 | ba-da | sea | 바다에 가고 싶어요. | I want to go to the sea.
모자 | mo-ja | hat | 모자를 써요. | I'm wearing a hat.
바지 | ba-ji | pants | 바지가 길어요. | The pants are long.
치마 | chi-ma | skirt | 치마가 예뻐요. | The skirt is pretty.
머리 | meo-ri | head / hair | 머리가 아파요. | My head hurts.
누나 | nu-na | older sister (said by a guy) | 누나가 한 명 있어요. | I have one older sister.
오빠 | o-ppa | older brother (said by a girl) | 오빠는 대학생이에요. | My older brother is a college student. | tip: ㅃ is a "double" letter: say it tense and sharp, with no puff of air.
기차 | gi-cha | train | 기차를 타요. | I take the train.
비 | bi | rain | 비가 와요. | It's raining.
차 | cha | car / tea | 차가 많아요. | There are a lot of cars.
코 | ko | nose | 코가 막혔어요. | My nose is blocked.
귀 | gwi | ear | 귀가 아파요. | My ear hurts.
포도 | po-do | grapes | 포도를 좋아해요. | I like grapes.
토마토 | to-ma-to | tomato | 토마토 주스 주세요. | Tomato juice, please.
커피 | keo-pi | coffee | 커피 한 잔 주세요. | One coffee, please.
어머니 | eo-meo-ni | mother | 어머니가 보고 싶어요. | I miss my mother.
아버지 | a-beo-ji | father | 아버지는 회사원이에요. | My father is an office worker.
밥#bab | bap | rice / a meal | 밥 먹었어요? | Have you eaten? | tip: Koreans often ask "밥 먹었어요?" as a friendly way to say hi. ;; sound: ㅂ at the end of a block sounds like a soft "p".
물#mul | mul | water | 물 좀 주세요. | Some water, please.
한글#hangeul | han-geul | Hangul (the Korean alphabet) | 한글은 재미있어요. | Hangul is fun. | tip: A third letter at the bottom of a block is called batchim (받침).
사랑#sarang | sa-rang | love | 사랑해요. | I love you. | tip: ㅇ at the bottom of a block sounds like "ng".
김치 | gim-chi | kimchi | 김치가 맛있어요. | The kimchi is tasty.
라면 | ra-myeon | ramyeon (instant noodles) | 라면 먹을래요? | Want to eat some ramyeon?
가방 | ga-bang | bag | 가방이 무거워요. | The bag is heavy.
문 | mun | door | 문 좀 닫아 주세요. | Please close the door.
집 | jip | house / home | 집에 가요. | I'm going home.
눈 | nun | eye / snow | 눈이 와요. | It's snowing.
산 | san | mountain | 산에 가요. | I'm going to the mountains.
책 | chaek | book | 책을 읽어요. | I'm reading a book.
돈 | don | money | 돈이 없어요. | I have no money.
꽃 | kkot | flower | 꽃이 예뻐요. | The flowers are pretty. | sound: ㅊ at the bottom of a block sounds like a cut-off "t".
`,

  greetings: `
네#ne | ne | Yes | 네, 알겠습니다. | Yes, I understand.
아니요 | a-ni-yo | No | 아니요, 괜찮아요. | No, I'm okay.
안녕하세요#annyeong | an-nyeong-ha-se-yo | Hello | 안녕하세요, 만나서 반가워요. | Hello, nice to meet you.
감사합니다#gamsa | gam-sa-ham-ni-da | Thank you | 도와주셔서 감사합니다. | Thank you for helping me. | sound: ㅂ before ㄴ sounds like ㅁ, so 합니다 is said "ham-ni-da".
고마워요 | go-ma-wo-yo | Thanks (friendly) | 정말 고마워요. | Thank you so much.
죄송합니다#joesong | joe-song-ham-ni-da | I'm sorry | 늦어서 죄송합니다. | I'm sorry I'm late. | sound: ㅂ before ㄴ sounds like ㅁ, so 합니다 is said "ham-ni-da".
미안해요 | mi-an-hae-yo | Sorry (friendly) | 기다리게 해서 미안해요. | Sorry to keep you waiting.
반가워요 | ban-ga-wo-yo | Nice to meet you | 만나서 반가워요. | Nice to meet you.
이름#ireum | i-reum | name | 이름이 뭐예요? | What's your name?
저 | jeo | I / me (polite) | 저는 학생이에요. | I am a student.
학생#haksaeng | hak-saeng | student | 저는 유학생이에요. | I'm an international student. | sound: After ㄱ, the ㅅ in 생 sounds tense, like "ss".
유학생 | yu-hak-saeng | international student | 유학생이 많아요. | There are many international students.
씨 | ssi | Mr. / Ms. (after a name) | 민수 씨, 안녕하세요. | Hi, Minsu. | tip: Add 씨 after a name to be polite. Never use it about yourself.
누구 | nu-gu | who | 누구세요? | Who is it?
한국 | han-guk | Korea | 한국에 살아요. | I live in Korea.
한국어 | han-gu-geo | Korean (language) | 한국어를 배워요. | I'm learning Korean. | sound: The ㄱ at the bottom of 국 slides into 어: "han-gu-geo".
영어 | yeong-eo | English (language) | 영어 할 줄 알아요? | Can you speak English?
미국 | mi-guk | the USA | 미국에서 왔어요. | I'm from the US.
외국인 | oe-gu-gin | foreigner | 저는 외국인이에요. | I'm a foreigner.
국적 | guk-jeok | nationality | 국적이 어디예요? | What's your nationality?
고향 | go-hyang | hometown | 고향이 어디예요? | Where is your hometown?
나이 | na-i | age | 나이가 어떻게 되세요? | May I ask how old you are? | tip: Koreans often ask your age early on. It decides how polite to be.
취미 | chwi-mi | hobby | 취미가 뭐예요? | What's your hobby?
생일 | saeng-il | birthday | 생일이 언제예요? | When is your birthday?
축하해요 | chu-ka-hae-yo | Congratulations | 생일 축하해요! | Happy birthday! | sound: ㄱ + ㅎ blend into a strong ㅋ: "chu-ka-hae-yo".
환영합니다 | hwa-nyeong-ham-ni-da | Welcome | 한국에 오신 걸 환영합니다. | Welcome to Korea.
여보세요 | yeo-bo-se-yo | Hello? (on the phone) | 여보세요, 누구세요? | Hello, who's calling?
전화번호 | jeon-hwa-beon-ho | phone number | 전화번호가 뭐예요? | What's your phone number?
연락처 | yeol-lak-cheo | contact details | 연락처 좀 알려 주세요. | Could you give me your contact details? | sound: ㄴ next to ㄹ turns into ㄹ: "yeol-lak".
실례합니다 | sil-lye-ham-ni-da | Excuse me | 실례합니다, 질문이 있어요. | Excuse me, I have a question.
수고하세요 | su-go-ha-se-yo | Have a good one (leaving a shop) | 감사합니다. 수고하세요! | Thank you. Have a good one! | tip: Say this to staff as you leave a shop or office.
`,

  numbers: `
하나 | ha-na | one | 하나 주세요. | One, please. | tip: Korean has two number systems. 하나, 둘, 셋 are for counting things and hours.
둘 | dul | two | 둘이서 왔어요. | The two of us came.
셋 | set | three | 셋, 넷, 다섯! | Three, four, five!
넷 | net | four | 넷이서 여행 가요. | The four of us are going on a trip.
다섯 | da-seot | five | 다섯 시에 만나요. | Let's meet at five.
여섯 | yeo-seot | six | 여섯 시에 일어나요. | I get up at six.
일곱 | il-gop | seven | 일곱 시에 아침을 먹어요. | I eat breakfast at seven.
여덟 | yeo-deol | eight | 여덟 시에 학교에 가요. | I go to school at eight. | sound: ㄼ at the end sounds like just ㄹ: "yeo-deol".
아홉 | a-hop | nine | 아홉 시에 출근해요. | I start work at nine.
열 | yeol | ten | 열 개 주세요. | Ten of them, please.
백 | baek | hundred | 백 원이에요. | It's 100 won.
천 | cheon | thousand | 천 원이에요. | It's 1,000 won.
만 | man | ten thousand | 만 원이에요. | It's 10,000 won. | tip: Prices count in 만 (10,000), so 50,000 won is 오만 원.
원 | won | won (Korean money) | 오천 원이에요. | It's 5,000 won.
개 | gae | (counter for things) | 사과 세 개 주세요. | Three apples, please.
명 | myeong | (counter for people) | 두 명이에요. | There are two of us.
번 | beon | number / times | 몇 번 버스예요? | Which bus number is it?
시간 | si-gan | time / hour | 시간이 없어요. | I don't have time.
분 | bun | minute | 오 분만 기다려 주세요. | Please wait just five minutes.
지금 | ji-geum | now | 지금 몇 시예요? | What time is it now?
오늘 | o-neul | today | 오늘 날씨가 좋아요. | The weather is nice today.
내일 | nae-il | tomorrow | 내일 만나요. | See you tomorrow.
어제 | eo-je | yesterday | 어제 뭐 했어요? | What did you do yesterday?
아침 | a-chim | morning / breakfast | 아침 먹었어요? | Did you have breakfast?
점심 | jeom-sim | lunch / midday | 점심 같이 먹어요. | Let's have lunch together.
저녁 | jeo-nyeok | evening / dinner | 저녁에 시간 있어요? | Are you free this evening?
주말 | ju-mal | weekend | 주말에 뭐 해요? | What are you doing this weekend?
매일 | mae-il | every day | 매일 한국어를 공부해요. | I study Korean every day.
나중에 | na-jung-e | later | 나중에 연락할게요. | I'll contact you later.
날짜 | nal-jja | date | 오늘 날짜가 뭐예요? | What's today's date?
월요일 | wo-ryo-il | Monday | 월요일에 수업이 있어요. | I have class on Monday.
화요일 | hwa-yo-il | Tuesday | 화요일에 시험이 있어요. | I have an exam on Tuesday.
수요일 | su-yo-il | Wednesday | 수요일에 만나요. | Let's meet on Wednesday.
목요일 | mo-gyo-il | Thursday | 목요일에 아르바이트해요. | I work part-time on Thursday.
금요일 | geu-myo-il | Friday | 금요일 저녁에 만나요. | Let's meet Friday evening.
토요일 | to-yo-il | Saturday | 토요일에 쉬어요. | I rest on Saturday.
일요일 | i-ryo-il | Sunday | 일요일에는 집에 있어요. | I stay home on Sundays.
작년 | jang-nyeon | last year | 작년에 한국에 왔어요. | I came to Korea last year. | sound: ㄱ before ㄴ turns into ㅇ: "jang-nyeon".
내년 | nae-nyeon | next year | 내년에 졸업해요. | I graduate next year.
`,

  food: `
주세요#juseyo | ju-se-yo | Please give me | 김치찌개 하나 주세요. | One kimchi stew, please. | tip: Put 주세요 after almost anything to ask for it politely.
여기요 | yeo-gi-yo | Excuse me! (calling staff) | 여기요, 물 좀 주세요. | Excuse me, some water please. | tip: In Korean restaurants you call the staff over. Raise your hand and say 여기요!
메뉴#menyu | me-nyu | menu | 메뉴 좀 주세요. | Could I have the menu, please?
주문 | ju-mun | order | 주문할게요. | I'd like to order.
예약 | ye-yak | reservation | 일곱 시에 예약했어요. | I have a reservation at seven.
식당 | sik-dang | restaurant | 이 근처에 식당이 있어요? | Is there a restaurant near here?
카페 | ka-pe | cafe | 카페에서 공부해요. | I study at a cafe.
아메리카노 | a-me-ri-ka-no | americano | 아이스 아메리카노 주세요. | An iced americano, please.
라떼 | ra-tte | latte | 라떼 한 잔 주세요. | One latte, please.
아이스 | a-i-seu | iced | 아이스로 주세요. | Iced, please.
빵 | ppang | bread | 빵을 샀어요. | I bought some bread.
비빔밥 | bi-bim-bap | bibimbap (mixed rice) | 비빔밥 하나 주세요. | One bibimbap, please.
불고기 | bul-go-gi | bulgogi (marinated beef) | 불고기를 좋아해요. | I like bulgogi.
김밥 | gim-bap | gimbap (seaweed rice roll) | 김밥 한 줄 주세요. | One roll of gimbap, please.
떡볶이 | tteok-bo-kki | tteokbokki (spicy rice cakes) | 떡볶이가 너무 매워요. | The tteokbokki is too spicy.
냉면 | naeng-myeon | cold noodles | 여름에는 냉면이 좋아요. | Cold noodles are great in summer.
삼겹살 | sam-gyeop-sal | grilled pork belly | 삼겹살 먹으러 가요. | Let's go eat pork belly.
치킨 | chi-kin | fried chicken | 치킨 시켜 먹을까요? | Shall we order fried chicken?
반찬 | ban-chan | side dishes | 반찬 더 주세요. | More side dishes, please. | tip: Side dishes are free, and refills usually are too.
계란 | gye-ran | egg | 계란 하나 추가해 주세요. | Please add an egg.
닭고기 | dak-go-gi | chicken (meat) | 닭고기를 좋아해요. | I like chicken. | sound: ㄺ before ㄱ sounds like just ㄱ: "dak".
돼지고기 | dwae-ji-go-gi | pork | 돼지고기는 안 먹어요. | I don't eat pork.
소고기 | so-go-gi | beef | 소고기가 비싸요. | Beef is expensive.
야채 | ya-chae | vegetables | 야채를 많이 드세요. | Eat lots of vegetables.
과일 | gwa-il | fruit | 과일을 많이 먹어요. | I eat a lot of fruit.
사과 | sa-gwa | apple / apology | 사과 하나 주세요. | One apple, please.
바나나 | ba-na-na | banana | 바나나 우유를 좋아해요. | I like banana milk.
맥주 | maek-ju | beer | 맥주 한 잔 주세요. | One beer, please.
소주 | so-ju | soju | 소주 한 병 주세요. | One bottle of soju, please.
숟가락 | sut-ga-rak | spoon | 숟가락 하나 더 주세요. | One more spoon, please.
젓가락 | jeot-ga-rak | chopsticks | 젓가락 좀 주세요. | Chopsticks, please.
그릇 | geu-reut | bowl | 그릇이 뜨거워요. | The bowl is hot.
빨대 | ppal-dae | straw | 빨대 주세요. | A straw, please.
냅킨 | naep-kin | napkin | 냅킨 좀 주세요. | Some napkins, please.
맛있어요#masisseoyo | ma-si-sseo-yo | It's delicious | 이거 정말 맛있어요! | This is really delicious! | sound: The ㅅ at the bottom of 맛 slides into the next block: "ma-si-sseo-yo".
맛없어요 | ma-deop-seo-yo | It doesn't taste good | 이건 좀 맛없어요. | This one isn't very tasty. | sound: ㅅ at the bottom of 맛 sounds like ㄷ before 없: "ma-deop".
매워요#maewoyo | mae-wo-yo | It's spicy | 너무 매워요. | It's too spicy.
배고파요 | bae-go-pa-yo | I'm hungry | 너무 배고파요. | I'm so hungry.
배불러요 | bae-bul-leo-yo | I'm full | 배불러요. 그만 먹을게요. | I'm full. I'll stop eating.
알레르기 | al-le-reu-gi | allergy | 땅콩 알레르기가 있어요. | I have a peanut allergy.
채식주의자 | chae-sik-ju-i-ja | vegetarian | 저는 채식주의자예요. | I'm a vegetarian. | sound: 의 in the middle of a word is usually said "i".
리필 | ri-pil | refill | 리필 돼요? | Can I get a refill?
배달 | bae-dal | delivery | 배달 시켜 먹어요. | Let's order delivery.
계산#gyesan | gye-san | paying the bill | 계산해 주세요. | The bill, please.
포장#pojang | po-jang | takeout (to go) | 포장해 주세요. | To go, please.
`,

  shopping: `
이거 | i-geo | this (one) | 이거 주세요. | This one, please.
저거 | jeo-geo | that (one over there) | 저거 얼마예요? | How much is that one?
얼마예요#eolmayeyo | eol-ma-ye-yo | How much is it? | 이거 얼마예요? | How much is this?
가격 | ga-gyeok | price | 가격이 얼마예요? | What's the price?
비싸요 | bi-ssa-yo | It's expensive | 너무 비싸요. | It's too expensive.
싸요 | ssa-yo | It's cheap | 여기는 정말 싸요. | It's really cheap here.
깎아주세요 | kka-kka-ju-se-yo | Please give me a discount | 조금만 깎아주세요. | Could you knock a little off? | tip: Haggling is okay at traditional markets, not in chain stores.
할인 | ha-rin | discount | 학생 할인 돼요? | Is there a student discount?
세일 | se-il | sale | 지금 세일 중이에요. | It's on sale now.
가게 | ga-ge | shop / store | 가게가 몇 시에 열어요? | What time does the shop open?
마트 | ma-teu | supermarket | 마트에서 장을 봐요. | I do my grocery shopping at the supermarket.
시장 | si-jang | market | 시장은 싸고 재미있어요. | The market is cheap and fun.
편의점#pyeonuijeom | pyeo-ni-jeom | convenience store | 편의점이 어디에 있어요? | Where is the convenience store? | sound: The ㄴ slides into 의, and 의 here sounds like "i": "pyeo-ni-jeom".
계산대 | gye-san-dae | checkout counter | 계산대는 저쪽이에요. | The checkout is over there.
카드#kadeu | ka-deu | card (payment) | 카드로 계산할게요. | I'll pay by card.
현금#hyeongeum | hyeon-geum | cash | 현금으로 할게요. | I'll pay in cash.
영수증#yeongsujeung | yeong-su-jeung | receipt | 영수증 드릴까요? | Would you like the receipt?
봉투#bongtu | bong-tu | bag (shopping bag) | 봉투 필요하세요? | Do you need a bag? | tip: Stores charge a little for bags, so the cashier often asks this.
비닐봉지 | bi-nil-bong-ji | plastic bag | 비닐봉지 하나 주세요. | One plastic bag, please.
포인트 | po-in-teu | reward points | 포인트 적립해 드릴까요? | Shall I add points to your card?
적립 | jeong-nip | collecting points | 적립해 주세요. | Please add the points. | sound: ㄱ before ㄹ makes both change: 적립 is said "jeong-nip".
옷 | ot | clothes | 옷을 사러 가요. | I'm going to buy clothes.
신발 | sin-bal | shoes | 신발이 작아요. | The shoes are too small.
티셔츠 | ti-syeo-cheu | T-shirt | 티셔츠를 하나 샀어요. | I bought a T-shirt.
사이즈 | sa-i-jeu | size | 다른 사이즈 있어요? | Do you have another size?
탈의실 | ta-ri-sil | fitting room | 탈의실이 어디예요? | Where is the fitting room? | sound: 의 after a consonant is said "i": "ta-ri-sil".
환불 | hwan-bul | refund | 환불해 주세요. | I'd like a refund.
교환 | gyo-hwan | exchange | 교환할 수 있어요? | Can I exchange it?
선물 | seon-mul | gift | 친구 선물을 샀어요. | I bought a gift for a friend.
화장품 | hwa-jang-pum | cosmetics | 화장품 가게에 가요. | I'm going to the cosmetics store.
우산 | u-san | umbrella | 우산 하나 주세요. | One umbrella, please.
휴지 | hyu-ji | tissues / toilet paper | 휴지가 어디에 있어요? | Where are the tissues?
칫솔 | chit-sol | toothbrush | 칫솔을 사야 해요. | I need to buy a toothbrush.
치약 | chi-yak | toothpaste | 치약이 다 떨어졌어요. | We're out of toothpaste.
충전기 | chung-jeon-gi | charger | 충전기 있어요? | Do you have a charger?
택배 | taek-bae | parcel delivery | 택배가 왔어요. | A package has arrived.
배송 | bae-song | shipping | 배송은 언제 와요? | When will it be delivered?
주소 | ju-so | address | 주소를 알려 주세요. | Please tell me the address.
온라인 | ol-la-in | online | 온라인으로 샀어요. | I bought it online. | sound: ㄴ next to ㄹ turns into ㄹ: "ol-la-in".
`,

  transport: `
버스#beoseu | beo-seu | bus | 버스 정류장이 어디예요? | Where is the bus stop?
택시#taeksi | taek-si | taxi | 택시를 탈게요. | I'll take a taxi.
지하철#jihacheol | ji-ha-cheol | subway | 지하철로 학교에 가요. | I go to school by subway.
역#yeok | yeok | station | 다음 역에서 내려요. | I get off at the next station.
표 | pyo | ticket | 표 두 장 주세요. | Two tickets, please.
길 | gil | road / way | 길을 잃었어요. | I'm lost.
지도 | ji-do | map | 지도 앱을 봐요. | I check the map app.
여기 | yeo-gi | here | 여기서 내려요. | I'm getting off here.
거기 | geo-gi | there | 거기까지 얼마나 걸려요? | How long does it take to get there?
왼쪽 | oen-jjok | left | 왼쪽으로 가세요. | Go left.
오른쪽 | o-reun-jjok | right | 오른쪽으로 도세요. | Turn right.
직진 | jik-jin | straight ahead | 계속 직진하세요. | Keep going straight.
방향 | bang-hyang | direction | 어느 방향이에요? | Which direction is it?
정류장 | jeong-nyu-jang | bus stop | 정류장에서 기다려요. | I wait at the bus stop. | sound: ㄹ after ㅇ is said like ㄴ: "jeong-nyu-jang".
교통카드#gyotongkadeu | gyo-tong-ka-deu | transit card | 교통카드를 충전하고 싶어요. | I want to top up my transit card.
충전 | chung-jeon | topping up / charging | 충전해 주세요. | Please top it up.
내려요#naeryeoyo | nae-ryeo-yo | I'm getting off | 여기서 내려요. | I'm getting off here.
갈아타요 | ga-ra-ta-yo | I'm transferring | 다음 역에서 갈아타요. | I transfer at the next station.
환승 | hwan-seung | transfer | 환승은 무료예요. | Transfers are free. | tip: Tap your transit card when you get OFF the bus too, or the free transfer won't count.
출구 | chul-gu | exit | 삼 번 출구로 나가세요. | Go out exit 3.
입구 | ip-gu | entrance | 입구가 어디예요? | Where is the entrance?
노선도 | no-seon-do | route map | 지하철 노선도 있어요? | Do you have a subway map?
기사님 | gi-sa-nim | driver | 기사님, 여기서 세워 주세요. | Driver, please stop here.
멀어요 | meo-reo-yo | It's far | 학교가 멀어요. | School is far away.
가까워요 | ga-kka-wo-yo | It's close | 역이 가까워요. | The station is close.
걸어서 | geo-reo-seo | on foot | 걸어서 십 분 걸려요. | It's a ten-minute walk.
자전거 | ja-jeon-geo | bicycle | 자전거를 타요. | I ride a bike.
공항 | gong-hang | airport | 공항까지 가 주세요. | To the airport, please.
비행기 | bi-haeng-gi | airplane | 비행기 표를 샀어요. | I bought a plane ticket.
기차역 | gi-cha-yeok | train station | 기차역에서 만나요. | Let's meet at the train station.
출발 | chul-bal | departure | 몇 시에 출발해요? | What time do we leave?
도착 | do-chak | arrival | 언제 도착해요? | When do you arrive?
막차 | mak-cha | last bus / train | 막차가 몇 시예요? | What time is the last train?
첫차 | cheot-cha | first bus / train | 첫차를 탔어요. | I took the first train.
신호등 | sin-ho-deung | traffic light | 신호등에서 건너세요. | Cross at the traffic light.
횡단보도 | hoeng-dan-bo-do | crosswalk | 횡단보도를 건너요. | I cross at the crosswalk.
`,

  places: `
화장실 | hwa-jang-sil | restroom | 화장실이 어디예요? | Where is the restroom?
방 | bang | room | 방이 좀 작아요. | The room is a bit small.
아파트 | a-pa-teu | apartment | 아파트에 살아요. | I live in an apartment.
원룸 | wol-lum | studio apartment | 원룸에 살아요. | I live in a studio. | sound: ㄴ next to ㄹ turns into ㄹ: "wol-lum".
월세 | wol-se | monthly rent | 월세가 얼마예요? | How much is the monthly rent?
보증금 | bo-jeung-geum | (rent) deposit | 보증금이 비싸요. | The deposit is expensive.
부동산 | bu-dong-san | real estate agency | 부동산에서 방을 찾아요. | I'm looking for a room at a real estate agency.
집주인 | jip-ju-in | landlord | 집주인한테 연락했어요. | I contacted the landlord.
이웃 | i-ut | neighbor | 이웃이 친절해요. | My neighbors are kind.
쓰레기 | sseu-re-gi | trash | 쓰레기는 어디에 버려요? | Where do I throw away the trash?
분리수거 | bul-li-su-geo | sorting recycling | 분리수거를 꼭 하세요. | Be sure to sort your recycling. | tip: Korea is strict about sorting trash. Food waste, recycling and general trash go out separately.
와이파이 | wa-i-pa-i | Wi-Fi | 와이파이 돼요? | Is there Wi-Fi?
비밀번호 | bi-mil-beon-ho | password | 비밀번호가 뭐예요? | What's the password?
핸드폰 | haen-deu-pon | cell phone | 핸드폰을 잃어버렸어요. | I lost my phone.
유심 | yu-sim | SIM card | 유심을 사고 싶어요. | I want to buy a SIM card.
은행 | eun-haeng | bank | 은행에서 계좌를 만들었어요. | I opened an account at the bank.
계좌 | gye-jwa | bank account | 계좌 번호 알려 주세요. | Please tell me the account number.
우체국 | u-che-guk | post office | 우체국에 가야 해요. | I need to go to the post office.
여권 | yeo-gwon | passport | 여권을 보여 주세요. | Please show me your passport.
외국인등록증 | oe-gu-gin-deung-nok-jeung | residence card (ARC) | 외국인등록증을 만들었어요. | I got my residence card. | tip: Your ARC is your ID in Korea. You need it for a phone plan and a bank account.
대사관 | dae-sa-gwan | embassy | 대사관에 연락해야 해요. | I need to contact the embassy.
경찰서 | gyeong-chal-seo | police station | 경찰서가 어디예요? | Where is the police station?
공원 | gong-won | park | 공원에서 산책해요. | I take a walk in the park.
영화관 | yeong-hwa-gwan | movie theater | 영화관에서 만나요. | Let's meet at the movie theater.
노래방 | no-rae-bang | karaoke room | 노래방 갈래요? | Want to go to karaoke?
피시방 | pi-si-bang | PC café (gaming) | 피시방에서 게임해요. | I play games at a PC café.
찜질방 | jjim-jil-bang | Korean sauna | 찜질방에 가 봤어요? | Have you been to a jjimjilbang?
미용실 | mi-yong-sil | hair salon | 미용실에 예약했어요. | I booked the hair salon.
세탁소 | se-tak-so | dry cleaner's | 세탁소에 옷을 맡겼어요. | I left my clothes at the dry cleaner's.
빨래방 | ppal-lae-bang | laundromat | 빨래방에서 빨래해요. | I do laundry at the laundromat.
`,

  university: `
학교 | hak-gyo | school | 학교에 가요. | I'm going to school.
대학교 | dae-hak-gyo | university | 어느 대학교에 다녀요? | Which university do you go to?
수업#sueop | su-eop | class | 수업이 몇 시에 시작해요? | What time does class start?
교수님#gyosunim | gyo-su-nim | professor | 교수님, 질문이 있어요. | Professor, I have a question. | tip: 님 is a polite title. Always add it when you speak to a professor.
도서관#doseogwan | do-seo-gwan | library | 도서관에서 공부해요. | I study at the library.
공부 | gong-bu | study | 같이 공부해요. | Let's study together.
전공 | jeon-gong | major | 전공이 뭐예요? | What's your major?
학년 | hang-nyeon | school year | 몇 학년이에요? | What year are you in? | sound: ㄱ before ㄴ turns into ㅇ: "hang-nyeon".
학기 | hak-gi | semester | 이번 학기는 바빠요. | This semester is busy.
시험#siheom | si-heom | exam | 내일 시험이 있어요. | I have an exam tomorrow.
과제#gwaje | gwa-je | assignment | 과제는 언제까지예요? | When is the assignment due?
숙제 | suk-je | homework | 숙제가 많아요. | I have a lot of homework.
발표 | bal-pyo | presentation | 내일 발표가 있어요. | I have a presentation tomorrow.
질문 | jil-mun | question | 질문 있어요. | I have a question.
대답 | dae-dap | answer | 대답해 주세요. | Please answer.
출석 | chul-seok | attendance | 출석 부를게요. | I'll take attendance.
결석 | gyeol-seok | absence | 어제 결석했어요. | I was absent yesterday.
지각 | ji-gak | being late | 지각해서 죄송합니다. | Sorry for being late.
기숙사#gisuksa | gi-suk-sa | dormitory | 저는 기숙사에 살아요. | I live in the dorm.
룸메이트 | rum-me-i-teu | roommate | 룸메이트가 친절해요. | My roommate is kind.
강의실 | gang-i-sil | lecture room | 강의실이 어디예요? | Where is the lecture room? | sound: 의 after a consonant is said "i": "gang-i-sil".
연구실 | yeon-gu-sil | (professor's) office / lab | 교수님 연구실이 어디예요? | Where is the professor's office?
교과서 | gyo-gwa-seo | textbook | 교과서를 샀어요. | I bought the textbook.
공책 | gong-chaek | notebook | 공책에 써요. | I write it in my notebook.
학생증 | hak-saeng-jeung | student ID card | 학생증 보여 주세요. | Please show your student ID.
학생식당 | hak-saeng-sik-dang | student cafeteria | 학생식당은 싸요. | The student cafeteria is cheap.
동아리 | dong-a-ri | (student) club | 동아리에 들어갔어요. | I joined a club.
선배 | seon-bae | senior (sunbae) | 선배가 도와줬어요. | My sunbae helped me. | tip: 선배 is anyone who started school or work before you.
후배 | hu-bae | junior (hoobae) | 후배한테 밥을 샀어요. | I bought my hoobae a meal.
성적 | seong-jeok | grades | 성적이 나왔어요. | Grades are out.
학점 | hak-jeom | credits / GPA | 이번 학기 학점이 좋아요. | My grades this semester are good.
장학금 | jang-hak-geum | scholarship | 장학금을 받았어요. | I got a scholarship.
등록금 | deung-nok-geum | tuition fee | 등록금이 비싸요. | Tuition is expensive. | sound: ㄹ after ㅇ is said like ㄴ: "deung-nok".
수강신청 | su-gang-sin-cheong | course registration | 수강신청이 너무 어려워요. | Course registration is so hard. | tip: Registration is online, and popular classes fill up in seconds!
조별과제 | jo-byeol-gwa-je | group project | 조별과제가 힘들어요. | Group projects are tough.
중간고사 | jung-gan-go-sa | midterm exam | 다음 주가 중간고사예요. | Midterms are next week.
기말고사 | gi-mal-go-sa | final exam | 기말고사 공부를 해요. | I'm studying for finals.
졸업 | jo-reop | graduation | 내년에 졸업해요. | I graduate next year.
`,

  work: `
알바 | al-ba | part-time job (short) | 알바를 구하고 있어요. | I'm looking for a part-time job. | tip: 알바 is short for 아르바이트.
아르바이트#areubaiteu | a-reu-ba-i-teu | part-time job | 카페에서 아르바이트해요. | I work part-time at a cafe. | tip: People often shorten it to 알바 (al-ba).
시급#sigeup | si-geup | hourly wage | 시급이 얼마예요? | What's the hourly wage?
사장님#sajangnim | sa-jang-nim | boss (shop owner) | 사장님, 내일 쉬어도 돼요? | Boss, may I take tomorrow off?
매니저 | mae-ni-jeo | manager | 매니저님께 물어볼게요. | I'll ask the manager.
직원 | ji-gwon | staff / employee | 직원이 친절해요. | The staff are kind.
손님#sonnim | son-nim | customer | 오늘 손님이 많아요. | There are a lot of customers today.
출근#chulgeun | chul-geun | going to work | 아홉 시에 출근해요. | I start work at nine.
퇴근#toegeun | toe-geun | leaving work | 몇 시에 퇴근해요? | What time do you finish work?
회사 | hoe-sa | company | 회사에 다녀요. | I work at a company.
동료 | dong-nyo | coworker | 동료들이 좋아요. | My coworkers are nice. | sound: ㄹ after ㅇ is said like ㄴ: "dong-nyo".
회의 | hoe-i | meeting | 오후에 회의가 있어요. | There's a meeting in the afternoon.
면접 | myeon-jeop | job interview | 내일 면접이 있어요. | I have an interview tomorrow.
이력서 | i-ryeok-seo | résumé | 이력서를 보냈어요. | I sent my résumé.
경력 | gyeong-nyeok | work experience | 경력이 있어요? | Do you have experience? | sound: ㄹ after ㅇ is said like ㄴ: "gyeong-nyeok".
계약서 | gye-yak-seo | contract | 계약서를 꼭 쓰세요. | Be sure to sign a contract. | tip: By law your employer must give you a written contract, even for 알바.
비자 | bi-ja | visa | 비자가 있어요? | Do you have a visa?
월급 | wol-geup | monthly salary | 월급을 받았어요. | I got paid.
급여 | geu-byeo | pay | 급여는 매달 십 일에 줘요. | Pay comes on the 10th of each month.
근무 | geun-mu | work shift | 근무 시간이 어떻게 돼요? | What are the working hours?
교대 | gyo-dae | shift change | 교대 시간이 몇 시예요? | What time is the shift change?
야간 | ya-gan | night (shift) | 야간 근무는 힘들어요. | Night shifts are hard.
휴무 | hyu-mu | day off | 내일은 휴무예요. | Tomorrow is my day off.
휴가 | hyu-ga | vacation / leave | 휴가를 냈어요. | I took time off.
주방 | ju-bang | kitchen | 주방에서 일해요. | I work in the kitchen.
청소 | cheong-so | cleaning | 청소를 해요. | I'm cleaning.
설거지 | seol-geo-ji | washing the dishes | 설거지할게요. | I'll do the dishes.
유니폼 | yu-ni-pom | uniform | 유니폼을 입어요. | I wear a uniform.
확인 | hwa-gin | check / confirm | 확인해 주세요. | Please check it.
실수 | sil-su | mistake | 실수해서 죄송합니다. | Sorry for my mistake.
잠시만요 | jam-si-man-nyo | One moment, please | 잠시만요, 확인해 볼게요. | One moment, I'll check. | sound: A soft "n" sound is added before 요: "man-nyo".
수고하셨습니다 | su-go-ha-syeot-seum-ni-da | Thanks for your hard work | 오늘도 수고하셨습니다. | Thanks for your hard work today. | tip: Say it to coworkers at the end of a shift.
`,

  health: `
아파요#apayo | a-pa-yo | It hurts / I feel sick | 머리가 아파요. | I have a headache.
병원#byeongwon | byeong-won | hospital / clinic | 병원에 가야 해요. | I need to go to the hospital.
약국#yakguk | yak-guk | pharmacy | 근처에 약국이 있어요? | Is there a pharmacy nearby?
약 | yak | medicine | 약을 먹었어요. | I took medicine.
의사 | ui-sa | doctor | 의사 선생님을 만나고 싶어요. | I'd like to see the doctor.
간호사 | gan-ho-sa | nurse | 간호사가 이름을 불렀어요. | The nurse called my name.
감기#gamgi | gam-gi | a cold | 감기에 걸렸어요. | I caught a cold.
기침 | gi-chim | cough | 기침이 나요. | I have a cough.
두통 | du-tong | headache | 두통이 심해요. | I have a bad headache.
배탈 | bae-tal | upset stomach | 배탈이 났어요. | I have an upset stomach.
배 | bae | stomach / belly | 배가 아파요. | My stomach hurts.
목 | mok | throat / neck | 목이 아파요. | I have a sore throat.
다리 | da-ri | leg | 다리가 아파요. | My leg hurts.
팔 | pal | arm | 팔을 다쳤어요. | I hurt my arm.
손 | son | hand | 손을 씻어요. | I wash my hands.
발 | bal | foot | 발이 아파요. | My foot hurts.
피 | pi | blood | 피가 나요. | I'm bleeding.
다쳤어요 | da-cheo-sseo-yo | I got hurt | 다리를 다쳤어요. | I hurt my leg.
피곤해요 | pi-gon-hae-yo | I'm tired | 오늘 너무 피곤해요. | I'm so tired today.
어지러워요 | eo-ji-reo-wo-yo | I feel dizzy | 갑자기 어지러워요. | I suddenly feel dizzy.
진통제 | jin-tong-je | painkiller | 진통제 주세요. | Painkillers, please.
해열제 | hae-yeol-je | fever medicine | 해열제 있어요? | Do you have fever medicine?
소화제 | so-hwa-je | indigestion medicine | 소화제 있어요? | Do you have something for indigestion?
처방전 | cheo-bang-jeon | prescription | 처방전 여기 있어요. | Here is the prescription.
주사 | ju-sa | injection / shot | 주사를 맞았어요. | I got a shot.
접수 | jeop-su | check-in (at a clinic) | 접수는 어디에서 해요? | Where do I check in?
진료 | jil-lyo | medical treatment | 진료 시간이 언제예요? | What are the clinic hours? | sound: ㄴ next to ㄹ turns into ㄹ: "jil-lyo".
보험 | bo-heom | insurance | 보험 있어요? | Do you have insurance?
건강보험 | geon-gang-bo-heom | national health insurance | 건강보험에 가입했어요. | I signed up for health insurance. | tip: International students in Korea must join the national health insurance.
내과 | nae-gwa | internal medicine clinic | 내과는 몇 층이에요? | Which floor is internal medicine?
치과 | chi-gwa | dentist | 치과에 가야 해요. | I need to go to the dentist.
안과 | an-gwa | eye clinic | 안과에 가요. | I'm going to the eye doctor.
도와주세요#dowajuseyo | do-wa-ju-se-yo | Please help me | 길을 잃었어요. 도와주세요. | I'm lost. Please help me.
응급실#eunggeupsil | eung-geup-sil | emergency room | 응급실이 어디예요? | Where is the emergency room? | tip: In an emergency in Korea, call 119 for an ambulance or fire, and 112 for the police.
구급차 | gu-geup-cha | ambulance | 구급차를 불러 주세요! | Please call an ambulance!
경찰 | gyeong-chal | police | 경찰을 불러 주세요! | Please call the police!
불이야 | bu-ri-ya | Fire! | 불이야! 빨리 나가요! | Fire! Get out, quick!
위험해요 | wi-heom-hae-yo | It's dangerous | 거기는 위험해요. | It's dangerous there.
조심하세요 | jo-sim-ha-se-yo | Be careful | 길이 미끄러우니까 조심하세요. | The road is slippery, so be careful.
`,

  everyday: `
괜찮아요#gwaenchanayo | gwaen-cha-na-yo | It's okay / I'm fine | 괜찮아요, 걱정하지 마세요. | It's okay, don't worry. | sound: The ㅎ in ㄶ goes silent before a vowel: "gwaen-cha-na-yo".
좋아요#joayo | jo-a-yo | Good / I like it | 네, 좋아요! | Yes, sounds good! | sound: ㅎ at the bottom of 좋 is silent before a vowel: "jo-a-yo".
맞아요 | ma-ja-yo | That's right | 네, 맞아요. | Yes, that's right.
아니에요 | a-ni-e-yo | No / Not at all | 아니에요, 괜찮아요. | Not at all, it's fine.
알아요 | a-ra-yo | I know | 그 사람 알아요. | I know that person.
몰라요#mollayo | mol-la-yo | I don't know | 잘 몰라요. | I don't really know.
그래요 | geu-rae-yo | Okay / Really? | 그래요, 같이 가요. | Okay, let's go together.
진짜 | jin-jja | really | 진짜요? | Really?
정말 | jeong-mal | truly / really | 정말 고마워요. | Thank you so much.
대박 | dae-bak | Awesome! / Wow! | 와, 대박! | Wow, awesome!
천천히#cheoncheonhi | cheon-cheon-hi | slowly | 천천히 말해 주세요. | Please speak slowly. | tip: One of the most useful phrases when people speak too fast!
다시 | da-si | again | 다시 말해 주세요. | Please say that again.
조금 | jo-geum | a little | 한국어 조금 해요. | I speak a little Korean.
많이 | ma-ni | a lot | 많이 드세요. | Enjoy your meal! (Eat a lot!) | sound: The ㅎ in ㅀ/ㄶ goes silent before a vowel: "ma-ni".
아마 | a-ma | maybe / probably | 아마 괜찮을 거예요. | It'll probably be fine.
뭐 | mwo | what | 뭐 해요? | What are you doing?
왜 | wae | why | 왜요? | Why?
언제 | eon-je | when | 언제 만나요? | When shall we meet?
어디예요#eodiyeyo | eo-di-ye-yo | Where is it? | 화장실이 어디예요? | Where is the restroom?
어떻게 | eo-tteo-ke | how | 어떻게 가요? | How do I get there? | sound: ㅎ + ㄱ blend into a strong ㅋ: "eo-tteo-ke".
얼마나 | eol-ma-na | how much / how long | 얼마나 걸려요? | How long does it take?
같이 | ga-chi | together | 같이 가요! | Let's go together! | sound: ㅌ before 이 turns into ㅊ: "ga-chi".
혼자 | hon-ja | alone | 혼자 살아요. | I live alone.
친구#chingu | chin-gu | friend | 한국 친구를 사귀고 싶어요. | I want to make Korean friends.
약속 | yak-sok | plans / promise | 오늘 약속이 있어요. | I have plans today.
연락 | yeol-lak | contact | 연락 주세요. | Get in touch. | sound: ㄴ next to ㄹ turns into ㄹ: "yeol-lak".
문자 | mun-ja | text message | 문자 보낼게요. | I'll text you.
전화 | jeon-hwa | phone call | 전화해 주세요. | Please call me.
사진 | sa-jin | photo | 사진 좀 찍어 주세요. | Could you take a photo?
날씨 | nal-ssi | weather | 날씨가 좋아요. | The weather is nice.
추워요 | chu-wo-yo | It's cold | 오늘 추워요. | It's cold today.
더워요 | deo-wo-yo | It's hot | 여름은 너무 더워요. | Summer is so hot.
바빠요 | ba-ppa-yo | I'm busy | 요즘 바빠요. | I'm busy these days.
심심해요 | sim-sim-hae-yo | I'm bored | 너무 심심해요. | I'm so bored.
재미있어요 | jae-mi-i-sseo-yo | It's fun | 한국어 공부가 재미있어요. | Studying Korean is fun.
재미없어요 | jae-mi-eop-seo-yo | It's boring | 이 영화는 재미없어요. | This movie is boring.
행복해요 | haeng-bo-kae-yo | I'm happy | 지금 정말 행복해요. | I'm really happy right now. | sound: ㄱ + ㅎ blend into a strong ㅋ: "haeng-bo-kae-yo".
슬퍼요 | seul-peo-yo | I'm sad | 너무 슬퍼요. | I'm so sad.
생각 | saeng-gak | thought / idea | 좋은 생각이에요! | Good idea!
걱정 | geok-jeong | worry | 걱정하지 마세요. | Don't worry.
화이팅 | hwa-i-ting | You can do it! | 시험 화이팅! | Good luck on your exam! | tip: Koreans cheer each other on with 화이팅 (also spelled 파이팅).
`,

  actions: `
가요 | ga-yo | go | 학교에 가요. | I go to school.
와요 | wa-yo | come | 친구가 와요. | My friend is coming.
봐요 | bwa-yo | see / watch | 영화를 봐요. | I watch a movie.
해요 | hae-yo | do | 운동을 해요. | I exercise.
자요 | ja-yo | sleep | 일찍 자요. | I go to bed early.
사요 | sa-yo | buy | 옷을 사요. | I buy clothes.
타요 | ta-yo | ride / get on | 버스를 타요. | I get on the bus.
써요 | sseo-yo | write / use | 이름을 써요. | I write my name.
커요 | keo-yo | It's big | 방이 커요. | The room is big.
먹어요 | meo-geo-yo | eat | 밥을 먹어요. | I eat a meal.
마셔요 | ma-syeo-yo | drink | 물을 마셔요. | I drink water.
읽어요 | il-geo-yo | read | 책을 읽어요. | I read a book. | sound: In ㄺ before a vowel, both letters are said: "il-geo-yo".
들어요 | deu-reo-yo | listen | 음악을 들어요. | I listen to music.
말해요 | mal-hae-yo | speak / say | 한국어로 말해요. | I speak in Korean.
팔아요 | pa-ra-yo | sell | 여기서 우산 팔아요? | Do you sell umbrellas here?
만나요 | man-na-yo | meet | 친구를 만나요. | I meet a friend.
살아요 | sa-ra-yo | live | 서울에 살아요. | I live in Seoul.
열어요 | yeo-reo-yo | open | 문을 열어요. | I open the door.
닫아요 | da-da-yo | close | 창문을 닫아요. | I close the window.
앉아요 | an-ja-yo | sit | 여기 앉아요. | Have a seat here.
걸어요 | geo-reo-yo | walk | 공원을 걸어요. | I walk in the park.
씻어요 | ssi-seo-yo | wash | 손을 씻어요. | I wash my hands.
입어요 | i-beo-yo | wear (clothes) | 코트를 입어요. | I put on a coat.
있어요 | i-sseo-yo | there is / I have | 시간 있어요? | Do you have time?
없어요 | eop-seo-yo | there isn't / I don't have | 돈이 없어요. | I don't have money. | sound: Said "eop-sseo-yo": the ㅅ sounds tense.
작아요 | ja-ga-yo | It's small | 옷이 작아요. | The clothes are small.
예뻐요 | ye-ppeo-yo | It's pretty | 하늘이 예뻐요. | The sky is pretty.
쉬워요 | swi-wo-yo | It's easy | 이 문제는 쉬워요. | This question is easy.
빨라요 | ppal-la-yo | It's fast | 지하철이 빨라요. | The subway is fast.
느려요 | neu-ryeo-yo | It's slow | 인터넷이 느려요. | The internet is slow.
어려워요 | eo-ryeo-wo-yo | It's difficult | 한국어는 어려워요. | Korean is difficult.
일어나요 | i-reo-na-yo | wake up / get up | 일곱 시에 일어나요. | I wake up at seven.
기다려요 | gi-da-ryeo-yo | wait | 버스를 기다려요. | I wait for the bus.
좋아해요 | jo-a-hae-yo | like | 김치를 좋아해요. | I like kimchi.
싫어해요 | si-reo-hae-yo | dislike | 매운 음식을 싫어해요. | I don't like spicy food.
필요해요 | pi-ryo-hae-yo | need | 도움이 필요해요. | I need help.
공부해요 | gong-bu-hae-yo | study | 도서관에서 공부해요. | I study at the library.
운동해요 | un-dong-hae-yo | exercise | 매일 운동해요. | I exercise every day.
요리해요 | yo-ri-hae-yo | cook | 집에서 요리해요. | I cook at home.
알려주세요 | al-lyeo-ju-se-yo | Please tell me | 길 좀 알려주세요. | Could you tell me the way? | sound: ㄹ next to ㄹ stays an "l" sound: "al-lyeo".
`,
};
