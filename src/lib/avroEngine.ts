// High-accuracy Avro-style Phonetic Bangla transliteration engine + suggestion dictionary

const COMMON_BANGLA_DICT: Record<string, string[]> = {
  a: ['আ', 'এ', 'অ'],
  aa: ['আ', 'আআ'],
  i: ['ই', 'ঈ', 'আই'],
  o: ['ও', 'অ'],
  u: ['উ', 'ঊ', 'ইউ'],
  e: ['এ', 'ই'],
  ami: ['আমি', 'আমী'],
  amra: ['আমরা'],
  amar: ['আমার', 'অমর'],
  amader: ['আমাদের'],
  tumi: ['তুমি'],
  tomar: ['তোমার'],
  tomra: ['তোমরা'],
  tomader: ['তোমাদের'],
  tui: ['তুই'],
  tor: ['তোর'],
  apni: ['আপনি'],
  apnar: ['আপনার'],
  apnara: ['আপনারা'],
  apnader: ['আপনাদের'],
  se: ['সে', 'যে'],
  tar: ['তার', 'তারা'],
  tader: ['তাদের'],
  ora: ['ওরা'],
  etai: ['এটাই'],
  eta: ['এটা'],
  ota: ['ওটা'],
  sheta: ['সেটা'],
  bangla: ['বাংলা', 'বাঙলা'],
  bangladesh: ['বাংলাদেশ'],
  bangladesher: ['বাংলাদেশের'],
  bangali: ['বাঙালি', 'বাঙ্গালী'],
  desh: ['দেশ'],
  bhasha: ['ভাষা'],
  kotha: ['কথা'],
  kemon: ['কেমন'],
  kemn: ['কেমন'],
  aso: ['আছো', 'আসো'],
  acho: ['আছো'],
  achen: ['আছেন'],
  achhi: ['আছি'],
  achi: ['আছি'],
  ashi: ['আসি', 'আছি'],
  ache: ['আছে'],
  ase: ['আছে', 'আসে'],
  chilo: ['ছিল', 'ছিলো'],
  silo: ['ছিলো'],
  hobe: ['হবে'],
  hoy: ['হয়'],
  holo: ['হলো', 'হল'],
  hocche: ['হচ্ছে'],
  korbo: ['করবো'],
  koro: ['করো'],
  kori: ['করি'],
  korte: ['করতে'],
  korchi: ['করছি'],
  korchhi: ['করছি'],
  koresi: ['করেছি'],
  korechi: ['করেছি'],
  kore: ['করে'],
  korben: ['করবেন'],
  bhalo: ['ভালো', 'ভাল'],
  valo: ['ভালো', 'ভাল'],
  bhalobashi: ['ভালোবাসি'],
  valobashi: ['ভালোবাসি'],
  valobasha: ['ভালোবাসা'],
  bhalobasha: ['ভালোবাসা'],
  kharap: ['খারাপ'],
  shundor: ['সুন্দর'],
  sundor: ['সুন্দর'],
  khub: ['খুব'],
  onek: ['অনেক'],
  beshi: ['বেশি'],
  kom: ['কম'],
  thik: ['ঠিক'],
  thak: ['থাক'],
  thaki: ['থাকি'],
  thako: ['থাকো'],
  thakbo: ['থাকবো'],
  dhonnobad: ['ধন্যবাদ'],
  donnobad: ['ধন্যবাদ'],
  shukriya: ['শুকরিয়া'],
  assalamu: ['আসসালামু'],
  salam: ['সালাম'],
  alaikum: ['আলাইকুম'],
  walaikum: ['ওয়ালাইকুম'],
  nomoshkar: ['নমস্কার'],
  namaskar: ['নমস্কার'],
  shuprobhat: ['সুপ্রভাত'],
  suprobhat: ['সুপ্রভাত'],
  shubho: ['শুভ'],
  shuvo: ['শুভ'],
  rat: ['রাত'],
  ratri: ['রাত্রি'],
  shokal: ['সকাল'],
  sokal: ['সকাল'],
  dupur: ['দুপুর'],
  bikal: ['বিকাল'],
  bikale: ['বিকালে'],
  shondha: ['সন্ধ্যা'],
  sondha: ['সন্ধ্যা'],
  aj: ['আজ'],
  ajke: ['আজকে'],
  kal: ['কাল'],
  kalke: ['কালকে'],
  porshu: ['পরশু'],
  din: ['দিন'],
  shomoy: ['সময়'],
  somoy: ['সময়'],
  ekhon: ['এখন'],
  akhon: ['এখন'],
  tokhon: ['তখন'],
  kokhon: ['কখন'],
  ki: ['কি', 'কী'],
  keno: ['কেন', 'কেনো'],
  kobe: ['কবে'],
  kothay: ['কোথায়'],
  kothai: ['কোথায়'],
  ke: ['কে'],
  kar: ['কার'],
  kake: ['কাকে'],
  kivabe: ['কিভাবে', 'কীভাবে'],
  kibhabe: ['কীভাবে'],
  koto: ['কত', 'কতো'],
  kon: ['কোন', 'কোণ'],
  konta: ['কোনটা'],
  kisu: ['কিছু'],
  kichu: ['কিছু'],
  shob: ['সব'],
  sob: ['সব'],
  shobai: ['সবাই'],
  sobai: ['সবাই'],
  ar: ['আর'],
  ebong: ['এবং'],
  kintu: ['কিন্তু'],
  ba: ['বা'],
  tobe: ['তবে'],
  tai: ['তাই'],
  nah: ['না'],
  na: ['না'],
  haa: ['হ্যাঁ'],
  ha: ['হ্যাঁ', 'হা'],
  hya: ['হ্যাঁ'],
  ji: ['জ্বি', 'জি'],
  jiya: ['জিয়া'],
  bhai: ['ভাই'],
  vai: ['ভাই'],
  apu: ['আপু'],
  baba: ['বাবা'],
  ma: ['মা'],
  maa: ['মা'],
  bon: ['বোন'],
  bondhu: ['বন্ধু'],
  bondu: ['বন্ধু'],
  dost: ['দোস্ত'],
  priyo: ['প্রিয়'],
  bari: ['বাড়ি'],
  basha: ['বাসা'],
  basa: ['বাসা'],
  ghor: ['ঘর'],
  dhaka: ['ঢাকা'],
  chottogram: ['চট্টগ্রাম'],
  sylhet: ['সিলেট'],
  rajshahi: ['রাজশাহী'],
  khulna: ['খুলনা'],
  barishal: ['বরিশাল'],
  rangpur: ['রংপুর'],
  mymensingh: ['ময়মনসিংহ'],
  kolkata: ['কলকাতা'],
  khabar: ['খাবার'],
  khabo: ['খাবো', 'খাব'],
  khai: ['খাই'],
  khawa: ['খাওয়া'],
  pani: ['পানি'],
  jol: ['জল'],
  bhat: ['ভাত'],
  cha: ['চা'],
  kofi: ['কফি'],
  jai: ['যাই'],
  jabo: ['যাবো', 'যাব'],
  jachi: ['যাচ্ছি'],
  jacchi: ['যাচ্ছি'],
  jawa: ['যাওয়া'],
  asho: ['আসো'],
  ashbo: ['আসবো'],
  ashchi: ['আসছি'],
  dekhbo: ['দেখবো'],
  dekho: ['দেখো'],
  dekhi: ['দেখি'],
  dekhe: ['দেখে'],
  bujhte: ['বুঝতে'],
  bujhlam: ['বুঝলাম'],
  bujhi: ['বুঝি'],
  jani: ['জানি'],
  jano: ['জানো'],
  janen: ['জানেন'],
  pari: ['পারি'],
  paro: ['পারো'],
  parbo: ['পারবো'],
  parben: ['পারবেন'],
  chai: ['চাই'],
  chao: ['চাও'],
  dao: ['দাও'],
  dibo: ['দিবো', 'দেবো'],
  debo: ['দেবো'],
  diya: ['দিয়ে'],
  diye: ['দিয়ে'],
  nao: ['নাও'],
  nibo: ['নিবো', 'নেবো'],
  bolo: ['বলো', 'বল'],
  boli: ['বলি'],
  bolbo: ['বলবো'],
  bolen: ['বলেন'],
  bolche: ['বলছে'],
  likhbo: ['লিখবো'],
  likhi: ['লিখি'],
  likhte: ['লিখতে'],
  porbo: ['পড়বো'],
  pori: ['পড়ি'],
  porte: ['পড়তে'],
  kaj: ['কাজ'],
  kormo: ['কর্ম'],
  school: ['স্কুল'],
  college: ['কলেজ'],
  university: ['বিশ্ববিদ্যালয়'],
  office: ['অফিস'],
  dokaan: ['দোকান'],
  bazar: ['বাজার'],
  taka: ['টাকা'],
  dam: ['দাম'],
  poisha: ['পয়সা'],
  gaan: ['গান'],
  boi: ['বই'],
  chobi: ['ছবি'],
  video: ['ভিডিও'],
  khela: ['খেলা'],
  cricket: ['ক্রিকেট'],
  football: ['ফুটবল'],
  manush: ['মানুষ'],
  jibon: ['জীবন'],
  prithibi: ['পৃথিবী'],
  akash: ['আকাশ'],
  brishti: ['বৃষ্টি'],
  rod: ['রোদ'],
  gorom: ['গরম'],
  thanda: ['ঠান্ডা'],
  biday: ['বিদায়'],
  allah: ['আল্লাহ'],
  hafez: ['হাফেজ'],
  inshallah: ['ইনশাআল্লাহ'],
  mashallah: ['মাশাআল্লাহ'],
  alhamdulillah: ['আলহামদুলিল্লাহ'],
  subhanallah: ['সুবহানাল্লাহ'],
  dua: ['দোয়া'],
  doa: ['দোয়া'],
  dua_koro: ['দোয়া করো'],
  maaf: ['মাফ'],
  sorry: ['দুঃখিত', 'সরি'],
  dukkhito: ['দুঃখিত'],
  welcome: ['স্বাগতম', 'ওয়েলকাম'],
  shagotom: ['স্বাগতম'],
  obhinondon: ['অভিনন্দন'],
  android: ['অ্যান্ড্রয়েড'],
  keyboard: ['কিবোর্ড'],
  phone: ['ফোন'],
  mobile: ['মোবাইল'],
  app: ['অ্যাপ'],
  apps: ['অ্যাপস'],
  message: ['মেসেজ'],
  sms: ['এসএমএস'],
  call: ['কল'],
  number: ['নম্বর'],
  email: ['ইমেইল'],
  internet: ['ইন্টারনেট'],
  wifi: ['ওয়াইফাই'],
  screen: ['স্ক্রিন'],
  setting: ['সেটিং'],
  settings: ['সেটিংস'],
  copy: ['কপি'],
  paste: ['পেস্ট'],
  save: ['সেভ'],
  share: ['শেয়ার'],
  download: ['ডাউনলোড'],
  install: ['ইনস্টল'],
  theme: ['থিম'],
  ek: ['এক'],
  dui: ['দুই'],
  tin: ['তিন'],
  char: ['চার'],
  pach: ['পাঁচ'],
  choy: ['ছয়'],
  shat: ['সাত'],
  aat: ['আট'],
  noy: ['নয়'],
  dosh: ['দশ'],
};

