import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ClipboardList,
  Copy,
  Download,
  Keyboard,
  Redo2,
  RotateCcw,
  Settings,
  Share2,
  Smartphone,
  Undo2,
  WifiOff,
} from 'lucide-react';
import { TactileKeyboard } from './components/TactileKeyboard';
import {
  AndroidGuidePanel,
  ClipboardPanel,
  PWAInstallButton,
  SettingsPanel,
} from './components/SidePanels';
import {
  getBanglaSuggestions,
  getEnglishSuggestions,
  transliteratePhonetic,
} from './lib/avroEngine';
import {
  DEFAULT_APK_CONFIG,
  DEFAULT_SETTINGS,
  DEFAULT_SNIPPETS,
  JATIYA_HARDWARE_MAP,
  JATIYA_KAR_TO_VOWEL,
  KEYBOARD_THEMES,
  KeyboardMode,
  KeyboardSettings,
  PROBHAT_HARDWARE_MAP,
  SavedSnippet,
} from './lib/keyboardData';
import { generateAndroidProjectFiles } from './lib/androidImeCode';
import { createZipBlob, triggerDownload } from './lib/zipBuilder';
import { useOnlineStatus, usePWAInstall } from './hooks/usePWAInstall';

type AppTab = 'keyboard' | 'clipboard' | 'settings' | 'guide';

