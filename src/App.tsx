import { useEffect, useState } from 'react';
import { KeyRound, Lock, Moon, Shield, ShieldCheck, Sun, Terminal } from 'lucide-react';
import { TerminalLab } from './components/TerminalLab';
import { PasswordLab } from './components/PasswordLab';
import { CipherLab } from './components/CipherLab';
import { WebSecurityLab } from './components/WebSecurityLab';
import { DeviceSecurityLab } from './components/DeviceSecurityLab';

type ActiveSection = 'terminal' | 'password' | 'cipher' | 'websec' | 'security';

const STORAGE_KEYS = {
  completed: 'cyberlab_completed_missions_v1',
  securityChecks: 'cyberlab_device_security_v1',
  theme: 'cyberlab_theme_v1',
};

function loadStringArray(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [section, setSection] = useState<ActiveSection>('security');
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.theme);
      return saved ? saved === 'dark' : true;
    } catch {
      return true;
    }
  });
  const [completedMissions, setCompletedMissions] = useState<string[]>(() =>
    loadStringArray(STORAGE_KEYS.completed)
  );
  const [securityChecks, setSecurityChecks] = useState<string[]>(() =>
    loadStringArray(STORAGE_KEYS.securityChecks)
  );

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#0b1117' : '#f4f6f8');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.theme, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage failures
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.completed, JSON.stringify(completedMissions));
    } catch {
      // Ignore storage failures
    }
  }, [completedMissions]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.securityChecks, JSON.stringify(securityChecks));
    } catch {
      // Ignore storage failures
    }
  }, [securityChecks]);

  const handleCompleteMission = (missionId: string) => {
    setCompletedMissions((prev) => (prev.includes(missionId) ? prev : [...prev, missionId]));
  };

  const handleResetProgress = () => {
    setCompletedMissions([]);
  };

  const handleToggleSecurityCheck = (id: string) => {
    setSecurityChecks((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleResetSecurityChecks = () => {
    setSecurityChecks([]);
  };

  const navItems: { id: ActiveSection; label: string; icon: typeof Terminal }[] = [
    { id: 'terminal', label: 'টার্মিনাল', icon: Terminal },
    { id: 'password', label: 'পাসওয়ার্ড', icon: KeyRound },
    { id: 'cipher', label: 'সাইফার', icon: Lock },
    { id: 'websec', label: 'ওয়েব', icon: Shield },
    { id: 'security', label: 'নিরাপত্তা', icon: ShieldCheck },
  ];

  return (
    <div className="min-h-dvh flex flex-col bg-[#f4f6f8] dark:bg-[#0b1117] text-slate-900 dark:text-slate-100 transition-colors duration-150">
      {/* Top Bar Contract: 3 clean zones separated by gap-8 */}
      <header className="sticky top-0 z-30 h-14 bg-white/90 dark:bg-[#0d141c]/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setSection('terminal')}
            className="text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            সাইবারল্যাব
          </button>

          <nav aria-label="প্রধান মডিউল" className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-400">
            {navItems.map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-slate-900 dark:text-white border-emerald-600 dark:border-emerald-400'
                      : 'border-transparent hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              aria-label={isDark ? 'লাইট মোড চালু করুন' : 'ডার্ক মোড চালু করুন'}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{isDark ? 'লাইট মোড' : 'ডার্ক মোড'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-24 md:pb-12">
        {section === 'terminal' && (
          <TerminalLab
            completedMissionIds={completedMissions}
            onCompleteMission={handleCompleteMission}
            onResetProgress={handleResetProgress}
          />
        )}
        {section === 'password' && <PasswordLab />}
        {section === 'cipher' && <CipherLab />}
        {section === 'websec' && <WebSecurityLab />}
        {section === 'security' && (
          <DeviceSecurityLab
            checkedIds={securityChecks}
            onToggleCheck={handleToggleSecurityCheck}
            onResetChecks={handleResetSecurityChecks}
          />
        )}
      </main>

      {/* Subtle Ethical Use Footer */}
      <footer className="hidden md:block border-t border-slate-200 dark:border-slate-800/80 py-5">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <span>সাইবারল্যাব · সম্পূর্ণ শিক্ষামূলক ও নিরাপদ স্যান্ডবক্স অনুশীলন পরিবেশ</span>
          <span>কোনো আসল নেটওয়ার্ক বা বাহ্যিক সার্ভারে অনুরোধ পাঠানো হয় না</span>
        </div>
      </footer>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="মোবাইল নেভিগেশন"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 dark:bg-[#0d141c]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe"
      >
        <div className="grid grid-cols-5 h-14">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                  active
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="w-[19px] h-[19px]" />
                <span className="text-[11px] font-medium leading-none truncate max-w-[90%]">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
