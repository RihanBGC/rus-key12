export interface Mission {
  id: string;
  number: string;
  title: string;
  category: string;
  difficulty: 'সহজ' | 'মাঝারি' | 'চ্যালেঞ্জিং';
  points: number;
  objective: string;
  flag: string;
  hints: string[];
  conceptTitle: string;
  conceptBody: string;
  quickCommands: string[];
}

export interface VirtualFile {
  type: 'file';
  content: string;
  hidden?: boolean;
}

export interface VirtualDir {
  type: 'dir';
  children: Record<string, VirtualNode>;
  hidden?: boolean;
}

export type VirtualNode = VirtualFile | VirtualDir;

export interface SimulatedHost {
  ip: string;
  hostname: string;
  role: string;
  os: string;
  ports: Array<{
    port: number;
    service: string;
    state: 'open' | 'filtered';
    version: string;
  }>;
  note: string;
}

export const MISSIONS: Mission[] = [
  {
    id: 'recon-basics',
    number: '01',
    title: 'টার্মিনাল ও ফাইল পরিচিতি',
    category: 'মৌলিক লিনাক্স',
    difficulty: 'সহজ',
    points: 50,
    objective: 'হোম ডিরেক্টরির ফাইলগুলো দেখুন এবং readme.txt পড়ে প্রথম ফ্ল্যাগটি সংগ্রহ করুন।',
    flag: 'FLAG{terminal_basics_ok}',
    hints: [
      'ফাইলের তালিকা দেখতে ls কমান্ড লিখুন।',
      'ফাইলের ভেতরের লেখা পড়তে cat readme.txt লিখুন।',
    ],
    conceptTitle: 'কেন টার্মিনাল জানা জরুরি?',
    conceptBody:
      'সার্ভার পরিচালনা, লগ বিশ্লেষণ এবং নিরাপত্তা নিরীক্ষার প্রায় সব কাজ কমান্ড লাইন ইন্টারফেসে করা হয়। গ্রাফিকাল মেনুতে যা দেখা যায় না, টার্মিনালের মাধ্যমে তা দ্রুত খুঁজে বের করা যায়।',
    quickCommands: ['help', 'ls', 'cat readme.txt'],
  },
  {
    id: 'hidden-vault',
    number: '02',
    title: 'লুকানো ফাইল অনুসন্ধান',
    category: 'ফাইল সিস্টেম',
    difficulty: 'সহজ',
    points: 75,
    objective: 'লিনাক্সে ডট (.) দিয়ে শুরু হওয়া ফাইল ও ফোল্ডার লুকানো থাকে। লুকানো .vault ফোল্ডার খুঁজে ভেতরের ফ্ল্যাগ বের করুন।',
    flag: 'FLAG{hidden_dotfiles_found}',
    hints: [
      'লুকানো ফাইলসহ তালিকা দেখতে ls -la কমান্ড ব্যবহার করুন।',
      'ফোল্ডারে ঢুকতে cd .vault লিখুন, তারপর ls ও cat secret.txt দিন।',
    ],
    conceptTitle: 'সিকিউরিটি থ্রু অবস্কিউরিটি নিরাপদ নয়',
    conceptBody:
      'শুধু ফাইলের নামের আগে ডট বসিয়ে লুকিয়ে রাখলে সেটি সুরক্ষিত হয় না। প্রকৃত নিরাপত্তার জন্য সঠিক ফাইল পারমিশন এবং এনক্রিপশন ব্যবহার করতে হয়।',
    quickCommands: ['ls -la', 'cd .vault', 'cat secret.txt'],
  },
  {
    id: 'port-scan',
    number: '03',
    title: 'সার্ভার পোর্ট স্ক্যান সিমুলেশন',
    category: 'নেটওয়ার্ক নিরাপত্তা',
    difficulty: 'মাঝারি',
    points: 100,
    objective: 'অভ্যন্তরীণ ল্যাব নেটওয়ার্কে কোন ডিভাইসগুলো সচল আছে তা দেখুন এবং 10.0.14.20 সার্ভারের খোলা সার্ভিসগুলো পরীক্ষা করুন।',
    flag: 'FLAG{open_port_audit_20}',
    hints: [
      'নেটওয়ার্কের হোস্ট তালিকা দেখতে hosts কমান্ড চালান।',
      '10.0.14.20 আইপিতে সিমুলেটেড স্ক্যান চালাতে scan 10.0.14.20 লিখুন।',
    ],
    conceptTitle: 'অপ্রয়োজনীয় খোলা পোর্ট ঝুঁকিপূর্ণ',
    conceptBody:
      'প্রতিটি খোলা পোর্টের পেছনে একটি সার্ভিস চলে। কোনো সার্ভিস পুরোনো বা অপ্রয়োজনীয় হলে সেটিকে বন্ধ রাখা এবং ফায়ারওয়াল দিয়ে সীমাবদ্ধ রাখা সার্ভার সুরক্ষার মূল নিয়ম।',
    quickCommands: ['hosts', 'scan 10.0.14.20'],
  },
  {
    id: 'log-analysis',
    number: '04',
    title: 'অ্যাক্সেস লগ বিশ্লেষণ',
    category: 'ডিফেন্স ও লগিং',
    difficulty: 'মাঝারি',
    points: 100,
    objective: 'logs/access.log ফাইলে একাধিক ব্যর্থ লগইন চেষ্টার মধ্যে একটি সন্দেহজনক আইপি ও ফ্ল্যাগ লুকানো আছে। grep দিয়ে সেটি খুঁজে বের করুন।',
    flag: 'FLAG{log_hunter_198_51}',
    hints: [
      'cat logs/access.log লিখে পুরো লগ ফাইল দেখতে পারেন।',
      'শুধু ব্যর্থ চেষ্টা ফিল্টার করতে grep FAILED logs/access.log লিখুন।',
    ],
    conceptTitle: 'লগ বিশ্লেষণ কীভাবে আক্রমণ ঠেকায়',
    conceptBody:
      'অল্প সময়ের মধ্যে একই আইপি থেকে বারবার ব্যর্থ লগইন চেষ্টা ব্রুট-ফোর্স আক্রমণের লক্ষণ। সিস্টেম অ্যাডমিন ও সিকিউরিটি টিম লগ পড়ে দ্রুত এই আইপি শনাক্ত করে।',
    quickCommands: ['grep FAILED logs/access.log', 'grep FLAG logs/access.log'],
  },
  {
    id: 'base64-clue',
    number: '05',
    title: 'বেস৬৪ এনকোডিং ডিকোড',
    category: 'এনকোডিং',
    difficulty: 'মাঝারি',
    points: 125,
    objective: 'notes/encoded_note.txt ফাইলে একটি Base64 কোড রাখা আছে। সেটিকে ডিকোড করে আসল বার্তা ও ফ্ল্যাগ উদ্ধার করুন।',
    flag: 'FLAG{encoding_not_encryption}',
    hints: [
      'আগে cat notes/encoded_note.txt দিয়ে এনকোড করা লেখাটি দেখুন।',
      'টার্মিনালে decode <কোড> কমান্ড চালিয়ে আসল লেখা দেখুন।',
    ],
    conceptTitle: 'এনকোডিং আর এনক্রিপশন এক নয়',
    conceptBody:
      'Base64 শুধু ডেটা নিরাপদে পাঠানোর একটি ফরম্যাট—এতে কোনো গোপন কী (key) লাগে না। তাই পাসওয়ার্ড বা গোপন তথ্য কখনোই শুধু Base64 দিয়ে রাখা উচিত নয়।',
    quickCommands: ['cat notes/encoded_note.txt', 'decode RkxBR3tlbmNvZGluZ19ub3RfZW5jcnlwdGlvbn0='],
  },
  {
    id: 'firewall-defense',
    number: '06',
    title: 'ফায়ারওয়াল দিয়ে প্রতিরোধ',
    category: 'ইনসিডেন্ট রেসপন্স',
    difficulty: 'চ্যালেঞ্জিং',
    points: 150,
    objective: 'আক্রমণকারী আইপি 198.51.100.42 বারবার লগইন চেষ্টা করছে। ফায়ারওয়াল কমান্ড দিয়ে আইপিটি ব্লক করে সার্ভার সুরক্ষিত করুন।',
    flag: 'FLAG{firewall_blocked_threat}',
    hints: [
      'বর্তমান নিয়ম দেখতে firewall status চালান।',
      'আইপি ব্লক করতে firewall block 198.51.100.42 লিখুন।',
    ],
    conceptTitle: 'শনাক্তকরণ থেকে প্রতিরোধ',
    conceptBody:
      'এথিক্যাল হ্যাকিং বা ব্লু-টিমিং এর চূড়ান্ত লক্ষ্য হলো ব্যবস্থা ভেঙে পড়া ঠেকানো। সন্দেহজনক ট্রাফিক শনাক্ত করে ফায়ারওয়াল নিয়ম যোগ করাই দ্রুততম প্রাথমিক প্রতিরোধ।',
    quickCommands: ['firewall status', 'firewall block 198.51.100.42'],
  },
];

