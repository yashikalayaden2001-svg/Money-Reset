import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  collection, 
  getDocs, 
  writeBatch,
  query,
  orderBy,
  limit
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { 
  UserFinancialProfile, 
  Transaction, 
  SpendingCategory, 
  SavingsBucket, 
  Loan, 
  Commitment, 
  IncomeSource, 
  DailyCheckIn 
} from '../types';
import { DEFAULT_CATEGORIES, BLANK_PROFILE } from '../utils/storage';

/**
 * Strips undefined values to prevent Firestore serialization errors
 */
function sanitize<T extends Record<string, any>>(obj: T): T {
  const out: any = {};
  for (const [key, val] of Object.entries(obj)) {
    if (val !== undefined) {
      out[key] = val;
    }
  }
  return out;
}

/**
 * Loads the complete financial profile for an authenticated user from Firestore
 */
export async function loadUserProfileFromFirestore(uid: string): Promise<UserFinancialProfile | null> {
  const userRef = doc(db, 'users', uid);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    return null;
  }

  const userData = userSnap.data();

  // Load subcollections concurrently for optimal performance
  const [
    incomeSnap,
    commitmentsSnap,
    loansSnap,
    categoriesSnap,
    savingsSnap,
    transactionsSnap,
    dailyLogsSnap,
  ] = await Promise.all([
    getDocs(collection(db, 'users', uid, 'incomeSources')),
    getDocs(collection(db, 'users', uid, 'commitments')),
    getDocs(collection(db, 'users', uid, 'loans')),
    getDocs(collection(db, 'users', uid, 'categories')),
    getDocs(collection(db, 'users', uid, 'savingsAccounts')),
    getDocs(query(collection(db, 'users', uid, 'transactions'), orderBy('date', 'desc'), limit(150))),
    getDocs(query(collection(db, 'users', uid, 'dailyLogs'), limit(30))),
  ]);

  const incomeSources: IncomeSource[] = incomeSnap.docs.map((d) => d.data() as IncomeSource);
  const commitments: Commitment[] = commitmentsSnap.docs.map((d) => d.data() as Commitment);
  const loans: Loan[] = loansSnap.docs.map((d) => d.data() as Loan);
  const categories: SpendingCategory[] = categoriesSnap.docs.length > 0 
    ? (categoriesSnap.docs.map((d) => d.data() as SpendingCategory))
    : DEFAULT_CATEGORIES;
  const savingsBuckets: SavingsBucket[] = savingsSnap.docs.map((d) => d.data() as SavingsBucket);
  const transactions: Transaction[] = transactionsSnap.docs.map((d) => d.data() as Transaction);
  const dailyCheckIns: DailyCheckIn[] = dailyLogsSnap.docs.map((d) => d.data() as DailyCheckIn);

  const isCompleted = userData.onboardingCompleted ?? userData.hasCompletedOnboarding ?? false;

  return {
    uid: userData.uid || uid,
    name: userData.name || '',
    email: userData.email || '',
    hasCompletedOnboarding: isCompleted,
    onboardingCompleted: isCompleted,
    currency: userData.currency || 'AED',
    financialCycle: userData.financialCycle || { type: 'fixed_day', startDay: 26 },
    incomeSources,
    commitments,
    loans,
    categories,
    savingsStrategy: userData.savingsStrategy || 'none',
    savingsTargetAmount: userData.savingsTargetAmount || 0,
    savingsPercentage: userData.savingsPercentage || 10,
    savingsBuckets,
    transactions,
    dailyCheckIns,
    strictMode: userData.strictMode ?? false,
    darkMode: userData.darkMode ?? true,
    isDemoData: false,
    createdAt: userData.createdAt,
    updatedAt: userData.updatedAt,
  };
}

/**
 * Initializes a brand new real user profile in Firestore
 */
export async function initializeNewUserInFirestore(
  uid: string, 
  email: string, 
  displayName: string = ''
): Promise<UserFinancialProfile> {
  const userRef = doc(db, 'users', uid);
  const now = new Date().toISOString();

  const newProfile: UserFinancialProfile = {
    ...BLANK_PROFILE,
    name: displayName,
    email,
    hasCompletedOnboarding: false,
    isDemoData: false,
    createdAt: now,
    updatedAt: now,
  };

  const batch = writeBatch(db);

  // Set user root document - saving UID, name, email, createdAt, onboardingCompleted: false
  batch.set(userRef, sanitize({
    uid,
    name: displayName,
    email,
    createdAt: now,
    onboardingCompleted: false,
    hasCompletedOnboarding: false,
    currency: newProfile.currency,
    financialCycle: newProfile.financialCycle,
    strictMode: newProfile.strictMode,
    darkMode: newProfile.darkMode,
    savingsStrategy: newProfile.savingsStrategy,
    savingsTargetAmount: newProfile.savingsTargetAmount,
    savingsPercentage: newProfile.savingsPercentage,
    isDemoData: false,
    updatedAt: now,
  }));

  // Seed default categories for convenient onboarding customization
  for (const cat of DEFAULT_CATEGORIES) {
    const catRef = doc(db, 'users', uid, 'categories', cat.id);
    batch.set(catRef, sanitize({
      ...cat,
      createdAt: now,
      updatedAt: now,
    }));
  }

  await batch.commit();
  return newProfile;
}

