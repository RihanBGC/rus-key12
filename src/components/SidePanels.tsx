import React, { useState } from 'react';
import {
  Check,
  ClipboardPaste,
  Copy,
  Download,
  Plus,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
  onFallbackToast?: (msg: string) => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
  onFallbackToast,
}) => {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (ok && onFallbackToast) {
        onFallbackToast('অ্যাপটি হোম স্ক্রিনে ইনস্টল হয়েছে!');
      }
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#066F61] hover:bg-[#05584d] dark:bg-teal-600 dark:hover:bg-teal-500 text-white font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          compact ? 'px-3 py-1.5 text-xs min-h-[36px]' : 'px-4 py-2 text-xs sm:text-sm min-h-[40px]'
        }`}
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span>ইনস্টল</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5">
                <Smartphone className="w-5 h-5 text-[#066F61] dark:text-teal-400 shrink-0" />
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  অ্যান্ড্রয়েড ১১+ এ ইনস্টল করুন
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="বন্ধ করুন"
                className="p-1 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed list-decimal list-inside">
                <li>Safari-এর নিচের <strong>Share</strong> আইকনে ট্যাপ করুন।</li>
                <li>নিচে স্ক্রল করে <strong>Add to Home Screen</strong> সিলেক্ট করুন।</li>
                <li>উপরের <strong>Add</strong> বোতামে ট্যাপ করুন।</li>
              </ol>
            ) : isAndroid ? (
              <ol className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed list-decimal list-inside">
                <li>Chrome ব্রাউজারের উপরে ডানপাশে <strong>⋮</strong> মেনুতে ট্যাপ করুন।</li>
                <li><strong>Install app</strong> বা <strong>Add to Home screen</strong> সিলেক্ট করুন।</li>
                <li>এটি অফলাইনেও অ্যান্ড্রয়েড ১১+ ফোনে অ্যাপের মতো চলবে।</li>
              </ol>
            ) : (
              <ol className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed list-decimal list-inside">
                <li>আপনার অ্যান্ড্রয়েড ১১+ ফোনে Chrome দিয়ে এই লিঙ্কটি খুলুন।</li>
                <li>মেনু (<strong>⋮</strong>) থেকে <strong>Install app / Add to Home screen</strong> ট্যাপ করুন।</li>
                <li>অথবা নিচের <strong>অ্যান্ড্রয়েড গাইড</strong> ট্যাব থেকে Kotlin IME কোড নিয়ে Android Studio-তে APK তৈরি করুন।</li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 py-2.5 text-sm font-medium hover:opacity-90 transition cursor-pointer"
            >
              বুঝেছি
            </button>
          </div>
        </div>
      )}
    </>
  );
};

/* --- Snippets & Clipboard Panel --- */
import {
  ApkBuildConfig,
  DEFAULT_APK_CONFIG,
  KEYBOARD_THEMES,
  KeyboardMode,
  KeyboardSettings,
  SavedSnippet,
  ThemeId,
} from '../lib/keyboardData';
import {
  generateAndroidProjectFiles,
  sanitizePackageId,
} from '../lib/androidImeCode';
import { createZipBlob, triggerDownload } from '../lib/zipBuilder';

interface ClipboardPanelProps {
  snippets: SavedSnippet[];
  onAddSnippet: (label: string, text: string, lang: 'bn' | 'en') => void;
  onDeleteSnippet: (id: string) => void;
  onInsert: (text: string) => void;
  onNotify: (msg: string) => void;
}

export const ClipboardPanel: React.FC<ClipboardPanelProps> = ({
  snippets,
  onAddSnippet,
  onDeleteSnippet,
  onInsert,
  onNotify,
}) => {
  const [label, setLabel] = useState('');
  const [text, setText] = useState('');
  const [lang, setLang] = useState<'bn' | 'en'>('bn');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanText = text.trim();
    if (!cleanText) return;
    onAddSnippet(label.trim() || (lang === 'bn' ? 'সংরক্ষিত লেখা' : 'Saved Note'), cleanText, lang);
    setLabel('');
    setText('');
    onNotify('নতুন স্ন্যাপ সংরক্ষিত হয়েছে');
  };

  const handlePasteClipboard = async () => {
    try {
      const clip = await navigator.clipboard.readText();
      if (clip) {
        onInsert(clip);
        onNotify('ক্লিপবোর্ড থেকে পেস্ট হয়েছে');
      } else {
        onNotify('ক্লিপবোর্ড খালি আছে');
      }
    } catch {
      onNotify('ক্লিপবোর্ড অনুমতি পাওয়া যায়নি');
    }
  };

  const handleCopySnippet = async (s: SavedSnippet) => {
    try {
      await navigator.clipboard.writeText(s.text);
      setCopiedId(s.id);
      onNotify('কপি করা হয়েছে');
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      onNotify('কপি করা যায়নি');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            ক্লিপবোর্ড ও কুইক স্ন্যাপ
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            এক ট্যাপেই প্রায়ই ব্যবহৃত বাংলা বা ইংলিশ বাক্য বসান
          </p>
        </div>
        <button
          type="button"
          onClick={handlePasteClipboard}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
        >
          <ClipboardPaste className="w-3.5 h-3.5" />
          পেস্ট করুন
        </button>
      </div>

      {/* Add new snippet */}
      <form onSubmit={handleSubmit} className="space-y-3 pb-5 border-b border-slate-200/80 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="শিরোনাম (যেমন: ঠিকানা)"
            className="flex-1 min-w-0 px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#066F61]/40"
          />
          <div className="flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 shrink-0">
            <button
              type="button"
              onClick={() => setLang('bn')}
              className={`px-2.5 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                lang === 'bn'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              বাং
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-2.5 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors font-latin ${
                lang === 'en'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              EN
            </button>
          </div>
        </div>
        <div className="flex items-stretch gap-2">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="সংরক্ষণের জন্য বাক্য লিখুন..."
            className="flex-1 min-w-0 px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#066F61]/40"
          />
          <button
            type="submit"
            disabled={!text.trim()}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg text-xs font-medium bg-[#066F61] hover:bg-[#05584d] disabled:opacity-40 text-white whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            যোগ
          </button>
        </div>
      </form>

      {/* Saved list */}
      <div className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
        {snippets.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
            কোনো সংরক্ষিত বাক্য নেই। উপরে নতুন বাক্য যোগ করুন।
          </p>
        ) : (
          snippets.map((s) => (
            <div key={s.id} className="py-3 flex items-start justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  onInsert(s.text);
                  onNotify('টেক্সটে বসানো হয়েছে');
                }}
                className="text-left flex-1 min-w-0 group cursor-pointer"
              >
                <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-medium text-slate-700 dark:text-slate-300 group-hover:text-[#066F61] dark:group-hover:text-teal-400 transition-colors">
                    {s.label}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{s.lang === 'bn' ? 'বাংলা' : 'English'}</span>
                </div>
                <p className="text-sm text-slate-900 dark:text-slate-100 mt-0.5 leading-snug break-words">
                  {s.text}
                </p>
              </button>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => handleCopySnippet(s)}
                  aria-label="কপি করুন"
                  className="min-w-[34px] min-h-[34px] rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
                >
                  {copiedId === s.id ? (
                    <Check className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteSnippet(s.id)}
                  aria-label="মুছে ফেলুন"
                  className="min-w-[34px] min-h-[34px] rounded-lg flex items-center justify-center text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

/* --- Settings & Themes Panel --- */
interface SettingsPanelProps {
  settings: KeyboardSettings;
  onUpdate: (patch: Partial<KeyboardSettings>) => void;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({ settings, onUpdate }) => {
  const themes = Object.values(KEYBOARD_THEMES);

  const toggleItems: {
    key: 'showNumberRow' | 'hapticsEnabled' | 'soundEnabled' | 'showKeyPopup' | 'autoSpaceOnSuggestion';
    label: string;
    desc: string;
  }[] = [
    {
      key: 'showNumberRow',
      label: 'নম্বর সারি দেখান',
      desc: 'কিবোর্ডের উপরে ১-০ / 1-0 সারি চালু রাখুন',
    },
    {
      key: 'hapticsEnabled',
      label: 'ভাইব্রেশন ফিডব্যাক',
      desc: 'অ্যান্ড্রয়েড ফোনে কি চাপলে হালকা স্পর্শ কম্পন',
    },
    {
      key: 'soundEnabled',
      label: 'কি-প্রেস সাউন্ড',
      desc: 'টাইপ করার সময় মৃদু ক্লিক শব্দ',
    },
    {
      key: 'showKeyPopup',
      label: 'কি পপআপ প্রিভিউ',
      desc: 'চাপা অক্ষরটি আঙুলের উপরে বড় করে দেখান',
    },
    {
      key: 'autoSpaceOnSuggestion',
      label: 'সাজেশনে অটো-স্পেস',
      desc: 'সাজেশন থেকে শব্দ বাছাই করলে পরে স্পেস দিন',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          থিম ও কিবোর্ড সেটিংস
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          সব পছন্দ আপনার ডিভাইসে স্বয়ংক্রিয়ভাবে সংরক্ষিত থাকে
        </p>
      </div>

      {/* Theme Picker */}
      <div>
        <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2.5">
          কিবোর্ড থিম
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          {themes.map((t) => {
            const active = settings.theme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onUpdate({ theme: t.id as ThemeId })}
                className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'border-[#066F61] dark:border-teal-400 bg-teal-50/50 dark:bg-teal-950/30'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                <span
                  className="w-8 h-8 rounded-lg border border-black/10 shrink-0 shadow-inner"
                  style={{ backgroundColor: t.swatch }}
                />
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                    {t.nameBn}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {t.isDark ? 'ডার্ক' : 'লাইট'} · {t.nameEn}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Key Height & Font Size */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-200/80 dark:border-slate-800">
        <div>
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
            কিবোর্ডের উচ্চতা
          </div>
          <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
            {(
              [
                { id: 'compact', label: 'ছোট' },
                { id: 'normal', label: 'মাঝারি' },
                { id: 'tall', label: 'বড়' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onUpdate({ keyHeight: opt.id })}
                className={`py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                  settings.keyHeight === opt.id
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
            অক্ষরের আকার
          </div>
          <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
            {(
              [
                { id: 'normal', label: 'স্বাভাবিক' },
                { id: 'large', label: 'বড়' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onUpdate({ fontScale: opt.id })}
                className={`py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                  settings.fontScale === opt.id
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Default Layout */}
      <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800">
        <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
          ডিফল্ট লেআউট
        </div>
        <div className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
          {(
            [
              { id: 'bn-jatiya', label: 'জাতীয়' },
              { id: 'bn-probhat', label: 'প্রভাত' },
              { id: 'bn-phonetic', label: 'ফনেটিক' },
              { id: 'en', label: 'EN' },
            ] as { id: KeyboardMode; label: string }[]
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onUpdate({ defaultMode: opt.id })}
              className={`py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                settings.defaultMode === opt.id
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Switches */}
      <div className="divide-y divide-slate-200/70 dark:divide-slate-800/80 pt-2">
        {toggleItems.map((item) => {
          const checked = settings[item.key];
          return (
            <button
              key={item.key}
              type="button"
              role="switch"
              aria-checked={checked}
              onClick={() => onUpdate({ [item.key]: !checked })}
              className="w-full py-3.5 flex items-center justify-between gap-4 text-left cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {item.label}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {item.desc}
                </div>
              </div>
              <span
                className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors ${
                  checked ? 'bg-[#066F61] dark:bg-teal-500' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 rounded-full bg-white shadow transform transition-transform mt-0.5 ${
                    checked ? 'translate-x-5.5' : 'translate-x-0.5'
                  }`}
                />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* --- GitHub Actions Android APK Builder --- */
interface AndroidGuidePanelProps {
  settings: KeyboardSettings;
  onNotify: (msg: string) => void;
}

export const AndroidGuidePanel: React.FC<AndroidGuidePanelProps> = ({ settings, onNotify }) => {
  const [appName, setAppName] = useState(DEFAULT_APK_CONFIG.appName);
  const [packageInput, setPackageInput] = useState(DEFAULT_APK_CONFIG.packageId);
  const [versionName, setVersionName] = useState(DEFAULT_APK_CONFIG.versionName);
  const [minSdk, setMinSdk] = useState<24 | 30>(24);
  const [activeFileIdx, setActiveFileIdx] = useState(0);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedYml, setCopiedYml] = useState(false);

  const apkConfig: ApkBuildConfig = React.useMemo(
    () => ({
      appName: appName.trim() || DEFAULT_APK_CONFIG.appName,
      imeName: `${appName.trim() || DEFAULT_APK_CONFIG.appName} বাংলা ও ইংলিশ`,
      packageId: sanitizePackageId(packageInput),
      versionName: versionName.trim() || '1.0.0',
      versionCode: 1,
      minSdk,
      defaultTheme: settings.theme,
      defaultMode: settings.defaultMode,
      showNumberRow: settings.showNumberRow,
      hapticsEnabled: settings.hapticsEnabled,
      showKeyPopup: settings.showKeyPopup,
      autoSpaceOnSuggestion: settings.autoSpaceOnSuggestion,
      keyHeight: settings.keyHeight,
    }),
    [appName, packageInput, versionName, minSdk, settings]
  );

  const bundle = React.useMemo(() => generateAndroidProjectFiles(apkConfig), [apkConfig]);
  const file = bundle.files[activeFileIdx] || bundle.files[0];

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(file.code);
      setCopiedCode(true);
      onNotify(`${file.filename} কপি করা হয়েছে`);
      window.setTimeout(() => setCopiedCode(false), 1600);
    } catch {
      onNotify('কোড কপি করা যায়নি');
    }
  };

  const handleCopyWorkflow = async () => {
    try {
      await navigator.clipboard.writeText(bundle.workflowYml);
      setCopiedYml(true);
      onNotify('GitHub Actions build-apk.yml কপি হয়েছে');
      window.setTimeout(() => setCopiedYml(false), 1800);
    } catch {
      onNotify('কপি করা যায়নি');
    }
  };

  const handleDownloadWorkflow = () => {
    const blob = new Blob([bundle.workflowYml], { type: 'text/yaml;charset=utf-8' });
    triggerDownload(blob, 'build-apk.yml');
    onNotify('build-apk.yml ডাউনলোড হচ্ছে');
  };

  const handleDownloadZip = () => {
    const blob = createZipBlob(bundle.zipEntries);
    triggerDownload(blob, `${bundle.safeArtifactName}-GitHub-APK-Source.zip`);
    onNotify(`${bundle.safeArtifactName}-GitHub-APK-Source.zip তৈরি হয়েছে`);
  };

  const activeThemeName = KEYBOARD_THEMES[settings.theme]?.nameBn || 'ক্লাসিক ডার্ক';
  const activeModeName =
    settings.defaultMode === 'bn-jatiya'
      ? 'জাতীয়'
      : settings.defaultMode === 'bn-probhat'
      ? 'প্রভাত'
      : settings.defaultMode === 'bn-phonetic'
      ? 'ফনেটিক'
      : 'English';

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          GitHub দিয়ে কিবোর্ড APK তৈরি
        </h2>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          রিদমিক কিবোর্ডের মতো <strong>জাতীয়, প্রভাত, ফনেটিক ও English</strong> লেআউট, ৫টি থিম, ইমোজি,
          ক্লিপবোর্ড ও লাইভ সাজেশনসহ আপনার নিজস্ব APK ফাইল সরাসরি GitHub Actions-এ বিল্ড করুন।
        </p>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
          <span>থিম: {activeThemeName}</span>
          <span aria-hidden="true">·</span>
          <span>লেআউট: {activeModeName}</span>
          <span aria-hidden="true">·</span>
          <span>প্যাকেজ: <span className="font-mono-code">{bundle.packageId}</span></span>
        </div>
      </div>

      {/* Custom APK Config */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-slate-200/80 dark:border-slate-800">
        <label className="block space-y-1">
          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">অ্যাপের নাম</span>
          <input
            type="text"
            value={appName}
            onChange={(e) => setAppName(e.target.value)}
            placeholder="বর্ণমালা কিবোর্ড"
            className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#066F61]/40"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Package ID</span>
          <input
            type="text"
            value={packageInput}
            onChange={(e) => setPackageInput(e.target.value)}
            placeholder="com.myname.keyboard"
            className="w-full px-3 py-2 rounded-lg text-sm font-mono-code bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#066F61]/40"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">ভার্সন</span>
          <input
            type="text"
            value={versionName}
            onChange={(e) => setVersionName(e.target.value)}
            placeholder="1.0.0"
            className="w-full px-3 py-2 rounded-lg text-sm font-mono-code tabular-nums bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#066F61]/40"
          />
        </label>
        <div className="space-y-1">
          <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">ন্যূনতম Android</span>
          <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
            {(
              [
                { value: 24, label: '7.0+ (সব ফোন)' },
                { value: 30, label: '11+ (আধুনিক)' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setMinSdk(opt.value)}
                className={`py-1.5 rounded-md text-[11px] font-medium whitespace-nowrap cursor-pointer transition-colors ${
                  minSdk === opt.value
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <button
          type="button"
          onClick={handleCopyWorkflow}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#066F61] hover:bg-[#05584d] dark:bg-teal-600 dark:hover:bg-teal-500 text-white px-4 py-2 text-xs min-h-[38px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {copiedYml ? <Check className="w-3.5 h-3.5 shrink-0" /> : <Copy className="w-3.5 h-3.5 shrink-0" />}
          <span>{copiedYml ? 'কপি হয়েছে' : 'build-apk.yml কপি'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownloadWorkflow}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 px-3.5 py-2 text-xs min-h-[38px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span>.yml ডাউনলোড</span>
        </button>
        <button
          type="button"
          onClick={handleDownloadZip}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 px-3.5 py-2 text-xs min-h-[38px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span>সম্পূর্ণ ZIP</span>
        </button>
      </div>

      {/* Step-by-step GitHub guide */}
      <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-2">
        <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
          GitHub থেকে APK বানানোর ৪টি ধাপ (পিসি লাগবে না)
        </h3>
        <ol className="text-xs text-slate-600 dark:text-slate-400 space-y-1.5 list-decimal list-inside leading-relaxed">
          <li>GitHub-এ নতুন একটি রিপোজিটরি খুলে <strong>Add file → Create new file</strong> ট্যাপ করুন।</li>
          <li>ফাইলের নামে হুবহু লিখুন: <span className="font-mono-code text-slate-800 dark:text-slate-200">.github/workflows/build-apk.yml</span></li>
          <li>উপরের <strong>build-apk.yml কপি</strong> বোতামে ট্যাপ করে কোডটি পেস্ট করুন ও <strong>Commit changes</strong> দিন।</li>
          <li><strong>Actions</strong> ট্যাবে গিয়ে বিল্ড শেষ হলে <strong>{bundle.safeArtifactName}-APK</strong> ডাউনলোড করে আনজিপ করে ফোনে ইনস্টল করুন।</li>
        </ol>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed pt-1">
          ইনস্টলের পর অ্যাপটি খুলে <strong>১. কিবোর্ড চালু করুন</strong> → <strong>২. ডিফল্ট কিবোর্ড বেছে নিন</strong> ট্যাপ করলেই WhatsApp, Messenger, SMS ও Chrome সব অ্যাপে কাজ করবে।
        </p>
      </div>

      {/* Code Viewer */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-slate-950">
        <div className="flex items-center justify-between gap-2 px-3 py-2 bg-slate-900 border-b border-slate-800">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {bundle.files.map((f, idx) => (
              <button
                key={f.filename}
                type="button"
                onClick={() => setActiveFileIdx(idx)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  idx === activeFileIdx
                    ? 'bg-teal-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={handleCopyCode}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            {copiedCode ? <Check className="w-3.5 h-3.5 text-teal-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedCode ? 'কপি হয়েছে' : 'কপি'}
          </button>
        </div>
        <div className="px-3 py-1.5 bg-slate-900/60 border-b border-slate-800/80 text-[11px] font-mono-code text-slate-400 truncate">
          {file.filename}
        </div>
        <pre className="p-3.5 text-[11.5px] leading-relaxed font-mono-code text-slate-200 overflow-x-auto max-h-[280px] clean-scroll">
          <code>{file.code}</code>
        </pre>
      </div>
    </div>
  );
};