export const SIMULATED_HOSTS: SimulatedHost[] = [
  {
    ip: '10.0.14.10',
    hostname: 'gateway.lab.local',
    role: 'রাউটার ও ফায়ারওয়াল',
    os: 'Linux RouterOS (Sandbox)',
    ports: [
      { port: 22, service: 'ssh', state: 'filtered', version: 'OpenSSH 9.6' },
      { port: 443, service: 'https', state: 'open', version: 'Admin Portal (TLS)' },
    ],
    note: 'অভ্যন্তরীণ গেটওয়ে। অপ্রয়োজনীয় পোর্ট ফিল্টার করা আছে।',
  },
  {
    ip: '10.0.14.20',
    hostname: 'web-sandbox.lab.local',
    role: 'অনুশীলন ওয়েব সার্ভার',
    os: 'Ubuntu Server 24.04 (Sandbox)',
    ports: [
      { port: 22, service: 'ssh', state: 'open', version: 'OpenSSH 9.3 (key-only)' },
      { port: 80, service: 'http', state: 'open', version: 'Nginx 1.24 — পুরোনো ব্যানার' },
      { port: 443, service: 'https', state: 'open', version: 'Nginx 1.24 (TLS 1.3)' },
      { port: 8080, service: 'http-alt', state: 'open', version: 'Debug Service · FLAG{open_port_audit_20}' },
    ],
    note: 'পোর্ট 8080-এ একটি ডেভেলপমেন্ট ডিবাগ সার্ভিস চালু আছে। প্রোডাকশনে এটি বন্ধ রাখা উচিত।',
  },
  {
    ip: '10.0.14.35',
    hostname: 'db-vault.lab.local',
    role: 'ডাটাবেস সার্ভার',
    os: 'Debian 12 (Sandbox)',
    ports: [
      { port: 5432, service: 'postgresql', state: 'filtered', version: 'PostgreSQL 16 (Internal Only)' },
    ],
    note: 'শুধু অভ্যন্তরীণ ওয়েব সার্ভার থেকে অ্যাক্সেসযোগ্য। এটি একটি ভালো নিরাপত্তা অনুশীলন।',
  },
];

