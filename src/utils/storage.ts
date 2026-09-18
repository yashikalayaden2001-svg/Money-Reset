import { UserFinancialProfile, SpendingCategory } from '../types';

const STORAGE_KEY = 'money_reset_user_profile_v1';

export const DEFAULT_CATEGORIES: SpendingCategory[] = [
  { id: 'cat-groceries', name: 'Groceries', iconName: 'ShoppingBag', monthlyBudget: 1200, color: '#10B981', isDefault: true },
  { id: 'cat-dining', name: 'Food & Dining', iconName: 'Utensils', monthlyBudget: 800, color: '#F59E0B', isDefault: true },
  { id: 'cat-coffee', name: 'Coffee & Snacks', iconName: 'Coffee', monthlyBudget: 250, color: '#8B5CF6', isDefault: true },
  { id: 'cat-transport', name: 'Transport & Fuel', iconName: 'Car', monthlyBudget: 600, color: '#3B82F6', isDefault: true },
  { id: 'cat-shopping', name: 'Shopping & Personal', iconName: 'Tag', monthlyBudget: 500, color: '#EC4899', isDefault: true },
  { id: 'cat-household', name: 'Household', iconName: 'Home', monthlyBudget: 300, color: '#6366F1', isDefault: true },
  { id: 'cat-entertainment', name: 'Entertainment', iconName: 'Film', monthlyBudget: 350, color: '#14B8A6', isDefault: true },
  { id: 'cat-health', name: 'Health & Medical', iconName: 'HeartPulse', monthlyBudget: 200, color: '#EF4444', isDefault: true },
];

export const BLANK_PROFILE: UserFinancialProfile = {
  hasCompletedOnboarding: false,
  currency: 'AED',
  financialCycle: {
    type: 'fixed_day',
    startDay: 26,
  },
  incomeSources: [],
  commitments: [],
  loans: [],
  categories: DEFAULT_CATEGORIES,
  savingsStrategy: 'none',
  savingsTargetAmount: 0,
  savingsPercentage: 10,
  savingsBuckets: [
    { id: 'bucket-emergency', name: 'Emergency Fund', targetAmount: 15000, currentAmount: 0, iconName: 'Shield', color: '#10B981' },
    { id: 'bucket-travel', name: 'Travel & Vacation', targetAmount: 5000, currentAmount: 0, iconName: 'Plane', color: '#3B82F6' },
  ],
  transactions: [],
  dailyCheckIns: [],
  strictMode: false,
  darkMode: true,
  isDemoData: false,
};

