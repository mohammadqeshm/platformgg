import type { Click, Game, Notice, Purchase, Review, Tx, User } from "./types";

/* دادهٔ نمایشی. هر بازی این فهرست واقعاً در /public/games قابل بازی است. */
const DAY = 86_400_000;
const NOW = Date.now();
const at = (days: number) => NOW - days * DAY;

const own = (slug: string, shots = 4) => ({
  url: `/games/${slug}/index.html`,
  poster: `/art/posters/${slug}.webp`,
  posterXl: `/art/posters/${slug}-xl.webp`,
  clip: `/art/clips/${slug}.mp4`,
  shots: Array.from({ length: shots }, (_, i) => `/art/shots/${slug}-${i + 1}.webp`),
  sizeKb: 300,
  status: "published" as const,
});

export const DEMO_USERS: User[] = [
  { id: "u-player", name: "آرش صدر", phone: "09120000001", role: "player", code: "ARASH", hue: 215, wallet: 250_000, createdAt: at(41), bio: "شب‌ها بازی، روزها خمیازه." },
  { id: "u-sara", name: "سارا نیک‌راد", phone: "09120000002", role: "player", code: "SARA8", hue: 12, wallet: 412_600, createdAt: at(120), bio: "کانال معرفی بازی دارم." },
  { id: "u-kaveh", name: "کاوه مهرآیین", phone: "09120000003", role: "player", code: "KAVEH", hue: 95, wallet: 1_846_000, createdAt: at(160), bio: "یک‌نفره بازی می‌سازم. شب‌رو و آل کار من است." },
  { id: "u-admin", name: "مدیر سایت", phone: "09120000008", role: "admin", code: "KHAN8", hue: 300, wallet: 0, createdAt: at(200) },
];

