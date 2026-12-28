export type KeyboardMode = 'bn-phonetic' | 'bn-jatiya' | 'bn-probhat' | 'en';
export type SymbolPage = 'none' | 'sym1' | 'sym2';
export type ThemeId = 'classic' | 'daylight' | 'slate' | 'emerald' | 'paper';

export interface KeyboardTheme {
  id: ThemeId;
  nameBn: string;
  nameEn: string;
  isDark: boolean;
  swatch: string;
  surface: string;
  keyBg: string;
  keyText: string;
  keyBorder: string;
  fnKeyBg: string;
  fnKeyText: string;
  accentBg: string;
  accentText: string;
  popupBg: string;
  popupText: string;
  toolbarBg: string;
  toolbarBorder: string;
  suggestionChip: string;
}

export const KEYBOARD_THEMES: Record<ThemeId, KeyboardTheme> = {
  classic: {
    id: 'classic',
    nameBn: 'ক্লাসিক ডার্ক',
    nameEn: 'Classic Dark',
    isDark: true,
    swatch: '#3a3a3a',
    surface: 'bg-[#1a1a1a]',
    keyBg: 'bg-[#454545] active:bg-[#5c5c5c] shadow-[0_1px_0_rgba(0,0,0,0.6)]',
    keyText: 'text-[#f2f2f2]',
    keyBorder: 'border border-[#525252]/40',
    fnKeyBg: 'bg-[#262626] active:bg-[#3a3a3a] shadow-[0_1px_0_rgba(0,0,0,0.6)]',
    fnKeyText: 'text-[#e5e5e5]',
    accentBg: 'bg-[#262626] active:bg-[#3a3a3a] shadow-[0_1px_0_rgba(0,0,0,0.6)]',
    accentText: 'text-white',
    popupBg: 'bg-[#5c5c5c]',
    popupText: 'text-white',
    toolbarBg: 'bg-[#262626]',
    toolbarBorder: 'border-[#333333]',
    suggestionChip: 'text-[#e5e5e5] hover:bg-white/10',
  },
  daylight: {
    id: 'daylight',
    nameBn: 'ডেলাইট',
    nameEn: 'Daylight',
    isDark: false,
    swatch: '#e8edf2',
    surface: 'bg-[#e9edf2]',
    keyBg: 'bg-white active:bg-slate-200 shadow-[0_1px_0_rgba(15,23,42,0.18)]',
    keyText: 'text-slate-900',
    keyBorder: 'border border-slate-200/70',
    fnKeyBg: 'bg-[#d4dce6] active:bg-[#c3ceda] shadow-[0_1px_0_rgba(15,23,42,0.14)]',
    fnKeyText: 'text-slate-800',
    accentBg: 'bg-[#066F61] active:bg-[#05584d] shadow-[0_1px_0_rgba(0,0,0,0.2)]',
    accentText: 'text-white',
    popupBg: 'bg-slate-900',
    popupText: 'text-white',
    toolbarBg: 'bg-[#f4f6f9]',
    toolbarBorder: 'border-slate-200/90',
    suggestionChip: 'text-slate-800 hover:bg-slate-200/70',
  },
  slate: {
    id: 'slate',
    nameBn: 'নাইট স্লেট',
    nameEn: 'Night Slate',
    isDark: true,
    swatch: '#161f29',
    surface: 'bg-[#121922]',
    keyBg: 'bg-[#222d3b] active:bg-[#314052] shadow-[0_1px_0_rgba(0,0,0,0.45)]',
    keyText: 'text-slate-100',
    keyBorder: 'border border-slate-700/40',
    fnKeyBg: 'bg-[#1a2430] active:bg-[#273545] shadow-[0_1px_0_rgba(0,0,0,0.4)]',
    fnKeyText: 'text-slate-300',
    accentBg: 'bg-[#0d9488] active:bg-[#0f766e] shadow-[0_1px_0_rgba(0,0,0,0.35)]',
    accentText: 'text-white',
    popupBg: 'bg-[#f1f5f9]',
    popupText: 'text-slate-900',
    toolbarBg: 'bg-[#161f2a]',
    toolbarBorder: 'border-slate-800',
    suggestionChip: 'text-slate-100 hover:bg-slate-700/60',
  },
  emerald: {
    id: 'emerald',
    nameBn: 'পদ্মা সবুজ',
    nameEn: 'Padma Teal',
    isDark: true,
    swatch: '#0c2624',
    surface: 'bg-[#0a211f]',
    keyBg: 'bg-[#143734] active:bg-[#1f4d49] shadow-[0_1px_0_rgba(0,0,0,0.45)]',
    keyText: 'text-teal-50',
    keyBorder: 'border border-teal-700/35',
    fnKeyBg: 'bg-[#0f2c29] active:bg-[#19403c] shadow-[0_1px_0_rgba(0,0,0,0.4)]',
    fnKeyText: 'text-teal-200',
    accentBg: 'bg-[#14b8a6] active:bg-[#0d9488] shadow-[0_1px_0_rgba(0,0,0,0.3)]',
    accentText: 'text-slate-950',
    popupBg: 'bg-teal-50',
    popupText: 'text-teal-950',
    toolbarBg: 'bg-[#0d2825]',
    toolbarBorder: 'border-teal-900/80',
    suggestionChip: 'text-teal-50 hover:bg-teal-800/50',
  },
  paper: {
    id: 'paper',
    nameBn: 'উষ্ণ কাগজ',
    nameEn: 'Warm Paper',
    isDark: false,
    swatch: '#ece7de',
    surface: 'bg-[#e7e1d6]',
    keyBg: 'bg-[#fcfaf6] active:bg-[#e9e2d5] shadow-[0_1px_0_rgba(68,64,60,0.2)]',
    keyText: 'text-stone-900',
    keyBorder: 'border border-stone-300/60',
    fnKeyBg: 'bg-[#d8d0c3] active:bg-[#c8bfb0] shadow-[0_1px_0_rgba(68,64,60,0.16)]',
    fnKeyText: 'text-stone-800',
    accentBg: 'bg-[#0f766e] active:bg-[#115e59] shadow-[0_1px_0_rgba(0,0,0,0.2)]',
    accentText: 'text-white',
    popupBg: 'bg-stone-900',
    popupText: 'text-stone-50',
    toolbarBg: 'bg-[#f3efe7]',
    toolbarBorder: 'border-stone-300/70',
    suggestionChip: 'text-stone-800 hover:bg-stone-300/60',
  },
};

