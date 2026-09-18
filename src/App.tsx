import React, { useState, useEffect } from 'react';
import { 
  UserFinancialProfile, 
  Transaction, 
  DailyCheckIn, 
  SpendingCategory, 
  SavingsBucket, 
  Loan 
} from './types';
import { 
  loadFinancialProfile, 
  saveFinancialProfile, 
  resetToDemoProfile, 
  getEmptyProfile 
} from './utils/storage';
import { calculateFinancialSummary } from './utils/calculations';
import { usePWAInstall } from './hooks/usePWAInstall';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { useAuth } from './contexts/AuthContext';

import { Header } from './components/Header';
import { Navbar, TabType } from './components/Navbar';
import { HomeDashboard } from './components/HomeDashboard';
import { TransactionsView } from './components/TransactionsView';
import { BudgetView } from './components/BudgetView';
import { SavingsView } from './components/SavingsView';
import { QuickAddModal } from './components/QuickAddModal';
import { CanIAffordItModal } from './components/CanIAffordItModal';
import { DailyCheckInModal } from './components/DailyCheckInModal';
import { SettingsModal } from './components/SettingsModal';
import { OnboardingFlow } from './components/OnboardingFlow';
import { PWAInstallBanner } from './components/PWAInstallBanner';
import { OfflineIndicator } from './components/OfflineIndicator';
import { AuthScreen } from './components/AuthScreen';
import { InsightsView } from './components/InsightsView';
import { 
  loadUserProfileFromFirestore, 
  initializeNewUserInFirestore, 
  saveOnboardingToFirestore,
  updateUserPreferencesInFirestore,
  addTransactionToFirestore,
  updateTransactionInFirestore,
  deleteTransactionFromFirestore,
  saveCategoryToFirestore,
  saveSavingsBucketToFirestore,
  saveLoanToFirestore,
  saveDailyCheckInToFirestore
} from './services/firestoreService';