export const SEED_GAMES: Game[] = [
  {
    id: "shabro", title: "شب‌رو", ...own("shabro"),
    tagline: "دو صبح، اتوبان خیس، بدون ترمز.",
    description: "باران تازه بند آمده و اتوبان مال توست. از لای ماشین‌ها ویراژ بده؛ هرچه از بغلشان نزدیک‌تر رد شوی، نیتروی بیشتری می‌گیری. سه برخورد فرصت داری و سرعت هیچ‌وقت کم نمی‌شود.\n\nدوربین، صدای موتور و بازتاب چراغ‌ها روی آسفالت همه همان لحظه در مرورگر ساخته می‌شوند.",
    categories: ["racing", "action"], access: "free", price: 0, focus: "50% 68%",
    devId: "u-kaveh", devName: "کاوه مهرآیین", createdAt: at(12), featured: true, session: "۳ تا ۸ دقیقه",
    controls: { desktop: "← → فرمان، Space نیترو، ↓ ترمز", touch: "نیمهٔ چپ فرمان، دکمهٔ نیترو سمت راست" },
    base: { plays: 184_200, rating: 4.7, votes: 2310, saves: 12_400 },
    board: [{ name: "پدرام", score: 48_210 }, { name: "نگار ع.", score: 39_870 }, { name: "Mr.Paykan", score: 31_455 }, { name: "سپهر", score: 22_940 }],
  },
  {
    id: "aal", title: "آل", ...own("aal"),
    tagline: "پنج نظرقربانی. یک چراغ‌قوه. و او.",
    description: "مادربزرگ همیشه می‌گفت شب‌ها در آن خانه را نزنید. آل، همان که در قصه‌ها جگر می‌برد، هنوز توی راهروهاست.\n\nپنج نظرقربانی را پیدا کن تا درِ خروج باز شود. نور چراغ کُندش می‌کند، ولی باتری تمام می‌شود. نقشهٔ خانه هر بار عوض می‌شود، پس حفظ کردن راه فایده‌ای ندارد.\n\nهدفون بگذار.",
    categories: ["horror", "survival"], access: "paid", price: 89_000, focus: "50% 45%",
    devId: "u-kaveh", devName: "کاوه مهرآیین", createdAt: at(6), featured: true, session: "۱۰ تا ۱۵ دقیقه",
    controls: { desktop: "W A S D راه رفتن، ماوس نگاه، Shift دویدن، Space تمرکز نور", touch: "چپ راه رفتن، راست نگاه کردن" },
    base: { plays: 61_400, rating: 4.8, votes: 1874, saves: 9_800 },
    board: [{ name: "یلدا", score: 4_920 }, { name: "بهنام ر.", score: 4_310 }, { name: "ghost_98", score: 3_655 }, { name: "مهسا", score: 2_100 }],
  },
  {
    id: "avardgah", title: "آوردگاه", ...own("avardgah"),
    tagline: "دیوها صف کشیده‌اند. گرزت را بردار.",
    description: "میدان سنگی، دریای گدازه دورش و موج پشت موج دیو. نیزه‌های آتشین بنداز، با جهش از ضربه‌ها در برو و وقتی محاصره شدی گرز را بکوب زمین.\n\nبعد از هر موج یک نیرو انتخاب می‌کنی: نیزهٔ سه‌شاخه، زره ببر بیان، گام رخش. هیچ دو دوری شبیه هم نمی‌شود.",
    categories: ["action"], access: "paid", price: 120_000, focus: "50% 38%",
    devId: "d-tahamtan", devName: "استودیو تهمتن", createdAt: at(20), featured: true, session: "۵ تا ۲۰ دقیقه",
    controls: { desktop: "W A S D حرکت، ماوس نشانه، Space جهش، E گرز", touch: "چپ حرکت، نشانه‌گیری خودکار" },
    base: { plays: 97_300, rating: 4.6, votes: 1520, saves: 7_650 },
    board: [{ name: "رستم۲", score: 27_400 }, { name: "کیان", score: 21_850 }, { name: "تهمینه", score: 18_200 }, { name: "Ali_T", score: 9_750 }],
  },
  {
    id: "simorgh", title: "پر سیمرغ", ...own("simorgh"),
    tagline: "تا آفتاب ننشسته، پرواز کن.",
    description: "روی دریاچه شیرجه بزن، از دل حلقه‌های نور رد شو و پرهای گم‌شده را جمع کن. هر حلقه کمی از روز را برمی‌گرداند.\n\nنه دشمنی هست و نه عجله‌ای جز غروب. کوه‌ها، جنگل و دره‌ها همان‌طور که جلو می‌روی ساخته می‌شوند.",
    categories: ["adventure"], access: "free", price: 0, focus: "50% 42%",
    devId: "d-ghaf", devName: "کارگاه قاف", createdAt: at(33), featured: true, session: "۲ تا ۶ دقیقه",
    controls: { desktop: "← → چرخش، ↑ ↓ شیرجه و اوج، Space بال زدن", touch: "چپ هدایت، دکمهٔ بال سمت راست" },
    base: { plays: 142_800, rating: 4.9, votes: 3120, saves: 18_900 },
    board: [{ name: "دریا", score: 16_400 }, { name: "هومن", score: 12_950 }, { name: "نیلوفر", score: 11_225 }, { name: "امید", score: 8_300 }],
  },
  {
    id: "haftorang", title: "هفت‌اورنگ", ...own("haftorang"),
    tagline: "هفت ستارهٔ خاموش را دوباره روشن کن.",
    description: "ستاره‌های دب اکبر یکی‌یکی خاموش شده‌اند. از میان سیارک‌ها و ناوگان دشمن رد شو و بعد از هر موج یکی را روشن کن.\n\nشلیک خودکار است؛ کار تو جا خالی دادن و رها کردن موشک رهگیر در لحظهٔ درست است.",
    categories: ["space", "action"], access: "plus", price: 0, focus: "50% 50%",
    devId: "d-ofogh", devName: "افق رویداد", createdAt: at(9), featured: true, session: "۵ تا ۱۲ دقیقه",
    controls: { desktop: "ماوس یا W A S D هدایت، Space موشک", touch: "انگشتت را بکش، شلیک خودکار است" },
    base: { plays: 73_900, rating: 4.7, votes: 1266, saves: 8_100 },
    board: [{ name: "کیهان", score: 24_100 }, { name: "Luna", score: 19_840 }, { name: "شایان", score: 15_600 }, { name: "پریا", score: 9_900 }],
  },
  {
    id: "chelleh", title: "چله", ...own("chelleh"),
    tagline: "درازترین شب سال. آتش را زنده نگه دار.",
    description: "برف بند نمی‌آید و هیزم دارد تمام می‌شود. از کنار آتش دور شو، چوب بیاور و قبل از یخ زدن برگرد.\n\nگرگ‌ها از نور می‌ترسند، ولی نه برای همیشه. هر شبی که به سپیده برسانی، شب بعدی سخت‌تر است.",
    categories: ["survival", "adventure"], access: "paid", price: 69_000, focus: "50% 58%",
    devId: "d-ghaf", devName: "کارگاه قاف", createdAt: at(15), session: "۵ تا ۱۵ دقیقه",
    controls: { desktop: "W A S D حرکت، Space تاب دادن مشعل، Shift دویدن", touch: "چپ حرکت، دکمهٔ مشعل سمت راست" },
    base: { plays: 54_100, rating: 4.6, votes: 980, saves: 6_300 },
    board: [{ name: "برزو", score: 6_820 }, { name: "ساناز", score: 5_410 }, { name: "wolf.ir", score: 4_380 }, { name: "ماهان", score: 2_640 }],
  },
  {
    id: "dezh", title: "دژ", ...own("dezh"),
    tagline: "لشکر از جادهٔ کاروان‌رو می‌رسد.",
    description: "کمان‌دار، منجنیق و بادگیر. هرکدام را جای درست بساز تا لشکر به دروازه نرسد. بادگیرها دشمن را کند می‌کنند، منجنیق‌ها گروهی می‌زنند و فیل جنگی هر چهار موج یک بار سر می‌رسد.",
    categories: ["strategy"], access: "plus", price: 0, focus: "50% 35%",
    devId: "d-tahamtan", devName: "استودیو تهمتن", createdAt: at(27), session: "۱۰ تا ۲۵ دقیقه",
    controls: { desktop: "کلیک برای ساخت و ارتقا، ۱ ۲ ۳ انتخاب برج", touch: "برج را انتخاب کن و روی زمین بزن" },
    base: { plays: 48_600, rating: 4.5, votes: 842, saves: 5_200 },
    board: [{ name: "سردار", score: 9_640 }, { name: "الناز", score: 8_110 }, { name: "Tower7", score: 6_900 }, { name: "فرزاد", score: 3_870 }],
  },
  {
    id: "loot", title: "لوت", ...own("loot"),
    tagline: "کلوت‌ها، شن و آفتابی که دارد می‌رود.",
    description: "رالی در گرم‌ترین نقطهٔ زمین. از روی تپه‌ها بپر، از بین کلوت‌ها رد شو و دروازه‌ها را یکی پس از دیگری بگیر تا زمانت تمام نشود.\n\nهر پرش بلند امتیاز دارد؛ هر دروازهٔ ازدست‌رفته دو ثانیه می‌بَرد.",
    categories: ["racing", "adventure"], access: "free", price: 0, focus: "50% 55%",
    palette: { ground: "oklch(0.185 0.036 40)", accent: "oklch(0.76 0.155 45)", onAccent: "oklch(0.18 0.04 38)" },
    devId: "d-navid", devName: "نوید سپهری", createdAt: at(4), session: "۲ تا ۵ دقیقه",
    controls: { desktop: "← → فرمان، Space توربو، ↓ ترمز", touch: "چپ فرمان، گاز خودکار است" },
    base: { plays: 88_700, rating: 4.6, votes: 1405, saves: 7_020 },
    board: [{ name: "کویرنورد", score: 14_320 }, { name: "ریحانه", score: 11_700 }, { name: "Dakar", score: 9_465 }, { name: "یاسین", score: 5_210 }],
  },
  {
    id: "kermchaleh", title: "کرم‌چاله", ...own("kermchaleh"),
    tagline: "دیوارهٔ تونل زمین توست. پلک نزن.",
    description: "روی دیوارهٔ یک تونل بی‌انتها سُر بخور، از شکاف‌ها رد شو و وقتی زیادی تند شد زمان را بشکن. لایه به لایه رنگ عوض می‌شود و سرعت بالا می‌رود.",
    categories: ["space", "racing"], access: "free", price: 0, focus: "50% 50%",
    palette: { ground: "oklch(0.15 0.03 355)", accent: "oklch(0.7 0.19 14)", onAccent: "oklch(0.16 0.04 355)" },
    devId: "d-ofogh", devName: "افق رویداد", createdAt: at(2), session: "۱ تا ۳ دقیقه",
    controls: { desktop: "← → چرخش، Space شکست زمان", touch: "چپ یا راست صفحه را نگه دار" },
    base: { plays: 121_500, rating: 4.5, votes: 1990, saves: 8_800 },
    board: [{ name: "Neo", score: 7_890 }, { name: "طناز", score: 6_540 }, { name: "آریو", score: 5_120 }, { name: "صدف", score: 3_300 }],
  },
  {
    id: "khesht", title: "خشت", ...own("khesht"),
    tagline: "بغلتان، بایستان، بینداز.",
    description: "یک خشت کاشی‌کاری‌شده و مسیری که به اندازهٔ یک اشتباه جا دارد. خشت را طوری بغلتان که ایستاده توی حفرهٔ روشن بیفتد.\n\nمرحله‌ها تمام نمی‌شوند و همه‌شان جواب دارند؛ اگر گیر کردی راهنما حرکت بعدی را نشانت می‌دهد.",
    categories: ["puzzle", "strategy"], access: "free", price: 0, focus: "50% 50%",
    devId: "d-raha", devName: "رها نیک‌پی", createdAt: at(18), session: "هر مرحله ۱ دقیقه",
    controls: { desktop: "کلیدهای جهت، Space راهنمایی", touch: "انگشتت را به چهار طرف بکش" },
    base: { plays: 109_000, rating: 4.8, votes: 2204, saves: 14_100 },
    board: [{ name: "پویا", score: 5_460 }, { name: "کتایون", score: 4_980 }, { name: "solve.it", score: 4_120 }, { name: "مانی", score: 2_760 }],
  },
  {
    id: "ziggurat", title: "زیگورات", ...own("ziggurat"),
    tagline: "طبقه روی طبقه، تا ستاره‌ها.",
    description: "فقط یک دکمه. طبقه‌ها را درست روی هم بنشان تا از دشت به آسمان شب برسی. هر خطا طبقهٔ بعدی را کوچک‌تر می‌کند و هر چهار حرکت بی‌نقص کمی از آن را برمی‌گرداند.",
    categories: ["puzzle"], access: "free", price: 0, focus: "50% 40%",
    palette: { ground: "oklch(0.195 0.034 45)", accent: "oklch(0.83 0.105 68)", onAccent: "oklch(0.2 0.04 45)" },
    devId: "d-raha", devName: "رها نیک‌پی", createdAt: at(1), session: "۱ تا ۴ دقیقه",
    controls: { desktop: "Space یا کلیک", touch: "هرجا بزنی طبقه می‌افتد" },
    base: { plays: 66_300, rating: 4.4, votes: 1088, saves: 4_900 },
    board: [{ name: "هرمز", score: 6_250 }, { name: "بیتا", score: 4_870 }, { name: "tap_tap", score: 3_990 }, { name: "داریوش", score: 1_840 }],
  },
  {
    id: "gooy", title: "گوی", ...own("gooy"), status: "pending",
    tagline: "گوی مسی رها شده. تعادلش با تو.",
    description: "گوی مسی روی سکوهای کاشی سرازیر شده و هر لحظه تندتر می‌رود. از لبه نیفت، از بلوک‌های سرخ دور بمان و الماس‌ها را جمع کن.",
    categories: ["action", "puzzle"], access: "free", price: 0,
    palette: { ground: "oklch(0.18 0.03 200)", accent: "oklch(0.8 0.115 65)", onAccent: "oklch(0.19 0.03 200)" },
    devId: "d-raha", devName: "رها نیک‌پی", createdAt: at(0.3), session: "۱ تا ۳ دقیقه",
    controls: { desktop: "← → هدایت، Space پرش", touch: "چپ هدایت، دکمهٔ پرش سمت راست" },
    base: { plays: 0, rating: 0, votes: 0, saves: 0 },
  },
];

