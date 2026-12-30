import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  RotateCcw,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';

interface ChecklistItem {
  id: string;
  category: string;
  title: string;
  detail: string;
}

interface SecurityLabProps {
  checkedIds: string[];
  onToggleCheck: (id: string) => void;
  onResetChecks: () => void;
}

const CHECKLIST_ITEMS: ChecklistItem[] = [
  {
    id: 'os-update',
    category: 'সিস্টেম সুরক্ষা',
    title: 'অপারেটিং সিস্টেম ও সিকিউরিটি আপডেট রাখুন',
    detail: 'ফোন বা কম্পিউটারের নিয়মিত আপডেটগুলো জানা নিরাপত্তা ত্রুটি বন্ধ করে দেয়।',
  },
  {
    id: '2fa-enable',
    category: 'অ্যাকাউন্ট সুরক্ষা',
    title: 'গুরুত্বপূর্ণ অ্যাকাউন্টে ২-ফ্যাক্টর (2FA) চালু করুন',
    detail: 'ইমেইল, ব্যাংকিং ও সোশ্যাল মিডিয়ায় SMS-এর বদলে অথেনটিকেটর অ্যাপ ব্যবহার করা আরও নিরাপদ।',
  },
  {
    id: 'unknown-apps',
    category: 'স্পাইওয়্যার প্রতিরোধ',
    title: 'ইনস্টল করা অজানা অ্যাপগুলো পরীক্ষা ও মুছে ফেলুন',
    detail: 'ফোনের Settings → Apps তালিকা দেখে অচেনা বা নিজে ইনস্টল করেননি এমন অ্যাপ সরিয়ে দিন।',
  },
  {
    id: 'permissions-audit',
    category: 'প্রাইভেসি ও অনুমতি',
    title: 'ক্যামেরা, মাইক্রোফোন ও লোকেশন অনুমতি যাচাই করুন',
    detail: 'যে অ্যাপের জন্য লোকেশন বা মাইক্রোফোন দরকার নেই, তার অনুমতি বন্ধ করে দিন।',
  },
  {
    id: 'play-protect',
    category: 'স্পাইওয়্যার প্রতিরোধ',
    title: 'Play Protect বা বিল্ট-ইন অ্যান্টি-ম্যালওয়্যার স্ক্যান চালু রাখুন',
    detail: 'শুধুমাত্র অফিশিয়াল অ্যাপ স্টোর থেকে অ্যাপ ইনস্টল করুন এবং অজানা APK ফাইল এড়িয়ে চলুন।',
  },
  {
    id: 'device-admin',
    category: 'স্পাইওয়্যার প্রতিরোধ',
    title: 'Device Admin ও Accessibility অ্যাক্সেস পরীক্ষা করুন',
    detail: 'অজানা কোনো অ্যাপকে Accessibility বা Device Admin ক্ষমতা দেওয়া থাকলে তা দ্রুত বাতিল করুন।',
  },
  {
    id: 'screen-lock',
    category: 'ফিজিক্যাল নিরাপত্তা',
    title: 'শক্তিশালী স্ক্রিন লক ও অটো-লক সময় সেট করুন',
    detail: 'কমপক্ষে ৬–৮ অক্ষরের পিন/পাসওয়ার্ড এবং ১–২ মিনিটের অটো-লক ব্যবহার করুন।',
  },
  {
    id: 'active-sessions',
    category: 'অ্যাকাউন্ট সুরক্ষা',
    title: 'অ্যাকাউন্টে লগইন থাকা অচেনা ডিভাইস লগআউট করুন',
    detail: 'Google, Facebook বা ইমেইলের Security সেকশনে গিয়ে অপরিচিত ডিভাইসের সেশন বন্ধ করুন।',
  },
];

const WARNING_SIGNS = [
  {
    title: 'অস্বাভাবিক ব্যাটারি ও ডেটা খরচ',
    detail: 'ব্যবহার না করেও ফোন গরম হওয়া, ব্যাটারি দ্রুত শেষ হওয়া বা ব্যাকগ্রাউন্ডে বেশি ইন্টারনেট খরচ হওয়া।',
  },
  {
    title: 'অজানা অ্যাপ বা সেটিংস পরিবর্তন',
    detail: 'নিজে ইনস্টল করেননি এমন অ্যাপ দেখা যাওয়া বা অনুমতি ছাড়াই নিরাপত্তা সেটিংস বন্ধ হয়ে যাওয়া।',
  },
  {
    title: 'ব্যবহারের সময় ক্যামেরা/মাইক ইন্ডিকেটর জ্বলা',
    detail: 'কোনো কল বা ক্যামেরা অ্যাপ খোলা না থাকলেও স্ক্রিনের কোণায় সবুজ/কমলা ইন্ডিকেটর দেখা যাওয়া।',
  },
  {
    title: 'অপরিচিত লগইন নোটিফিকেশন',
    detail: 'অন্য স্থান বা অচেনা ডিভাইস থেকে অ্যাকাউন্টে প্রবেশের ইমেইল বা SMS সতর্কবার্তা আসা।',
  },
];

