import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Flag,
  HelpCircle,
  RotateCcw,
  Terminal as TerminalIcon,
} from 'lucide-react';
import {
  executeCommand,
  formatCwd,
  MISSIONS,
  TerminalEntry,
  TerminalState,
} from '../lib/cyberLabData';

interface TerminalLabProps {
  completedMissionIds: string[];
  onCompleteMission: (missionId: string, points: number) => void;
  onResetProgress: () => void;
}

const INITIAL_ENTRIES: TerminalEntry[] = [
  {
    id: 'boot-1',
    type: 'info',
    text: 'সাইবারল্যাব নিরাপদ স্যান্ডবক্স টার্মিনালে স্বাগতম। এই পরিবেশের সব ফাইল ও আইপি ঠিকানা কাল্পনিক।',
  },
  {
    id: 'boot-2',
    type: 'info',
    text: "শুরু করতে 'help' লিখুন অথবা নিচের দ্রুত কমান্ড বাটনে ক্লিক করুন।",
  },
];

export function TerminalLab({
  completedMissionIds,
  onCompleteMission,
  onResetProgress,
}: TerminalLabProps) {
  const [selectedMissionId, setSelectedMissionId] = useState<string>(MISSIONS[0].id);
  const [entries, setEntries] = useState<TerminalEntry[]>(INITIAL_ENTRIES);
  const [termState, setTermState] = useState<TerminalState>({ cwd: [], blockedIps: [] });
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [revealedHints, setRevealedHints] = useState<Record<string, number>>({});
  const [flagInput, setFlagInput] = useState('');
  const [flagFeedback, setFlagFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const mission = MISSIONS.find((m) => m.id === selectedMissionId) ?? MISSIONS[0];
  const isCompleted = completedMissionIds.includes(mission.id);
  const totalPoints = MISSIONS.filter((m) => completedMissionIds.includes(m.id)).reduce(
    (acc, m) => acc + m.points,
    0
  );
  const maxPoints = MISSIONS.reduce((acc, m) => acc + m.points, 0);
  const hintsShown = revealedHints[mission.id] ?? 0;

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [entries]);

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    const { entries: nextEntries, nextState, clear } = executeCommand(raw, termState);
    setTermState(nextState);

    if (clear) {
      setEntries([]);
    } else if (nextEntries.length > 0) {
      const stamped = nextEntries.map((entry, idx) => ({
        ...entry,
        id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      }));
      setEntries((prev) => [...prev, ...stamped]);
    }

    if (trimmed) {
      setHistory((prev) => [trimmed, ...prev.slice(0, 39)]);
      setHistoryIdx(-1);
    }
    setInput('');
  };

  const handleSubmitCommand = (e: React.FormEvent) => {
    e.preventDefault();
    runCommand(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIdx = Math.min(historyIdx + 1, history.length - 1);
      setHistoryIdx(nextIdx);
      setInput(history[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx <= 0) {
        setHistoryIdx(-1);
        setInput('');
      } else {
        const nextIdx = historyIdx - 1;
        setHistoryIdx(nextIdx);
        setInput(history[nextIdx]);
      }
    }
  };

  const handleSelectMission = (id: string) => {
    setSelectedMissionId(id);
    setFlagInput('');
    setFlagFeedback(null);
  };

  const handleFlagSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const guess = flagInput.trim();
    if (!guess) {
      setFlagFeedback({ type: 'err', text: 'জমা দেওয়ার আগে ফ্ল্যাগটি লিখুন (যেমন: FLAG{...})।' });
      return;
    }
    if (guess === mission.flag) {
      onCompleteMission(mission.id, mission.points);
      setFlagFeedback({
        type: 'ok',
        text: isCompleted
          ? 'ফ্ল্যাগটি সঠিক! এই মিশন আগেই সম্পন্ন হয়েছে।'
          : `অভিনন্দন! সঠিক ফ্ল্যাগ। +${mission.points} পয়েন্ট অর্জিত হয়েছে।`,
      });
      setFlagInput('');
    } else {
      setFlagFeedback({
        type: 'err',
        text: 'ফ্ল্যাগটি মেলেনি। টার্মিনালের ফলাফল বা হিন্ট আবার পরীক্ষা করুন।',
      });
    }
  };

  const handleResetTerminal = () => {
    setEntries(INITIAL_ENTRIES);
    setTermState({ cwd: [], blockedIps: [] });
    setInput('');
  };

  const handleRevealHint = () => {
    setRevealedHints((prev) => ({
      ...prev,
      [mission.id]: Math.min(mission.hints.length, (prev[mission.id] ?? 0) + 1),
    }));
  };

  const nextMission = MISSIONS.find((m) => !completedMissionIds.includes(m.id));

  return (
    <div className="space-y-6">
      {/* Compact Workspace Summary Bar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
            এথিক্যাল হ্যাকিং অনুশীলন টার্মিনাল
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-400">
            সম্পূর্ণ নিরাপদ স্যান্ডবক্স নেটওয়ার্কে ধাপে ধাপে লিনাক্স কমান্ড, পোর্ট অডিট, লগ বিশ্লেষণ ও ফায়ারওয়াল প্রতিরোধ শিখুন।
          </p>
        </div>

        <div className="flex items-center gap-4 text-sm text-slate-600 dark:text-slate-300 shrink-0 tabular-nums whitespace-nowrap">
          <span>
            সম্পন্ন: <strong className="text-slate-900 dark:text-white">{completedMissionIds.length}/{MISSIONS.length}</strong>
          </span>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
          <span>
            স্কোর: <strong className="text-emerald-700 dark:text-emerald-400">{totalPoints}/{maxPoints}</strong>
          </span>
          {completedMissionIds.length > 0 && (
            <button
              type="button"
              onClick={() => {
                onResetProgress();
                setFlagFeedback(null);
              }}
              className="text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
            >
              রিসেট
            </button>
          )}
        </div>
      </div>

      {/* Mission Selector Strip */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1" role="tablist" aria-label="মিশন তালিকা">
        {MISSIONS.map((item) => {
          const active = item.id === selectedMissionId;
          const done = completedMissionIds.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelectMission(item.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white dark:bg-[#111a24] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <span className="font-mono-code text-xs opacity-80">{item.number}.</span>
              <span>{item.title}</span>
              {done && (
                <CheckCircle2
                  className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-white' : 'text-emerald-600 dark:text-emerald-400'}`}
                  aria-label="সম্পন্ন"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Two-Zone Interactive Sandbox */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Zone: Interactive Terminal Stage */}
        <section className="lg:col-span-7 flex flex-col rounded-xl bg-[#0d141c] border border-slate-800 overflow-hidden min-h-[470px] lg:min-h-[540px]">
          <div className="flex items-center justify-between gap-3 px-4 py-3 bg-[#111a24] border-b border-slate-800">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-300 font-mono-code truncate">
              <TerminalIcon className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="truncate">learner@cyberlab:{formatCwd(termState.cwd)}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => runCommand('clear')}
                className="px-2.5 py-1 text-xs text-slate-400 hover:text-white rounded-md hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                পরিষ্কার
              </button>
              <button
                type="button"
                onClick={handleResetTerminal}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs text-slate-400 hover:text-white rounded-md hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>রিস্টার্ট</span>
              </button>
            </div>
          </div>

          <div
            ref={scrollRef}
            onClick={() => inputRef.current?.focus()}
            className="flex-1 p-4 sm:p-5 overflow-y-auto clean-scroll font-mono-code text-[13px] leading-relaxed space-y-2.5 cursor-text"
          >
            {entries.map((entry) => {
              if (entry.type === 'command') {
                return (
                  <div key={entry.id} className="flex flex-wrap items-baseline gap-2 pt-1">
                    <span className="text-emerald-400 select-none">
                      learner@cyberlab:{entry.cwd ?? '~'}$
                    </span>
                    <span className="text-white break-all">{entry.text}</span>
                  </div>
                );
              }
              const colorClass =
                entry.type === 'error'
                  ? 'text-rose-400'
                  : entry.type === 'success'
                    ? 'text-emerald-300'
                    : entry.type === 'info'
                      ? 'text-slate-400'
                      : 'text-slate-200';
              return (
                <pre
                  key={entry.id}
                  className={`${colorClass} whitespace-pre-wrap break-words font-mono-code`}
                >
                  {entry.text}
                </pre>
              );
            })}
          </div>

          {/* Quick Command Buttons */}
          <div className="px-4 py-2.5 bg-[#0f1720] border-t border-slate-800/90 flex items-center gap-2 overflow-x-auto no-scrollbar">
            <span className="text-xs text-slate-500 whitespace-nowrap shrink-0">দ্রুত কমান্ড:</span>
            {mission.quickCommands.map((qCmd) => (
              <button
                key={qCmd}
                type="button"
                onClick={() => runCommand(qCmd)}
                className="px-2.5 py-1 rounded-md bg-slate-800/90 hover:bg-slate-700 text-slate-200 text-xs font-mono-code whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                {qCmd}
              </button>
            ))}
          </div>

          {/* Command Prompt Input */}
          <form
            onSubmit={handleSubmitCommand}
            className="flex items-center gap-2 px-4 py-3 bg-[#111a24] border-t border-slate-800"
          >
            <label htmlFor="terminal-input" className="text-emerald-400 font-mono-code text-sm whitespace-nowrap shrink-0">
              $
            </label>
            <input
              ref={inputRef}
              id="terminal-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="কমান্ড লিখুন (যেমন: help, ls, scan 10.0.14.20)"
              className="flex-1 min-w-0 bg-transparent text-white placeholder:text-slate-500 font-mono-code text-sm focus:outline-none"
            />
            <button
              type="submit"
              className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              চালান
            </button>
          </form>
        </section>

        {/* Right Zone: Mission Briefing, Flag Submission & Concept Guide */}
        <aside className="lg:col-span-5 flex flex-col gap-5">
          <div className="rounded-xl bg-white dark:bg-[#111a24] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>মিশন {mission.number}</span>
                <span aria-hidden="true">·</span>
                <span>{mission.category}</span>
                <span aria-hidden="true">·</span>
                <span>{mission.difficulty}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{mission.points} পয়েন্ট</span>
              </div>
              <div className="mt-2 flex items-start justify-between gap-3">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white leading-snug">
                  {mission.title}
                </h2>
                {isCompleted && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap shrink-0 mt-1">
                    <CheckCircle2 className="w-4 h-4" />
                    সম্পন্ন
                  </span>
                )}
              </div>
              <p className="mt-2.5 text-sm sm:text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
                {mission.objective}
              </p>
            </div>

            {/* Flag Submission Form */}
            <form onSubmit={handleFlagSubmit} className="space-y-2.5 pt-4 border-t border-slate-200 dark:border-slate-800">
              <label
                htmlFor="flag-input"
                className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-white"
              >
                <Flag className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                ফ্ল্যাগ জমা দিন
              </label>
              <div className="flex gap-2">
                <input
                  id="flag-input"
                  type="text"
                  value={flagInput}
                  onChange={(e) => {
                    setFlagInput(e.target.value);
                    if (flagFeedback) setFlagFeedback(null);
                  }}
                  placeholder="FLAG{...}"
                  className="flex-1 min-w-0 px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-[#0b1117] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 font-mono-code text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  যাচাই
                </button>
              </div>
              {flagFeedback && (
                <p
                  className={`text-sm font-medium ${
                    flagFeedback.type === 'ok'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {flagFeedback.type === 'ok' ? 'সফল: ' : 'ত্রুটি: '}
                  {flagFeedback.text}
                </p>
              )}
              {isCompleted && nextMission && nextMission.id !== mission.id && (
                <button
                  type="button"
                  onClick={() => handleSelectMission(nextMission.id)}
                  className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer pt-1"
                >
                  <span>পরবর্তী মিশন: {nextMission.title}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </form>

            {/* Progressive Hints */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-white">
                  <HelpCircle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  সহায়ক ইঙ্গিত ({hintsShown}/{mission.hints.length})
                </span>
                {hintsShown < mission.hints.length && (
                  <button
                    type="button"
                    onClick={handleRevealHint}
                    className="text-xs font-medium text-amber-700 dark:text-amber-400 hover:underline cursor-pointer whitespace-nowrap shrink-0"
                  >
                    ইঙ্গিত দেখুন
                  </button>
                )}
              </div>
              {hintsShown === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  আটকে গেলে ইঙ্গিত দেখুন বা টার্মিনালে help কমান্ড চালান।
                </p>
              ) : (
                <ol className="space-y-2 list-decimal list-inside text-sm text-slate-700 dark:text-slate-300">
                  {mission.hints.slice(0, hintsShown).map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ol>
              )}
            </div>
          </div>

          {/* Concept Learning Note */}
          <div className="rounded-xl bg-white dark:bg-[#111a24] border border-slate-200 dark:border-slate-800 p-5 sm:p-6">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              {mission.conceptTitle}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {mission.conceptBody}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