/**
 * Saves onboarding completion data across Firestore collections
 */
export async function saveOnboardingToFirestore(
  uid: string, 
  completedProfile: UserFinancialProfile
): Promise<void> {
  const now = new Date().toISOString();
  const batch = writeBatch(db);

  // 1. Update root user doc
  const userRef = doc(db, 'users', uid);
  batch.set(userRef, sanitize({
    name: completedProfile.name || '',
    email: completedProfile.email || '',
    hasCompletedOnboarding: true,
    onboardingCompleted: true,
    currency: completedProfile.currency,
    financialCycle: completedProfile.financialCycle,
    strictMode: completedProfile.strictMode,
    darkMode: completedProfile.darkMode,
    savingsStrategy: completedProfile.savingsStrategy,
    savingsTargetAmount: completedProfile.savingsTargetAmount,
    savingsPercentage: completedProfile.savingsPercentage,
    isDemoData: false,
    updatedAt: now,
  }), { merge: true });

  // 2. Write income sources
  for (const inc of completedProfile.incomeSources) {
    const incRef = doc(db, 'users', uid, 'incomeSources', inc.id);
    batch.set(incRef, sanitize({ ...inc, updatedAt: now }));
  }

  // 3. Write commitments
  for (const com of completedProfile.commitments) {
    const comRef = doc(db, 'users', uid, 'commitments', com.id);
    batch.set(comRef, sanitize({ ...com, updatedAt: now }));
  }

  // 4. Write loans
  for (const loan of completedProfile.loans) {
    const loanRef = doc(db, 'users', uid, 'loans', loan.id);
    batch.set(loanRef, sanitize({ ...loan, updatedAt: now }));
  }

  // 5. Write categories
  for (const cat of completedProfile.categories) {
    const catRef = doc(db, 'users', uid, 'categories', cat.id);
    batch.set(catRef, sanitize({ ...cat, updatedAt: now }));
  }

  // 6. Write savings buckets
  for (const bucket of completedProfile.savingsBuckets) {
    const bucketRef = doc(db, 'users', uid, 'savingsAccounts', bucket.id);
    batch.set(bucketRef, sanitize({ ...bucket, updatedAt: now }));
  }

  await batch.commit();
}

/**
 * Updates root user profile preferences (currency, financialCycle, strictMode, darkMode, etc.)
 */
export async function updateUserPreferencesInFirestore(
  uid: string, 
  partial: Partial<UserFinancialProfile>
): Promise<void> {
  const userRef = doc(db, 'users', uid);
  const now = new Date().toISOString();
  const allowedUpdates: any = { updatedAt: now };

  if (partial.name !== undefined) allowedUpdates.name = partial.name;
  if (partial.currency !== undefined) allowedUpdates.currency = partial.currency;
  if (partial.financialCycle !== undefined) allowedUpdates.financialCycle = partial.financialCycle;
  if (partial.strictMode !== undefined) allowedUpdates.strictMode = partial.strictMode;
  if (partial.darkMode !== undefined) allowedUpdates.darkMode = partial.darkMode;
  if (partial.savingsStrategy !== undefined) allowedUpdates.savingsStrategy = partial.savingsStrategy;
  if (partial.savingsTargetAmount !== undefined) allowedUpdates.savingsTargetAmount = partial.savingsTargetAmount;
  if (partial.savingsPercentage !== undefined) allowedUpdates.savingsPercentage = partial.savingsPercentage;
  if (partial.hasCompletedOnboarding !== undefined) allowedUpdates.hasCompletedOnboarding = partial.hasCompletedOnboarding;

  await updateDoc(userRef, sanitize(allowedUpdates));
}

/**
 * Transaction operations
 */
