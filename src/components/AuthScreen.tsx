import React, { useState } from 'react';
import { 
  Sparkles, 
  ShieldCheck, 
  Play, 
  AlertCircle, 
  Copy, 
  Check, 
  ExternalLink 
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export const AuthScreen: React.FC = () => {
  const { signInWithGoogle, enterDemoMode, authError, clearAuthError } = useAuth();
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [copiedDomain, setCopiedDomain] = useState(false);

  const currentHost = typeof window !== 'undefined' ? window.location.hostname : '';
  const isUnauthorizedDomain = authError && (
    authError.includes('auth/unauthorized-domain') || 
    authError.includes('not authorized in Firebase') ||
    authError.includes('Authorized domains')
  );

  const handleGoogleSignIn = async () => {
    clearAuthError();
    setIsSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      // Error is stored in authError and logged
      console.error('Sign-in trigger failure:', err);
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleCopyDomain = async () => {
    if (!currentHost) return;
    try {
      await navigator.clipboard.writeText(currentHost);
      setCopiedDomain(true);
      setTimeout(() => setCopiedDomain(false), 2500);
    } catch (e) {
      console.warn('Clipboard write failed:', e);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#090E17] text-slate-900 dark:text-slate-100 flex flex-col justify-between px-4 py-10 antialiased selection:bg-emerald-500 selection:text-white">
      <div className="w-full max-w-sm mx-auto flex-1 flex flex-col justify-center items-center">
        
        {/* Brand Icon & Name */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 shadow-lg shadow-emerald-500/10 mb-4">
            <Sparkles className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">
            Money Reset
          </h1>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-2 max-w-xs mx-auto">
            “Your finances. Clear and under control.”
          </p>
        </div>

        {/* Card Container */}
        <div className="w-full rounded-3xl bg-white dark:bg-[#0F172A] border border-slate-200/80 dark:border-slate-800 p-6 sm:p-7 shadow-xl shadow-slate-950/5 dark:shadow-slate-950/20 flex flex-col items-center text-center">
          
          {/* Domain Authorization Diagnostic Alert */}
          {isUnauthorizedDomain && (
            <div className="w-full mb-6 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-left">
              <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 text-xs font-bold mb-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>Authorized Domain Required</span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
                Firebase Authentication requires adding this preview domain to your Firebase Console under{' '}
                <strong className="text-slate-900 dark:text-white font-semibold">Authentication &rarr; Settings &rarr; Authorized domains</strong>:
              </p>
              
              <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-white dark:bg-slate-900 border border-amber-500/30 text-[11px] font-mono text-slate-800 dark:text-slate-200">
                <span className="truncate">{currentHost}</span>
                <button
                  type="button"
                  onClick={handleCopyDomain}
                  className="shrink-0 p-1 rounded-lg text-amber-700 dark:text-amber-300 hover:bg-amber-500/10 flex items-center gap-1 font-sans text-[11px] font-bold"
                  title="Copy Domain"
                >
                  {copiedDomain ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="mt-3 pt-2.5 border-t border-amber-500/15 flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400">
                <span>Or open app in dedicated tab if already configured</span>
                <a
                  href={typeof window !== 'undefined' ? window.location.href : '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-600 dark:text-amber-400 font-bold hover:underline inline-flex items-center gap-0.5"
                >
                  <span>New Tab</span>
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>
              </div>
            </div>
          )}

          {/* Generic Auth Error */}
          {authError && !isUnauthorizedDomain && (
            <div className="w-full mb-5 p-3 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs flex items-start gap-2.5 text-left">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="flex-1">
                <span>{authError}</span>
              </div>
            </div>
          )}

          {/* Primary Action: Continue with Google */}
          <button
            id="btn-auth-continue-google"
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isSigningIn}
            className="w-full py-3.5 px-5 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-sm shadow-md hover:bg-slate-800 dark:hover:bg-slate-100 active:scale-[0.99] disabled:opacity-60 transition flex items-center justify-center gap-3 cursor-pointer"
          >
            {isSigningIn ? (
              <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
            ) : (
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                />
              </svg>
            )}
            <span>Continue with Google</span>
          </button>

          {/* Privacy Reassurance */}
          <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>Your financial data is private and linked to your account.</span>
          </div>

        </div>

        {/* Optional Secondary Button: Try Demo Mode */}
        <div className="mt-6 text-center">
          <button
            id="btn-auth-try-demo"
            type="button"
            onClick={enterDemoMode}
            className="inline-flex items-center gap-2 py-2 px-4 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700/60 transition shadow-sm active:scale-[0.98] cursor-pointer"
          >
            <span className="w-4 h-4 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300">
              <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
            </span>
            <span>Try Demo Mode</span>
          </button>
        </div>

      </div>

      {/* Footer info */}
      <footer className="w-full text-center text-[11px] text-slate-400 dark:text-slate-600 mt-6">
        Money Reset · Cloud Firestore & Firebase Auth
      </footer>
    </div>
  );
};