const rv = (gameId: string, i: number, userName: string, hue: number, stars: number, text: string, d: number): Review => ({
  id: `s-${gameId}-${i}`, gameId, userId: `x-${i}-${gameId}`, userName, hue, stars, text, createdAt: at(d),
});

export const SEED_REVIEWS: Review[] = [
  rv("shabro", 1, "پدرام", 40, 5, "با گوشی میان‌رده هم روان است. رد شدن از بغل کامیون با نیترو یک چیز دیگر است.", 2),
  rv("shabro", 2, "نگار ع.", 330, 5, "حال‌وهوای شب‌های اتوبان را دقیق درآورده. کوه و برج آن پشت عالی‌اند.", 5),
  rv("shabro", 3, "سپهر", 200, 4, "کاش می‌شد ماشین عوض کرد. بقیه‌اش بی‌نقص.", 8),
  rv("aal", 1, "یلدا", 0, 5, "با هدفون بازی کردم و وسطش صفحه را بستم. جدی می‌گویم.", 1),
  rv("aal", 2, "بهنام ر.", 150, 5, "ایدهٔ نظرقربانی فوق‌العاده است. بالاخره یک ترس بومی.", 3),
  rv("aal", 3, "مهسا", 280, 4, "باتری کمی زود تمام می‌شود، ولی همین ترسناکش کرده.", 4),
  rv("avardgah", 1, "کیان", 25, 5, "ضربهٔ گرز حس سنگینی دارد. موج ششم به بعد دیوانه‌کننده است.", 6),
  rv("avardgah", 2, "تهمینه", 340, 4, "انتخاب نیروها باعث می‌شود هی بگویی یک دور دیگر.", 11),
  rv("simorgh", 1, "دریا", 170, 5, "بعد از کار فقط همین را باز می‌کنم و چند دقیقه پرواز می‌کنم.", 3),
  rv("simorgh", 2, "هومن", 60, 5, "دخترم عاشقش شده. بال زدن پرنده خیلی طبیعی است.", 9),
  rv("simorgh", 3, "امید", 220, 4, "زمانش کم است ولی حلقه‌ها را پشت‌سرهم بگیری طولانی می‌شود.", 14),
  rv("haftorang", 1, "کیهان", 240, 5, "روشن شدن ستاره‌ها توی آسمان لحظهٔ قشنگی است.", 2),
  rv("haftorang", 2, "پریا", 300, 4, "با ماوس خیلی خوب است، با گوشی هم زود عادت می‌کنی.", 7),
  rv("chelleh", 1, "ساناز", 20, 5, "صدای باد و جرقهٔ آتش. شب سوم بالاخره مردم.", 4),
  rv("chelleh", 2, "برزو", 100, 4, "گرگ‌ها باهوش‌اند. صبر می‌کنند تا دور شوی.", 10),
  rv("dezh", 1, "سردار", 80, 5, "بادگیر سر پیچ، منجنیق پشتش. تمام.", 5),
  rv("dezh", 2, "الناز", 310, 4, "تا موج دوازده رفتم. فیل‌ها بی‌رحم‌اند.", 12),
  rv("loot", 1, "کویرنورد", 35, 5, "رد باد روی شن‌ها را که دیدم فهمیدم سازنده کویر رفته.", 1),
  rv("loot", 2, "ریحانه", 260, 4, "پرش با توربو روی تپه‌ها خیلی می‌چسبد.", 3),
  rv("kermchaleh", 1, "Neo", 350, 5, "سه دقیقه بازی کردم، نیم ساعت گذشته بود.", 1),
  rv("kermchaleh", 2, "طناز", 190, 4, "شکست زمان نجاتم داد. چند بار.", 2),
  rv("khesht", 1, "کتایون", 320, 5, "ساده، زیبا، لعنتی. مرحلهٔ ۹ یک روز وقتم را گرفت.", 4),
  rv("khesht", 2, "پویا", 210, 5, "طرح کاشی روی خشت را دوست دارم. بازی خودش هم دقیق است.", 13),
  rv("ziggurat", 1, "بیتا", 45, 4, "توی صف نانوایی رکورد زدم.", 1),
];

