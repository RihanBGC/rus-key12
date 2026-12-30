import { useMemo, useState } from 'react';
import { AlertTriangle, ShieldCheck } from 'lucide-react';
import { detectSqlInjectionPattern, detectXssPattern } from '../lib/securityUtils';

type LabTopic = 'sqli' | 'xss';

const SQLI_EXAMPLES = [
  { label: 'সাধারণ ব্যবহারকারী', value: 'rahim' },
  { label: "লজিক বাইপাস (' OR '1'='1)", value: "' OR '1'='1" },
  { label: 'মন্তব্য চিহ্ন (admin --)', value: 'admin --' },
];

const XSS_EXAMPLES = [
  { label: 'সাধারণ মন্তব্য', value: 'চমৎকার টিউটোরিয়াল!' },
  { label: 'স্ক্রিপ্ট ট্যাগ উদাহরণ', value: '<script>alert("XSS")</script>' },
  { label: 'ইভেন্ট হ্যান্ডলার উদাহরণ', value: '<img src=x onerror="alert(1)">' },
];

export function WebSecurityLab() {
  const [topic, setTopic] = useState<LabTopic>('sqli');
  const [sqlInput, setSqlInput] = useState("' OR '1'='1");
  const [xssInput, setXssInput] = useState('<script>alert("XSS")</script>');

  const sqliResult = useMemo(() => detectSqlInjectionPattern(sqlInput), [sqlInput]);
  const xssResult = useMemo(() => detectXssPattern(xssInput), [xssInput]);

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          ওয়েব নিরাপত্তা প্রতিরোধ স্যান্ডবক্স
        </h1>
        <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-400">
          আসল ওয়েবসাইটে SQL ইনজেকশন বা XSS কীভাবে ঘটে এবং ডেভেলপাররা কীভাবে সঠিক কোড লিখে তা প্রতিহত করে, সেটি পাশাপাশি তুলনা করে বুঝুন।
        </p>
      </div>

      {/* Topic Switcher */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setTopic('sqli')}
          className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
            topic === 'sqli'
              ? 'bg-emerald-600 text-white'
              : 'bg-white dark:bg-[#111a24] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
          }`}
        >
          SQL ইনজেকশন প্রতিরোধ
        </button>
        <button
          type="button"
          onClick={() => setTopic('xss')}
          className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
            topic === 'xss'
              ? 'bg-emerald-600 text-white'
              : 'bg-white dark:bg-[#111a24] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
          }`}
        >
          XSS প্রতিরোধ
        </button>
      </div>

      {topic === 'sqli' ? (
        <div className="space-y-6">
          {/* Input Control Box */}
          <div className="rounded-xl bg-white dark:bg-[#111a24] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
            <div className="space-y-2">
              <label htmlFor="sqli-input" className="block text-sm font-semibold text-slate-900 dark:text-white">
                লগইন ফর্মের ইউজারনেম ইনপুট (সিমুলেশন)
              </label>
              <input
                id="sqli-input"
                type="text"
                value={sqlInput}
                onChange={(e) => setSqlInput(e.target.value)}
                placeholder="ইউজারনেম লিখুন..."
                className="w-full px-4 py-2.5 rounded-lg bg-slate-50 dark:bg-[#0b1117] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono-code text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-500 dark:text-slate-400">নমুনা ইনপুট:</span>
              {SQLI_EXAMPLES.map((ex) => (
                <button
                  key={ex.label}
                  type="button"
                  onClick={() => setSqlInput(ex.value)}
                  className="px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                >
                  {ex.label}
                </button>
              ))}
            </div>
          </div>

          {/* Side-by-side Vulnerable vs Defended */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            <article className="rounded-xl bg-white dark:bg-[#111a24] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 flex flex-col gap-4">
              <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <h2 className="text-lg font-semibold">ঝুঁকিপূর্ণ পদ্ধতি (স্ট্রিং যোগ)</h2>
              </div>
              <pre className="p-4 rounded-lg bg-[#0d141c] text-slate-200 font-mono-code text-xs sm:text-[13px] overflow-x-auto leading-relaxed">
{`SELECT id, username
FROM users
WHERE username = '${sqlInput}'
  AND active = 1;`}
              </pre>
              <div className="mt-auto text-sm leading-relaxed text-slate-700 dark:text-slate-300 space-y-1.5">
                <p className="font-semibold text-slate-900 dark:text-white">
                  বিশ্লেষণ:{' '}
                  <span className={sqliResult.suspicious ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-400'}>
                    {sqliResult.suspicious ? 'ঝুঁকিপূর্ণ আচরণ সম্ভব' : 'স্বাভাবিক কুয়েরি'}
                  </span>
                </p>
                <p>
                  {sqliResult.suspicious
                    ? `${sqliResult.reason} ব্যবহারকারীর ইনপুট সরাসরি SQL কমান্ডের অংশ হয়ে যাওয়ায় লগইন যাচাই বাইপাস হওয়ার ঝুঁকি তৈরি হয়।`
                    : 'এই সাধারণ ইনপুটে সমস্যা দেখা যাচ্ছে না, কিন্তু কোডটি এখনো স্ট্রিং যোগের কারণে ঝুঁকিপূর্ণ।'}
                </p>
              </div>
            </article>

            <article className="rounded-xl bg-white dark:bg-[#111a24] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 flex flex-col gap-4">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                <ShieldCheck className="w-5 h-5 shrink-0" />
                <h2 className="text-lg font-semibold">নিরাপদ পদ্ধতি (প্যারামিটারাইজড কুয়েরি)</h2>
              </div>
              <pre className="p-4 rounded-lg bg-[#0d141c] text-emerald-300 font-mono-code text-xs sm:text-[13px] overflow-x-auto leading-relaxed">
{`SELECT id, username
FROM users
WHERE username = ?
  AND active = 1;

-- প্যারামিটার (শুধু ডেটা হিসেবে পাঠানো হয়):
-- [ ${JSON.stringify(sqlInput)} ]`}
              </pre>
              <div className="mt-auto text-sm leading-relaxed text-slate-700 dark:text-slate-300 space-y-1.5">
                <p className="font-semibold text-slate-900 dark:text-white">
                  বিশ্লেষণ:{' '}
                  <span className="text-emerald-700 dark:text-emerald-400">সুরক্ষিত</span>
                </p>
                <p>
                  ইনপুটে যাই লেখা হোক না কেন, ডাটাবেস সেটিকে SQL কোড হিসেবে না পড়ে শুধু একটি সাধারণ টেক্সট নাম হিসেবে খোঁজে। ফলে ইনজেকশন কাজ করে না।
                </p>
              </div>
            </article>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="rounded-xl bg-white dark:bg-[#111a24] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
            <div className="space-y-2">
              <label htmlFor="xss-input" className="block text-sm font-semibold text-slate-900 dark:text-white">
                মন্তব্য বাক্সের ইনপুট (সিমুলেশন)
              </label>
              <input
                id="xss-input"
                type="text"
                value={xssInput}
                onChange={(e) => setXssInput(e.target.value)}
                placeholder="যেকোনো মন্তব্য লিখে দেখুন..."
                className="w-full px-4 py-2.5 rounded-lg bg-slate-50 dark:bg-[#0b1117] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono-code text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-500 dark:text-slate-400">নমুনা ইনপুট:</span>
              {XSS_EXAMPLES.map((ex) => (
                <button
                  key={ex.label}
                  type="button"
                  onClick={() => setXssInput(ex.value)}
                  className="px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                >
                  {ex.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            <article className="rounded-xl bg-white dark:bg-[#111a24] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 flex flex-col gap-4">
              <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <h2 className="text-lg font-semibold">ঝুঁকিপূর্ণ পদ্ধতি (কাঁচা HTML রেন্ডার)</h2>
              </div>
              <pre className="p-4 rounded-lg bg-[#0d141c] text-slate-200 font-mono-code text-xs sm:text-[13px] overflow-x-auto leading-relaxed">
{`// ঝুঁকিপূর্ণ উদাহরণ (কখনো ব্যবহার করবেন না):
element.innerHTML = userComment;

// ব্রাউজার এটিকে HTML/স্ক্রিপ্ট হিসেবে পড়বে:
${xssInput}`}
              </pre>
              <div className="mt-auto text-sm leading-relaxed text-slate-700 dark:text-slate-300 space-y-1.5">
                <p className="font-semibold text-slate-900 dark:text-white">
                  বিশ্লেষণ:{' '}
                  <span className={xssResult.suspicious ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-400'}>
                    {xssResult.suspicious ? 'স্ক্রিপ্ট চলার ঝুঁকি শনাক্ত' : 'স্বাভাবিক টেক্সট'}
                  </span>
                </p>
                <p>
                  {xssResult.suspicious
                    ? `${xssResult.reason} (নিরাপত্তার কারণে এই ল্যাবে কোনো স্ক্রিপ্ট আসলেই চালানো হয়নি।)`
                    : 'ইনপুটটি সাধারণ লেখা হলেও innerHTML ব্যবহার করা কখনোই নিরাপদ নয়।'}
                </p>
              </div>
            </article>

            <article className="rounded-xl bg-white dark:bg-[#111a24] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 flex flex-col gap-4">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                <ShieldCheck className="w-5 h-5 shrink-0" />
                <h2 className="text-lg font-semibold">নিরাপদ পদ্ধতি (অটো-এস্কেপিং ও textContent)</h2>
              </div>
              <div className="p-4 rounded-lg bg-slate-50 dark:bg-[#0b1117] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 break-words min-h-[96px]">
                <span className="block text-xs text-slate-500 dark:text-slate-400 mb-1.5 font-mono-code">
                  নিরাপদ টেক্সট আউটপুট (React JSX / textContent):
                </span>
                <span>{xssInput || '(খালি)'}</span>
              </div>
              <div className="mt-auto text-sm leading-relaxed text-slate-700 dark:text-slate-300 space-y-1.5">
                <p className="font-semibold text-slate-900 dark:text-white">
                  বিশ্লেষণ:{' '}
                  <span className="text-emerald-700 dark:text-emerald-400">সুরক্ষিত</span>
                </p>
                <p>
                  <code className="font-mono-code text-xs">textContent</code> বা React JSX ব্যবহার করলে HTML ট্যাগগুলো (<code className="font-mono-code text-xs">&lt;</code>, <code className="font-mono-code text-xs">&gt;</code>) সাধারণ লেখা হিসেবে দেখায়; ব্রাউজার কখনোই সেটিকে স্ক্রিপ্ট হিসেবে চালায় না।
                </p>
              </div>
            </article>
          </div>
        </div>
      )}
    </div>
  );
}