export async function addTransactionToFirestore(
  uid: string, 
  tx: Transaction,
  options?: {
    settleCommitmentId?: string;
    updateLoanId?: string;
    loanNewBalance?: number;
    loanPaymentsRemaining?: number;
    updateBucketId?: string;
    bucketNewAmount?: number;
  }
): Promise<void> {
  const now = new Date().toISOString();
  const batch = writeBatch(db);

  // Add transaction document
  const txRef = doc(db, 'users', uid, 'transactions', tx.id);
  batch.set(txRef, sanitize({ ...tx, createdAt: now, updatedAt: now }));

  // Reconcile obligation if linked
  if (options?.settleCommitmentId) {
    const comRef = doc(db, 'users', uid, 'commitments', options.settleCommitmentId);
    batch.update(comRef, { paidThisCycle: true, updatedAt: now });
  }

  if (options?.updateLoanId && options.loanNewBalance !== undefined) {
    const loanRef = doc(db, 'users', uid, 'loans', options.updateLoanId);
    batch.update(loanRef, sanitize({
      outstandingBalance: options.loanNewBalance,
      paymentsRemaining: options.loanPaymentsRemaining ?? 0,
      isPaidThisCycle: true,
      updatedAt: now,
    }));
  }

  if (options?.updateBucketId && options.bucketNewAmount !== undefined) {
    const bucketRef = doc(db, 'users', uid, 'savingsAccounts', options.updateBucketId);
    batch.update(bucketRef, { currentAmount: options.bucketNewAmount, updatedAt: now });
  }

  await batch.commit();
}

export async function deleteTransactionFromFirestore(uid: string, txId: string): Promise<void> {
  const txRef = doc(db, 'users', uid, 'transactions', txId);
  await deleteDoc(txRef);
}

export async function updateTransactionInFirestore(uid: string, tx: Transaction): Promise<void> {
  const txRef = doc(db, 'users', uid, 'transactions', tx.id);
  await updateDoc(txRef, sanitize({ ...tx, updatedAt: new Date().toISOString() }));
}

/**
 * Category operations
 */
export async function saveCategoryToFirestore(uid: string, cat: SpendingCategory): Promise<void> {
  const catRef = doc(db, 'users', uid, 'categories', cat.id);
  await setDoc(catRef, sanitize({ ...cat, updatedAt: new Date().toISOString() }), { merge: true });
}

export async function deleteCategoryFromFirestore(uid: string, catId: string): Promise<void> {
  const catRef = doc(db, 'users', uid, 'categories', catId);
  await deleteDoc(catRef);
}

/**
 * Savings Bucket operations
 */
export async function saveSavingsBucketToFirestore(uid: string, bucket: SavingsBucket): Promise<void> {
  const bucketRef = doc(db, 'users', uid, 'savingsAccounts', bucket.id);
  await setDoc(bucketRef, sanitize({ ...bucket, updatedAt: new Date().toISOString() }), { merge: true });
}

export async function deleteSavingsBucketFromFirestore(uid: string, bucketId: string): Promise<void> {
  const bucketRef = doc(db, 'users', uid, 'savingsAccounts', bucketId);
  await deleteDoc(bucketRef);
}

/**
 * Loan operations
 */
export async function saveLoanToFirestore(uid: string, loan: Loan): Promise<void> {
  const loanRef = doc(db, 'users', uid, 'loans', loan.id);
  await setDoc(loanRef, sanitize({ ...loan, updatedAt: new Date().toISOString() }), { merge: true });
}

export async function deleteLoanFromFirestore(uid: string, loanId: string): Promise<void> {
  const loanRef = doc(db, 'users', uid, 'loans', loanId);
  await deleteDoc(loanRef);
}

/**
 * Commitment operations
 */
export async function saveCommitmentToFirestore(uid: string, commitment: Commitment): Promise<void> {
  const comRef = doc(db, 'users', uid, 'commitments', commitment.id);
  await setDoc(comRef, sanitize({ ...commitment, updatedAt: new Date().toISOString() }), { merge: true });
}

export async function deleteCommitmentFromFirestore(uid: string, commitmentId: string): Promise<void> {
  const comRef = doc(db, 'users', uid, 'commitments', commitmentId);
  await deleteDoc(comRef);
}

/**
 * Income operations
 */
export async function saveIncomeSourceToFirestore(uid: string, income: IncomeSource): Promise<void> {
  const incRef = doc(db, 'users', uid, 'incomeSources', income.id);
  await setDoc(incRef, sanitize({ ...income, updatedAt: new Date().toISOString() }), { merge: true });
}

export async function deleteIncomeSourceFromFirestore(uid: string, incomeId: string): Promise<void> {
  const incRef = doc(db, 'users', uid, 'incomeSources', incomeId);
  await deleteDoc(incRef);
}

/**
 * Daily check-in operations
 */
export async function saveDailyCheckInToFirestore(uid: string, checkIn: DailyCheckIn): Promise<void> {
  const logRef = doc(db, 'users', uid, 'dailyLogs', checkIn.date);
  await setDoc(logRef, sanitize({ ...checkIn, updatedAt: new Date().toISOString() }), { merge: true });
}
