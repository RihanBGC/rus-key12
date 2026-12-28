import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowBigUp,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  CornerDownLeft,
  Delete,
  MoreHorizontal,
  Smile,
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

  const isBangla = mode !== 'en';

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
    };
  }, []);

  const showKeyPopup = (label: string, keyId: string) => {
    if (!settings.showKeyPopup) return;
    setPopup({ label, keyId });
    if (popupTimerRef.current) window.clearTimeout(popupTimerRef.current);
    popupTimerRef.current = window.setTimeout(() => {
      setPopup(null);
    }, 210);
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

  const handleKeyPointerDown = (k: KeyDef, keyId: string) => {
    altTriggeredRef.current = false;
    if (altHoldTimerRef.current) window.clearTimeout(altHoldTimerRef.current);
    if (symbolPage === 'none' && k.alts && k.alts.length > 0) {
      altHoldTimerRef.current = window.setTimeout(() => {
        altTriggeredRef.current = true;
        setAltPicker({ keyId, items: k.alts! });
      }, 360);
    }
  };

  const handleKeyPointerUp = (k: KeyDef, keyId: string) => {
    if (altHoldTimerRef.current) {
      window.clearTimeout(altHoldTimerRef.current);
      altHoldTimerRef.current = null;
    }
    if (!altTriggeredRef.current) {
      setAltPicker(null);
      handleKeyPress(k, keyId);
    }
    altTriggeredRef.current = false;
  };

  const cancelAltHold = () => {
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
      }, 65);
    }, 360);
  };

  const cycleMode = (dir: 1 | -1 = 1) => {
    playKeyFeedback('char', settings.soundEnabled, settings.hapticsEnabled);
    setSymbolPage('none');
    setDrawer('none');
    setAltPicker(null);
    const order: KeyboardMode[] = ['bn-jatiya', 'bn-probhat', 'bn-phonetic', 'en'];
    const idx = order.indexOf(mode);
    const next = order[(idx + dir + order.length) % order.length];
    onModeChange(next);
  };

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
        </div>

        <button
          type="button"
          onClick={() => setDrawer((d) => (d === 'more-bn' ? 'none' : 'more-bn'))}
          aria-label="আরও স্বরবর্ণ ও যুক্তাক্ষর"
          title="আরও স্বরবর্ণ, কার-চিহ্ন ও যুক্তাক্ষর"
          className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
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
                      onClick={(e) => e.stopPropagation()}
                      className={`absolute -top-12 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1 p-1 rounded-lg shadow-2xl border ${theme.toolbarBorder} ${theme.popupBg}`}
                    >
                      {altPicker.items.map((alt) => (
                        <button
                          key={alt}
                          type="button"
                          onClick={() => {
                            playKeyFeedback('char', settings.soundEnabled, settings.hapticsEnabled);
                            onChar(alt);
                            setAltPicker(null);
                          }}
                          className={`min-w-[34px] h-9 px-2 rounded text-lg font-medium hover:bg-teal-600 hover:text-white cursor-pointer ${theme.popupText}`}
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
                      onClick={(e) => e.stopPropagation()}
                      className={`absolute -top-12 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1 p-1 rounded-lg shadow-2xl border ${theme.toolbarBorder} ${theme.popupBg}`}
                    >
                      {altPicker.items.map((alt) => (
                        <button
                          key={alt}
                          type="button"
                          onClick={() => {
                            playKeyFeedback('char', settings.soundEnabled, settings.hapticsEnabled);
                            onChar(alt);
                            setAltPicker(null);
                          }}
                          className={`min-w-[34px] h-9 px-2 rounded text-lg font-medium hover:bg-teal-600 hover:text-white cursor-pointer ${theme.popupText}`}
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
                        onClick={(e) => e.stopPropagation()}
                        className={`absolute -top-12 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1 p-1 rounded-lg shadow-2xl border ${theme.toolbarBorder} ${theme.popupBg}`}
                      >
                        {altPicker.items.map((alt) => (
                          <button
                            key={alt}
                            type="button"
                            onClick={() => {
                              playKeyFeedback('char', settings.soundEnabled, settings.hapticsEnabled);
                              onChar(alt);
                              setAltPicker(null);
                            }}
                            className={`min-w-[34px] h-9 px-2 rounded text-lg font-medium hover:bg-teal-600 hover:text-white cursor-pointer ${theme.popupText}`}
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

            {/* Spacebar with ◀ জাতীয় ▶ language switch arrows */}
            <div
              className={`flex-[3.9] ${keyHeightClass} rounded-[5px] flex items-stretch overflow-hidden ${theme.keyBg} ${theme.keyBorder}`}
            >
              <button
                type="button"
                onClick={() => cycleMode(-1)}
                aria-label="আগের লেআউট"
                title="আগের লেআউট"
                className={`px-2 flex items-center justify-center opacity-70 hover:opacity-100 hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer ${theme.keyText}`}
              >
                <ChevronLeft className="w-4 h-4 fill-current" />
              </button>
              <button
                type="button"
                onClick={() => {
                  playKeyFeedback('space', settings.soundEnabled, settings.hapticsEnabled);
                  onSpace();
                }}
                className={`kb-key flex-1 text-[16px] font-medium flex items-center justify-center cursor-pointer truncate ${theme.keyText}`}
                title="স্পেস"
              >
                {spaceLabel}
              </button>
              <button
                type="button"
                onClick={() => cycleMode(1)}
                aria-label="পরের লেআউট"
                title="পরের লেআউট"
                className={`px-2 flex items-center justify-center opacity-70 hover:opacity-100 hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer ${theme.keyText}`}
              >
                <ChevronRight className="w-4 h-4 fill-current" />
              </button>
            </div>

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