export function DeviceSecurityLab({
  checkedIds,
  onToggleCheck,
  onResetChecks,
}: SecurityLabProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('সবগুলো');

  const categories = useMemo(
    () => ['সবগুলো', ...Array.from(new Set(CHECKLIST_ITEMS.map((item) => item.category)))],
    []
  );

  const visibleItems = useMemo(() => {
    if (selectedCategory === 'সবগুলো') return CHECKLIST_ITEMS;
    return CHECKLIST_ITEMS.filter((item) => item.category === selectedCategory);
  }, [selectedCategory]);

  const completedCount = CHECKLIST_ITEMS.filter((i) => checkedIds.includes(i.id)).length;
  const percent = Math.round((completedCount / CHECKLIST_ITEMS.length) * 100);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            ডিভাইস নিরাপত্তা ও অ্যান্টি-স্পাইওয়্যার চেকলিস্ট
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-400">
            আপনার নিজের ফোন ও অ্যাকাউন্ট সুরক্ষিত রাখতে এবং সম্ভাব্য স্পাইওয়্যার বা অবাঞ্ছিত নজরদারি ঠেকাতে নিচের ধাপগুলো যাচাই করুন।
          </p>
        </div>
        <div className="flex items-center gap-4 text-sm text-slate-600 dark:text-slate-300 shrink-0 tabular-nums whitespace-nowrap">
          <span>
            সম্পন্ন: <strong className="text-emerald-700 dark:text-emerald-400">{completedCount}/{CHECKLIST_ITEMS.length}</strong> ({percent}%)
          </span>
          {completedCount > 0 && (
            <button
              type="button"
              onClick={onResetChecks}
              className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white underline underline-offset-4 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              রিসেট
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1" role="tablist" aria-label="নিরাপত্তা বিভাগ">
        {categories.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white dark:bg-[#111a24] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive Checklist */}
        <section className="lg:col-span-7 rounded-xl bg-white dark:bg-[#111a24] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="inline-flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                ব্যক্তিগত নিরাপত্তা অগ্রগতি
              </span>
              <span className="font-mono-code text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {percent}% সম্পন্ন
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-200"
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>

          <ul className="divide-y divide-slate-200 dark:divide-slate-800">
            {visibleItems.map((item) => {
              const checked = checkedIds.includes(item.id);
              return (
                <li key={item.id} className="py-3.5 first:pt-1 last:pb-1">
                  <label className="flex items-start gap-3 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleCheck(item.id)}
                      className="mt-1 w-4 h-4 accent-emerald-600 rounded shrink-0 cursor-pointer"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span
                          className={`text-sm sm:text-[15px] font-semibold ${
                            checked
                              ? 'text-emerald-700 dark:text-emerald-400 line-through decoration-emerald-500/60'
                              : 'text-slate-900 dark:text-white'
                          }`}
                        >
                          {item.title}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          · {item.category}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                    {checked && (
                      <CheckCircle2
                        className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1"
                        aria-label="সম্পন্ন"
                      />
                    )}
                  </label>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Right Zone: Warning Signs & Immediate Action Steps */}
        <aside className="lg:col-span-5 flex flex-col gap-5">
          <div className="rounded-xl bg-white dark:bg-[#111a24] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                সতর্কতামূলক লক্ষণ
              </h2>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              একটি লক্ষণ থাকলেই নিশ্চিতভাবে স্পাইওয়্যার বোঝায় না, তবে একসাথে একাধিক লক্ষণ দেখা গেলে ডিভাইসটি পরীক্ষা করুন:
            </p>
            <ul className="space-y-3.5">
              {WARNING_SIGNS.map((sign) => (
                <li key={sign.title} className="text-sm space-y-0.5">
                  <p className="font-semibold text-slate-900 dark:text-white">{sign.title}</p>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{sign.detail}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl bg-white dark:bg-[#111a24] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-3">
            <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
              <Smartphone className="w-5 h-5 shrink-0" />
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                সন্দেহ হলে করণীয়
              </h2>
            </div>
            <ol className="list-decimal list-inside space-y-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              <li>অন্য একটি নিরাপদ ডিভাইস থেকে ইমেইল ও গুরুত্বপূর্ণ পাসওয়ার্ড বদলে ২-ফ্যাক্টর চালু করুন।</li>
              <li>ফোনের অজানা অ্যাপ ও অপ্রয়োজনীয় অনুমতি বন্ধ করুন এবং অফিশিয়াল স্ক্যান চালান।</li>
              <li>গুরুতর সন্দেহ থাকলে গুরুত্বপূর্ণ ছবির/ফাইলের ব্যাকআপ নিয়ে ফ্যাক্টরি রিসেট করুন।</li>
              <li>অন্যের দেওয়া অচেনা অ্যাপ বা লিংক কখনো ইনস্টল করবেন না।</li>
            </ol>
          </div>
        </aside>
      </div>
    </div>
  );
}