export const INITIAL_FS: VirtualDir = {
  type: 'dir',
  children: {
    'readme.txt': {
      type: 'file',
      content: [
        'সাইবারল্যাব নিরাপদ স্যান্ডবক্সে স্বাগতম!',
        'এটি একটি কাল্পনিক অনুশীলন পরিবেশ—বাইরের কোনো আসল সিস্টেমে সংযোগ নেই।',
        '',
        'মিশন ০১ সম্পন্ন হয়েছে! নিচের ফ্ল্যাগটি ডানপাশের ঘরে জমা দিন:',
        'FLAG{terminal_basics_ok}',
        '',
        'পরবর্তী মিশনের জন্য ls -la চালিয়ে লুকানো ফাইল খুঁজুন।',
      ].join('\n'),
    },
    'notes': {
      type: 'dir',
      children: {
        'encoded_note.txt': {
          type: 'file',
          content: [
            'সার্ভার অ্যাডমিনের নোট:',
            'নিচের লেখাটি Base64 ফরম্যাটে এনকোড করা আছে।',
            'টার্মিনালে decode কমান্ড ব্যবহার করে আসল লেখাটি পড়ুন:',
            '',
            'RkxBR3tlbmNvZGluZ19ub3RfZW5jcnlwdGlvbn0=',
          ].join('\n'),
        },
        'checklist.txt': {
          type: 'file',
          content: [
            'প্রাথমিক নিরাপত্তা তালিকা:',
            '১. শক্তিশালী ও ইউনিক পাসওয়ার্ড ব্যবহার করুন।',
            '২. ২-ফ্যাক্টর অথেনটিকেশন (2FA) চালু রাখুন।',
            '৩. অপ্রয়োজনীয় পোর্ট ও ডিবাগ সার্ভিস বন্ধ রাখুন।',
            '৪. নিয়মিত সার্ভার লগ পরীক্ষা করুন।',
          ].join('\n'),
        },
      },
    },
    'logs': {
      type: 'dir',
      children: {
        'access.log': {
          type: 'file',
          content: [
            '2026-12-28 08:12:04 INFO    10.0.14.12  user=student  LOGIN_OK',
            '2026-12-28 08:14:21 WARN    198.51.100.42 user=admin  FAILED attempt=1',
            '2026-12-28 08:14:23 WARN    198.51.100.42 user=admin  FAILED attempt=2',
            '2026-12-28 08:14:25 WARN    198.51.100.42 user=root   FAILED attempt=3',
            '2026-12-28 08:14:28 ALERT   198.51.100.42 user=root   FAILED brute_force_detected',
            '2026-12-28 08:14:30 NOTE    system  alert_ref=FLAG{log_hunter_198_51}',
            '2026-12-28 08:15:10 INFO    10.0.14.18  user=editor   LOGIN_OK',
          ].join('\n'),
        },
      },
    },
    '.vault': {
      type: 'dir',
      hidden: true,
      children: {
        'secret.txt': {
          type: 'file',
          content: [
            'আপনি লুকানো ডিরেক্টরি খুঁজে পেয়েছেন!',
            'মনে রাখবেন: শুধু নাম লুকিয়ে রাখলেই ফাইল নিরাপদ হয় না।',
            '',
            'ফ্ল্যাগ: FLAG{hidden_dotfiles_found}',
          ].join('\n'),
        },
      },
    },
  },
};