export interface KeyDef {
  label: string;
  sub?: string;
  value: string;
  shiftLabel?: string;
  shiftValue?: string;
  alts?: string[];
}

export const EN_ROWS: KeyDef[][] = [
  [
    { label: 'q', value: 'q', sub: '1' },
    { label: 'w', value: 'w', sub: '2' },
    { label: 'e', value: 'e', sub: '3' },
    { label: 'r', value: 'r', sub: '4' },
    { label: 't', value: 't', sub: '5' },
    { label: 'y', value: 'y', sub: '6' },
    { label: 'u', value: 'u', sub: '7' },
    { label: 'i', value: 'i', sub: '8' },
    { label: 'o', value: 'o', sub: '9' },
    { label: 'p', value: 'p', sub: '0' },
  ],
  [
    { label: 'a', value: 'a' },
    { label: 's', value: 's' },
    { label: 'd', value: 'd' },
    { label: 'f', value: 'f' },
    { label: 'g', value: 'g' },
    { label: 'h', value: 'h' },
    { label: 'j', value: 'j' },
    { label: 'k', value: 'k' },
    { label: 'l', value: 'l' },
  ],
  [
    { label: 'z', value: 'z' },
    { label: 'x', value: 'x' },
    { label: 'c', value: 'c' },
    { label: 'v', value: 'v' },
    { label: 'b', value: 'b' },
    { label: 'n', value: 'n' },
    { label: 'm', value: 'm' },
  ],
];