export const SEED_PURCHASES: Purchase[] = [];
const seedSales: [number, string, number][] = [
  [13, "aal", 1], [12, "avardgah", 1], [11, "aal", 2], [9, "chelleh", 1], [8, "aal", 1], [7, "avardgah", 2], [6, "chelleh", 1], [5, "aal", 3], [4, "avardgah", 1], [3, "aal", 2], [2, "chelleh", 2], [1, "aal", 3], [0.4, "avardgah", 1],
];
const priceOf: Record<string, number> = { aal: 89_000, avardgah: 120_000, chelleh: 69_000 };
seedSales.forEach(([d, g, n], i) => {
  for (let k = 0; k < n; k++) {
    const price = priceOf[g], paid = Math.round(price * 0.9);
    SEED_PURCHASES.push({ id: `sp-${i}-${k}`, userId: `x-${i}${k}`, gameId: g, price, paid, refUserId: "u-sara", commission: Math.round(paid * 0.3), devShare: Math.round(paid * 0.55), at: at(d - k * 0.05) });
  }
});

export const SEED_CLICKS: Click[] = Array.from({ length: 214 }, (_, i) => ({
  id: `sc-${i}`, refUserId: "u-sara", gameId: ["aal", "avardgah", "chelleh", "shabro", "simorgh"][i % 5], at: at(((i * 37) % 140) / 10),
}));