const COMMON_ENGLISH_WORDS = [
  'the', 'and', 'you', 'that', 'this', 'with', 'have', 'from', 'they', 'would',
  'there', 'their', 'what', 'about', 'which', 'when', 'make', 'like', 'time', 'just',
  'know', 'take', 'people', 'into', 'your', 'good', 'some', 'could', 'them', 'other',
  'than', 'then', 'look', 'only', 'come', 'over', 'think', 'also', 'back', 'after',
  'work', 'first', 'well', 'even', 'want', 'because', 'these', 'give', 'most', 'very',
  'hello', 'thanks', 'thank', 'please', 'sorry', 'today', 'tomorrow', 'morning', 'night', 'evening',
  'bangla', 'bangladesh', 'dhaka', 'android', 'keyboard', 'english', 'language', 'typing', 'message', 'phone',
  'mobile', 'screen', 'settings', 'theme', 'clipboard', 'install', 'offline', 'copy', 'paste', 'share',
  'save', 'send', 'call', 'email', 'friend', 'family', 'home', 'office', 'school', 'meeting',
  'great', 'awesome', 'nice', 'happy', 'love', 'help', 'right', 'okay', 'sure', 'ready',
  'working', 'coming', 'going', 'wait', 'minute', 'later', 'soon', 'always', 'never', 'really',
  'pretty', 'sweet', 'music', 'photo', 'video', 'update', 'download', 'open', 'close', 'delete',
];