// Phonetic keycaps show Latin key + subtle Bangla phonetic hint
export const BN_PHONETIC_ROWS: KeyDef[][] = [
  [
    { label: 'q', value: 'q', sub: 'ক' },
    { label: 'w', value: 'w', sub: '্ব' },
    { label: 'e', value: 'e', sub: 'এ' },
    { label: 'r', value: 'r', sub: 'র' },
    { label: 't', value: 't', sub: 'ত/ট' },
    { label: 'y', value: 'y', sub: 'য়' },
    { label: 'u', value: 'u', sub: 'উ' },
    { label: 'i', value: 'i', sub: 'ই' },
    { label: 'o', value: 'o', sub: 'ও/অ' },
    { label: 'p', value: 'p', sub: 'প' },
  ],
  [
    { label: 'a', value: 'a', sub: 'আ' },
    { label: 's', value: 's', sub: 'স/শ' },
    { label: 'd', value: 'd', sub: 'দ/ড' },
    { label: 'f', value: 'f', sub: 'ফ' },
    { label: 'g', value: 'g', sub: 'গ' },
    { label: 'h', value: 'h', sub: 'হ' },
    { label: 'j', value: 'j', sub: 'জ' },
    { label: 'k', value: 'k', sub: 'ক' },
    { label: 'l', value: 'l', sub: 'ল' },
  ],
  [
    { label: 'z', value: 'z', sub: 'য' },
    { label: 'x', value: 'x', sub: 'ক্স' },
    { label: 'c', value: 'c', sub: 'চ' },
    { label: 'v', value: 'v', sub: 'ভ' },
    { label: 'b', value: 'b', sub: 'ব' },
    { label: 'n', value: 'n', sub: 'ন' },
    { label: 'm', value: 'm', sub: 'ম' },
  ],
];

// Exact Jatiya (National) Fixed Bangla Layout matching user screenshot (Ridmik-style)
export const BN_JATIYA_ROWS: KeyDef[][] = [
  [
    { label: 'ঙ', value: 'ঙ', shiftLabel: 'ং', shiftValue: 'ং', sub: 'ং', alts: ['ং'] },
    { label: 'য', value: 'য', shiftLabel: 'য়', shiftValue: 'য়', sub: 'য়', alts: ['য়'] },
    { label: 'ড', value: 'ড', shiftLabel: 'ঢ', shiftValue: 'ঢ', sub: 'ঢ', alts: ['ঢ'] },
    { label: 'প', value: 'প', shiftLabel: 'ফ', shiftValue: 'ফ', sub: 'ফ', alts: ['ফ'] },
    { label: 'ট', value: 'ট', shiftLabel: 'ঠ', shiftValue: 'ঠ', sub: 'ঠ', alts: ['ঠ'] },
    { label: 'চ', value: 'চ', shiftLabel: 'ছ', shiftValue: 'ছ', sub: 'ছ', alts: ['ছ'] },
    { label: 'জ', value: 'জ', shiftLabel: 'ঝ', shiftValue: 'ঝ', sub: 'ঝ', alts: ['ঝ', 'জ্ঞ'] },
    { label: 'হ', value: 'হ', shiftLabel: 'ঞ', shiftValue: 'ঞ', sub: 'ঞ', alts: ['ঞ', 'ঃ'] },
    { label: 'গ', value: 'গ', shiftLabel: 'ঘ', shiftValue: 'ঘ', sub: 'ঘ', alts: ['ঘ'] },
    { label: 'ড়', value: 'ড়', shiftLabel: 'ঢ়', shiftValue: 'ঢ়', sub: 'ঢ়', alts: ['ঢ়'] },
  ],
  [
    { label: 'ৃ', value: 'ৃ', shiftLabel: 'ঋ', shiftValue: 'ঋ', sub: 'ঋ', alts: ['ঋ', 'র্'] },
    { label: 'ু', value: 'ু', shiftLabel: 'উ', shiftValue: 'উ', sub: 'উ', alts: ['উ', 'ূ', 'ঊ'] },
    { label: 'ি', value: 'ি', shiftLabel: 'ই', shiftValue: 'ই', sub: 'ই', alts: ['ই', 'ী', 'ঈ'] },
    { label: 'া', value: 'া', shiftLabel: 'আ', shiftValue: 'আ', sub: 'আ', alts: ['আ', 'অ'] },
    { label: '্', value: '্', shiftLabel: '্', shiftValue: '্', alts: ['ৎ', 'ঃ', 'ঁ', 'র্', 'ক্ষ', 'জ্ঞ', '৳'] },
    { label: 'ব', value: 'ব', shiftLabel: 'ভ', shiftValue: 'ভ', sub: 'ভ', alts: ['ভ'] },
    { label: 'ক', value: 'ক', shiftLabel: 'খ', shiftValue: 'খ', sub: 'খ', alts: ['খ', 'ক্ষ'] },
    { label: 'ত', value: 'ত', shiftLabel: 'থ', shiftValue: 'থ', sub: 'থ', alts: ['থ', 'ৎ'] },
    { label: 'দ', value: 'দ', shiftLabel: 'ধ', shiftValue: 'ধ', sub: 'ধ', alts: ['ধ'] },
  ],
  [
    { label: '্র', value: '্র', shiftLabel: '্য', shiftValue: '্য', sub: '্য', alts: ['্য', 'র্'] },
    { label: 'ো', value: 'ো', shiftLabel: 'ও', shiftValue: 'ও', sub: 'ও', alts: ['ও', 'ৌ', 'ঔ'] },
    { label: 'ে', value: 'ে', shiftLabel: 'এ', shiftValue: 'এ', sub: 'এ', alts: ['এ', 'ৈ', 'ঐ'] },
    { label: 'র', value: 'র', shiftLabel: 'ল', shiftValue: 'ল', sub: 'ল', alts: ['ল'] },
    { label: 'ন', value: 'ন', shiftLabel: 'ণ', shiftValue: 'ণ', sub: 'ণ', alts: ['ণ', 'ঁ'] },
    { label: 'স', value: 'স', shiftLabel: 'ষ', shiftValue: 'ষ', sub: 'ষ', alts: ['ষ'] },
    { label: 'ম', value: 'ম', shiftLabel: 'শ', shiftValue: 'শ', sub: 'শ', alts: ['শ'] },
  ],
];

