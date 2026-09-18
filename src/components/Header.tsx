import React from 'react';
import { Moon, Sun, Sliders, ShieldAlert, Sparkles, Cloud } from 'lucide-react';
import { PWAInstallBanner } from './PWAInstallBanner';
import { CurrencyCode } from '../types';

interface HeaderProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenSettings: () => void;
  isDemoData: boolean;
  onClearDemoData?: () => void;
  onResetDemo?: () => void;
  currency?: CurrencyCode;
  canInstallPWA?: boolean;
  onInstallPWA?: () => void;
  cycleInfo?: { startStr: string; endStr: string; daysRemaining: number };
}

export const Header: React.FC<HeaderProps> = ({
  darkMode,
  onToggleDarkMode,
  onOpenSettings,
  isDemoData,
  onClearDemoData,
  onResetDemo,
  currency,
  canInstallPWA,
  onInstallPWA,
  cycleInfo,
}) => {
  const handleClear = onClearDemoData || onResetDemo || (() => {});

  return (
    <header
      id="app-header"
      className="sticky top-0 z-30 w-full bg-white/80 dark:bg-[#090E17]/85 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800/80 pt-[env(safe-area-inset-top,0px)] transition-colors"
    >
      {/* Demo Data Banner if active */}
      {isDemoData && (
        <div
          id="demo-data-alert-bar"
          className="bg-amber-500/15 border-b border-amber-500/30 px-4 py-1.5 flex items-center justify-between text-[11px] font-medium text-amber-700 dark:text-amber-300"
        >
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center px-1.5 py-0.5 rounded font-bold uppercase tracking-wider text-[9px] bg-amber-500 text-slate-950">
              Demo Data
            </span>
            <span>Sample plan loaded to preview features.</span>
          </div>
          <button
            id="btn-clear-demo-header"
            onClick={handleClear}
            className="font-bold underline text-amber-800 dark:text-amber-200 hover:text-amber-950 dark:hover:text-white transition whitespace-nowrap ml-2"
          >
            Clear & Set Up Mine
          </button>
        </div>
      )}

      <div className="max-w-md mx-auto px-4 h-14 flex items-center justify-between">
        {/* Logo & Tagline */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-slate-900 via-slate-800 to-emerald-950 dark:from-slate-900 dark:to-emerald-900/60 p-0.5 shadow-md flex items-center justify-center border border-slate-700/30">
            <img src="/pwa-192x192.png" alt="Money Reset" className="w-7 h-7 rounded-[10px]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-sm tracking-tight text-slate-900 dark:text-white uppercase">
                Money Reset
              </span>
            </div>
            <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 -mt-0.5">
              Spend with control. Save with purpose.
            </p>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5">
          <PWAInstallBanner compact />

          <button
            id="btn-toggle-dark-mode"
            onClick={onToggleDarkMode}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            aria-label="Toggle dark mode"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            id="btn-open-settings"
            onClick={onOpenSettings}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            aria-label="Open settings"
          >
            <Sliders className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