const VOWELS: Record<string, { ind: string; kar: string }> = {
  oo: { ind: 'উ', kar: 'ু' },
  ee: { ind: 'ঈ', kar: 'ী' },
  aa: { ind: 'আ', kar: 'া' },
  oi: { ind: 'ঐ', kar: 'ৈ' },
  OI: { ind: 'ঐ', kar: 'ৈ' },
  ou: { ind: 'ঔ', kar: 'ৌ' },
  OU: { ind: 'ঔ', kar: 'ৌ' },
  au: { ind: 'ঔ', kar: 'ৌ' },
  ai: { ind: 'ঐ', kar: 'ৈ' },
  ri: { ind: 'ঋ', kar: 'ৃ' },
  a: { ind: 'আ', kar: 'া' },
  A: { ind: 'আ', kar: 'া' },
  i: { ind: 'ই', kar: 'ি' },
  I: { ind: 'ঈ', kar: 'ী' },
  u: { ind: 'উ', kar: 'ু' },
  U: { ind: 'ঊ', kar: 'ূ' },
  e: { ind: 'এ', kar: 'ে' },
  E: { ind: 'এ', kar: 'ে' },
  o: { ind: 'অ', kar: '' },
  O: { ind: 'ও', kar: 'ো' },
};

const CONSONANTS: Record<string, string> = {
  ksh: 'ক্ষ',
  Kh: 'খ',
  kh: 'খ',
  Gh: 'ঘ',
  gh: 'ঘ',
  Ch: 'ছ',
  ch: 'চ',
  Jh: 'ঝ',
  jh: 'ঝ',
  Th: 'ঠ',
  th: 'থ',
  Dh: 'ঢ',
  dh: 'ধ',
  Ph: 'ফ',
  ph: 'ফ',
  Bh: 'ভ',
  bh: 'ভ',
  Sh: 'ষ',
  sh: 'শ',
  Rh: 'ঢ়',
  rh: 'ড়',
  NG: 'ঞ',
  Ng: 'ঙ',
  ng: 'ং',
  k: 'ক',
  K: 'ক',
  g: 'গ',
  G: 'গ',
  c: 'চ',
  C: 'ছ',
  j: 'জ',
  J: 'ঝ',
  T: 'ট',
  t: 'ত',
  D: 'ড',
  d: 'দ',
  N: 'ণ',
  n: 'ন',
  p: 'প',
  P: 'ফ',
  f: 'ফ',
  F: 'ফ',
  b: 'ব',
  B: 'ব',
  v: 'ভ',
  V: 'ভ',
  m: 'ম',
  M: 'ম',
  z: 'য',
  Z: '্য',
  r: 'র',
  R: 'ড়',
  l: 'ল',
  L: 'ল',
  S: 'শ',
  s: 'স',
  h: 'হ',
  H: 'ঃ',
  y: 'য়',
  Y: 'য',
  w: 'ও',
  W: '্ব',
  q: 'ক',
  Q: 'ক',
  x: 'ক্স',
  X: 'ক্স',
};