// Hardware QWERTY -> Exact Jatiya (National) character map
export const JATIYA_HARDWARE_MAP: Record<string, string> = {
  q: 'ঙ', Q: 'ং', w: 'য', W: 'য়', e: 'ড', E: 'ঢ', r: 'প', R: 'ফ', t: 'ট', T: 'ঠ',
  y: 'চ', Y: 'ছ', u: 'জ', U: 'ঝ', i: 'হ', I: 'ঞ', o: 'গ', O: 'ঘ', p: 'ড়', P: 'ঢ়',
  a: 'ৃ', A: 'ঋ', s: 'ু', S: 'উ', d: 'ি', D: 'ই', f: 'া', F: 'আ', g: '্', G: 'ৎ',
  h: 'ব', H: 'ভ', j: 'ক', J: 'খ', k: 'ত', K: 'থ', l: 'দ', L: 'ধ',
  z: '্র', Z: '্য', x: 'ো', X: 'ও', c: 'ে', C: 'এ', v: 'র', V: 'ল', b: 'ন', B: 'ণ',
  n: 'স', N: 'ষ', m: 'ম', M: 'শ',
};

// Standard Probhat Bangla Layout (famous from Ridmik Keyboard)
export const BN_PROBHAT_ROWS: KeyDef[][] = [
  [
    { label: 'দ', value: 'দ', shiftLabel: 'ধ', shiftValue: 'ধ', sub: 'ধ', alts: ['ধ'] },
    { label: 'ূ', value: 'ূ', shiftLabel: 'ঊ', shiftValue: 'ঊ', sub: 'ঊ', alts: ['ঊ'] },
    { label: 'ী', value: 'ী', shiftLabel: 'ঈ', shiftValue: 'ঈ', sub: 'ঈ', alts: ['ঈ'] },
    { label: 'র', value: 'র', shiftLabel: 'ড়', shiftValue: 'ড়', sub: 'ড়', alts: ['ড়', 'ঢ়', 'র্'] },
    { label: 'ট', value: 'ট', shiftLabel: 'ঠ', shiftValue: 'ঠ', sub: 'ঠ', alts: ['ঠ'] },
    { label: 'এ', value: 'এ', shiftLabel: 'ঐ', shiftValue: 'ঐ', sub: 'ঐ', alts: ['ঐ'] },
    { label: 'ু', value: 'ু', shiftLabel: 'উ', shiftValue: 'উ', sub: 'উ', alts: ['উ'] },
    { label: 'ি', value: 'ি', shiftLabel: 'ই', shiftValue: 'ই', sub: 'ই', alts: ['ই'] },
    { label: 'ও', value: 'ও', shiftLabel: 'ঔ', shiftValue: 'ঔ', sub: 'ঔ', alts: ['ঔ'] },
    { label: 'প', value: 'প', shiftLabel: 'ফ', shiftValue: 'ফ', sub: 'ফ', alts: ['ফ'] },
  ],
  [
    { label: 'া', value: 'া', shiftLabel: 'অ', shiftValue: 'অ', sub: 'অ', alts: ['অ', 'আ'] },
    { label: 'স', value: 'স', shiftLabel: 'ষ', shiftValue: 'ষ', sub: 'ষ', alts: ['ষ'] },
    { label: 'ড', value: 'ড', shiftLabel: 'ঢ', shiftValue: 'ঢ', sub: 'ঢ', alts: ['ঢ'] },
    { label: 'ত', value: 'ত', shiftLabel: 'থ', shiftValue: 'থ', sub: 'থ', alts: ['থ', 'ৎ'] },
    { label: 'গ', value: 'গ', shiftLabel: 'ঘ', shiftValue: 'ঘ', sub: 'ঘ', alts: ['ঘ'] },
    { label: 'হ', value: 'হ', shiftLabel: 'ঃ', shiftValue: 'ঃ', sub: 'ঃ', alts: ['ঃ'] },
    { label: 'জ', value: 'জ', shiftLabel: 'ঝ', shiftValue: 'ঝ', sub: 'ঝ', alts: ['ঝ', 'জ্ঞ'] },
    { label: 'ক', value: 'ক', shiftLabel: 'খ', shiftValue: 'খ', sub: 'খ', alts: ['খ', 'ক্ষ'] },
    { label: 'ল', value: 'ল', shiftLabel: 'ং', shiftValue: 'ং', sub: 'ং', alts: ['ং', 'ঙ'] },
  ],
  [
    { label: 'য়', value: 'য়', shiftLabel: 'য', shiftValue: 'য', sub: 'য', alts: ['য', '্য'] },
    { label: 'শ', value: 'শ', shiftLabel: 'ঢ়', shiftValue: 'ঢ়', sub: 'ঢ়', alts: ['ঢ়'] },
    { label: 'চ', value: 'চ', shiftLabel: 'ছ', shiftValue: 'ছ', sub: 'ছ', alts: ['ছ'] },
    { label: 'আ', value: 'আ', shiftLabel: 'ঋ', shiftValue: 'ঋ', sub: 'ঋ', alts: ['ঋ', 'ৃ'] },
    { label: 'ব', value: 'ব', shiftLabel: 'ভ', shiftValue: 'ভ', sub: 'ভ', alts: ['ভ'] },
    { label: 'ন', value: 'ন', shiftLabel: 'ণ', shiftValue: 'ণ', sub: 'ণ', alts: ['ণ', 'ঞ', 'ঁ'] },
    { label: 'ম', value: 'ম', shiftLabel: '্', shiftValue: '্', sub: '্', alts: ['্', '্র', '্য', '৳'] },
  ],
];

