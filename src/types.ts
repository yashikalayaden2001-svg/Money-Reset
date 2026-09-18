export type CurrencyCode = 'AED' | 'USD' | 'EUR' | 'GBP' | 'SAR' | 'QAR' | 'KWD' | 'BHD' | 'OMR' | 'INR' | 'CAD' | 'AUD';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  name: string;
}

export type IncomeFrequency = 'monthly' | 'weekly' | 'fortnightly' | 'quarterly' | 'annually' | 'one-time' | 'bi-weekly' | 'irregular';

export type IncomeType = 
  | 'Salary'
  | 'Second Salary'
  | 'Freelance Income'
  | 'Business Income'
  | 'Rental Income'
  | 'Commission'
  | 'Allowance'
  | 'Bonus'
  | 'Family Contribution'
  | 'Reimbursement'
  | 'Other';

export interface IncomeSource {
  id: string;
  name: string;
  amount: number;
  type: IncomeType;
  frequency: IncomeFrequency;
  expectedDayOfMonth?: number; // e.g. 26
  expectedDate?: string; // YYYY-MM-DD
  startDate?: string;
  endDate?: string;
  isRecurring: boolean;
  includeInBudget: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type CommitmentFrequency = 'monthly' | 'weekly' | 'fortnightly' | 'quarterly' | 'annually' | 'annual' | 'one-time';

export interface Commitment {
  id: string;
  name: string;
  amount: number;
  frequency: CommitmentFrequency;
  dueDayOfMonth: number; // 1-31
  dueDateDescription?: string; // e.g. "15th of every month"
  startDate?: string;
  endDate?: string; // e.g. Temporary laptop deduction
  isEssential: boolean;
  includeInAvailableSpend: boolean;
  category?: string;
  paidThisCycle?: boolean;
  active?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type LoanType = 
  | 'Personal Loan'
  | 'Car Loan'
  | 'Mortgage / Home Loan'
  | 'Mortgage'
  | 'Credit Card EMI'
  | 'Credit Card Instalment'
  | 'Buy Now Pay Later / BNPL'
  | 'BNPL'
  | 'Education Loan'
  | 'Salary Advance'
  | 'Family Loan'
  | 'Other';

export interface LoanContribution {
  id: string;
  contributorName: string; // e.g. Friend, Family, Employer
  amount: number;
  startDate?: string;
  endDate?: string;
  frequency: 'monthly' | 'one-time';
}

export interface Loan {
  id: string;
  name: string;
  loanName?: string;
  loanType: LoanType | string;
  customLoanType?: string;
  originalAmount: number;
  outstandingBalance: number;
  totalEmi: number; // total instalment amount
  emiAmount?: number;
  userEmi: number;  // user's share after contributions
  externalContribution?: number;
  interestRate?: number;
  startDate?: string;
  nextPaymentDate: string;
  paymentsRemaining: number;
  totalPayments: number;
  frequency?: string;
  active?: boolean;
  notes?: string;
  contributions?: LoanContribution[];
  isPaidThisCycle?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface SpendingCategory {
  id: string;
  name: string;
  iconName: string;
  icon?: string;
  monthlyBudget: number;
  color: string;
  accent?: string;
  type?: string;
  isDefault?: boolean;
  isHidden?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type SavingsStrategy = 'fixed' | 'percentage' | 'remainder' | 'none';

export interface SavingsBucket {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  iconName: string;
  color: string;
  targetDate?: string;
  monthlyContribution?: number;
  createdAt?: string;
  updatedAt?: string;
}

export type TransactionType = 
  | 'expense'
  | 'income'
  | 'transfer'
  | 'loan_payment'
  | 'commitment_payment'
  | 'savings_deposit'
  | 'savings_withdrawal'
  | 'refund'
  | 'reimbursement'
  | 'adjustment';

export type PaymentMethod = 'Card' | 'Cash' | 'Bank Transfer' | 'Apple Pay' | 'Other';

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  categoryId?: string;
  categoryName?: string;
  date: string; // YYYY-MM-DD
  time?: string; // HH:mm
  description: string;
  merchant?: string;
  paymentMethod?: PaymentMethod;
  notes?: string;
  relatedLoanId?: string;
  relatedSavingsBucketId?: string;
  linkedCommitmentId?: string;
  linkedLoanId?: string;
  linkedGoalId?: string;
  isDiscretionary?: boolean;
  isRecurring?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface FinancialCycleConfig {
  type: 'fixed_day' | 'last_day' | 'flexible';
  startDay: number; // e.g. 26 means 26th to 25th of next month
}

export interface FinancialSummary {
  totalIncome: number;
  mandatoryCommitments: number;
  loanObligations: number;
  plannedSavings: number;
  plannedFlexibleMoney: number;
  actualVariableSpending: number;
  availableToSpend: number;
  safeDailySpend: number;
  daysRemainingInCycle: number;
  cycleStartDate: string;
  cycleEndDate: string;
  nextIncomeDays: number;
  nextIncomeDate: string;
  nextPaymentAmount: number;
  nextPaymentName: string;
  nextPaymentDate: string;
  noSpendDaysCount: number;
  totalSaved: number;
  thisCycleSaved: number;
}

export interface DailyCheckIn {
  date: string; // YYYY-MM-DD
  mood: 'good' | 'normal' | 'stressed' | 'motivated';
  unnecessarySpend: boolean;
  unnecessaryAmount?: number;
  unnecessaryReason?: string;
}

export interface UserFinancialProfile {
  uid?: string;
  name?: string;
  email?: string;
  hasCompletedOnboarding: boolean;
  onboardingCompleted?: boolean;
  currency: CurrencyCode;
  financialCycle: FinancialCycleConfig;
  incomeSources: IncomeSource[];
  commitments: Commitment[];
  loans: Loan[];
  categories: SpendingCategory[];
  savingsStrategy: SavingsStrategy;
  savingsTargetAmount: number;
  savingsPercentage: number;
  savingsBuckets: SavingsBucket[];
  transactions: Transaction[];
  dailyCheckIns: DailyCheckIn[];
  strictMode: boolean;
  darkMode: boolean;
  isDemoData: boolean;
  createdAt?: string;
  updatedAt?: string;
}
