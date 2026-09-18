import React, { useRef } from 'react';
import { 
  X, 
  Moon, 
  Sun, 
  Shield, 
  Download, 
  Upload, 
  RefreshCw, 
  Trash2, 
  Calendar, 
  Globe, 
  Check, 
  Sparkles,
  Smartphone,
  Info,
  LogOut,
  UserCheck,
  ShieldCheck
} from 'lucide-react';
import { UserFinancialProfile, CurrencyCode } from '../types';
import { SUPPORTED_CURRENCIES } from '../utils/calculations';
import { resetToDemoProfile } from '../utils/storage';
import { useAuth } from '../contexts/AuthContext';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserFinancialProfile;
  onUpdateProfile: (updated: UserFinancialProfile) => void;
  onResetDemo: () => void;
  onStartFreshOnboarding: () => void;
  onInstallPWA?: () => void;
  canInstallPWA?: boolean;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  profile,
  onUpdateProfile,
  onResetDemo,
  onStartFreshOnboarding,
  onInstallPWA,
  canInstallPWA,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user, signOut, exitDemoMode } = useAuth();

  if (!isOpen) return null;

  const handleCurrencyChange = (newCurrency: CurrencyCode) => {
    onUpdateProfile({
      ...profile,
      currency: newCurrency,
    });
  };

  const handleCycleDayChange = (newDay: number) => {
    onUpdateProfile({
      ...profile,
      financialCycle: {
        ...profile.financialCycle,
        startDay: newDay,
      },
    });
  };

  const handleToggleStrictMode = () => {
    onUpdateProfile({
      ...profile,
      strictMode: !profile.strictMode,
    });
  };

  const handleToggleDarkMode = () => {
    onUpdateProfile({
      ...profile,
      darkMode: !profile.darkMode,
    });
  };

  const handleExportJSON = () => {
    const dataStr = JSON.stringify(profile, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `money-reset-backup-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed && parsed.financialCycle && Array.isArray(parsed.transactions)) {
          onUpdateProfile(parsed);
          alert('Data backup imported successfully!');
          onClose();
        } else {
          alert('Invalid backup file format.');
        }
      } catch (err) {
        alert('Could not read the JSON file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div
      id="modal-settings"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-[32px] sm:rounded-3xl bg-white dark:bg-[#0E1524] p-6 shadow-2xl border-t sm:border border-slate-200 dark:border-slate-800 max-h-[90vh] overflow-y-auto pb-[max(env(safe-area-inset-bottom,0px),24px)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              Settings & Preferences
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Control system parameters & data
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-5 mt-4 text-xs">
          {/* Account & Firestore Status */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs ${
                  user ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400' : 'bg-amber-500/20 text-amber-600 dark:text-amber-400'
                }`}>
                  {user ? (user.displayName?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || 'U') : 'D'}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-900 dark:text-white truncate max-w-[170px]">
                      {user ? (user.displayName || user.email) : 'Demo Preview Mode'}
                    </span>
                    <span className={`inline-block w-2 h-2 rounded-full ${user ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'}`} />
                  </div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400">
                    {user ? 'Cloud Firestore Sync Active' : 'Local preview (no cloud save)'}
                  </span>
                </div>
              </div>
              {user ? (
                <button
                  onClick={async () => {
                    onClose();
                    await signOut();
                  }}
                  className="px-2.5 py-1.5 rounded-xl border border-red-500/20 bg-red-500/10 text-red-600 dark:text-red-400 text-[11px] font-bold hover:bg-red-500/20 transition flex items-center gap-1"
                >
                  <LogOut className="w-3 h-3" />
                  <span>Sign Out</span>
                </button>
              ) : (
                <button
                  onClick={() => {
                    exitDemoMode();
                    onClose();
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-emerald-600 text-white text-[11px] font-bold shadow hover:bg-emerald-500 transition"
                >
                  Sign In
                </button>
              )}
            </div>
          </div>

          {/* Section: App Preferences */}
          <div className="space-y-3">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              General
            </h4>

            {/* Currency Picker */}
            <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <Globe className="w-4 h-4 text-slate-500" />
                <div>
                  <span className="font-bold text-slate-900 dark:text-white block">Currency</span>
                  <span className="text-[10px] text-slate-400">Primary display currency</span>
                </div>
              </div>
              <select
                value={profile.currency}
                onChange={(e) => handleCurrencyChange(e.target.value as CurrencyCode)}
                className="font-bold text-xs rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 text-slate-900 dark:text-white outline-none"
              >
                {(Object.keys(SUPPORTED_CURRENCIES) as CurrencyCode[]).map((code) => (
                  <option key={code} value={code}>
                    {code} — {SUPPORTED_CURRENCIES[code].name}
                  </option>
                ))}
              </select>
            </div>

            {/* Cycle Start Day */}
            <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <Calendar className="w-4 h-4 text-slate-500" />
                <div>
                  <span className="font-bold text-slate-900 dark:text-white block">
                    Financial Cycle Day
                  </span>
                  <span className="text-[10px] text-slate-400">Salary reset date</span>
                </div>
              </div>
              <select
                value={profile.financialCycle.startDay}
                onChange={(e) => handleCycleDayChange(parseInt(e.target.value))}
                className="font-bold text-xs rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 text-slate-900 dark:text-white outline-none"
              >
                {[1, 5, 10, 15, 20, 25, 26, 28, 30].map((d) => (
                  <option key={d} value={d}>
                    {d}th of month
                  </option>
                ))}
              </select>
            </div>

            {/* Dark Mode Toggle */}
            <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                {profile.darkMode ? (
                  <Moon className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Sun className="w-4 h-4 text-amber-500" />
                )}
                <div>
                  <span className="font-bold text-slate-900 dark:text-white block">Theme Mode</span>
                  <span className="text-[10px] text-slate-400">
                    {profile.darkMode ? 'Dark Theme (Active)' : 'Light Theme (Active)'}
                  </span>
                </div>
              </div>
              <button
                onClick={handleToggleDarkMode}
                className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                Toggle
              </button>
            </div>

            {/* Strict Mode Toggle (Section 31) */}
            <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <Shield className="w-4 h-4 text-emerald-500" />
                <div>
                  <span className="font-bold text-slate-900 dark:text-white block">
                    Strict Mode
                  </span>
                  <span className="text-[10px] text-slate-400">
                    Stronger alerts when nearing zero safe spend
                  </span>
                </div>
              </div>
              <button
                onClick={handleToggleStrictMode}
                className={`w-11 h-6 rounded-full transition-colors relative ${
                  profile.strictMode ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform absolute top-1 ${
                    profile.strictMode ? 'left-6' : 'left-1'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Section: PWA Install Prompt */}
          {canInstallPWA && (
            <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Smartphone className="w-4 h-4 text-emerald-500" />
                <div>
                  <span className="font-bold text-slate-900 dark:text-white block">
                    Install Money Reset PWA
                  </span>
                  <span className="text-[10px] text-slate-400">Fast home-screen access & offline</span>
                </div>
              </div>
              <button
                onClick={onInstallPWA}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold text-xs shadow"
              >
                Install
              </button>
            </div>
          )}

          {/* Architecture Status Banner */}
          <div className="p-3.5 rounded-2xl bg-emerald-500/10 dark:bg-emerald-950/30 border border-emerald-500/20 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <p className="text-[11px] text-emerald-800 dark:text-emerald-300 leading-relaxed">
              <strong>Firebase Spark Tier Connected:</strong> Secure user-isolated Cloud Firestore database with strict security rules. Free Spark tier only — zero paid services or billing.
            </p>
          </div>

          {/* Section: Data Management */}
          <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Data & Reset Options
            </h4>

            {/* Export & Import */}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleExportJSON}
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-center gap-1.5 font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-850 transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export JSON</span>
              </button>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-center gap-1.5 font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-850 transition"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Import JSON</span>
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImportJSON}
                accept=".json"
                className="hidden"
              />
            </div>

            {/* Reset to Demo */}
            <button
              onClick={() => {
                if (confirm('Load demo finances with AED 14,000 salary, commitments, and sample expenses?')) {
                  onResetDemo();
                  onClose();
                }
              }}
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center gap-1.5 font-bold hover:bg-slate-50 dark:hover:bg-slate-850 transition"
            >
              <RefreshCw className="w-3.5 h-3.5 text-emerald-500" />
              <span>Load Full Demo Financial Profile</span>
            </button>

            {/* Start Fresh Onboarding */}
            <button
              onClick={() => {
                if (confirm('Start setup fresh? This will launch the onboarding wizard.')) {
                  onStartFreshOnboarding();
                  onClose();
                }
              }}
              className="w-full p-2.5 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 flex items-center justify-center gap-1.5 font-bold hover:bg-red-500/20 transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Reset All & Start My Own Setup</span>
            </button>
          </div>

          {/* Dedicated Logout Action */}
          {user ? (
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                id="btn-settings-logout-bottom"
                type="button"
                onClick={async () => {
                  onClose();
                  await signOut();
                }}
                className="w-full p-3 rounded-2xl bg-red-500/10 hover:bg-red-500/15 border border-red-500/20 text-red-600 dark:text-red-400 font-bold text-xs transition flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout ({user.email || user.displayName || 'Google Account'})</span>
              </button>
            </div>
          ) : (
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                id="btn-settings-exit-demo"
                type="button"
                onClick={() => {
                  exitDemoMode();
                  onClose();
                }}
                className="w-full p-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition flex items-center justify-center gap-2 shadow"
              >
                <LogOut className="w-4 h-4" />
                <span>Exit Demo Mode & Sign In with Google</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
