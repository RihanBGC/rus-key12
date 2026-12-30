import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowBigUp,
  ClipboardList,
  CornerDownLeft,
  Delete,
  Mic,
  MoreHorizontal,
  Smile,
  Square,
  X,
} from 'lucide-react';
import {
  BN_JATIYA_EXTRA_STRIP,
  BN_JATIYA_ROWS,
  BN_PHONETIC_ROWS,
  BN_PROBHAT_ROWS,
  EMOJI_CATEGORIES,
  EN_ROWS,
  KEYBOARD_THEMES,
  KeyDef,
  KeyboardMode,
  KeyboardSettings,
  NUMBER_ROW_BN,
  NUMBER_ROW_EN,
  SYMBOL_ROWS_1_BN,
  SYMBOL_ROWS_1_EN,
  SYMBOL_ROWS_2,
  SavedSnippet,
  SymbolPage,
} from '../lib/keyboardData';
import { playKeyFeedback } from '../lib/feedback';

interface TactileKeyboardProps {
  mode: KeyboardMode;
  onModeChange: (mode: KeyboardMode) => void;
  settings: KeyboardSettings;
  composingBuffer: string;
  suggestions: string[];
  onChar: (char: string) => void;
  onBackspace: () => void;
  onSpace: () => void;
  onEnter: () => void;
  onPickSuggestion: (word: string) => void;
  onInsertSnippet: (text: string) => void;
  snippets: SavedSnippet[];
  shiftState: 'off' | 'once' | 'caps';
  onShiftToggle: () => void;
  onEditAction?: (action: 'cut' | 'copy' | 'paste') => void;
  onVoiceText?: (text: string) => void;
}

type DrawerMode = 'none' | 'emoji' | 'clipboard' | 'more-bn';

