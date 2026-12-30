export interface PasswordAnalysis {
  length: number;
  poolSize: number;
  entropyBits: number;
  strengthLabel: string;
  strengthLevel: 'empty' | 'weak' | 'fair' | 'strong' | 'excellent';
  checks: {
    id: string;
    label: string;
    passed: boolean;
  }[];
  crackTimes: {
    scenario: string;
    speedLabel: string;
    estimate: string;
    percent: number;
  }[];
}

const COMMON_WEAK_PATTERNS = [
  '123456',
  'password',
  'qwerty',
  'admin',
  'letmein',
  'iloveyou',
  '111111',
  'welcome',
  'bangla',
  '12345678',
];

function formatDurationBn(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0.001) return 'তাৎক্ষণিক (১ সেকেন্ডেরও কম)';
  if (seconds < 60) return `${Math.max(1, Math.round(seconds))} সেকেন্ড`;
  const minutes = seconds / 60;
  if (minutes < 60) return `${Math.round(minutes)} মিনিট`;
  const hours = minutes / 60;
  if (hours < 24) return `${Math.round(hours)} ঘণ্টা`;
  const days = hours / 24;
  if (days < 365) return `${Math.round(days)} দিন`;
  const years = days / 365;
  if (years < 1000) return `${Math.round(years)} বছর`;
  if (years < 1_000_000) return `${(years / 1000).toFixed(1)} হাজার বছর`;
  if (years < 1_000_000_000) return `${(years / 1_000_000).toFixed(1)} মিলিয়ন বছর`;
  return 'বিলিয়ন+ বছর (প্রায় অসম্ভব)';
}

export function analyzePassword(password: string): PasswordAnalysis {
  const length = password.length;
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasDigit = /[0-9]/.test(password);
  const hasSymbol = /[^a-zA-Z0-9\s]/.test(password);
  const hasNonAscii = /[^\x00-\x7F]/.test(password);
  const hasMinLen = length >= 12;
  const lower = password.toLowerCase();
  const hasCommonPattern = COMMON_WEAK_PATTERNS.some((p) => lower.includes(p));

  let poolSize = 0;
  if (hasLower) poolSize += 26;
  if (hasUpper) poolSize += 26;
  if (hasDigit) poolSize += 10;
  if (hasSymbol) poolSize += 32;
  if (hasNonAscii) poolSize += 40;
  if (poolSize === 0 && length > 0) poolSize = 10;

  let entropyBits = length > 0 ? length * Math.log2(poolSize) : 0;
  if (hasCommonPattern && entropyBits > 0) {
    entropyBits = Math.max(12, entropyBits - 28);
  }

  let strengthLevel: PasswordAnalysis['strengthLevel'] = 'empty';
  let strengthLabel = 'পাসওয়ার্ড লিখুন';

  if (length > 0) {
    if (entropyBits < 36 || hasCommonPattern) {
      strengthLevel = 'weak';
      strengthLabel = 'দুর্বল — সহজে ভাঙা সম্ভব';
    } else if (entropyBits < 56) {
      strengthLevel = 'fair';
      strengthLabel = 'মাঝারি — আরও শক্তিশালী করুন';
    } else if (entropyBits < 80) {
      strengthLevel = 'strong';
      strengthLabel = 'শক্তিশালী — ভালো সুরক্ষা';
    } else {
      strengthLevel = 'excellent';
      strengthLabel = 'অতি শক্তিশালী — চমৎকার সুরক্ষা';
    }
  }

  const guesses = entropyBits > 0 ? Math.pow(2, Math.min(entropyBits, 128)) / 2 : 0;
  const scenarios = [
    { scenario: 'সাধারণ ল্যাপটপ', speedLabel: '১০ লক্ষ / সেকেন্ড', rate: 1e6 },
    { scenario: 'উচ্চক্ষমতার GPU রিগ', speedLabel: '১০ বিলিয়ন / সেকেন্ড', rate: 1e10 },
    { scenario: 'বৃহৎ ক্লাস্টার আক্রমণ', speedLabel: '১ ট্রিলিয়ন / সেকেন্ড', rate: 1e12 },
  ];

  const crackTimes = scenarios.map((s) => {
    const seconds = guesses / s.rate;
    const logScore = seconds > 0 ? Math.min(100, Math.max(4, (Math.log10(seconds + 1) / 14) * 100)) : 0;
    return {
      scenario: s.scenario,
      speedLabel: s.speedLabel,
      estimate: length === 0 ? '—' : formatDurationBn(seconds),
      percent: length === 0 ? 0 : Math.round(logScore),
    };
  });

  return {
    length,
    poolSize,
    entropyBits: Math.round(entropyBits * 10) / 10,
    strengthLabel,
    strengthLevel,
    checks: [
      { id: 'len', label: 'কমপক্ষে ১২ অক্ষর দীর্ঘ', passed: hasMinLen },
      { id: 'lower', label: 'ছোট হাতের অক্ষর (a–z)', passed: hasLower },
      { id: 'upper', label: 'বড় হাতের অক্ষর (A–Z)', passed: hasUpper },
      { id: 'digit', label: 'সংখ্যা (0–9)', passed: hasDigit },
      { id: 'sym', label: 'বিশেষ চিহ্ন (!@#...)', passed: hasSymbol },
      { id: 'pat', label: 'সাধারণ বা সহজ প্যাটার্ন নেই', passed: length > 0 && !hasCommonPattern },
    ],
    crackTimes,
  };
}