// Hardware QWERTY -> Probhat character map
export const PROBHAT_HARDWARE_MAP: Record<string, string> = {
  q: 'দ', Q: 'ধ', w: 'ূ', W: 'ঊ', e: 'ী', E: 'ঈ', r: 'র', R: 'ড়', t: 'ট', T: 'ঠ',
  y: 'এ', Y: 'ঐ', u: 'ু', U: 'উ', i: 'ি', I: 'ই', o: 'ও', O: 'ঔ', p: 'প', P: 'ফ',
  a: 'া', A: 'অ', s: 'স', S: 'ষ', d: 'ড', D: 'ঢ', f: 'ত', F: 'থ', g: 'গ', G: 'ঘ',
  h: 'হ', H: 'ঃ', j: 'জ', J: 'ঝ', k: 'ক', K: 'খ', l: 'ল', L: 'ং',
  z: 'য়', Z: 'য', x: 'শ', X: 'ঢ়', c: 'চ', C: 'ছ', v: 'আ', V: 'ঋ', b: 'ব', B: 'ভ',
  n: 'ন', N: 'ণ', m: 'ম', M: '্',
};

// Map hasanta + kar-sign to standalone vowel when pressed at word start (Ridmik Jatiya behavior)
export const JATIYA_KAR_TO_VOWEL: Record<string, string> = {
  'া': 'আ',
  'ি': 'ই',
  'ী': 'ঈ',
  'ু': 'উ',
  'ূ': 'ঊ',
  'ৃ': 'ঋ',
  'ে': 'এ',
  'ৈ': 'ঐ',
  'ো': 'ও',
  'ৌ': 'ঔ',
};