const DIGITS_BN: Record<string, string> = {
  '0': '০',
  '1': '১',
  '2': '২',
  '3': '৩',
  '4': '৪',
  '5': '৫',
  '6': '৬',
  '7': '৭',
  '8': '৮',
  '9': '৯',
};

const MULTI_KEYS = [
  ...Object.keys(CONSONANTS),
  ...Object.keys(VOWELS),
].sort((a, b) => b.length - a.length);

export function transliteratePhonetic(raw: string): string {
  if (!raw) return '';
  const lower = raw.toLowerCase();
  if (COMMON_BANGLA_DICT[raw]) return COMMON_BANGLA_DICT[raw][0];
  if (COMMON_BANGLA_DICT[lower]) return COMMON_BANGLA_DICT[lower][0];

  let out = '';
  let i = 0;
  let afterConsonant = false;

  while (i < raw.length) {
    const ch = raw[i];

    // Explicit conjunct / hasanta
    if (ch === '+') {
      out += '্';
      afterConsonant = false;
      i += 1;
      continue;
    }

    // Chandrabindu
    if (ch === '^') {
      out += 'ঁ';
      afterConsonant = false;
      i += 1;
      continue;
    }

    // Bengali danda for dot at end
    if (ch === '.') {
      out += '।';
      afterConsonant = false;
      i += 1;
      continue;
    }

    // Digits
    if (DIGITS_BN[ch]) {
      out += DIGITS_BN[ch];
      afterConsonant = false;
      i += 1;
      continue;
    }

    // Match longest token
    let matched = '';
    for (const token of MULTI_KEYS) {
      if (raw.startsWith(token, i)) {
        matched = token;
        break;
      }
    }

    if (matched) {
      if (VOWELS[matched]) {
        const v = VOWELS[matched];
        if (afterConsonant) {
          out += v.kar;
        } else {
          // Word-initial 'o' becomes 'ও' only if capitalized or word-final standalone; otherwise 'অ'
          out += matched === 'o' && i === 0 && raw.length === 1 ? 'ও' : v.ind;
        }
        afterConsonant = false;
      } else if (CONSONANTS[matched]) {
        const c = CONSONANTS[matched];
        // Handle simple 'rr' reph or 'ksh'
        if (matched === 'Z' || matched === 'W') {
          out += c;
          afterConsonant = true;
        } else {
          // Avoid dangling double vowel-like behavior
          out += c;
          afterConsonant = !['ং', 'ঃ', 'ঁ', 'ও'].includes(c);
        }
      }
      i += matched.length;
      continue;
    }

    // Pass through punctuation/spaces/symbols
    out += ch;
    afterConsonant = false;
    i += 1;
  }

  return out;
}