export default function App() {
  const { user, loading: authLoading, isDemoMode } = useAuth();
  const [profile, setProfile] = useState<UserFinancialProfile>(() => loadFinancialProfile());
  const [isProfileLoading, setIsProfileLoading] = useState(false);
  const [currentTab, setCurrentTab] = useState<TabType>('home');

  // Modals
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [isCanIAffordItOpen, setIsCanIAffordItOpen] = useState(false);
  const [isDailyCheckInOpen, setIsDailyCheckInOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [showOnboardingManual, setShowOnboardingManual] = useState(false);

  // Hooks
  const { canInstall, isInstalled, isIOS, showIOSPrompt, installPWA, dismissIOSPrompt } = usePWAInstall();
  const isOnline = useOnlineStatus();

  // Synchronize user profile with Firestore when user logs in
  useEffect(() => {
    let isMounted = true;
    if (user) {
      setIsProfileLoading(true);
      loadUserProfileFromFirestore(user.uid)
        .then(async (firestoreProfile) => {
          if (!isMounted) return;
          if (firestoreProfile) {
            setProfile(firestoreProfile);
            saveFinancialProfile(firestoreProfile);
            if (firestoreProfile.hasCompletedOnboarding || firestoreProfile.onboardingCompleted) {
              setCurrentTab('home');
              setShowOnboardingManual(false);
            }
          } else {
            const fresh = await initializeNewUserInFirestore(
              user.uid,
              user.email || '',
              user.displayName || ''
            );
            if (isMounted) {
              setProfile(fresh);
              saveFinancialProfile(fresh);
              setShowOnboardingManual(false);
            }
          }
        })
        .catch((err) => {
          console.error('Error loading Firestore profile:', err);
          if (isMounted) {
            setProfile(loadFinancialProfile());
          }
        })
        .finally(() => {
          if (isMounted) setIsProfileLoading(false);
        });
    } else if (isDemoMode) {
      setProfile(loadFinancialProfile());
      setIsProfileLoading(false);
    }
    return () => {
      isMounted = false;
    };
  }, [user, isDemoMode]);

  // Dark mode effect
  useEffect(() => {
    if (profile.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [profile.darkMode]);

  // Persist profile updates
  const updateProfile = (newProfile: UserFinancialProfile) => {
    setProfile(newProfile);
    saveFinancialProfile(newProfile);
    if (user) {
      updateUserPreferencesInFirestore(user.uid, newProfile).catch((err) => {
        console.error('Error syncing profile preferences to Firestore:', err);
      });
    }
  };

  // Financial summary computation
  const summary = calculateFinancialSummary(profile);

  // Transaction handlers
  const handleAddTransaction = (newTx: Omit<Transaction, 'id'>) => {
    const tx: Transaction = {
      ...newTx,
      id: `tx-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    };

    let updatedBuckets = [...profile.savingsBuckets];
    let updatedLoans = [...profile.loans];
    let updatedCommitments = [...profile.commitments];

    // If commitment payment, mark commitment as settled this cycle
    if (tx.type === 'commitment_payment' && tx.linkedCommitmentId) {
      updatedCommitments = updatedCommitments.map((c) =>
        c.id === tx.linkedCommitmentId ? { ...c, paidThisCycle: true } : c
      );
    }

    // If savings deposit, add to bucket
    let bucketNewAmt: number | undefined;
    if (tx.type === 'savings_deposit' && tx.relatedSavingsBucketId) {
      updatedBuckets = updatedBuckets.map((b) => {
        if (b.id === tx.relatedSavingsBucketId) {
          bucketNewAmt = b.currentAmount + tx.amount;
          return { ...b, currentAmount: bucketNewAmt };
        }
        return b;
      });
    }

    // If loan payment, decrease loan balance
    let loanNewBal: number | undefined;
    let loanRem: number | undefined;
    if (tx.type === 'loan_payment' && tx.relatedLoanId) {
      updatedLoans = updatedLoans.map((l) => {
        if (l.id === tx.relatedLoanId) {
          loanNewBal = Math.max(0, l.outstandingBalance - tx.amount);
          loanRem = Math.max(0, l.paymentsRemaining - 1);
          return {
            ...l,
            outstandingBalance: loanNewBal,
            paymentsRemaining: loanRem,
            isPaidThisCycle: true,
          };
        }
        return l;
      });
    }

    const updatedProfile: UserFinancialProfile = {
      ...profile,
      commitments: updatedCommitments,
      savingsBuckets: updatedBuckets,
      loans: updatedLoans,
      transactions: [tx, ...profile.transactions],
    };

    setProfile(updatedProfile);
    saveFinancialProfile(updatedProfile);

    if (user) {
      addTransactionToFirestore(user.uid, tx, {
        settleCommitmentId: tx.linkedCommitmentId,
        updateLoanId: tx.relatedLoanId,
        loanNewBalance: loanNewBal,
        loanPaymentsRemaining: loanRem,
        updateBucketId: tx.relatedSavingsBucketId,
        bucketNewAmount: bucketNewAmt,
      }).catch((err) => console.error('Error saving transaction to Firestore:', err));
    }
  };

  const handleDeleteTransaction = (id: string) => {
    const updatedProfile: UserFinancialProfile = {
      ...profile,
      transactions: profile.transactions.filter((t) => t.id !== id),
    };
    setProfile(updatedProfile);
    saveFinancialProfile(updatedProfile);

    if (user) {
      deleteTransactionFromFirestore(user.uid, id).catch((err) => {
        console.error('Error deleting transaction from Firestore:', err);
      });
    }
  };

  const handleUpdateTransaction = (updatedTx: Transaction) => {
    const updatedProfile: UserFinancialProfile = {
      ...profile,
      transactions: profile.transactions.map((t) => (t.id === updatedTx.id ? updatedTx : t)),
    };
    setProfile(updatedProfile);
    saveFinancialProfile(updatedProfile);

    if (user) {
      updateTransactionInFirestore(user.uid, updatedTx).catch((err) => {
        console.error('Error updating transaction in Firestore:', err);
      });
    }
  };

  const handleDuplicateTransaction = (tx: Transaction) => {
    const duplicated: Transaction = {
      ...tx,
      id: `tx-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    const updatedProfile: UserFinancialProfile = {
      ...profile,
      transactions: [duplicated, ...profile.transactions],
    };
    setProfile(updatedProfile);
    saveFinancialProfile(updatedProfile);

    if (user) {
      addTransactionToFirestore(user.uid, duplicated).catch((err) => {
        console.error('Error saving duplicated transaction to Firestore:', err);
      });
    }
  };

  // Category handlers
  const handleUpdateCategoryBudget = (categoryId: string, newBudget: number) => {
    const cat = profile.categories.find((c) => c.id === categoryId);
    const updatedProfile: UserFinancialProfile = {
      ...profile,
      categories: profile.categories.map((c) =>
        c.id === categoryId ? { ...c, monthlyBudget: newBudget } : c
      ),
    };
    setProfile(updatedProfile);
    saveFinancialProfile(updatedProfile);

    if (user && cat) {
      saveCategoryToFirestore(user.uid, { ...cat, monthlyBudget: newBudget }).catch((err) => {
        console.error('Error saving category to Firestore:', err);
      });
    }
  };

  const handleAddCustomCategory = (newCat: SpendingCategory) => {
    const updatedProfile: UserFinancialProfile = {
      ...profile,
      categories: [...profile.categories, newCat],
    };
    setProfile(updatedProfile);
    saveFinancialProfile(updatedProfile);

    if (user) {
      saveCategoryToFirestore(user.uid, newCat).catch((err) => {
        console.error('Error saving new category to Firestore:', err);
      });
    }
  };

  // Savings & loan handlers
  const handleUpdateBucketAmount = (bucketId: string, delta: number, reason?: string) => {
    let finalAmt = 0;
    const updated = profile.savingsBuckets.map((b) => {
      if (b.id !== bucketId) return b;
      finalAmt = Math.max(0, b.currentAmount + delta);
      return {
        ...b,
        currentAmount: finalAmt,
      };
    });

    // Record as transaction
    const isWithdrawal = delta < 0;
    const tx: Transaction = {
      id: `tx-bucket-${Date.now()}`,
      amount: Math.abs(delta),
      type: isWithdrawal ? 'savings_withdrawal' : 'savings_deposit',
      description: isWithdrawal
        ? `Savings Withdrawal: ${reason || 'Unspecified'}`
        : 'Savings Deposit',
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      relatedSavingsBucketId: bucketId,
      notes: reason,
    };

    const updatedProfile: UserFinancialProfile = {
      ...profile,
      savingsBuckets: updated,
      transactions: [tx, ...profile.transactions],
    };

    setProfile(updatedProfile);
    saveFinancialProfile(updatedProfile);

    if (user) {
      addTransactionToFirestore(user.uid, tx, {
        updateBucketId: bucketId,
        bucketNewAmount: finalAmt,
      }).catch((err) => console.error('Error saving bucket transaction to Firestore:', err));
    }
  };

  const handleAddSavingsBucket = (bucket: SavingsBucket) => {
    const updatedProfile: UserFinancialProfile = {
      ...profile,
      savingsBuckets: [...profile.savingsBuckets, bucket],
    };
    setProfile(updatedProfile);
    saveFinancialProfile(updatedProfile);

    if (user) {
      saveSavingsBucketToFirestore(user.uid, bucket).catch((err) => {
        console.error('Error saving savings bucket to Firestore:', err);
      });
    }
  };

  const handleAddLoan = (loan: Loan) => {
    const updatedProfile: UserFinancialProfile = {
      ...profile,
      loans: [...profile.loans, loan],
    };
    setProfile(updatedProfile);
    saveFinancialProfile(updatedProfile);

    if (user) {
      saveLoanToFirestore(user.uid, loan).catch((err) => {
        console.error('Error saving loan to Firestore:', err);
      });
    }
  };

  // Daily check-in handler
  const handleSaveDailyCheckIn = (checkIn: DailyCheckIn) => {
    const existingIdx = profile.dailyCheckIns.findIndex((c) => c.date === checkIn.date);
    let updatedCheckIns = [...profile.dailyCheckIns];
    if (existingIdx >= 0) {
      updatedCheckIns[existingIdx] = checkIn;
    } else {
      updatedCheckIns.push(checkIn);
    }
    const updatedProfile: UserFinancialProfile = {
      ...profile,
      dailyCheckIns: updatedCheckIns,
    };
    setProfile(updatedProfile);
    saveFinancialProfile(updatedProfile);

    if (user) {
      saveDailyCheckInToFirestore(user.uid, checkIn).catch((err) => {
        console.error('Error saving check-in to Firestore:', err);
      });
    }
  };

  // Settings & reset handlers
  const handleResetDemo = () => {
    const demo = resetToDemoProfile();
    setProfile(demo);
    setShowOnboardingManual(false);
  };

  const handleStartFresh = () => {
    const empty = getEmptyProfile();
    saveFinancialProfile(empty);
    setProfile(empty);
    setShowOnboardingManual(true);
  };

  const handleCompleteOnboarding = (newProfile: UserFinancialProfile) => {
    const completed: UserFinancialProfile = {
      ...newProfile,
      hasCompletedOnboarding: true,
      onboardingCompleted: true,
    };
    setProfile(completed);
    saveFinancialProfile(completed);
    setShowOnboardingManual(false);
    setCurrentTab('home');

    if (user) {
      saveOnboardingToFirestore(user.uid, completed).catch((err) => {
        console.error('Error saving completed onboarding to Firestore:', err);
      });
    }
  };

  // Auth Loading State
  if (authLoading || isProfileLoading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#090E17] flex flex-col items-center justify-center p-4">
        <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500 mb-3 shadow-lg shadow-emerald-500/10">
          <div className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        </div>
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Loading Money Reset...</p>
      </div>
    );
  }

  // Not signed in and not in demo mode -> Show Auth Screen
  if (!user && !isDemoMode) {
    return <AuthScreen />;
  }

  // Render onboarding flow if user has not completed onboarding or explicitly requested fresh setup
  if (!profile.hasCompletedOnboarding || showOnboardingManual) {
    return (
      <OnboardingFlow
        onComplete={handleCompleteOnboarding}
        onCancelOrDemo={handleResetDemo}
        initialProfile={profile}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#090E17] text-slate-900 dark:text-slate-100 flex flex-col antialiased selection:bg-emerald-500 selection:text-white">
      {/* Offline Connectivity Status Warning */}
      <OfflineIndicator isOnline={isOnline} />

      {/* Main Container constrained to mobile phone/tablet width */}
      <div className="w-full max-w-md mx-auto flex-1 flex flex-col px-4 pt-3 pb-24">
        {/* Header */}
        <Header
          currency={profile.currency}
          isDemoData={profile.isDemoData}
          darkMode={profile.darkMode}
          canInstallPWA={canInstall}
          onToggleDarkMode={() => updateProfile({ ...profile, darkMode: !profile.darkMode })}
          onInstallPWA={installPWA}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onResetDemo={handleResetDemo}
        />

        {/* iOS PWA Install Banner */}
        {showIOSPrompt && (
          <div className="mb-4">
            <PWAInstallBanner
              isIOS={isIOS}
              canInstall={canInstall}
              onInstall={installPWA}
              onDismiss={dismissIOSPrompt}
            />
          </div>
        )}

        {/* Tab Views */}
        <main className="flex-1 mt-2">
          {currentTab === 'home' && (
            <HomeDashboard
              profile={profile}
              summary={summary}
              onOpenQuickAdd={() => setIsQuickAddOpen(true)}
              onOpenAffordability={() => setIsCanIAffordItOpen(true)}
              onOpenCanIAffordIt={() => setIsCanIAffordItOpen(true)}
              onOpenCheckIn={() => setIsDailyCheckInOpen(true)}
              onOpenDailyCheckIn={() => setIsDailyCheckInOpen(true)}
              onSelectTab={(tab: any) => {
                if (tab === 'savings' || tab === 'goals') {
                  setCurrentTab('goals');
                } else {
                  setCurrentTab(tab);
                }
              }}
              onNavigateToBudget={() => setCurrentTab('budget')}
              onNavigateToSavings={() => setCurrentTab('goals')}
              onNavigateToTransactions={() => setCurrentTab('transactions')}
            />
          )}

          {currentTab === 'budget' && (
            <BudgetView
              profile={profile}
              summary={summary}
              onUpdateCategoryBudget={handleUpdateCategoryBudget}
              onAddCustomCategory={handleAddCustomCategory}
              onOpenQuickAdd={() => setIsQuickAddOpen(true)}
            />
          )}

          {(currentTab === 'savings' || currentTab === 'goals') && (
            <SavingsView
              profile={profile}
              summary={summary}
              onUpdateBucketAmount={handleUpdateBucketAmount}
              onAddSavingsBucket={handleAddSavingsBucket}
              onAddLoan={handleAddLoan}
              onOpenQuickAdd={() => setIsQuickAddOpen(true)}
            />
          )}

          {currentTab === 'transactions' && (
            <TransactionsView
              profile={profile}
              onOpenQuickAdd={() => setIsQuickAddOpen(true)}
              onDeleteTransaction={handleDeleteTransaction}
              onDuplicateTransaction={handleDuplicateTransaction}
              onEditTransaction={handleUpdateTransaction}
              onUpdateTransaction={handleUpdateTransaction}
            />
          )}

          {currentTab === 'insights' && (
            <InsightsView
              profile={profile}
              summary={summary}
              onOpenQuickAdd={() => setIsQuickAddOpen(true)}
            />
          )}
        </main>
      </div>

      {/* Bottom Sticky Navigation */}
      <Navbar
        activeTab={currentTab}
        currentTab={currentTab}
        onSelectTab={(tab) => {
          if (tab === 'settings') {
            setIsSettingsOpen(true);
          } else {
            setCurrentTab(tab);
          }
        }}
        onChangeTab={(tab) => {
          if (tab === 'settings') {
            setIsSettingsOpen(true);
          } else {
            setCurrentTab(tab);
          }
        }}
        onOpenQuickAdd={() => setIsQuickAddOpen(true)}
      />

      {/* Quick Add Bottom Sheet Modal */}
      <QuickAddModal
        isOpen={isQuickAddOpen}
        onClose={() => setIsQuickAddOpen(false)}
        profile={profile}
        summary={summary}
        onSaveTransaction={handleAddTransaction}
        onAddTransaction={handleAddTransaction}
      />

      {/* "Can I Afford It?" Simulation Modal */}
      <CanIAffordItModal
        isOpen={isCanIAffordItOpen}
        onClose={() => setIsCanIAffordItOpen(false)}
        profile={profile}
        summary={summary}
      />

      {/* Daily Check-in Modal */}
      <DailyCheckInModal
        isOpen={isDailyCheckInOpen}
        onClose={() => setIsDailyCheckInOpen(false)}
        profile={profile}
        summary={summary}
        onSaveCheckIn={handleSaveDailyCheckIn}
      />

      {/* Settings & Data Management Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        profile={profile}
        onUpdateProfile={updateProfile}
        onResetDemo={handleResetDemo}
        onStartFreshOnboarding={handleStartFresh}
        onInstallPWA={installPWA}
        canInstallPWA={canInstall}
      />
    </div>
  );
}