export const BN_JATIYA_EXTRA_STRIP: KeyDef[] = [
  { label: 'অ', value: 'অ' },
  { label: 'ঈ', value: 'ঈ' },
  { label: 'ঊ', value: 'ঊ' },
  { label: 'ঐ', value: 'ঐ' },
  { label: 'ঔ', value: 'ঔ' },
  { label: 'ী', value: 'ী' },
  { label: 'ূ', value: 'ূ' },
  { label: 'ৈ', value: 'ৈ' },
  { label: 'ৌ', value: 'ৌ' },
  { label: 'র্', value: 'র্' },
  { label: 'ৎ', value: 'ৎ' },
  { label: 'ঃ', value: 'ঃ' },
  { label: 'ঁ', value: 'ঁ' },
  { label: 'ক্ষ', value: 'ক্ষ' },
  { label: 'জ্ঞ', value: 'জ্ঞ' },
  { label: '৳', value: '৳' },
];

export const SYMBOL_ROWS_1_EN: KeyDef[][] = [
  [
    { label: '1', value: '1' }, { label: '2', value: '2' }, { label: '3', value: '3' },
    { label: '4', value: '4' }, { label: '5', value: '5' }, { label: '6', value: '6' },
    { label: '7', value: '7' }, { label: '8', value: '8' }, { label: '9', value: '9' },
    { label: '0', value: '0' },
  ],
  [
    { label: '@', value: '@' }, { label: '#', value: '#' }, { label: '৳', value: '৳' },
    { label: '_', value: '_' }, { label: '&', value: '&' }, { label: '-', value: '-' },
    { label: '+', value: '+' }, { label: '(', value: '(' }, { label: ')', value: ')' },
  ],
  [
    { label: '*', value: '*' }, { label: '"', value: '"' }, { label: "'", value: "'" },
    { label: ':', value: ':' }, { label: ';', value: ';' }, { label: '!', value: '!' },
    { label: '?', value: '?' },
  ],
];

export const SYMBOL_ROWS_1_BN: KeyDef[][] = [
  [
    { label: '১', value: '১' }, { label: '২', value: '২' }, { label: '৩', value: '৩' },
    { label: '৪', value: '৪' }, { label: '৫', value: '৫' }, { label: '৬', value: '৬' },
    { label: '৭', value: '৭' }, { label: '৮', value: '৮' }, { label: '৯', value: '৯' },
    { label: '০', value: '০' },
  ],
  [
    { label: '৳', value: '৳' }, { label: '।', value: '।' }, { label: '@', value: '@' },
    { label: '#', value: '#' }, { label: '_', value: '_' }, { label: '-', value: '-' },
    { label: '+', value: '+' }, { label: '(', value: '(' }, { label: ')', value: ')' },
  ],
  [
    { label: '*', value: '*' }, { label: '“', value: '“' }, { label: '”', value: '”' },
    { label: ':', value: ':' }, { label: ';', value: ';' }, { label: '!', value: '!' },
    { label: '?', value: '?' },
  ],
];

export const SYMBOL_ROWS_2: KeyDef[][] = [
  [
    { label: '~', value: '~' }, { label: '`', value: '`' }, { label: '|', value: '|' },
    { label: '•', value: '•' }, { label: '√', value: '√' }, { label: 'π', value: 'π' },
    { label: '÷', value: '÷' }, { label: '×', value: '×' }, { label: '$', value: '$' },
    { label: '€', value: '€' },
  ],
  [
    { label: '%', value: '%' }, { label: '^', value: '^' }, { label: '=', value: '=' },
    { label: '{', value: '{' }, { label: '}', value: '}' }, { label: '\\', value: '\\' },
    { label: '/', value: '/' }, { label: '[', value: '[' }, { label: ']', value: ']' },
  ],
  [
    { label: '<', value: '<' }, { label: '>', value: '>' }, { label: '«', value: '«' },
    { label: '»', value: '»' }, { label: '—', value: '—' }, { label: '…', value: '…' },
    { label: '©', value: '©' },
  ],
];

export const NUMBER_ROW_EN = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
export const NUMBER_ROW_BN = ['১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯', '০'];

export const EMOJI_CATEGORIES: { id: string; label: string; icon: string; items: string[] }[] = [
  {
    id: 'smile',
    label: 'মুখভঙ্গি',
    icon: '😊',
    items: [
      '😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂', '🙂', '😊',
      '😇', '🥰', '😍', '🤩', '😘', '😋', '😜', '🤪', '😎', '🤓',
      '🤔', '🤭', '🤫', '😐', '😑', '😔', '😢', '😭', '😡', '🤯',
      '😴', '😷', '🤒', '🥳', '🥺', '🙏', '🤝', '🤗', '🙄', '😬',
    ],
  },
  {
    id: 'hands',
    label: 'ইশারা ও ভালোবাসা',
    icon: '❤️',
    items: [
      '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '💕', '💖',
      '👍', '👎', '👌', '✌️', '🤞', '🤟', '👏', '🙌', '🤲', '🙏',
      '💪', '✍️', '👋', '🤝', '🔥', '✨', '⭐', '🌟', '💯', '🎉',
      '💐', '🌹', '🌺', '🌸', '☀️', '🌙', '🌧️', '🌈', '☕', '🍵',
    ],
  },
  {
    id: 'daily',
    label: 'দৈনন্দিন',
    icon: '🇧🇩',
    items: [
      '🇧🇩', '📱', '💻', '⌨️', '📞', '📧', '💬', '📝', '📚', '🏠',
      '🏢', '🚗', '🚌', '✈️', '⏰', '📅', '💰', '🛒', '🍚', '🍛',
      '🫖', '🥭', '🍌', '🍎', '🎂', '⚽', '🏏', '🎵', '📸', '🎬',
      '✅', '❌', '⚠️', 'ℹ️', '➡️', '⬅️', '⬆️', '⬇️', '🔗', '📌',
    ],
  },
];

export interface SavedSnippet {
  id: string;
  label: string;
  text: string;
  lang: 'bn' | 'en';
}

export const DEFAULT_SNIPPETS: SavedSnippet[] = [
  {
    id: 's1',
    label: 'সালাম',
    text: 'আসসালামু আলাইকুম, কেমন আছেন?',
    lang: 'bn',
  },
  {
    id: 's2',
    label: 'ধন্যবাদ',
    text: 'অনেক ধন্যবাদ! খুব উপকার হলো।',
    lang: 'bn',
  },
  {
    id: 's3',
    label: 'ব্যস্ত আছি',
    text: 'এখন একটু ব্যস্ত আছি, পরে কল করছি।',
    lang: 'bn',
  },
  {
    id: 's4',
    label: 'Quick Reply',
    text: 'Thanks for your message! I will get back to you shortly.',
    lang: 'en',
  },
  {
    id: 's5',
    label: 'শুভ সকাল',
    text: 'শুভ সকাল! আজকের দিনটি সুন্দর কাটুক।',
    lang: 'bn',
  },
];

export interface KeyboardSettings {
  theme: ThemeId;
  showNumberRow: boolean;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  showKeyPopup: boolean;
  keyHeight: 'compact' | 'normal' | 'tall';
  fontScale: 'normal' | 'large';
  autoSpaceOnSuggestion: boolean;
  defaultMode: KeyboardMode;
}

export const DEFAULT_SETTINGS: KeyboardSettings = {
  theme: 'classic',
  showNumberRow: false,
  soundEnabled: false,
  hapticsEnabled: true,
  showKeyPopup: true,
  keyHeight: 'tall',
  fontScale: 'large',
  autoSpaceOnSuggestion: true,
  defaultMode: 'bn-jatiya',
};

export interface ApkBuildConfig {
  appName: string;
  imeName: string;
  packageId: string;
  versionName: string;
  versionCode: number;
  minSdk: 24 | 30;
  defaultTheme: ThemeId;
  defaultMode: KeyboardMode;
  showNumberRow: boolean;
  hapticsEnabled: boolean;
  showKeyPopup: boolean;
  autoSpaceOnSuggestion: boolean;
  keyHeight: 'compact' | 'normal' | 'tall';
}

export const DEFAULT_APK_CONFIG: ApkBuildConfig = {
  appName: 'বর্ণমালা কিবোর্ড',
  imeName: 'বর্ণমালা বাংলা ও ইংলিশ কিবোর্ড',
  packageId: 'com.bornomala.keyboard',
  versionName: '1.0.0',
  versionCode: 1,
  minSdk: 24,
  defaultTheme: 'classic',
  defaultMode: 'bn-jatiya',
  showNumberRow: false,
  hapticsEnabled: true,
  showKeyPopup: true,
  autoSpaceOnSuggestion: true,
  keyHeight: 'normal',
};