export function getBanglaSuggestions(buffer: string): string[] {
  if (!buffer) return ['আমি', 'তুমি', 'বাংলা', 'কেমন', 'ধন্যবাদ', 'আসসালামু'];
  const lower = buffer.toLowerCase();
  const results: string[] = [];

  // Exact dict matches first
  if (COMMON_BANGLA_DICT[lower]) {
    results.push(...COMMON_BANGLA_DICT[lower]);
  }

  // Phonetic algorithmic output
  const auto = transliteratePhonetic(buffer);
  if (auto && !results.includes(auto)) {
    results.push(auto);
  }

  // Prefix matches from dictionary
  if (lower.length >= 1) {
    for (const [latin, bnList] of Object.entries(COMMON_BANGLA_DICT)) {
      if (latin.startsWith(lower) && latin !== lower) {
        for (const word of bnList) {
          if (!results.includes(word)) results.push(word);
          if (results.length >= 6) break;
        }
      }
      if (results.length >= 6) break;
    }
  }

  // Offer raw English fallback if user wants to keep Latin word
  if (!results.includes(buffer) && buffer.length > 0 && results.length < 6) {
    results.push(buffer);
  }

  return results.slice(0, 6);
}

export function getEnglishSuggestions(currentWord: string): string[] {
  if (!currentWord) return ['Hello', 'Thanks', 'Please', 'Okay', 'Today', 'Sure'];
  const lower = currentWord.toLowerCase();
  const isCap = currentWord[0] === currentWord[0].toUpperCase() && currentWord[0] !== currentWord[0].toLowerCase();

  const matches = COMMON_ENGLISH_WORDS.filter(
    (w) => w.startsWith(lower) && w !== lower
  ).slice(0, 4);

  const formatted = matches.map((w) => (isCap ? w[0].toUpperCase() + w.slice(1) : w));
  const out = [currentWord, ...formatted];
  return Array.from(new Set(out)).slice(0, 5);
}

export function toBanglaDigits(str: string): string {
  return str.replace(/[0-9]/g, (d) => DIGITS_BN[d] || d);
}