export interface TerminalEntry {
  id: string;
  type: 'command' | 'output' | 'success' | 'error' | 'info';
  text: string;
  cwd?: string;
}

export interface TerminalState {
  cwd: string[];
  blockedIps: string[];
}

export function formatCwd(cwd: string[]): string {
  return cwd.length === 0 ? '~' : `~/${cwd.join('/')}`;
}

function getNodeByPath(cwd: string[], rawPath: string): { node: VirtualNode | null; pathParts: string[] } {
  const clean = rawPath.trim();
  const base = clean.startsWith('~') || clean.startsWith('/') ? [] : [...cwd];
  const segments = clean.replace(/^~\/?/, '').replace(/^\/+/, '').split('/').filter(Boolean);

  for (const seg of segments) {
    if (seg === '.') continue;
    if (seg === '..') {
      base.pop();
    } else {
      base.push(seg);
    }
  }

  let current: VirtualNode = INITIAL_FS;
  for (const seg of base) {
    if (current.type !== 'dir') return { node: null, pathParts: base };
    const next: VirtualNode | undefined = current.children[seg];
    if (!next) return { node: null, pathParts: base };
    current = next;
  }

  return { node: current, pathParts: base };
}

function decodeBase64Safe(input: string): string | null {
  try {
    const binary = atob(input.trim());
    const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

export function executeCommand(
  rawInput: string,
  state: TerminalState
): { entries: Omit<TerminalEntry, 'id'>[]; nextState: TerminalState; clear?: boolean } {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { entries: [], nextState: state };
  }

  const cwdStr = formatCwd(state.cwd);
  const cmdEntry: Omit<TerminalEntry, 'id'> = {
    type: 'command',
    text: trimmed,
    cwd: cwdStr,
  };

  const parts = trimmed.split(/\s+/);
  const cmd = parts[0].toLowerCase();
  const args = parts.slice(1);

  if (cmd === 'clear') {
    return { entries: [], nextState: state, clear: true };
  }

  if (cmd === 'help') {
    return {
      entries: [
        cmdEntry,
        {
          type: 'output',
          text: [
            'উপলব্ধ অনুশীলন কমান্ডসমূহ:',
            '  help                  সব কমান্ডের তালিকা দেখুন',
            '  whoami                বর্তমান ব্যবহারকারীর নাম',
            '  pwd                   বর্তমান ফোল্ডারের অবস্থান',
            '  ls [-la]              ফাইল ও ফোল্ডারের তালিকা (-la লুকানো ফাইলসহ)',
            '  cd <folder>           ফোল্ডারে প্রবেশ করুন (পিছনে যেতে cd ..)',
            '  cat <file>            ফাইলের ভেতরের লেখা পড়ুন',
            '  grep <word> <file>    ফাইলের ভেতরে নির্দিষ্ট শব্দ খুঁজুন',
            '  hosts                 ল্যাব নেটওয়ার্কের ডিভাইস তালিকা',
            '  scan <ip>             সিমুলেটেড পোর্ট স্ক্যান চালান',
            '  decode <base64>       Base64 লেখা ডিকোড করুন',
            '  firewall status       ফায়ারওয়ালের বর্তমান নিয়ম দেখুন',
            '  firewall block <ip>   সন্দেহজনক আইপি ব্লক করুন',
            '  clear                 টার্মিনাল স্ক্রিন পরিষ্কার করুন',
          ].join('\n'),
        },
      ],
      nextState: state,
    };
  }

  if (cmd === 'whoami') {
    return {
      entries: [cmdEntry, { type: 'output', text: 'learner@cyberlab (নিরাপদ স্যান্ডবক্স ব্যবহারকারী)' }],
      nextState: state,
    };
  }

  if (cmd === 'pwd') {
    const full = state.cwd.length === 0 ? '/home/learner' : `/home/learner/${state.cwd.join('/')}`;
    return {
      entries: [cmdEntry, { type: 'output', text: full }],
      nextState: state,
    };
  }

  if (cmd === 'ls') {
    const showHidden = args.some((a) => a.startsWith('-') && a.includes('a'));
    const showLong = args.some((a) => a.startsWith('-') && a.includes('l'));
    const targetArg = args.find((a) => !a.startsWith('-')) ?? '.';
    const { node } = getNodeByPath(state.cwd, targetArg);

    if (!node || node.type !== 'dir') {
      return {
        entries: [cmdEntry, { type: 'error', text: `ত্রুটি: '${targetArg}' ফোল্ডারটি পাওয়া যায়নি।` }],
        nextState: state,
      };
    }

    const keys = Object.keys(node.children).filter((name) => {
      if (showHidden) return true;
      return !name.startsWith('.') && !node.children[name].hidden;
    });

    if (keys.length === 0) {
      return { entries: [cmdEntry, { type: 'output', text: '(খালি ফোল্ডার)' }], nextState: state };
    }

    const lines = keys.map((name) => {
      const child = node.children[name];
      if (!showLong) {
        return child.type === 'dir' ? `${name}/` : name;
      }
      const perm = child.type === 'dir' ? 'drwxr-xr-x' : '-rw-r--r--';
      const label = child.type === 'dir' ? `${name}/` : name;
      return `${perm}  learner  ${child.type === 'dir' ? 'dir ' : 'file'}  ${label}`;
    });

    return {
      entries: [cmdEntry, { type: 'output', text: lines.join(showLong ? '\n' : '   ') }],
      nextState: state,
    };
  }

  if (cmd === 'cd') {
    const target = args[0] ?? '~';
    const { node, pathParts } = getNodeByPath(state.cwd, target);
    if (!node) {
      return {
        entries: [cmdEntry, { type: 'error', text: `ত্রুটি: '${target}' ফোল্ডারটি খুঁজে পাওয়া যায়নি।` }],
        nextState: state,
      };
    }
    if (node.type !== 'dir') {
      return {
        entries: [cmdEntry, { type: 'error', text: `ত্রুটি: '${target}' একটি ফাইল, ফোল্ডার নয়।` }],
        nextState: state,
      };
    }
    return {
      entries: [cmdEntry],
      nextState: { ...state, cwd: pathParts },
    };
  }

  if (cmd === 'cat') {
    const target = args[0];
    if (!target) {
      return {
        entries: [cmdEntry, { type: 'error', text: 'ব্যবহারবিধি: cat <ফাইলের_নাম>' }],
        nextState: state,
      };
    }
    const { node } = getNodeByPath(state.cwd, target);
    if (!node) {
      return {
        entries: [cmdEntry, { type: 'error', text: `ত্রুটি: '${target}' ফাইলটি পাওয়া যায়নি।` }],
        nextState: state,
      };
    }
    if (node.type === 'dir') {
      return {
        entries: [cmdEntry, { type: 'error', text: `ত্রুটি: '${target}' একটি ফোল্ডার। ভেতর দেখতে ls ব্যবহার করুন।` }],
        nextState: state,
      };
    }
    return {
      entries: [cmdEntry, { type: 'output', text: node.content }],
      nextState: state,
    };
  }

  if (cmd === 'grep') {
    if (args.length < 2) {
      return {
        entries: [cmdEntry, { type: 'error', text: 'ব্যবহারবিধি: grep <শব্দ> <ফাইলের_নাম>' }],
        nextState: state,
      };
    }
    const pattern = args[0];
    const target = args[1];
    const { node } = getNodeByPath(state.cwd, target);
    if (!node || node.type !== 'file') {
      return {
        entries: [cmdEntry, { type: 'error', text: `ত্রুটি: '${target}' ফাইলটি পড়া যায়নি।` }],
        nextState: state,
      };
    }
    const matches = node.content
      .split('\n')
      .filter((line) => line.toLowerCase().includes(pattern.toLowerCase()));

    if (matches.length === 0) {
      return {
        entries: [cmdEntry, { type: 'info', text: `'${pattern}' শব্দের সাথে মিলে এমন কোনো লাইন পাওয়া যায়নি।` }],
        nextState: state,
      };
    }
    return {
      entries: [cmdEntry, { type: 'output', text: matches.join('\n') }],
      nextState: state,
    };
  }

  if (cmd === 'hosts') {
    const lines = [
      'ল্যাব স্যান্ডবক্স নেটওয়ার্কের সচল ডিভাইস (10.0.14.0/24):',
      ...SIMULATED_HOSTS.map((h) => `  ${h.ip.padEnd(13)} ${h.hostname.padEnd(23)} ${h.role}`),
      '',
      'পোর্ট স্ক্যান করতে লিখুন: scan 10.0.14.20',
    ];
    return {
      entries: [cmdEntry, { type: 'output', text: lines.join('\n') }],
      nextState: state,
    };
  }

  if (cmd === 'scan') {
    const targetIp = args[0];
    if (!targetIp) {
      return {
        entries: [cmdEntry, { type: 'error', text: 'ব্যবহারবিধি: scan <ল্যাব_আইপি>  (যেমন: scan 10.0.14.20)' }],
        nextState: state,
      };
    }
    const host = SIMULATED_HOSTS.find((h) => h.ip === targetIp || h.hostname === targetIp);
    if (!host) {
      return {
        entries: [
          cmdEntry,
          {
            type: 'error',
            text: `নিরাপত্তা সীমা: '${targetIp}' এই স্যান্ডবক্স ল্যাবের অন্তর্ভুক্ত নয়। শুধুমাত্র ল্যাবের কাল্পনিক আইপি (hosts কমান্ড দেখুন) স্ক্যান করা যাবে।`,
          },
        ],
        nextState: state,
      };
    }
    const lines = [
      `সিমুলেটেড স্ক্যান রিপোর্ট — ${host.ip} (${host.hostname})`,
      `সিস্টেম: ${host.os}`,
      '',
      'PORT     STATE     SERVICE      VERSION',
      ...host.ports.map(
        (p) =>
          `${String(p.port).padEnd(8)} ${p.state.padEnd(9)} ${p.service.padEnd(12)} ${p.version}`
      ),
      '',
      `পর্যবেক্ষণ: ${host.note}`,
    ];
    return {
      entries: [cmdEntry, { type: 'output', text: lines.join('\n') }],
      nextState: state,
    };
  }

  if (cmd === 'decode') {
    const payload = args.join('');
    if (!payload) {
      return {
        entries: [cmdEntry, { type: 'error', text: 'ব্যবহারবিধি: decode <base64_স্ট্রিং>' }],
        nextState: state,
      };
    }
    const decoded = decodeBase64Safe(payload);
    if (!decoded) {
      return {
        entries: [cmdEntry, { type: 'error', text: 'ত্রুটি: এটি সঠিক Base64 কোড নয়।' }],
        nextState: state,
      };
    }
    return {
      entries: [
        cmdEntry,
        { type: 'success', text: `ডিকোড করা লেখা:\n${decoded}` },
      ],
      nextState: state,
    };
  }

  if (cmd === 'firewall') {
    const sub = args[0]?.toLowerCase();
    if (sub === 'status') {
      const blocked = state.blockedIps.length > 0 ? state.blockedIps.join(', ') : '(কোনো আইপি ব্লক নেই)';
      return {
        entries: [
          cmdEntry,
          {
            type: 'output',
            text: [
              'ফায়ারওয়াল অবস্থা: সক্রিয় (স্যান্ডবক্স)',
              'ডিফল্ট নীতি: অভ্যন্তরীণ নেটওয়ার্ক অনুমোদিত',
              `ব্লক করা আইপি: ${blocked}`,
              '',
              'সন্দেহজনক আইপি ব্লক করতে: firewall block <ip>',
            ].join('\n'),
          },
        ],
        nextState: state,
      };
    }

    if (sub === 'block') {
      const ip = args[1];
      if (!ip) {
        return {
          entries: [cmdEntry, { type: 'error', text: 'ব্যবহারবিধি: firewall block <ip>' }],
          nextState: state,
        };
      }
      if (!/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)) {
        return {
          entries: [cmdEntry, { type: 'error', text: `'${ip}' একটি সঠিক IPv4 ঠিকানা নয়।` }],
          nextState: state,
        };
      }
      const nextBlocked = state.blockedIps.includes(ip)
        ? state.blockedIps
        : [...state.blockedIps, ip];

      if (ip === '198.51.100.42') {
        return {
          entries: [
            cmdEntry,
            {
              type: 'success',
              text: [
                `সফল: আক্রমণকারী আইপি ${ip} ফায়ারওয়ালে ব্লক করা হয়েছে!`,
                'ব্রুট-ফোর্স চেষ্টা প্রতিরোধ করা সম্ভব হয়েছে।',
                'মিশন ০৬ ফ্ল্যাগ: FLAG{firewall_blocked_threat}',
              ].join('\n'),
            },
          ],
          nextState: { ...state, blockedIps: nextBlocked },
        };
      }

      return {
        entries: [
          cmdEntry,
          {
            type: 'info',
            text: `আইপি ${ip} ব্লক তালিকায় যোগ করা হয়েছে। তবে logs/access.log দেখে আসল আক্রমণকারী আইপিটি খুঁজে বের করুন।`,
          },
        ],
        nextState: { ...state, blockedIps: nextBlocked },
      };
    }

    if (sub === 'unblock') {
      const ip = args[1];
      return {
        entries: [
          cmdEntry,
          { type: 'info', text: ip ? `${ip} ব্লক তালিকা থেকে সরানো হয়েছে।` : 'ব্যবহারবিধি: firewall unblock <ip>' },
        ],
        nextState: {
          ...state,
          blockedIps: ip ? state.blockedIps.filter((item) => item !== ip) : state.blockedIps,
        },
      };
    }

    return {
      entries: [cmdEntry, { type: 'error', text: 'ব্যবহারবিধি: firewall status | firewall block <ip> | firewall unblock <ip>' }],
      nextState: state,
    };
  }

  return {
    entries: [
      cmdEntry,
      { type: 'error', text: `অজানা কমান্ড: '${cmd}'। উপলব্ধ কমান্ড দেখতে 'help' লিখুন।` },
    ],
    nextState: state,
  };
}
