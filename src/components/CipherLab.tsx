import { useEffect, useMemo, useState } from 'react';
import { ArrowRightLeft, Check, Copy } from 'lucide-react';
import {
  binaryToText,
  caesarTransform,
  decodeBase64Utf8,
  encodeBase64Utf8,
  hexToText,
  sha256Hex,
  textToBinary,
  textToHex,
} from '../lib/securityUtils';

type CipherMode = 'caesar' | 'base64' | 'binary' | 'hex' | 'sha256';

const MODE_INFO: Record<CipherMode, { label: string; summary: string; reversible: boolean }> = {
  caesar: {
    label: 'সিজার সাইফার',
    summary: 'প্রতিটি ইংরেজি অক্ষরকে নির্দিষ্ট সংখ্যক ধাপ সামনে বা পেছনে সরিয়ে লেখা গোপন করার প্রাচীন পদ্ধতি।',
    reversible: true,
  },
  base64: {
    label: 'Base64 এনকোডিং',
    summary: 'বাইনারি তথ্যকে নিরাপদ টেক্সটে রূপান্তর করার পদ্ধতি। এতে কোনো গোপন কী লাগে না—তাই এটি এনক্রিপশন নয়।',
    reversible: true,
  },
  binary: {
    label: 'বাইনারি (0 ও 1)',
    summary: 'কম্পিউটার প্রতিটি অক্ষরকে ৮-বিট শূন্য ও একের ক্রম হিসেবে সংরক্ষণ ও প্রক্রিয়াজাত করে।',
    reversible: true,
  },
  hex: {
    label: 'হেক্সাডেসিমাল',
    summary: '১৬-ভিত্তিক সংখ্যা পদ্ধতি (0–9, a–f)। নেটওয়ার্ক প্যাকেট ও ফাইল ডাম্প পড়তে হেক্স ব্যবহার করা হয়।',
    reversible: true,
  },
  sha256: {
    label: 'SHA-256 হ্যাশ',
    summary: 'একমুখী ক্রিপ্টোগ্রাফিক হ্যাশ। ইনপুট থেকে ফিক্সড ৬৪-অক্ষরের হ্যাশ তৈরি হয়, কিন্তু হ্যাশ থেকে আসল লেখা ফেরত আনা যায় না।',
    reversible: false,
  },
};