const STORAGE_KEYS = {
  text: 'bornomala_draft_v1',
  snippets: 'bornomala_snippets_v1',
  settings: 'bornomala_settings_v2',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

function loadArray<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const isOnline = useOnlineStatus();
  const { isInstalled } = usePWAInstall();

  const [settings, setSettings] = useState<KeyboardSettings>(() =>
    loadJson<KeyboardSettings>(STORAGE_KEYS.settings, DEFAULT_SETTINGS)
  );
  const [snippets, setSnippets] = useState<SavedSnippet[]>(() =>
    loadArray(STORAGE_KEYS.snippets, DEFAULT_SNIPPETS)
  );
  const [text, setText] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.text) ?? '';
    } catch {
      return '';
    }
  });
  const [mode, setMode] = useState<KeyboardMode>(settings.defaultMode);
  const [composingBuffer, setComposingBuffer] = useState('');
  const [shiftState, setShiftState] = useState<'off' | 'once' | 'caps'>('off');
  const [activeTab, setActiveTab] = useState<AppTab>('keyboard');
  const [sideTab, setSideTab] = useState<'clipboard' | 'settings' | 'guide'>('guide');
  const [history, setHistory] = useState<string[]>([]);
  const [redoStack, setRedoStack] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [copiedMain, setCopiedMain] = useState(false);

  const toastTimerRef = useRef<number | null>(null);
  const lastShiftTapRef = useRef<number>(0);
  const editorEndRef = useRef<HTMLSpanElement | null>(null);

  const activeTheme = KEYBOARD_THEMES[settings.theme] || KEYBOARD_THEMES.classic;

  // Sync dark mode class on <html> and browser theme-color for Android 11+ status bar
  useEffect(() => {
    const root = document.documentElement;
    if (activeTheme.isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', activeTheme.isDark ? '#0b1116' : '#066F61');
    }
  }, [activeTheme.isDark]);

  // Persist locally
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // Ignore quota errors
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.snippets, JSON.stringify(snippets));
    } catch {
      // Ignore quota errors
    }
  }, [snippets]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEYS.text, text);
      } catch {
        // Ignore quota errors
      }
    }, 300);
    return () => window.clearTimeout(timer);
  }, [text]);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2000);
  }, []);

  const pushHistory = useCallback((prev: string) => {
    setHistory((h) => [...h.slice(-39), prev]);
    setRedoStack([]);
  }, []);

  const commitBufferText = useCallback(
    (trailing = '') => {
      if (!composingBuffer) {
        if (trailing) {
          setText((prev) => {
            pushHistory(prev);
            return prev + trailing;
          });
        }
        return;
      }
      const converted =
        mode === 'bn-phonetic' ? transliteratePhonetic(composingBuffer) : composingBuffer;
      setText((prev) => {
        pushHistory(prev);
        return prev + converted + trailing;
      });
      setComposingBuffer('');
    },
    [composingBuffer, mode, pushHistory]
  );

  // Extract current English word before cursor for suggestions
  const lastEnglishWord = useMemo(() => {
    if (mode !== 'en') return '';
    const m = text.match(/([A-Za-z]+)$/);
    return m ? m[1] : '';
  }, [mode, text]);

  const suggestions = useMemo(() => {
    if (mode === 'bn-phonetic') {
      return getBanglaSuggestions(composingBuffer);
    }
    if (mode === 'en') {
      return getEnglishSuggestions(lastEnglishWord);
    }
    // Jatiya (National) quick common words
    return ['আমি', 'তুমি', 'ধন্যবাদ', 'কেমন', 'বাংলা', 'ভালো'];
  }, [mode, composingBuffer, lastEnglishWord]);

  const previewComposing = useMemo(() => {
    if (!composingBuffer || mode !== 'bn-phonetic') return '';
    return transliteratePhonetic(composingBuffer);
  }, [composingBuffer, mode]);

  const fullText = useMemo(() => text + previewComposing, [text, previewComposing]);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      editorEndRef.current?.scrollIntoView({ block: 'nearest', behavior: 'auto' });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [fullText]);

  const handleChar = useCallback(
    (char: string) => {
      if (mode === 'bn-phonetic') {
        const isPhoneticTrigger = /^[a-zA-Z+^.0-9]$/.test(char);
        if (isPhoneticTrigger) {
          setComposingBuffer((b) => b + char);
        } else {
          commitBufferText(char);
        }
      } else if (mode === 'bn-jatiya' && JATIYA_KAR_TO_VOWEL[char]) {
        // Ridmik Jatiya smart composition: Link (্) + kar-sign -> independent vowel (e.g. ্ + া = আ)
        setText((prev) => {
          pushHistory(prev);
          if (prev.endsWith('্')) {
            return prev.slice(0, -1) + JATIYA_KAR_TO_VOWEL[char];
          }
          return prev + char;
        });
      } else {
        setText((prev) => {
          pushHistory(prev);
          return prev + char;
        });
      }
      if (shiftState === 'once') {
        setShiftState('off');
      }
    },
    [mode, shiftState, commitBufferText, pushHistory]
  );

  const handleBackspace = useCallback(() => {
    if (mode === 'bn-phonetic' && composingBuffer.length > 0) {
      setComposingBuffer((b) => b.slice(0, -1));
      return;
    }
    setText((prev) => {
      if (!prev) return prev;
      pushHistory(prev);
      // Remove surrogate pair (emoji) in O(1) without allocating Array.from(prev)
      const len = prev.length;
      if (len >= 2) {
        const last = prev.charCodeAt(len - 1);
        const secondLast = prev.charCodeAt(len - 2);
        if (last >= 0xdc00 && last <= 0xdfff && secondLast >= 0xd800 && secondLast <= 0xdbff) {
          return prev.slice(0, -2);
        }
      }
      return prev.slice(0, -1);
    });
  }, [mode, composingBuffer, pushHistory]);

  const handleSpace = useCallback(() => {
    if (mode === 'bn-phonetic' && composingBuffer) {
      const top = suggestions[0] || transliteratePhonetic(composingBuffer);
      setText((prev) => {
        pushHistory(prev);
        return prev + top + ' ';
      });
      setComposingBuffer('');
      return;
    }
    setText((prev) => {
      pushHistory(prev);
      return prev + ' ';
    });
  }, [mode, composingBuffer, suggestions, pushHistory]);

  const handleEnter = useCallback(() => {
    commitBufferText('\n');
  }, [commitBufferText]);

  const handlePickSuggestion = useCallback(
    (word: string) => {
      const suffix = settings.autoSpaceOnSuggestion ? ' ' : '';
      if (mode === 'bn-phonetic') {
        setText((prev) => {
          pushHistory(prev);
          return prev + word + suffix;
        });
        setComposingBuffer('');
        return;
      }
      if (mode === 'en' && lastEnglishWord) {
        setText((prev) => {
          pushHistory(prev);
          return prev.slice(0, -lastEnglishWord.length) + word + suffix;
        });
        return;
      }
      setText((prev) => {
        pushHistory(prev);
        return prev + word + suffix;
      });
    },
    [mode, lastEnglishWord, settings.autoSpaceOnSuggestion, pushHistory]
  );

  const handleInsertSnippet = useCallback(
    (snippetText: string) => {
      commitBufferText();
      setText((prev) => {
        pushHistory(prev);
        return prev + snippetText;
      });
    },
    [commitBufferText, pushHistory]
  );

  const handleModeChange = useCallback(
    (nextMode: KeyboardMode) => {
      if (composingBuffer) {
        const converted = transliteratePhonetic(composingBuffer);
        setText((prev) => prev + converted);
        setComposingBuffer('');
      }
      setShiftState('off');
      setMode(nextMode);
    },
    [composingBuffer]
  );

  const handleShiftToggle = useCallback(() => {
    const now = Date.now();
    if (shiftState === 'once' && now - lastShiftTapRef.current < 320) {
      setShiftState('caps');
    } else if (shiftState === 'caps' || shiftState === 'once') {
      setShiftState('off');
    } else {
      setShiftState('once');
    }
    lastShiftTapRef.current = now;
  }, [shiftState]);

  const handleUndo = () => {
    if (composingBuffer) {
      setComposingBuffer('');
      return;
    }
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setRedoStack((r) => [...r, text]);
    setText(prev);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setHistory((h) => [...h, text]);
    setText(next);
  };

  const handleCopyAll = async () => {
    const content = fullText.trim();
    if (!content) {
      notify('কপি করার জন্য কিছু লিখুন');
      return;
    }
    try {
      await navigator.clipboard.writeText(fullText);
      setCopiedMain(true);
      notify('লেখাটি কপি করা হয়েছে');
      window.setTimeout(() => setCopiedMain(false), 1600);
    } catch {
      notify('কপি করা যায়নি');
    }
  };

  const handleShare = async () => {
    if (!fullText.trim()) {
      notify('শেয়ার করার জন্য কিছু লিখুন');
      return;
    }
    if (navigator.share) {
      try {
        await navigator.share({ text: fullText });
      } catch {
        // User cancelled share sheet
      }
    } else {
      handleCopyAll();
    }
  };

  const handleClear = () => {
    if (!fullText) return;
    pushHistory(text);
    setText('');
    setComposingBuffer('');
    notify('সব লেখা মুছে ফেলা হয়েছে');
  };

  const handleUpdateSettings = (patch: Partial<KeyboardSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
    if (patch.defaultMode && !composingBuffer) {
      setMode(patch.defaultMode);
    }
  };

  const handleAddSnippet = (label: string, sText: string, lang: 'bn' | 'en') => {
    setSnippets((prev) => [
      { id: `sn-${Date.now()}`, label, text: sText, lang },
      ...prev,
    ]);
  };

  const handleDeleteSnippet = (id: string) => {
    setSnippets((prev) => prev.filter((s) => s.id !== id));
    notify('স্ন্যাপ মুছে ফেলা হয়েছে');
  };

  const handleEditAction = useCallback(
    async (action: 'cut' | 'copy' | 'paste') => {
      if (action === 'paste') {
        try {
          const clip = await navigator.clipboard.readText();
          if (!clip) {
            notify('ক্লিপবোর্ড খালি আছে');
            return;
          }
          handleInsertSnippet(clip);
          notify('পেস্ট করা হয়েছে');
        } catch {
          notify('ক্লিপবোর্ড অনুমতি পাওয়া যায়নি');
        }
        return;
      }

      const selected = window.getSelection()?.toString() ?? '';
      const target = selected || fullText;
      if (!target) {
        notify(action === 'cut' ? 'কাট করার মতো কিছু নেই' : 'কপি করার মতো কিছু নেই');
        return;
      }

      try {
        await navigator.clipboard.writeText(target);
        if (action === 'cut') {
          if (selected && text.includes(selected)) {
            pushHistory(text);
            setText((prev) => prev.replace(selected, ''));
          } else {
            pushHistory(text);
            setText('');
            setComposingBuffer('');
          }
          notify('কাট করা হয়েছে');
        } else {
          notify('কপি করা হয়েছে');
        }
      } catch {
        notify('ক্লিপবোর্ডে সংরক্ষণ করা যায়নি');
      }
    },
    [fullText, text, handleInsertSnippet, pushHistory, notify]
  );

  // Support physical hardware keyboard typing directly into the pad
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleEnter();
      } else if (e.key === ' ') {
        e.preventDefault();
        handleSpace();
      } else if (e.key.length === 1) {
        e.preventDefault();
        if (mode === 'bn-jatiya' && JATIYA_HARDWARE_MAP[e.key]) {
          handleChar(JATIYA_HARDWARE_MAP[e.key]);
        } else if (mode === 'bn-probhat' && PROBHAT_HARDWARE_MAP[e.key]) {
          handleChar(PROBHAT_HARDWARE_MAP[e.key]);
        } else if ((mode === 'bn-jatiya' || mode === 'bn-probhat') && e.key === '.') {
          handleChar('।');
        } else {
          handleChar(e.key);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleBackspace, handleEnter, handleSpace, handleChar, mode]);

  const wordCount = useMemo(() => {
    const trimmed = fullText.trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }, [fullText]);

  const charCount = useMemo(() => Array.from(fullText).length, [fullText]);

  const handleNavClick = (tab: AppTab) => {
    setActiveTab(tab);
    if (tab !== 'keyboard') {
      setSideTab(tab);
    }
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[#f4f6f8] dark:bg-[#0b1116] text-slate-900 dark:text-slate-100 transition-colors duration-150">
      {/* Top Bar Contract: 3 clean zones separated by gap-8 */}
      <header className="sticky top-0 z-30 h-14 bg-white/90 dark:bg-[#0f161d]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('keyboard')}
            className="text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            বর্ণমালা
          </button>

          {/* Zone 2: Clean single-line navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-400">
            <button
              type="button"
              onClick={() => handleNavClick('keyboard')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                activeTab === 'keyboard'
                  ? 'text-slate-900 dark:text-white border-[#066F61] dark:border-teal-400'
                  : 'border-transparent hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              কিবোর্ড
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('clipboard')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                sideTab === 'clipboard' && activeTab !== 'keyboard'
                  ? 'text-slate-900 dark:text-white border-[#066F61] dark:border-teal-400'
                  : 'border-transparent hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              ক্লিপবোর্ড
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('settings')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                sideTab === 'settings' && activeTab !== 'keyboard'
                  ? 'text-slate-900 dark:text-white border-[#066F61] dark:border-teal-400'
                  : 'border-transparent hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              সেটিংস
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('guide')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                sideTab === 'guide' && activeTab !== 'keyboard'
                  ? 'text-slate-900 dark:text-white border-[#066F61] dark:border-teal-400'
                  : 'border-transparent hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              GitHub APK
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            {isInstalled ? (
              <button
                type="button"
                onClick={handleCopyAll}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-[#066F61] hover:bg-[#05584d] dark:bg-teal-600 dark:hover:bg-teal-500 text-white whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                {copiedMain ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedMain ? 'কপি হয়েছে' : 'কপি করুন'}
              </button>
            ) : (
              <PWAInstallButton compact onFallbackToast={notify} />
            )}
          </div>
        </div>
      </header>

      {/* Main Responsive Canvas */}
      <main className="flex-1 w-full max-w-7xl mx-auto flex flex-col lg:grid lg:grid-cols-12 lg:gap-8 lg:px-6 lg:py-6 min-h-0">
        {/* LEFT COLUMN: Live Composer Pad + Tactile Android Keyboard */}
        <section
          className={`flex-1 flex flex-col min-h-0 lg:col-span-7 ${
            activeTab !== 'keyboard' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* Text Editor Card */}
          <div className="flex-1 flex flex-col bg-white dark:bg-[#111820] sm:rounded-2xl border-b sm:border border-slate-200/90 dark:border-slate-800/90 lg:mb-4 min-h-[190px] sm:min-h-[250px] lg:min-h-[270px]">
            {/* Editor utility bar */}
            <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-100 dark:border-slate-800/80">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap overflow-hidden">
                <span>{wordCount} শব্দ</span>
                <span aria-hidden="true">·</span>
                <span>{charCount} অক্ষর</span>
              </div>
              <div className="flex items-center gap-0.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const bundle = generateAndroidProjectFiles({
                      ...DEFAULT_APK_CONFIG,
                      defaultTheme: settings.theme,
                      defaultMode: settings.defaultMode,
                      showNumberRow: settings.showNumberRow,
                      hapticsEnabled: settings.hapticsEnabled,
                      showKeyPopup: settings.showKeyPopup,
                      autoSpaceOnSuggestion: settings.autoSpaceOnSuggestion,
                      keyHeight: settings.keyHeight,
                    });
                    triggerDownload(
                      createZipBlob(bundle.zipEntries),
                      `${bundle.safeArtifactName}-GitHub-APK-Source.zip`
                    );
                    notify('GitHub APK প্রজেক্ট ZIP ডাউনলোড হচ্ছে');
                  }}
                  title="GitHub APK প্রজেক্ট ZIP ডাউনলোড"
                  className="inline-flex items-center gap-1 px-2.5 h-[32px] mr-1 rounded-lg text-[11px] font-medium bg-teal-50 dark:bg-teal-950/60 text-[#066F61] dark:text-teal-300 hover:bg-teal-100 dark:hover:bg-teal-900/60 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" />
                  <span>APK ZIP</span>
                </button>
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={history.length === 0 && !composingBuffer}
                  aria-label="আনডু"
                  title="আনডু"
                  className="min-w-[34px] min-h-[34px] rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                >
                  <Undo2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleRedo}
                  disabled={redoStack.length === 0}
                  aria-label="রিডু"
                  title="রিডু"
                  className="min-w-[34px] min-h-[34px] rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                >
                  <Redo2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="শেয়ার করুন"
                  title="শেয়ার করুন"
                  className="min-w-[34px] min-h-[34px] rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleCopyAll}
                  aria-label="সব কপি করুন"
                  title="সব কপি করুন"
                  className="min-w-[34px] min-h-[34px] rounded-lg flex items-center justify-center text-[#066F61] dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-950/40 cursor-pointer"
                >
                  {copiedMain ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={handleClear}
                  disabled={!fullText}
                  aria-label="মুছে ফেলুন"
                  title="সব মুছে ফেলুন"
                  className="min-w-[34px] min-h-[34px] rounded-lg flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600 dark:hover:text-rose-400 disabled:opacity-30 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Editable display area */}
            <div className="flex-1 p-4 sm:p-5 overflow-y-auto clean-scroll text-base sm:text-lg leading-relaxed whitespace-pre-wrap break-words">
              {fullText.length === 0 ? (
                <div className="text-slate-400 dark:text-slate-500 select-none">
                  <p className="font-medium text-slate-500 dark:text-slate-400">
                    নিচের কিবোর্ডে বাংলা বা English লিখুন...
                  </p>
                  <p className="text-sm mt-1.5">
                    ফনেটিক উদাহরণ: <span className="font-latin">ami bangla likhchi</span> → আমি বাংলা লিখছি।
                  </p>
                </div>
              ) : (
                <>
                  <span>{text}</span>
                  {previewComposing && (
                    <span className="underline decoration-[#066F61] dark:decoration-teal-400 decoration-2 underline-offset-4 text-[#066F61] dark:text-teal-300">
                      {previewComposing}
                    </span>
                  )}
                </>
              )}
              <span
                aria-hidden="true"
                className="inline-block w-[2px] h-[1.1em] ml-0.5 align-text-bottom bg-[#066F61] dark:bg-teal-400 animate-pulse"
              />
              <span ref={editorEndRef} />
            </div>
          </div>

          {/* Tactile Android 11+ Dual-Language Keyboard */}
          <div className="mt-auto">
            <TactileKeyboard
              mode={mode}
              onModeChange={handleModeChange}
              settings={settings}
              composingBuffer={composingBuffer}
              suggestions={suggestions}
              onChar={handleChar}
              onBackspace={handleBackspace}
              onSpace={handleSpace}
              onEnter={handleEnter}
              onPickSuggestion={handlePickSuggestion}
              onInsertSnippet={handleInsertSnippet}
              snippets={snippets}
              shiftState={shiftState}
              onShiftToggle={handleShiftToggle}
              onEditAction={handleEditAction}
            />
          </div>
        </section>

        {/* RIGHT COLUMN (Desktop always visible / Mobile tab view): Clipboard, Settings, Android 11+ Guide */}
        <aside
          className={`lg:col-span-5 flex flex-col bg-white dark:bg-[#111820] lg:rounded-2xl lg:border border-slate-200/90 dark:border-slate-800/90 overflow-hidden ${
            activeTab === 'keyboard' ? 'hidden lg:flex' : 'flex flex-1'
          }`}
        >
          {/* Desktop panel switcher */}
          <div className="hidden lg:flex items-center gap-1 p-1.5 border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40">
            {(
              [
                { id: 'clipboard', label: 'ক্লিপবোর্ড' },
                { id: 'settings', label: 'থিম ও সেটিংস' },
                { id: 'guide', label: 'GitHub APK' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSideTab(t.id)}
                className={`flex-1 py-2 px-3 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  sideTab === t.id
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex-1 p-5 overflow-y-auto clean-scroll pb-24 lg:pb-6">
            {sideTab === 'clipboard' && (
              <ClipboardPanel
                snippets={snippets}
                onAddSnippet={handleAddSnippet}
                onDeleteSnippet={handleDeleteSnippet}
                onInsert={(txt) => {
                  handleInsertSnippet(txt);
                  if (activeTab !== 'keyboard') setActiveTab('keyboard');
                }}
                onNotify={notify}
              />
            )}
            {sideTab === 'settings' && (
              <SettingsPanel settings={settings} onUpdate={handleUpdateSettings} />
            )}
            {sideTab === 'guide' && (
              <AndroidGuidePanel settings={settings} onNotify={notify} />
            )}
          </div>
        </aside>
      </main>

      {/* Mobile Bottom Navigation Bar (stays concise for thumb navigation) */}
      <nav
        aria-label="প্রধান নেভিগেশন"
        className="lg:hidden sticky bottom-0 z-30 bg-white/95 dark:bg-[#0f161d]/95 backdrop-blur-md border-t border-slate-200/80 dark:border-slate-800/80 pb-safe"
      >
        <div className="grid grid-cols-4 h-14">
          {(
            [
              { id: 'keyboard', label: 'কিবোর্ড', icon: Keyboard },
              { id: 'clipboard', label: 'স্ন্যাপ', icon: ClipboardList },
              { id: 'settings', label: 'সেটিংস', icon: Settings },
              { id: 'guide', label: 'APK', icon: Smartphone },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                  active
                    ? 'text-[#066F61] dark:text-teal-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="w-[19px] h-[19px]" />
                <span className="text-[11px] font-medium leading-none">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Offline Status Toast */}
      {!isOnline && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-600 text-white text-xs font-medium shadow-lg">
          <WifiOff className="w-3.5 h-3.5 shrink-0" />
          অফলাইন মোড — লোকাল ক্যাশ চালু আছে
        </div>
      )}

      {/* Action Toast */}
      {toast && (
        <div className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-medium shadow-lg whitespace-nowrap">
          {toast}
        </div>
      )}
    </div>
  );
}
