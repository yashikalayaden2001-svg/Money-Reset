import React, { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Download, Share2, PlusSquare, X, CheckCircle2 } from 'lucide-react';

interface PWAInstallBannerProps {
  compact?: boolean;
}

export const PWAInstallBanner: React.FC<PWAInstallBannerProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSModal, setShowIOSModal] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  if (isInstalled || isDismissed) {
    return null;
  }

  // Compact variant for header or settings
  if (compact) {
    if (isInstallable) {
      return (
        <button
          id="btn-pwa-install-compact"
          onClick={install}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25 transition-all"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Install App</span>
        </button>
      );
    }
    if (isIOS) {
      return (
        <>
          <button
            id="btn-pwa-ios-compact"
            onClick={() => setShowIOSModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25 transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Install on iOS</span>
          </button>
          {showIOSModal && <IOSInstallModal onClose={() => setShowIOSModal(false)} />}
        </>
      );
    }
    return null;
  }

  // Full promotional card variant for Home view
  if (!isInstallable && !isIOS) {
    return null;
  }

  return (
    <>
      <div
        id="pwa-install-banner"
        className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 p-4 text-white shadow-lg shadow-emerald-950/20 mb-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center shrink-0 border border-white/20">
              <img src="/pwa-192x192.png" alt="Money Reset" className="w-8 h-8 rounded-lg shadow-sm" />
            </div>
            <div>
              <h4 className="text-sm font-bold tracking-tight">Install Money Reset</h4>
              <p className="text-xs text-emerald-100/90 mt-0.5 leading-relaxed">
                Add to your phone Home Screen for instant standalone access & daily control.
              </p>
            </div>
          </div>
          <button
            id="btn-dismiss-pwa-banner"
            onClick={() => setIsDismissed(true)}
            className="text-white/70 hover:text-white p-1 rounded-lg transition"
            aria-label="Dismiss banner"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-3 flex items-center gap-2">
          {isInstallable && (
            <button
              id="btn-pwa-install-action"
              onClick={install}
              className="flex-1 flex items-center justify-center gap-2 bg-white text-emerald-900 font-bold text-xs py-2.5 px-4 rounded-xl shadow-md active:scale-95 transition-all"
            >
              <Download className="w-4 h-4" />
              <span>Install to Home Screen</span>
            </button>
          )}

          {isIOS && (
            <button
              id="btn-pwa-ios-action"
              onClick={() => setShowIOSModal(true)}
              className="flex-1 flex items-center justify-center gap-2 bg-white text-emerald-900 font-bold text-xs py-2.5 px-4 rounded-xl shadow-md active:scale-95 transition-all"
            >
              <Share2 className="w-4 h-4" />
              <span>How to Install on iPhone</span>
            </button>
          )}
        </div>
      </div>

      {showIOSModal && <IOSInstallModal onClose={() => setShowIOSModal(false)} />}
    </>
  );
};

const IOSInstallModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  return (
    <div
      id="modal-ios-install-guide"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-3xl bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <img src="/pwa-192x192.png" alt="Money Reset" className="w-8 h-8 rounded-lg shadow" />
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Install on iPhone / iPad</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Run in standalone fullscreen mode</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="py-4 space-y-3.5 text-xs text-slate-600 dark:text-slate-300">
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 font-bold">
              1
            </div>
            <p className="pt-0.5">
              Tap the <strong className="text-slate-900 dark:text-white inline-flex items-center gap-1 font-semibold"><Share2 className="w-3.5 h-3.5 text-blue-500 inline" /> Share</strong> button in Safari’s bottom toolbar.
            </p>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 font-bold">
              2
            </div>
            <p className="pt-0.5">
              Scroll down the menu and tap <strong className="text-slate-900 dark:text-white inline-flex items-center gap-1 font-semibold"><PlusSquare className="w-3.5 h-3.5 text-emerald-500 inline" /> Add to Home Screen</strong>.
            </p>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 font-bold">
              3
            </div>
            <p className="pt-0.5">
              Tap <strong className="text-slate-900 dark:text-white font-semibold">Add</strong> in the top-right corner. Money Reset will now appear as an icon on your Home Screen!
            </p>
          </div>
        </div>

        <button
          id="btn-close-ios-guide"
          onClick={onClose}
          className="w-full mt-2 py-3 rounded-2xl bg-slate-900 dark:bg-emerald-600 text-white text-xs font-bold shadow-md active:scale-95 transition"
        >
          Got it
        </button>
      </div>
    </div>
  );
};