export const TactileKeyboard: React.FC<TactileKeyboardProps> = ({
  mode,
  onModeChange,
  settings,
  composingBuffer,
  suggestions,
  onChar,
  onBackspace,
  onSpace,
  onEnter,
  onPickSuggestion,
  onInsertSnippet,
  snippets,
  shiftState,
  onShiftToggle,
  onEditAction,
  onVoiceText,
}) => {
  const theme = KEYBOARD_THEMES[settings.theme] || KEYBOARD_THEMES.classic;
  const [symbolPage, setSymbolPage] = useState<SymbolPage>('none');
  const [drawer, setDrawer] = useState<DrawerMode>('none');
  const [emojiCat, setEmojiCat] = useState(EMOJI_CATEGORIES[0].id);
  const [popup, setPopup] = useState<{ label: string; keyId: string } | null>(null);
  const [altPicker, setAltPicker] = useState<{ keyId: string; items: string[] } | null>(null);

  const popupTimerRef = useRef<number | null>(null);
  const holdTimerRef = useRef<number | null>(null);
  const repeatTimerRef = useRef<number | null>(null);
  const altHoldTimerRef = useRef<number | null>(null);
  const altTriggeredRef = useRef(false);
  const firedOnDownRef = useRef<string | null>(null);
  const spaceStartXRef = useRef<number | null>(null);
  const spaceSwipedRef = useRef(false);
  const lastBanglaModeRef = useRef<KeyboardMode>(mode === 'en' ? 'bn-jatiya' : mode);
  const [spaceDragX, setSpaceDragX] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [voiceLangOverride, setVoiceLangOverride] = useState<'bn-BD' | 'en-US' | null>(null);
  const [voiceStatus, setVoiceStatus] = useState<string | null>(null);
  const recognitionRef = useRef<{ stop: () => void; abort: () => void } | null>(null);
  const micHoldTimerRef = useRef<number | null>(null);
  const micLongPressedRef = useRef(false);

  const isBangla = mode !== 'en';

  useEffect(() => {
    if (mode !== 'en') {
      lastBanglaModeRef.current = mode;
    }
  }, [mode]);

  // Ridmik-style tall rectangular keycaps
  const keyHeightClass =
    settings.keyHeight === 'compact'
      ? 'h-[48px]'
      : settings.keyHeight === 'tall'
      ? 'h-[60px]'
      : 'h-[54px]';

  const keyTextClass =
    settings.fontScale === 'large'
      ? isBangla
        ? 'text-[23px]'
        : 'text-[20px]'
      : isBangla
      ? 'text-[20px]'
      : 'text-[18px]';

  useEffect(() => {
    return () => {
      if (popupTimerRef.current) window.clearTimeout(popupTimerRef.current);
      if (holdTimerRef.current) window.clearTimeout(holdTimerRef.current);
      if (repeatTimerRef.current) window.clearInterval(repeatTimerRef.current);
      if (altHoldTimerRef.current) window.clearTimeout(altHoldTimerRef.current);
      if (micHoldTimerRef.current) window.clearTimeout(micHoldTimerRef.current);
      try {
        recognitionRef.current?.abort();
      } catch {
        // Ignore teardown errors
      }
    };
  }, []);

  const activeVoiceLang: 'bn-BD' | 'en-US' = voiceLangOverride ?? (mode === 'en' ? 'en-US' : 'bn-BD');

  const stopVoiceTyping = () => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore already stopped
    }
    recognitionRef.current = null;
    setIsListening(false);
    setVoiceStatus(null);
  };

  const startVoiceTyping = (lang: 'bn-BD' | 'en-US') => {
    type SpeechRecognitionLike = {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      continuous: boolean;
      onstart: (() => void) | null;
      onresult: ((ev: { results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
      onerror: ((ev: { error?: string }) => void) | null;
      onend: (() => void) | null;
      start: () => void;
      stop: () => void;
      abort: () => void;
    };
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceStatus('ব্রাউজার ভয়েস সাপোর্ট করে না');
      window.setTimeout(() => setVoiceStatus(null), 2200);
      return;
    }

    try {
      recognitionRef.current?.abort();
    } catch {
      // Ignore previous session abort error
    }

    const rec = new SpeechRec();
    rec.lang = lang;
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    rec.continuous = false;

    rec.onstart = () => {
      setIsListening(true);
      setVoiceStatus(lang === 'bn-BD' ? 'শুনছি (বাংলা)...' : 'Listening (EN)...');
    };

    rec.onresult = (ev) => {
      let interim = '';
      let finalStr = '';
      for (let i = 0; i < ev.results.length; i++) {
        const res = ev.results[i];
        const txt = res[0]?.transcript || '';
        if (res.isFinal) finalStr += txt;
        else interim += txt;
      }
      if (interim) {
        setVoiceStatus(interim.trim().slice(0, 26));
      }
      if (finalStr.trim()) {
        const spoken = `${finalStr.trim()}${settings.autoSpaceOnSuggestion ? ' ' : ''}`;
        if (onVoiceText) onVoiceText(spoken);
        else onChar(spoken);
        setVoiceStatus(null);
      }
    };

    rec.onerror = (ev) => {
      const code = ev?.error || '';
      const msg =
        code === 'not-allowed' || code === 'service-not-allowed'
          ? 'মাইক্রোফোন অনুমতি দিন'
          : code === 'no-speech'
          ? 'কথা শোনা যায়নি'
          : 'ভয়েস সমস্যা হয়েছে';
      setIsListening(false);
      recognitionRef.current = null;
      setVoiceStatus(msg);
      window.setTimeout(() => setVoiceStatus(null), 2200);
    };

    rec.onend = () => {
      setIsListening(false);
      recognitionRef.current = null;
      setVoiceStatus((prev) => (prev && (prev.startsWith('শুনছি') || prev.startsWith('Listening')) ? null : prev));
    };

    recognitionRef.current = rec;
    try {
      rec.start();
    } catch {
      setIsListening(false);
      recognitionRef.current = null;
      setVoiceStatus('ভয়েস চালু করা যায়নি');
      window.setTimeout(() => setVoiceStatus(null), 2200);
    }
  };

  const toggleVoiceTyping = () => {
    playKeyFeedback('char', settings.soundEnabled, settings.hapticsEnabled);
    if (isListening) {
      stopVoiceTyping();
    } else {
      startVoiceTyping(activeVoiceLang);
    }
  };

  const toggleVoiceLanguage = () => {
    const next: 'bn-BD' | 'en-US' = activeVoiceLang === 'bn-BD' ? 'en-US' : 'bn-BD';
    setVoiceLangOverride(next);
    playKeyFeedback('char', settings.soundEnabled, settings.hapticsEnabled);
    if (isListening) {
      stopVoiceTyping();
      window.setTimeout(() => startVoiceTyping(next), 120);
    } else {
      setVoiceStatus(next === 'bn-BD' ? 'ভয়েস: বাংলা' : 'Voice: English');
      window.setTimeout(() => setVoiceStatus(null), 1600);
    }
  };

  const showKeyPopup = (label: string, keyId: string) => {
    if (!settings.showKeyPopup) return;
    setPopup({ label, keyId });
    if (popupTimerRef.current) window.clearTimeout(popupTimerRef.current);
    popupTimerRef.current = window.setTimeout(() => {
      setPopup(null);
    }, 120);
  };

  const getDisplayedKey = (k: KeyDef) => {
    const isShifted = shiftState !== 'off';
    const isFixedBangla = mode === 'bn-jatiya' || mode === 'bn-probhat';
    const rawVal =
      symbolPage === 'none'
        ? isFixedBangla && isShifted && k.shiftValue
          ? k.shiftValue
          : !isFixedBangla && isShifted
          ? k.value.toUpperCase()
          : k.value
        : k.value;

    const dispLabel =
      symbolPage === 'none'
        ? isFixedBangla && isShifted && k.shiftLabel
          ? k.shiftLabel
          : !isFixedBangla && isShifted
          ? k.label.toUpperCase()
          : k.label
        : k.label;

    return { rawVal, dispLabel };
  };

  const handleKeyPress = (k: KeyDef, keyId: string) => {
    const { rawVal, dispLabel } = getDisplayedKey(k);
    playKeyFeedback('char', settings.soundEnabled, settings.hapticsEnabled);
    showKeyPopup(dispLabel, keyId);
    onChar(rawVal);
  };

  const getLongPressAlts = (k: KeyDef): string[] => {
    if (symbolPage !== 'none') return [];
    if (k.alts && k.alts.length > 0) return k.alts;
    const isFixedBangla = mode === 'bn-jatiya' || mode === 'bn-probhat';
    if (isFixedBangla && k.shiftValue && k.shiftValue !== k.value) {
      return [k.shiftValue];
    }
    return [];
  };

  const getEditShortcut = (k: KeyDef): { action: 'cut' | 'copy' | 'paste'; label: string } | null => {
    if (symbolPage !== 'none' || (mode !== 'en' && mode !== 'bn-phonetic')) return null;
    const lower = k.value.toLowerCase();
    if (lower === 'x') return { action: 'cut', label: 'কাট' };
    if (lower === 'c') return { action: 'copy', label: 'কপি' };
    if (lower === 'v') return { action: 'paste', label: 'পেস্ট' };
    return null;
  };

  const handleKeyPointerDown = (k: KeyDef, keyId: string) => {
    altTriggeredRef.current = false;
    firedOnDownRef.current = null;
    if (altHoldTimerRef.current) window.clearTimeout(altHoldTimerRef.current);
    const shortcut = onEditAction ? getEditShortcut(k) : null;
    if (shortcut && onEditAction) {
      altHoldTimerRef.current = window.setTimeout(() => {
        altTriggeredRef.current = true;
        playKeyFeedback('char', settings.soundEnabled, settings.hapticsEnabled);
        showKeyPopup(shortcut.label, keyId);
        onEditAction(shortcut.action);
        setAltPicker(null);
      }, 280);
      return;
    }
    const holdAlts = getLongPressAlts(k);
    if (holdAlts.length > 0) {
      altHoldTimerRef.current = window.setTimeout(() => {
        altTriggeredRef.current = true;
        if (holdAlts.length === 1) {
          const ch = holdAlts[0];
          playKeyFeedback('char', settings.soundEnabled, settings.hapticsEnabled);
          showKeyPopup(ch, keyId);
          onChar(ch);
          setAltPicker(null);
        } else {
          setAltPicker({ keyId, items: holdAlts });
        }
      }, 260);
      return;
    }
    // Zero-latency instant type on pointerdown for keys without long-press actions
    firedOnDownRef.current = keyId;
    setAltPicker(null);
    handleKeyPress(k, keyId);
  };

  const handleKeyPointerUp = (k: KeyDef, keyId: string) => {
    if (altHoldTimerRef.current) {
      window.clearTimeout(altHoldTimerRef.current);
      altHoldTimerRef.current = null;
    }
    if (firedOnDownRef.current === keyId) {
      firedOnDownRef.current = null;
      return;
    }
    if (!altTriggeredRef.current) {
      setAltPicker(null);
      handleKeyPress(k, keyId);
    }
    altTriggeredRef.current = false;
  };

  const cancelAltHold = () => {
    firedOnDownRef.current = null;
    if (altHoldTimerRef.current) {
      window.clearTimeout(altHoldTimerRef.current);
      altHoldTimerRef.current = null;
    }
  };

  const stopBackspaceHold = () => {
    if (holdTimerRef.current) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    if (repeatTimerRef.current) {
      window.clearInterval(repeatTimerRef.current);
      repeatTimerRef.current = null;
    }
  };

  const startBackspaceHold = () => {
    stopBackspaceHold();
    playKeyFeedback('backspace', settings.soundEnabled, settings.hapticsEnabled);
    onBackspace();
    holdTimerRef.current = window.setTimeout(() => {
      repeatTimerRef.current = window.setInterval(() => {
        playKeyFeedback('backspace', settings.soundEnabled, settings.hapticsEnabled);
        onBackspace();
      }, 42);
    }, 260);
  };

  const toggleBanglaEnglish = () => {
    playKeyFeedback('char', settings.soundEnabled, settings.hapticsEnabled);
    setSymbolPage('none');
    setDrawer('none');
    setAltPicker(null);
    if (mode === 'en') {
      onModeChange(lastBanglaModeRef.current === 'en' ? 'bn-jatiya' : lastBanglaModeRef.current);
    } else {
      lastBanglaModeRef.current = mode;
      onModeChange('en');
    }
  };

  const finishSpaceGesture = (clientX: number | null) => {
    const startX = spaceStartXRef.current;
    const alreadySwiped = spaceSwipedRef.current;
    spaceStartXRef.current = null;
    spaceSwipedRef.current = false;
    setSpaceDragX(0);

    if (alreadySwiped) return;
    if (startX !== null && clientX !== null && Math.abs(clientX - startX) >= 10) {
      toggleBanglaEnglish();
      return;
    }
    if (startX !== null) {
      playKeyFeedback('space', settings.soundEnabled, settings.hapticsEnabled);
      onSpace();
    }
  };

  const moveSpaceGesture = (clientX: number) => {
    if (spaceStartXRef.current === null || spaceSwipedRef.current) return;
    const delta = clientX - spaceStartXRef.current;
    setSpaceDragX(Math.max(-24, Math.min(24, delta)));
    if (Math.abs(delta) >= 10) {
      spaceSwipedRef.current = true;
      setSpaceDragX(0);
      toggleBanglaEnglish();
    }
  };

  const getAltAlignClass = (idx: number, rowLen: number) =>
    idx <= 1 ? 'left-0' : idx >= rowLen - 2 ? 'right-0' : 'left-1/2 -translate-x-1/2';

  const activeRows: KeyDef[][] =
    symbolPage === 'sym1'
      ? isBangla
        ? SYMBOL_ROWS_1_BN
        : SYMBOL_ROWS_1_EN
      : symbolPage === 'sym2'
      ? SYMBOL_ROWS_2
      : mode === 'bn-jatiya'
      ? BN_JATIYA_ROWS
      : mode === 'bn-probhat'
      ? BN_PROBHAT_ROWS
      : mode === 'bn-phonetic'
      ? BN_PHONETIC_ROWS
      : EN_ROWS;

  const numberRow = isBangla ? NUMBER_ROW_BN : NUMBER_ROW_EN;

  const spaceLabel =
    mode === 'bn-jatiya'
      ? 'জাতীয়'
      : mode === 'bn-probhat'
      ? 'প্রভাত'
      : mode === 'bn-phonetic'
      ? 'ফনেটিক'
      : 'English';

  const activeEmojiList =
    EMOJI_CATEGORIES.find((c) => c.id === emojiCat)?.items || EMOJI_CATEGORIES[0].items;

  // Classic 3 centered suggestions matching screenshot ("কি | আচ্ছা | তোমার")
  const topSuggestions = composingBuffer
    ? suggestions.slice(0, 4)
    : mode === 'en'
    ? suggestions.slice(0, 3)
    : ['কি', 'আচ্ছা', 'তোমার'];

  return (
    <div
      className={`w-full sm:rounded-xl overflow-visible select-none border-t sm:border ${theme.toolbarBorder} ${theme.surface} transition-colors duration-150`}
      onClick={() => {
        if (altPicker) setAltPicker(null);
      }}
    >
      {/* Top Suggestion Strip matching screenshot: [Clipboard/Toggle] [কি | আচ্ছা | তোমার] [More/Conjuncts] */}
      <div
        className={`flex items-center justify-between gap-1 px-1.5 h-[46px] border-b ${theme.toolbarBg} ${theme.toolbarBorder} sm:rounded-t-xl`}
      >
        <button
          type="button"
          onClick={() => setDrawer((d) => (d === 'clipboard' ? 'none' : 'clipboard'))}
          aria-label="ক্লিপবোর্ড ও স্ন্যাপ"
          className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
            drawer === 'clipboard'
              ? 'bg-teal-600 text-white'
              : `${theme.fnKeyText} hover:bg-white/10`
          }`}
        >
          <ClipboardList className="w-[19px] h-[19px]" />
        </button>

        <div className="flex-1 flex items-center justify-around min-w-0 px-1">
          {voiceStatus ? (
            <button
              type="button"
              onClick={toggleVoiceLanguage}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs sm:text-sm font-medium text-teal-600 dark:text-teal-300 truncate max-w-full cursor-pointer"
              title="ভাষা বদলাতে ট্যাপ করুন (বাংলা ↔ English)"
            >
              <span className={`inline-block w-2 h-2 rounded-full shrink-0 ${isListening ? 'bg-rose-500 animate-pulse' : 'bg-teal-500'}`} />
              <span className="truncate">{voiceStatus}</span>
            </button>
          ) : (
            <>
              {composingBuffer && mode === 'bn-phonetic' && (
                <span className="px-2 py-0.5 text-[11px] font-latin rounded bg-white/10 text-teal-300 shrink-0 mr-1">
                  {composingBuffer}
                </span>
              )}
              {topSuggestions.map((word, idx) => (
                <React.Fragment key={`${word}-${idx}`}>
                  {idx > 0 && (
                    <span
                      aria-hidden="true"
                      className={`h-5 w-px shrink-0 ${theme.isDark ? 'bg-white/15' : 'bg-slate-300'}`}
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      playKeyFeedback('char', settings.soundEnabled, settings.hapticsEnabled);
                      onPickSuggestion(word);
                    }}
                    className={`relative flex-1 min-w-0 px-2 py-1.5 rounded-md text-[17px] sm:text-[18px] truncate whitespace-nowrap text-center transition-colors cursor-pointer ${
                      idx === 1 ? 'font-medium' : 'font-normal'
                    } ${theme.suggestionChip}`}
                  >
                    {word}
                    {idx === 1 && !composingBuffer && (
                      <span
                        aria-hidden="true"
                        className="block mx-auto -mt-1 text-[10px] leading-none opacity-65 tracking-widest"
                      >
                        ...
                      </span>
                    )}
                  </button>
                </React.Fragment>
              ))}
            </>
          )}
        </div>

        <button
          type="button"
          onPointerDown={() => {
            micLongPressedRef.current = false;
            if (micHoldTimerRef.current) window.clearTimeout(micHoldTimerRef.current);
            micHoldTimerRef.current = window.setTimeout(() => {
              micLongPressedRef.current = true;
              toggleVoiceLanguage();
            }, 380);
          }}
          onPointerUp={() => {
            if (micHoldTimerRef.current) {
              window.clearTimeout(micHoldTimerRef.current);
              micHoldTimerRef.current = null;
            }
            if (!micLongPressedRef.current) toggleVoiceTyping();
          }}
          onPointerLeave={() => {
            if (micHoldTimerRef.current) {
              window.clearTimeout(micHoldTimerRef.current);
              micHoldTimerRef.current = null;
            }
          }}
          onContextMenu={(e) => e.preventDefault()}
          aria-label="ভয়েস টাইপিং (বাংলা / English)"
          title={`ট্যাপ: ভয়েস টাইপিং (${activeVoiceLang === 'bn-BD' ? 'বাংলা' : 'English'}) · ধরে রাখুন: ভাষা পরিবর্তন`}
          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
            isListening
              ? 'bg-teal-600 text-white'
              : `${theme.fnKeyText} hover:bg-white/10`
          }`}
        >
          {isListening ? <Square className="w-[16px] h-[16px] fill-current" /> : <Mic className="w-[19px] h-[19px]" />}
        </button>

        <button
          type="button"
          onClick={() => setDrawer((d) => (d === 'more-bn' ? 'none' : 'more-bn'))}
          aria-label="আরও স্বরবর্ণ ও যুক্তাক্ষর"
          title="আরও স্বরবর্ণ, কার-চিহ্ন ও যুক্তাক্ষর"
          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
            drawer === 'more-bn'
              ? 'bg-teal-600 text-white'
              : `${theme.fnKeyText} hover:bg-white/10`
          }`}
        >
          <MoreHorizontal className="w-[20px] h-[20px]" />
        </button>
      </div>

      {/* Emoji Drawer */}
      {drawer === 'emoji' ? (
        <div className="p-2 pb-safe">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
              {EMOJI_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setEmojiCat(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    emojiCat === cat.id
                      ? 'bg-[#066F61] text-white'
                      : `${theme.fnKeyBg} ${theme.fnKeyText}`
                  }`}
                >
                  <span className="mr-1">{cat.icon}</span>
                  {cat.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setDrawer('none')}
              aria-label="ইমোজি বন্ধ করুন"
              className={`min-w-[36px] min-h-[36px] rounded-lg flex items-center justify-center cursor-pointer shrink-0 ${theme.fnKeyBg} ${theme.fnKeyText}`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-8 sm:grid-cols-10 gap-1 max-h-[224px] overflow-y-auto clean-scroll pr-1">
            {activeEmojiList.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => {
                  playKeyFeedback('char', settings.soundEnabled, settings.hapticsEnabled);
                  onInsertSnippet(em);
                }}
                className="kb-key h-11 rounded-lg text-2xl flex items-center justify-center cursor-pointer hover:bg-black/10 dark:hover:bg-white/10"
              >
                {em}
              </button>
            ))}
          </div>
        </div>
      ) : drawer === 'clipboard' ? (
        <div className="p-2.5 pb-safe">
          <div className="flex items-center justify-between mb-2">
            <span className={`text-xs font-semibold ${theme.keyText}`}>সংরক্ষিত বাক্য ও ক্লিপবোর্ড</span>
            <button
              type="button"
              onClick={() => setDrawer('none')}
              aria-label="বন্ধ করুন"
              className={`min-w-[34px] min-h-[34px] rounded-lg flex items-center justify-center cursor-pointer ${theme.fnKeyBg} ${theme.fnKeyText}`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-[224px] overflow-y-auto clean-scroll pr-1">
            {snippets.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  playKeyFeedback('char', settings.soundEnabled, settings.hapticsEnabled);
                  onInsertSnippet(s.text);
                  setDrawer('none');
                }}
                className={`kb-key text-left px-3 py-2.5 rounded-lg cursor-pointer ${theme.keyBg} ${theme.keyBorder}`}
              >
                <div className={`text-[11px] font-semibold mb-0.5 ${theme.fnKeyText} opacity-75`}>
                  {s.label}
                </div>
                <div className={`text-sm truncate ${theme.keyText}`}>{s.text}</div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        /* Main Classic Ridmik-style Jatiya Key Grid */
        <div className="px-[4px] pt-[7px] pb-safe flex flex-col gap-[7px]">
          {/* Optional extra vowel/conjunct strip opened from top-right "..." button */}
          {drawer === 'more-bn' && (
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5">
              {BN_JATIYA_EXTRA_STRIP.map((k) => (
                <button
                  key={k.value}
                  type="button"
                  onClick={() => handleKeyPress(k, `extra-${k.value}`)}
                  className={`kb-key shrink-0 min-w-[38px] h-[38px] px-2 rounded-md text-lg font-medium flex items-center justify-center cursor-pointer ${theme.fnKeyBg} ${theme.fnKeyText} ${theme.keyBorder}`}
                >
                  {k.label}
                </button>
              ))}
            </div>
          )}

          {/* Optional Number Row (off by default to match screenshot cleanly) */}
          {settings.showNumberRow && symbolPage === 'none' && (
            <div className="grid grid-cols-10 gap-[5px]">
              {numberRow.map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => {
                    playKeyFeedback('char', settings.soundEnabled, settings.hapticsEnabled);
                    showKeyPopup(num, `num-${num}`);
                    onChar(num);
                  }}
                  className={`kb-key relative h-[38px] rounded-[5px] text-base font-medium flex items-center justify-center cursor-pointer tabular-nums ${theme.keyBg} ${theme.keyText} ${theme.keyBorder} ${
                    mode === 'en' ? 'font-latin' : ''
                  }`}
                >
                  {popup?.keyId === `num-${num}` && (
                    <span
                      className={`pointer-events-none absolute -top-11 left-1/2 -translate-x-1/2 z-30 min-w-[40px] h-10 px-2 rounded-md flex items-center justify-center text-lg font-semibold shadow-lg ${theme.popupBg} ${theme.popupText}`}
                    >
                      {popup.label}
                    </span>
                  )}
                  {num}
                </button>
              ))}
            </div>
          )}

          {/* Row 1 (10 tall keys) */}
          <div className="grid grid-cols-10 gap-[5px]">
            {activeRows[0].map((k, idx) => {
              const keyId = `r0-${idx}`;
              const { dispLabel } = getDisplayedKey(k);
              return (
                <div key={keyId} className="relative">
                  {altPicker?.keyId === keyId && (
                    <div
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => e.stopPropagation()}
                      className={`absolute -top-12 ${getAltAlignClass(idx, activeRows[0].length)} z-40 flex items-center gap-1 p-1 rounded-lg shadow-2xl border ${theme.toolbarBorder} ${theme.popupBg}`}
                    >
                      {altPicker.items.map((alt) => (
                        <button
                          key={alt}
                          type="button"
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            playKeyFeedback('char', settings.soundEnabled, settings.hapticsEnabled);
                            onChar(alt);
                            setAltPicker(null);
                          }}
                          className={`min-w-[36px] h-9 px-2.5 rounded text-lg font-medium hover:bg-teal-600 hover:text-white active:bg-teal-600 active:text-white cursor-pointer ${theme.popupText}`}
                        >
                          {alt}
                        </button>
                      ))}
                    </div>
                  )}
                  <button
                    type="button"
                    onPointerDown={() => handleKeyPointerDown(k, keyId)}
                    onPointerUp={() => handleKeyPointerUp(k, keyId)}
                    onPointerLeave={cancelAltHold}
                    onPointerCancel={cancelAltHold}
                    onContextMenu={(e) => e.preventDefault()}
                    className={`kb-key relative w-full ${keyHeightClass} rounded-[5px] flex items-center justify-center leading-none cursor-pointer ${theme.keyBg} ${theme.keyText} ${theme.keyBorder} ${
                      mode === 'bn-phonetic' || mode === 'en' ? 'font-latin' : ''
                    }`}
                  >
                    {popup?.keyId === keyId && !altPicker && (
                      <span
                        className={`pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 z-30 min-w-[44px] h-11 px-2.5 rounded-md flex items-center justify-center text-2xl font-medium shadow-xl ${theme.popupBg} ${theme.popupText}`}
                      >
                        {popup.label}
                      </span>
                    )}
                    {k.sub && symbolPage === 'none' && (
                      <span
                        className={`absolute top-[4px] right-[5px] text-[10px] sm:text-[11px] leading-none opacity-65 ${
                          mode === 'bn-phonetic' ? 'font-sans' : ''
                        }`}
                      >
                        {k.sub}
                      </span>
                    )}
                    <span className={`${keyTextClass} font-normal mt-1.5`}>{dispLabel}</span>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Row 2 (9 tall keys, centered indent like screenshot) */}
          <div className="grid grid-cols-9 gap-[5px] px-[4.8%]">
            {activeRows[1].map((k, idx) => {
              const keyId = `r1-${idx}`;
              const { dispLabel } = getDisplayedKey(k);
              return (
                <div key={keyId} className="relative">
                  {altPicker?.keyId === keyId && (
                    <div
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => e.stopPropagation()}
                      className={`absolute -top-12 ${getAltAlignClass(idx, activeRows[1].length)} z-40 flex items-center gap-1 p-1 rounded-lg shadow-2xl border ${theme.toolbarBorder} ${theme.popupBg}`}
                    >
                      {altPicker.items.map((alt) => (
                        <button
                          key={alt}
                          type="button"
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            playKeyFeedback('char', settings.soundEnabled, settings.hapticsEnabled);
                            onChar(alt);
                            setAltPicker(null);
                          }}
                          className={`min-w-[36px] h-9 px-2.5 rounded text-lg font-medium hover:bg-teal-600 hover:text-white active:bg-teal-600 active:text-white cursor-pointer ${theme.popupText}`}
                        >
                          {alt}
                        </button>
                      ))}
                    </div>
                  )}
                  <button
                    type="button"
                    onPointerDown={() => handleKeyPointerDown(k, keyId)}
                    onPointerUp={() => handleKeyPointerUp(k, keyId)}
                    onPointerLeave={cancelAltHold}
                    onPointerCancel={cancelAltHold}
                    onContextMenu={(e) => e.preventDefault()}
                    className={`kb-key relative w-full ${keyHeightClass} rounded-[5px] flex items-center justify-center leading-none cursor-pointer ${theme.keyBg} ${theme.keyText} ${theme.keyBorder} ${
                      mode === 'bn-phonetic' || mode === 'en' ? 'font-latin' : ''
                    }`}
                  >
                    {popup?.keyId === keyId && !altPicker && (
                      <span
                        className={`pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 z-30 min-w-[44px] h-11 px-2.5 rounded-md flex items-center justify-center text-2xl font-medium shadow-xl ${theme.popupBg} ${theme.popupText}`}
                      >
                        {popup.label}
                      </span>
                    )}
                    {k.sub && symbolPage === 'none' && (
                      <span className="absolute top-[4px] right-[5px] text-[10px] sm:text-[11px] leading-none opacity-65">
                        {k.sub}
                      </span>
                    )}
                    <span className={`${keyTextClass} font-normal mt-1.5`}>{dispLabel}</span>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Row 3 (Shift + 7 tall keys + Backspace) */}
          <div className="flex items-stretch gap-[5px]">
            {symbolPage === 'none' ? (
              <button
                type="button"
                onClick={() => {
                  playKeyFeedback('char', settings.soundEnabled, settings.hapticsEnabled);
                  onShiftToggle();
                }}
                aria-label="শিফট"
                className={`kb-key flex-[1.45] ${keyHeightClass} rounded-[5px] flex items-center justify-center cursor-pointer transition-colors ${theme.keyBorder} ${
                  shiftState !== 'off'
                    ? 'bg-[#066F61] text-white'
                    : `${theme.fnKeyBg} ${theme.fnKeyText}`
                }`}
              >
                <ArrowBigUp
                  className={`w-6 h-6 ${shiftState === 'caps' ? 'fill-current' : shiftState === 'once' ? 'stroke-[2.5]' : ''}`}
                />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  playKeyFeedback('char', settings.soundEnabled, settings.hapticsEnabled);
                  setSymbolPage((p) => (p === 'sym1' ? 'sym2' : 'sym1'));
                }}
                className={`kb-key flex-[1.45] ${keyHeightClass} rounded-[5px] text-xs font-semibold flex items-center justify-center cursor-pointer ${theme.fnKeyBg} ${theme.fnKeyText} ${theme.keyBorder}`}
              >
                {symbolPage === 'sym1' ? '=\\<' : isBangla ? '?১২৩' : '?123'}
              </button>
            )}

            <div className="grid grid-cols-7 gap-[5px] flex-[7]">
              {activeRows[2].map((k, idx) => {
                const keyId = `r2-${idx}`;
                const { dispLabel } = getDisplayedKey(k);
                return (
                  <div key={keyId} className="relative">
                    {altPicker?.keyId === keyId && (
                      <div
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => e.stopPropagation()}
                        className={`absolute -top-12 ${getAltAlignClass(idx, activeRows[2].length)} z-40 flex items-center gap-1 p-1 rounded-lg shadow-2xl border ${theme.toolbarBorder} ${theme.popupBg}`}
                      >
                        {altPicker.items.map((alt) => (
                          <button
                            key={alt}
                            type="button"
                            onPointerDown={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                              playKeyFeedback('char', settings.soundEnabled, settings.hapticsEnabled);
                              onChar(alt);
                              setAltPicker(null);
                            }}
                            className={`min-w-[36px] h-9 px-2.5 rounded text-lg font-medium hover:bg-teal-600 hover:text-white active:bg-teal-600 active:text-white cursor-pointer ${theme.popupText}`}
                          >
                            {alt}
                          </button>
                        ))}
                      </div>
                    )}
                    <button
                      type="button"
                      onPointerDown={() => handleKeyPointerDown(k, keyId)}
                      onPointerUp={() => handleKeyPointerUp(k, keyId)}
                      onPointerLeave={cancelAltHold}
                      onPointerCancel={cancelAltHold}
                      onContextMenu={(e) => e.preventDefault()}
                      className={`kb-key relative w-full ${keyHeightClass} rounded-[5px] flex items-center justify-center leading-none cursor-pointer ${theme.keyBg} ${theme.keyText} ${theme.keyBorder} ${
                        mode === 'bn-phonetic' || mode === 'en' ? 'font-latin' : ''
                      }`}
                    >
                      {popup?.keyId === keyId && !altPicker && (
                        <span
                          className={`pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 z-30 min-w-[44px] h-11 px-2.5 rounded-md flex items-center justify-center text-2xl font-medium shadow-xl ${theme.popupBg} ${theme.popupText}`}
                        >
                          {popup.label}
                        </span>
                      )}
                      {k.sub && symbolPage === 'none' && (
                        <span className="absolute top-[4px] right-[5px] text-[10px] sm:text-[11px] leading-none opacity-65">
                          {k.sub}
                        </span>
                      )}
                      <span className={`${keyTextClass} font-normal mt-1.5`}>{dispLabel}</span>
                    </button>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                startBackspaceHold();
              }}
              onPointerUp={stopBackspaceHold}
              onPointerLeave={stopBackspaceHold}
              onPointerCancel={stopBackspaceHold}
              aria-label="মুছে ফেলুন"
              className={`kb-key flex-[1.45] ${keyHeightClass} rounded-[5px] flex items-center justify-center cursor-pointer ${theme.fnKeyBg} ${theme.fnKeyText} ${theme.keyBorder}`}
            >
              <Delete className="w-6 h-6" />
            </button>
          </div>

          {/* Row 4 matching screenshot EXACTLY: [?১২৩] [😊] [,] [◀ জাতীয় ▶] [।] [↵] */}
          <div className="flex items-stretch gap-[5px]">
            <button
              type="button"
              onClick={() => {
                playKeyFeedback('char', settings.soundEnabled, settings.hapticsEnabled);
                setSymbolPage((p) => (p === 'none' ? 'sym1' : 'none'));
              }}
              className={`kb-key flex-[1.45] ${keyHeightClass} rounded-[5px] text-[15px] font-medium flex items-center justify-center cursor-pointer whitespace-nowrap ${theme.fnKeyBg} ${theme.fnKeyText} ${theme.keyBorder}`}
            >
              {symbolPage === 'none' ? (isBangla ? '?১২৩' : '?123') : isBangla ? 'কখগ' : 'ABC'}
            </button>

            <button
              type="button"
              onClick={() => {
                playKeyFeedback('char', settings.soundEnabled, settings.hapticsEnabled);
                setDrawer((d) => (d === 'emoji' ? 'none' : 'emoji'));
              }}
              aria-label="ইমোজি"
              className={`kb-key flex-[1.1] ${keyHeightClass} rounded-[5px] flex items-center justify-center cursor-pointer ${theme.fnKeyBg} ${theme.fnKeyText} ${theme.keyBorder}`}
            >
              <Smile className="w-[22px] h-[22px]" />
            </button>

            <button
              type="button"
              onClick={() => {
                playKeyFeedback('char', settings.soundEnabled, settings.hapticsEnabled);
                onChar(',');
              }}
              className={`kb-key relative flex-[0.95] ${keyHeightClass} rounded-[5px] text-2xl font-medium flex items-center justify-center cursor-pointer ${theme.fnKeyBg} ${theme.fnKeyText} ${theme.keyBorder}`}
            >
              ,
              <span aria-hidden="true" className="absolute bottom-[3px] right-[5px] text-[9px] opacity-60 leading-none">
                ...
              </span>
            </button>

            {/* Spacebar: single clean slide handler (Bangla ↔ English) */}
            <button
              type="button"
              onPointerDown={(e) => {
                spaceStartXRef.current = e.clientX;
                spaceSwipedRef.current = false;
                setSpaceDragX(0);
                const onWinMove = (ev: PointerEvent) => moveSpaceGesture(ev.clientX);
                const onWinUp = (ev: PointerEvent) => {
                  window.removeEventListener('pointermove', onWinMove);
                  window.removeEventListener('pointerup', onWinUp);
                  window.removeEventListener('pointercancel', onWinCancel);
                  finishSpaceGesture(ev.clientX);
                };
                const onWinCancel = () => {
                  window.removeEventListener('pointermove', onWinMove);
                  window.removeEventListener('pointerup', onWinUp);
                  window.removeEventListener('pointercancel', onWinCancel);
                  spaceStartXRef.current = null;
                  spaceSwipedRef.current = false;
                  setSpaceDragX(0);
                };
                window.addEventListener('pointermove', onWinMove);
                window.addEventListener('pointerup', onWinUp);
                window.addEventListener('pointercancel', onWinCancel);
              }}
              className={`kb-key flex-[3.9] ${keyHeightClass} rounded-[5px] touch-none select-none text-[16px] font-medium flex items-center justify-center cursor-grab active:cursor-grabbing truncate ${theme.keyBg} ${theme.keyText} ${theme.keyBorder}`}
              title="ট্যাপ করুন স্পেস · স্লাইড করে বাংলা ↔ English"
            >
              <span
                className="inline-block transition-transform duration-75"
                style={spaceDragX !== 0 ? { transform: `translateX(${spaceDragX}px)` } : undefined}
              >
                {spaceLabel}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                playKeyFeedback('char', settings.soundEnabled, settings.hapticsEnabled);
                onChar(isBangla ? '।' : '.');
              }}
              aria-label={isBangla ? 'দাঁড়ি' : 'Period'}
              className={`kb-key relative flex-[0.95] ${keyHeightClass} rounded-[5px] text-2xl font-medium flex items-center justify-center cursor-pointer ${theme.fnKeyBg} ${theme.fnKeyText} ${theme.keyBorder}`}
            >
              {isBangla ? '।' : '.'}
              <span aria-hidden="true" className="absolute bottom-[3px] right-[5px] text-[9px] opacity-60 leading-none">
                ...
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                playKeyFeedback('enter', settings.soundEnabled, settings.hapticsEnabled);
                onEnter();
              }}
              aria-label="এন্টার"
              className={`kb-key relative flex-[1.45] ${keyHeightClass} rounded-[5px] flex items-center justify-center cursor-pointer ${theme.fnKeyBg} ${theme.fnKeyText} ${theme.keyBorder}`}
            >
              <CornerDownLeft className="w-6 h-6" />
              <span aria-hidden="true" className="absolute bottom-[3px] right-[5px] text-[9px] opacity-60 leading-none">
                ...
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