export function generateStrongPassword(
  length: number,
  options: { upper: boolean; lower: boolean; digits: boolean; symbols: boolean }
): string {
  const pools: string[] = [];
  if (options.lower) pools.push('abcdefghijklmnopqrstuvwxyz');
  if (options.upper) pools.push('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
  if (options.digits) pools.push('0123456789');
  if (options.symbols) pools.push('!@#$%^&*()-_=+[]{}?');
  if (pools.length === 0) pools.push('abcdefghijklmnopqrstuvwxyz');

  const combined = pools.join('');
  const result: string[] = [];
  const randomBuf = new Uint32Array(length);
  crypto.getRandomValues(randomBuf);

  for (let i = 0; i < length; i++) {
    result.push(combined[randomBuf[i] % combined.length]);
  }
  return result.join('');
}

export function caesarTransform(text: string, shift: number): string {
  const normalized = ((shift % 26) + 26) % 26;
  return text.replace(/[a-zA-Z]/g, (char) => {
    const base = char <= 'Z' ? 65 : 97;
    return String.fromCharCode(((char.charCodeAt(0) - base + normalized) % 26) + base);
  });
}

export function encodeBase64Utf8(text: string): string {
  try {
    const bytes = new TextEncoder().encode(text);
    let binary = '';
    bytes.forEach((b) => {
      binary += String.fromCharCode(b);
    });
    return btoa(binary);
  } catch {
    return 'এনকোড করা যায়নি।';
  }
}

export function decodeBase64Utf8(text: string): string {
  try {
    const binary = atob(text.trim());
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return 'সঠিক Base64 ইনপুট দিন।';
  }
}

export function textToBinary(text: string): string {
  const bytes = new TextEncoder().encode(text);
  return Array.from(bytes, (b) => b.toString(2).padStart(8, '0')).join(' ');
}

export function binaryToText(binary: string): string {
  try {
    const chunks = binary.trim().split(/\s+/).filter(Boolean);
    if (chunks.length === 0) return '';
    const bytes = new Uint8Array(
      chunks.map((c) => {
        if (!/^[01]{1,8}$/.test(c)) throw new Error('Invalid');
        return parseInt(c, 2);
      })
    );
    return new TextDecoder().decode(bytes);
  } catch {
    return 'সঠিক ৮-বিট বাইনারি কোড দিন (যেমন: 01001000 01101001)।';
  }
}

export function textToHex(text: string): string {
  const bytes = new TextEncoder().encode(text);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join(' ');
}

export function hexToText(hex: string): string {
  try {
    const clean = hex.trim().replace(/\s+/g, '');
    if (!clean) return '';
    if (!/^[0-9a-fA-F]+$/.test(clean) || clean.length % 2 !== 0) {
      throw new Error('Invalid');
    }
    const bytes = new Uint8Array(clean.length / 2);
    for (let i = 0; i < clean.length; i += 2) {
      bytes[i / 2] = parseInt(clean.slice(i, i + 2), 16);
    }
    return new TextDecoder().decode(bytes);
  } catch {
    return 'সঠিক হেক্সাডেসিমাল ইনপুট দিন (যেমন: 48 69)।';
  }
}

export async function sha256Hex(text: string): Promise<string> {
  if (!text) return '';
  const data = new TextEncoder().encode(text);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function detectSqlInjectionPattern(input: string): {
  suspicious: boolean;
  reason: string;
} {
  const normalized = input.toLowerCase();
  if (/'\s*or\s+['"]?1['"]?\s*=\s*['"]?1|'\s*or\s+true|--|\/\*|\bunion\b|\bdrop\b/i.test(normalized)) {
    return {
      suspicious: true,
      reason: 'ইনপুটে SQL লজিক পরিবর্তনকারী কোড (যেমন \' OR 1=1 বা -- মন্তব্য চিহ্ন) শনাক্ত হয়েছে।',
    };
  }
  return {
    suspicious: false,
    reason: 'সাধারণ টেক্সট ইনপুট হিসেবে শনাক্ত হয়েছে।',
  };
}

export function detectXssPattern(input: string): {
  suspicious: boolean;
  reason: string;
} {
  if (/<\s*script|onerror\s*=|onload\s*=|javascript:|<\s*img|<\s*svg/i.test(input)) {
    return {
      suspicious: true,
      reason: 'ইনপুটে HTML/JavaScript ট্যাগ বা ইভেন্ট হ্যান্ডলার পাওয়া গেছে, যা এস্কেপ না করলে ব্রাউজারে স্ক্রিপ্ট চলার ঝুঁকি তৈরি করে।',
    };
  }
  return {
    suspicious: false,
    reason: 'ইনপুটে কোনো ক্ষতিকর স্ক্রিপ্ট প্যাটার্ন নেই।',
  };
}