export const DEMO_PROFILE: UserFinancialProfile = {
  hasCompletedOnboarding: true,
  currency: 'AED',
  financialCycle: {
    type: 'fixed_day',
    startDay: 26,
  },
  incomeSources: [
    {
      id: 'inc-1',
      name: 'Primary Salary',
      amount: 14500,
      type: 'Salary',
      frequency: 'monthly',
      expectedDayOfMonth: 26,
      isRecurring: true,
      includeInBudget: true,
    },
    {
      id: 'inc-2',
      name: 'Freelance Design',
      amount: 1800,
      type: 'Freelance Income',
      frequency: 'irregular',
      isRecurring: false,
      includeInBudget: true,
    },
  ],
  commitments: [
    {
      id: 'com-1',
      name: 'Apartment Rent',
      amount: 4200,
      frequency: 'monthly',
      dueDayOfMonth: 1,
      isEssential: true,
      includeInAvailableSpend: true,
      paidThisCycle: false,
    },
    {
      id: 'com-2',
      name: 'DEWA & Utilities',
      amount: 650,
      frequency: 'monthly',
      dueDayOfMonth: 15,
      isEssential: true,
      includeInAvailableSpend: true,
      paidThisCycle: true,
    },
    {
      id: 'com-3',
      name: 'Home Fiber Internet',
      amount: 389,
      frequency: 'monthly',
      dueDayOfMonth: 10,
      isEssential: true,
      includeInAvailableSpend: true,
      paidThisCycle: true,
    },
    {
      id: 'com-4',
      name: 'Mobile Postpaid Plan',
      amount: 210,
      frequency: 'monthly',
      dueDayOfMonth: 22,
      isEssential: true,
      includeInAvailableSpend: true,
      paidThisCycle: false,
    },
  ],
  loans: [
    {
      id: 'loan-1',
      name: 'Car Loan',
      loanType: 'Car Loan',
      originalAmount: 65000,
      outstandingBalance: 31200,
      totalEmi: 1300,
      userEmi: 750,
      interestRate: 3.49,
      startDate: '2024-03-01',
      nextPaymentDate: '2026-09-22',
      paymentsRemaining: 24,
      totalPayments: 48,
      notes: 'Monthly contribution split with family co-driver',
      contributions: [
        {
          id: 'contrib-1',
          contributorName: 'Family Support',
          amount: 550,
          frequency: 'monthly',
        },
      ],
      isPaidThisCycle: false,
    },
  ],
  categories: DEFAULT_CATEGORIES,
  savingsStrategy: 'fixed',
  savingsTargetAmount: 2500,
  savingsPercentage: 15,
  savingsBuckets: [
    { id: 'bucket-emergency', name: 'Emergency Fund', targetAmount: 30000, currentAmount: 18400, iconName: 'Shield', color: '#10B981', monthlyContribution: 1500 },
    { id: 'bucket-travel', name: 'Annual Travel', targetAmount: 8000, currentAmount: 4200, iconName: 'Plane', color: '#3B82F6', monthlyContribution: 700 },
    { id: 'bucket-tech', name: 'Tech Upgrade Fund', targetAmount: 4000, currentAmount: 1600, iconName: 'Laptop', color: '#8B5CF6', monthlyContribution: 300 },
  ],
  transactions: [
    {
      id: 'tx-1',
      amount: 186,
      type: 'expense',
      categoryId: 'cat-groceries',
      categoryName: 'Groceries',
      date: new Date().toISOString().split('T')[0],
      time: '14:32',
      description: 'Weekly Organic Market',
      merchant: 'Spinneys',
      paymentMethod: 'Apple Pay',
      isDiscretionary: true,
    },
    {
      id: 'tx-2',
      amount: 42,
      type: 'expense',
      categoryId: 'cat-coffee',
      categoryName: 'Coffee & Snacks',
      date: new Date().toISOString().split('T')[0],
      time: '09:15',
      description: 'Morning flat white & croissant',
      merchant: '% Arabica',
      paymentMethod: 'Apple Pay',
      isDiscretionary: true,
    },
    {
      id: 'tx-3',
      amount: 145,
      type: 'expense',
      categoryId: 'cat-dining',
      categoryName: 'Food & Dining',
      date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
      time: '20:10',
      description: 'Dinner with colleagues',
      merchant: 'Reif Japanese Kushiyaki',
      paymentMethod: 'Card',
      isDiscretionary: true,
    },
    {
      id: 'tx-4',
      amount: 120,
      type: 'expense',
      categoryId: 'cat-transport',
      categoryName: 'Transport & Fuel',
      date: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0],
      time: '11:00',
      description: 'Special 95 Fuel Refill',
      merchant: 'ENOC Station',
      paymentMethod: 'Card',
      isDiscretionary: true,
    },
    {
      id: 'tx-5',
      amount: 650,
      type: 'expense',
      categoryId: 'cat-household',
      categoryName: 'Household',
      date: new Date(Date.now() - 86400000 * 3).toISOString().split('T')[0],
      time: '16:45',
      description: 'DEWA utility bill payment',
      merchant: 'Dubai Electricity & Water',
      paymentMethod: 'Bank Transfer',
      isDiscretionary: false,
    },
    {
      id: 'tx-6',
      amount: 1500,
      type: 'savings_deposit',
      relatedSavingsBucketId: 'bucket-emergency',
      date: new Date(Date.now() - 86400000 * 4).toISOString().split('T')[0],
      time: '10:00',
      description: 'Monthly emergency fund transfer',
      isDiscretionary: false,
    },
  ],
  dailyCheckIns: [
    {
      date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
      mood: 'good',
      unnecessarySpend: false,
    },
  ],
  strictMode: false,
  darkMode: true,
  isDemoData: true,
};

export function loadUserProfile(): UserFinancialProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return DEMO_PROFILE; // Start with demo data so user immediately sees rich, realistic UI
    }
    const parsed = JSON.parse(raw) as UserFinancialProfile;
    // Fallbacks for schema resilience
    return {
      ...BLANK_PROFILE,
      ...parsed,
      categories: parsed.categories && parsed.categories.length > 0 ? parsed.categories : DEFAULT_CATEGORIES,
      savingsBuckets: parsed.savingsBuckets && parsed.savingsBuckets.length > 0 ? parsed.savingsBuckets : BLANK_PROFILE.savingsBuckets,
    };
  } catch (e) {
    console.error('Failed to load user profile from storage:', e);
    return DEMO_PROFILE;
  }
}

export const loadFinancialProfile = loadUserProfile;

export function saveUserProfile(profile: UserFinancialProfile): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch (e) {
    console.error('Failed to save profile to localStorage:', e);
  }
}

export const saveFinancialProfile = saveUserProfile;

export function resetToDemoProfile(): UserFinancialProfile {
  saveUserProfile(DEMO_PROFILE);
  return DEMO_PROFILE;
}

export function getEmptyProfile(): UserFinancialProfile {
  return {
    ...BLANK_PROFILE,
    hasCompletedOnboarding: false,
    isDemoData: false,
  };
}

export function clearProfileToOnboarding(): UserFinancialProfile {
  const fresh = getEmptyProfile();
  saveUserProfile(fresh);
  return fresh;
}
