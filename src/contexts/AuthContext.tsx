import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  User,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  browserLocalPersistence,
  setPersistence
} from 'firebase/auth';
import { auth } from '../lib/firebase';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isDemoMode: boolean;
  signInWithGoogle: () => Promise<User>;
  signOut: () => Promise<void>;
  enterDemoMode: () => void;
  exitDemoMode: () => void;
  authError: string | null;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function getFriendlyAuthErrorMessage(error: any): string {
  if (!error) return 'An unknown error occurred.';
  const code = error.code || '';
  switch (code) {
    case 'auth/unauthorized-domain': {
      const host = typeof window !== 'undefined' ? window.location.hostname : 'current domain';
      return `This domain (${host}) is not authorized in Firebase Authentication. Please add "${host}" to the list of Authorized domains in Firebase Console -> Authentication -> Settings -> Authorized domains.`;
    }
    case 'auth/popup-blocked':
      return 'The Google sign-in popup was blocked by your browser. Please allow popups for this site and try again.';
    case 'auth/popup-closed-by-user':
      return 'Sign in was cancelled (the popup was closed). Please try again.';
    case 'auth/cancelled-popup-request':
      return 'Sign in was cancelled. Please try again.';
    case 'auth/network-request-failed':
      return 'Network connection issue. Please check your connection and try again.';
    default:
      return error.message || 'Authentication failed. Please try again.';
  }
}

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(() => {
    return localStorage.getItem('money_reset_is_demo_mode') === 'true';
  });
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    // Configure persistent authentication so user remains signed in across PWA restarts
    try {
      setPersistence(auth, browserLocalPersistence).catch((err) => {
        console.warn('Firebase persistence warning:', err);
      });
    } catch (e) {
      console.warn('Firebase setPersistence error:', e);
    }

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        // When real user logs in, leave demo mode
        setIsDemoMode(false);
        localStorage.removeItem('money_reset_is_demo_mode');
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const clearAuthError = () => setAuthError(null);

  const signInWithGoogle = async (): Promise<User> => {
    setAuthError(null);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const cred = await signInWithPopup(auth, provider);
      setIsDemoMode(false);
      localStorage.removeItem('money_reset_is_demo_mode');
      return cred.user;
    } catch (err: any) {
      console.error('Google Sign-In Error:', err);
      const msg = getFriendlyAuthErrorMessage(err);
      setAuthError(msg);
      throw new Error(msg);
    }
  };

  const signOut = async (): Promise<void> => {
    setAuthError(null);
    await firebaseSignOut(auth);
    setIsDemoMode(false);
    localStorage.removeItem('money_reset_is_demo_mode');
  };

  const enterDemoMode = () => {
    setIsDemoMode(true);
    localStorage.setItem('money_reset_is_demo_mode', 'true');
    setAuthError(null);
  };

  const exitDemoMode = () => {
    setIsDemoMode(false);
    localStorage.removeItem('money_reset_is_demo_mode');
    setAuthError(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isDemoMode,
        signInWithGoogle,
        signOut,
        enterDemoMode,
        exitDemoMode,
        authError,
        clearAuthError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
