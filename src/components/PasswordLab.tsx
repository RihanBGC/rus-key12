import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { analyzePassword, generateStrongPassword } from '../lib/securityUtils';

export function PasswordLab() {
  const [password, setPassword] = useState('Cyber@2026');
  const [showPassword, setShowPassword] = useState(true);
  const [genLength, setGenLength] = useState(16);
  const [opts, setOpts] = useState({
    upper: true,
    lower: true,
    digits: true,
    symbols: true,
  });
  const [generated, setGenerated] = useState(() =>
    generateStrongPassword(16, { upper: true, lower: true, digits: true, symbols: true })
  );
  const [copied, setCopied] = useState(false);

  const analysis = useMemo(() => analyzePassword(password), [password]);

  const strengthColor =
    analysis.strengthLevel === 'weak'
      ? 'text-rose-600 dark:text-rose-400'
      : analysis.strengthLevel === 'fair'
        ? 'text-amber-600 dark:text-amber-400'
        : analysis.strengthLevel === 'strong' || analysis.strengthLevel === 'excellent'
          ? 'text-emerald-700 dark:text-emerald-400'
          : 'text-slate-500 dark:text-slate-400';

  const barColor =
    analysis.strengthLevel === 'weak'
      ? 'bg-rose-500'
      : analysis.strengthLevel === 'fair'
        ? 'bg-amber-500'
        : 'bg-emerald-500';

  const entropyPercent = Math.min(100, Math.round((analysis.entropyBits / 100) * 100));

  const handleGenerate = () => {
    const next = generateStrongPassword(genLength, opts);
    setGenerated(next);
    setCopied(false);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generated);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          পাসওয়ার্ড নিরাপত্তা ও এনট্রপি ল্যাব
        </h1>
        <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-400">
          আপনার ব্রাউজারের ভেতরেই সম্পূর্ণ অফলাইনে পাসওয়ার্ডের শক্তি, এনট্রপি এবং সম্ভাব্য ব্রুট-ফোর্স প্রতিরোধ ক্ষমতা পরীক্ষা করুন। কোনো তথ্য বাইরে পাঠানো হয় না।
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Zone: Live Entropy Analyzer */}
        <section className="lg:col-span-7 rounded-xl bg-white dark:bg-[#111a24] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-6">
          <div className="space-y-2.5">
            <label htmlFor="pw-input" className="block text-sm font-semibold text-slate-900 dark:text-white">
              পরীক্ষার জন্য পাসওয়ার্ড লিখুন
            </label>
            <div className="relative flex items-center">
              <input
                id="pw-input"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="যেকোনো কাল্পনিক পাসওয়ার্ড লিখে দেখুন..."
                autoComplete="off"
                className="w-full pl-4 pr-12 py-3 rounded-lg bg-slate-50 dark:bg-[#0b1117] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 font-mono-code text-base focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখান'}
                className="absolute right-2 p-2 rounded-md text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-sm">
              <span className={`inline-flex items-center gap-1.5 font-semibold ${strengthColor}`}>
                {analysis.strengthLevel === 'weak' && <AlertTriangle className="w-4 h-4" />}
                {(analysis.strengthLevel === 'strong' || analysis.strengthLevel === 'excellent') && (
                  <ShieldCheck className="w-4 h-4" />
                )}
                {analysis.strengthLabel}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-mono-code tabular-nums">
                দৈর্ঘ্য: {analysis.length} · ক্যারেক্টার পুল: {analysis.poolSize} · এনট্রপি: {analysis.entropyBits} বিট
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full transition-all duration-200 ${barColor}`}
                style={{ width: `${entropyPercent}%` }}
              />
            </div>
          </div>

          {/* Brute-force Crack Time Simulation */}
          <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                অনুমানকৃত ব্রুট-ফোর্স সময়
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                এনট্রপি গণনা অনুযায়ী বিভিন্ন গতির কম্পিউটারে গড় সময় (অর্ধেক সার্চ স্পেস ধরে)।
              </p>
            </div>

            <div className="space-y-3.5">
              {analysis.crackTimes.map((row) => (
                <div key={row.scenario} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <div className="min-w-0">
                      <span className="font-medium text-slate-900 dark:text-slate-100">{row.scenario}</span>
                      <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">({row.speedLabel})</span>
                    </div>
                    <span className="font-mono-code text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap shrink-0 tabular-nums">
                      {row.estimate}
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-200 ${barColor}`}
                      style={{ width: `${row.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Security Checklist */}
          <div className="pt-5 border-t border-slate-200 dark:border-slate-800">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-3">
              নিরাপত্তা যাচাই তালিকা
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {analysis.checks.map((item) => (
                <li
                  key={item.id}
                  className={`flex items-center gap-2 text-sm ${
                    item.passed
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {item.passed ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 shrink-0 text-slate-400 dark:text-slate-600" />
                  )}
                  <span>{item.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Right Zone: Strong Password Generator */}
        <aside className="lg:col-span-5 rounded-xl bg-white dark:bg-[#111a24] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              শক্তিশালী পাসওয়ার্ড জেনারেটর
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              ব্রাউজারের ক্রিপ্টোগ্রাফিক র‍্যান্ডম জেনারেটর (<code className="font-mono-code text-xs">crypto.getRandomValues</code>) ব্যবহার করে নিরাপদ পাসওয়ার্ড তৈরি করুন।
            </p>
          </div>

          <div className="rounded-lg bg-slate-50 dark:bg-[#0b1117] border border-slate-200 dark:border-slate-700 p-4 flex items-center justify-between gap-3">
            <code className="font-mono-code text-sm sm:text-base text-slate-900 dark:text-emerald-300 break-all">
              {generated}
            </code>
            <button
              type="button"
              onClick={handleCopy}
              aria-label="কপি করুন"
              className="p-2 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 shrink-0 cursor-pointer transition-colors"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="pw-len" className="font-medium text-slate-800 dark:text-slate-200">
                  পাসওয়ার্ডের দৈর্ঘ্য
                </label>
                <span className="font-mono-code text-slate-900 dark:text-white tabular-nums">
                  {genLength} অক্ষর
                </span>
              </div>
              <input
                id="pw-len"
                type="range"
                min={8}
                max={32}
                value={genLength}
                onChange={(e) => setGenLength(Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              {(
                [
                  { key: 'upper', label: 'বড় হাতের অক্ষর (A–Z)' },
                  { key: 'lower', label: 'ছোট হাতের অক্ষর (a–z)' },
                  { key: 'digits', label: 'সংখ্যা (0–9)' },
                  { key: 'symbols', label: 'বিশেষ চিহ্ন (!@#)' },
                ] as const
              ).map((item) => (
                <label
                  key={item.key}
                  className="flex items-center gap-2 text-slate-700 dark:text-slate-300 cursor-pointer select-none"
                >
                  <input
                    type="checkbox"
                    checked={opts[item.key]}
                    onChange={(e) =>
                      setOpts((prev) => ({
                        ...prev,
                        [item.key]: e.target.checked,
                      }))
                    }
                    className="w-4 h-4 accent-emerald-600 rounded"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleGenerate}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className="w-4 h-4" />
                <span>নতুন তৈরি করুন</span>
              </button>
              <button
                type="button"
                onClick={() => setPassword(generated)}
                className="px-4 py-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                পরীক্ষা করুন
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-1.5 text-sm text-slate-600 dark:text-slate-400">
            <h3 className="font-semibold text-slate-900 dark:text-white">নিরাপদ থাকার মূল সূত্র</h3>
            <p className="leading-relaxed">
              প্রতিটি অ্যাকাউন্টের জন্য আলাদা পাসওয়ার্ড ব্যবহার করুন এবং সম্ভব হলে পাসওয়ার্ড ম্যানেজার ও ২-ফ্যাক্টর অথেনটিকেশন (2FA) চালু রাখুন।
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