export function CipherLab() {
  const [mode, setMode] = useState<CipherMode>('caesar');
  const [direction, setDirection] = useState<'encode' | 'decode'>('encode');
  const [shift, setShift] = useState(3);
  const [input, setInput] = useState('Hello CyberLab');
  const [hashOutput, setHashOutput] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    if (mode === 'sha256') {
      sha256Hex(input).then((res) => {
        if (active) setHashOutput(res);
      });
    }
    return () => {
      active = false;
    };
  }, [mode, input]);

  const output = useMemo(() => {
    if (!input) return '';
    if (mode === 'sha256') return hashOutput;
    if (mode === 'caesar') {
      return caesarTransform(input, direction === 'encode' ? shift : -shift);
    }
    if (mode === 'base64') {
      return direction === 'encode' ? encodeBase64Utf8(input) : decodeBase64Utf8(input);
    }
    if (mode === 'binary') {
      return direction === 'encode' ? textToBinary(input) : binaryToText(input);
    }
    return direction === 'encode' ? textToHex(input) : hexToText(input);
  }, [mode, direction, shift, input, hashOutput]);

  const info = MODE_INFO[mode];

  const handleCopy = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleSwap = () => {
    if (!info.reversible || !output) return;
    setInput(output);
    setDirection((d) => (d === 'encode' ? 'decode' : 'encode'));
  };

  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  const shiftedAlphabet = alphabet.map((_, idx) => {
    const step = direction === 'encode' ? shift : -shift;
    return alphabet[((idx + step) % 26 + 26) % 26];
  });

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          সাইফার, এনকোডিং ও হ্যাশিং টুলবক্স
        </h1>
        <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-400">
          এনকোডিং, প্রাচীন সাইফার এবং একমুখী ক্রিপ্টোগ্রাফিক হ্যাশের পার্থক্য হাতে-কলমে পরীক্ষা করুন।
        </p>
      </div>

      {/* Mode Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1" role="tablist" aria-label="সাইফার ধরন">
        {(Object.keys(MODE_INFO) as CipherMode[]).map((key) => {
          const active = mode === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setMode(key);
                if (!MODE_INFO[key].reversible) setDirection('encode');
              }}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white dark:bg-[#111a24] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              {MODE_INFO[key].label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Two-Way Workbench */}
        <section className="lg:col-span-8 rounded-xl bg-white dark:bg-[#111a24] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0b1117]">
              <button
                type="button"
                onClick={() => setDirection('encode')}
                className={`px-3.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  direction === 'encode'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {mode === 'sha256' ? 'হ্যাশ তৈরি' : 'এনকোড / এনক্রিপ্ট'}
              </button>
              {info.reversible && (
                <button
                  type="button"
                  onClick={() => setDirection('decode')}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    direction === 'decode'
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  ডিকোড / ডিক্রিপ্ট
                </button>
              )}
            </div>

            {info.reversible && (
              <button
                type="button"
                onClick={handleSwap}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer whitespace-nowrap"
              >
                <ArrowRightLeft className="w-3.5 h-3.5" />
                <span>ফলাফল ইনপুটে নিন</span>
              </button>
            )}
          </div>

          {mode === 'caesar' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="caesar-shift" className="font-medium text-slate-800 dark:text-slate-200">
                  অক্ষর সরানোর পরিমাণ (Shift Key)
                </label>
                <span className="font-mono-code text-emerald-700 dark:text-emerald-400 tabular-nums">
                  {shift} ধাপ
                </span>
              </div>
              <input
                id="caesar-shift"
                type="range"
                min={1}
                max={25}
                value={shift}
                onChange={(e) => setShift(Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="cipher-in" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                ইনপুট লেখা
              </label>
              <textarea
                id="cipher-in"
                rows={5}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="এখানে লেখা দিন..."
                className="w-full p-3.5 rounded-lg bg-slate-50 dark:bg-[#0b1117] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 font-mono-code text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 resize-y"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  ফলাফল
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  disabled={!output}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white disabled:opacity-40 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'কপি হয়েছে' : 'কপি'}</span>
                </button>
              </div>
              <div className="w-full min-h-[126px] p-3.5 rounded-lg bg-slate-100/80 dark:bg-[#0b1117] border border-slate-200 dark:border-slate-700 font-mono-code text-sm text-emerald-800 dark:text-emerald-300 break-all whitespace-pre-wrap">
                {output || 'ফলাফল এখানে দেখা যাবে...'}
              </div>
            </div>
          </div>

          {/* Interactive Caesar Alphabet Mapping Table */}
          {mode === 'caesar' && (
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                অক্ষর রূপান্তর ছক ({direction === 'encode' ? `+${shift}` : `-${shift}`})
              </h3>
              <div className="overflow-x-auto clean-scroll pb-1">
                <div className="inline-grid grid-flow-col auto-cols-min gap-1 font-mono-code text-xs">
                  {alphabet.map((letter, idx) => (
                    <div
                      key={letter}
                      className="flex flex-col items-center px-1.5 py-1.5 rounded bg-slate-50 dark:bg-[#0b1117] border border-slate-200 dark:border-slate-800 min-w-[26px]"
                    >
                      <span className="text-slate-500 dark:text-slate-400">{letter}</span>
                      <span className="text-[10px] text-slate-400 dark:text-slate-600">↓</span>
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        {shiftedAlphabet[idx]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Side Concept Panel */}
        <aside className="lg:col-span-4 rounded-xl bg-white dark:bg-[#111a24] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            {info.label} কীভাবে কাজ করে
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {info.summary}
          </p>
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3 text-sm">
            <div>
              <p className="font-semibold text-slate-900 dark:text-white">পার্থক্য মনে রাখুন</p>
              <ul className="mt-2 space-y-2 text-slate-600 dark:text-slate-300 leading-relaxed">
                <li><strong>এনকোডিং (Base64/Hex):</strong> যে কেউ উল্টে আসল লেখা দেখতে পারে।</li>
                <li><strong>এনক্রিপশন (AES/RSA):</strong> গোপন কী ছাড়া পড়া যায় না।</li>
                <li><strong>হ্যাশিং (SHA-256):</strong> একমুখী; পাসওয়ার্ড যাচাই ও ফাইল অখণ্ডতা পরীক্ষা করতে ব্যবহৃত হয়।</li>
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