export const SEED_TX: Tx[] = [
  { id: "t1", userId: "u-player", kind: "topup", amount: 250_000, note: "شارژ کیف پول", at: at(5) },
  { id: "t2", userId: "u-sara", kind: "withdraw", amount: -300_000, note: "برداشت به شبا", at: at(10) },
  { id: "t3", userId: "u-kaveh", kind: "withdraw", amount: -900_000, note: "برداشت به شبا", at: at(8) },
  ...SEED_PURCHASES.slice(-6).map((p, i): Tx => ({ id: `tc${i}`, userId: "u-sara", kind: "commission", amount: p.commission, note: `سهم معرفی ${p.gameId === "aal" ? "آل" : p.gameId === "chelleh" ? "چله" : "آوردگاه"}`, at: p.at })),
  ...SEED_PURCHASES.filter((p) => p.gameId === "aal").slice(-5).map((p, i): Tx => ({ id: `ts${i}`, userId: "u-kaveh", kind: "sale", amount: p.devShare, note: "فروش آل", at: p.at })),
];

export const SEED_NOTICES: Notice[] = [
  { id: "n1", userId: "u-sara", text: "یک نفر با لینک تو آوردگاه را خرید. ۳۲٬۴۰۰ تومان به کیف پولت آمد.", href: "/earn", at: at(0.4), read: false },
  { id: "n2", userId: "u-kaveh", text: "آل دیروز سه فروش داشت.", href: "/studio", at: at(1), read: false },
  { id: "n3", userId: "u-admin", text: "«گوی» از رها نیک‌پی منتظر بررسی است.", href: "/admin", at: at(0.3), read: false },
];
