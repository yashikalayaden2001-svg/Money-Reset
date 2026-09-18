import React, { useState } from 'react';
import { 
  ArrowRight, 
  ArrowLeft, 
  Check, 
  Plus, 
  Trash2, 
  ShieldCheck, 
  Sparkles, 
  CheckCircle2, 
  Calendar,
  Clock,
  Wallet,
  CreditCard,
  Target,
  Edit2,
  Eye,
  EyeOff,
  X,
  PawPrint,
  BookOpen,
  Dumbbell,
  Baby,
  Plane,
  Wrench,
  GraduationCap,
  Gift,
  Heart,
  Music,
  Gamepad2,
  Briefcase,
  Camera,
  Shirt,
  Tag,
  ShoppingBag,
  Utensils,
  Coffee,
  Car,
  Home,
  Film,
  HeartPulse
} from 'lucide-react';
import { 
  UserFinancialProfile, 
  CurrencyCode, 
  IncomeSource, 
  IncomeFrequency,
  Commitment, 
  CommitmentFrequency,
  Loan, 
  SpendingCategory, 
  SavingsStrategy 
} from '../types';
import { SUPPORTED_CURRENCIES, formatCurrency, getCycleDates } from '../utils/calculations';
import { DEFAULT_CATEGORIES } from '../utils/storage';

const PRESET_CATEGORY_ICONS = [
  { name: 'Tag', label: 'General' },
  { name: 'PawPrint', label: 'Pets' },
  { name: 'BookOpen', label: 'Books' },
  { name: 'Dumbbell', label: 'Fitness' },
  { name: 'Baby', label: 'Kids' },
  { name: 'Plane', label: 'Travel' },
  { name: 'Wrench', label: 'Services' },
  { name: 'GraduationCap', label: 'Learning' },
  { name: 'Gift', label: 'Gifts' },
  { name: 'Heart', label: 'Wellness' },
  { name: 'Sparkles', label: 'Beauty' },
  { name: 'Music', label: 'Music' },
  { name: 'Gamepad2', label: 'Gaming' },
  { name: 'Briefcase', label: 'Work' },
  { name: 'Camera', label: 'Photos' },
  { name: 'Shirt', label: 'Clothing' },
];

const PRESET_ACCENT_COLORS = [
  '#10B981', // Emerald
  '#06B6D4', // Cyan
  '#3B82F6', // Blue
  '#6366F1', // Indigo
  '#8B5CF6', // Purple
  '#EC4899', // Pink
  '#F43F5E', // Rose
  '#F59E0B', // Amber
  '#14B8A6', // Teal
  '#64748B', // Slate
];

const CategoryIcon: React.FC<{ iconName?: string; className?: string }> = ({
  iconName,
  className = 'w-4 h-4',
}) => {
  switch (iconName) {
    case 'PawPrint': return <PawPrint className={className} />;
    case 'BookOpen': return <BookOpen className={className} />;
    case 'Dumbbell': return <Dumbbell className={className} />;
    case 'Baby': return <Baby className={className} />;
    case 'Plane': return <Plane className={className} />;
    case 'Wrench': return <Wrench className={className} />;
    case 'GraduationCap': return <GraduationCap className={className} />;
    case 'Gift': return <Gift className={className} />;
    case 'Heart': return <Heart className={className} />;
    case 'Sparkles': return <Sparkles className={className} />;
    case 'Music': return <Music className={className} />;
    case 'Gamepad2': return <Gamepad2 className={className} />;
    case 'Briefcase': return <Briefcase className={className} />;
    case 'Camera': return <Camera className={className} />;
    case 'Shirt': return <Shirt className={className} />;
    case 'ShoppingBag': return <ShoppingBag className={className} />;
    case 'Utensils': return <Utensils className={className} />;
    case 'Coffee': return <Coffee className={className} />;
    case 'Car': return <Car className={className} />;
    case 'Home': return <Home className={className} />;
    case 'Film': return <Film className={className} />;
    case 'HeartPulse': return <HeartPulse className={className} />;
    case 'Tag':
    default:
      return <Tag className={className} />;
  }
};

interface OnboardingFlowProps {
  onComplete: (profile: UserFinancialProfile) => void;
  onCancelOrDemo?: () => void;
  initialProfile?: UserFinancialProfile;
}

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({ 
  onComplete, 
  onCancelOrDemo, 
  initialProfile 
}) => {
  const [step, setStep] = useState<number>(1);

  // Step 2: Currency
  const [currency, setCurrency] = useState<CurrencyCode>(initialProfile?.currency || 'AED');

  // Step 3: Income (Starts blank for real user unless provided)
  const [incomeSources, setIncomeSources] = useState<IncomeSource[]>(
    initialProfile?.incomeSources || []
  );
  const [newIncomeName, setNewIncomeName] = useState('');
  const [newIncomeAmount, setNewIncomeAmount] = useState('');
  const [newIncomeFrequency, setNewIncomeFrequency] = useState<IncomeFrequency>('monthly');
  const [editingIncomeId, setEditingIncomeId] = useState<string | null>(null);
  const [incomeError, setIncomeError] = useState<string | null>(null);

  // Step 4: Cycle Day
  const [cycleStartDay, setCycleStartDay] = useState<number>(
    initialProfile?.financialCycle?.startDay || 26
  );

  // Step 5: Commitments (Starts blank for real user unless provided)
  const [commitments, setCommitments] = useState<Commitment[]>(
    initialProfile?.commitments || []
  );
  const [newComName, setNewComName] = useState('');
  const [newComAmount, setNewComAmount] = useState('');
  const [newComFrequency, setNewComFrequency] = useState<CommitmentFrequency>('monthly');
  const [newComDueDate, setNewComDueDate] = useState('');
  const [editingCommitmentId, setEditingCommitmentId] = useState<string | null>(null);
  const [commitmentError, setCommitmentError] = useState<string | null>(null);

  // Step 6: Loans & EMI
  const [hasLoans, setHasLoans] = useState<boolean | null>(
    initialProfile?.loans && initialProfile.loans.length > 0 ? true : null
  );
  const [loans, setLoans] = useState<Loan[]>(initialProfile?.loans || []);
  const [loanType, setLoanType] = useState<string>('');
  const [customLoanType, setCustomLoanType] = useState<string>('');
  const [loanName, setLoanName] = useState<string>('');
  const [loanEmi, setLoanEmi] = useState<string>('');
  const [loanBalance, setLoanBalance] = useState<string>('');
  const [loanContrib, setLoanContrib] = useState<string>('');
  const [loanFrequency, setLoanFrequency] = useState<string>('Monthly');
  const [loanNextPaymentDate, setLoanNextPaymentDate] = useState<string>('');
  const [loanPaymentsRemaining, setLoanPaymentsRemaining] = useState<string>('');
  const [editingLoanId, setEditingLoanId] = useState<string | null>(null);
  const [loanError, setLoanError] = useState<string | null>(null);

  // Step 7: Variable spending categories & custom categories
  const [categories, setCategories] = useState<SpendingCategory[]>(
    initialProfile?.categories && initialProfile.categories.length > 0
      ? initialProfile.categories
      : DEFAULT_CATEGORIES
  );
  const [showCustomCatModal, setShowCustomCatModal] = useState(false);
  const [editingCustomCatId, setEditingCustomCatId] = useState<string | null>(null);
  const [customCatName, setCustomCatName] = useState('');
  const [customCatBudget, setCustomCatBudget] = useState('');
  const [customCatIcon, setCustomCatIcon] = useState('Tag');
  const [customCatColor, setCustomCatColor] = useState('#10B981');
  const [customCatError, setCustomCatError] = useState<string | null>(null);
  const [showHiddenCategories, setShowHiddenCategories] = useState(false);

  // Commitment Handlers
  const handleAddOrUpdateCommitment = () => {
    const trimmedName = newComName.trim();
    const parsedAmount = parseFloat(newComAmount);

    if (!trimmedName) {
      setCommitmentError('Please enter a commitment name');
      return;
    }
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setCommitmentError('Please enter an amount greater than 0');
      return;
    }

    setCommitmentError(null);

    // Extract due day if numeric match
    let dueDay = 1;
    const dayMatch = newComDueDate.match(/\b([1-9]|[12][0-9]|3[01])\b/);
    if (dayMatch) {
      dueDay = parseInt(dayMatch[1], 10);
    }

    const now = new Date().toISOString();

    if (editingCommitmentId) {
      setCommitments((prev) =>
        prev.map((c) =>
          c.id === editingCommitmentId
            ? {
                ...c,
                name: trimmedName,
                amount: parsedAmount,
                frequency: newComFrequency,
                dueDateDescription: newComDueDate.trim() || undefined,
                dueDayOfMonth: dueDay,
                updatedAt: now,
              }
            : c
        )
      );
      setEditingCommitmentId(null);
    } else {
      const newCommitment: Commitment = {
        id: `com-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        name: trimmedName,
        amount: parsedAmount,
        frequency: newComFrequency,
        dueDateDescription: newComDueDate.trim() || undefined,
        dueDayOfMonth: dueDay,
        isEssential: true,
        includeInAvailableSpend: true,
        paidThisCycle: false,
        createdAt: now,
        updatedAt: now,
      };
      setCommitments((prev) => [...prev, newCommitment]);
    }

    setNewComName('');
    setNewComAmount('');
    setNewComFrequency('monthly');
    setNewComDueDate('');
  };

  const handleStartEditCommitment = (com: Commitment) => {
    setEditingCommitmentId(com.id);
    setNewComName(com.name);
    setNewComAmount(com.amount.toString());
    setNewComFrequency(com.frequency || 'monthly');
    setNewComDueDate(com.dueDateDescription || (com.dueDayOfMonth ? `Day ${com.dueDayOfMonth}` : ''));
    setCommitmentError(null);
  };

  const handleDeleteCommitment = (comId: string) => {
    setCommitments((prev) => prev.filter((c) => c.id !== comId));
    if (editingCommitmentId === comId) {
      setEditingCommitmentId(null);
      setNewComName('');
      setNewComAmount('');
      setNewComFrequency('monthly');
      setNewComDueDate('');
      setCommitmentError(null);
    }
  };

  // Custom Category Handlers
  const handleOpenAddCustomCategory = () => {
    setEditingCustomCatId(null);
    setCustomCatName('');
    setCustomCatBudget('');
    setCustomCatIcon('PawPrint');
    setCustomCatColor('#10B981');
    setCustomCatError(null);
    setShowCustomCatModal(true);
  };

  const handleOpenEditCustomCategory = (cat: SpendingCategory) => {
    setEditingCustomCatId(cat.id);
    setCustomCatName(cat.name);
    setCustomCatBudget(cat.monthlyBudget > 0 ? cat.monthlyBudget.toString() : '0');
    setCustomCatIcon(cat.iconName || cat.icon || 'Tag');
    setCustomCatColor(cat.color || cat.accent || '#10B981');
    setCustomCatError(null);
    setShowCustomCatModal(true);
  };

  const handleSaveCustomCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customCatName.trim();
    if (!trimmed) {
      setCustomCatError('Please enter a category name');
      return;
    }

    const parsedBudget = customCatBudget === '' ? 0 : parseFloat(customCatBudget);
    if (isNaN(parsedBudget) || parsedBudget < 0) {
      setCustomCatError('Please enter a valid monthly budget (0 or higher)');
      return;
    }

    const now = new Date().toISOString();

    if (editingCustomCatId) {
      setCategories((prev) =>
        prev.map((c) =>
          c.id === editingCustomCatId
            ? {
                ...c,
                name: trimmed,
                monthlyBudget: parsedBudget,
                iconName: customCatIcon,
                icon: customCatIcon,
                color: customCatColor,
                accent: customCatColor,
                updatedAt: now,
              }
            : c
        )
      );
    } else {
      const newCat: SpendingCategory = {
        id: `cat-custom-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        name: trimmed,
        monthlyBudget: parsedBudget,
        type: 'custom',
        isDefault: false,
        isHidden: false,
        iconName: customCatIcon,
        icon: customCatIcon,
        color: customCatColor,
        accent: customCatColor,
        createdAt: now,
        updatedAt: now,
      };
      setCategories((prev) => [...prev, newCat]);
    }

    setShowCustomCatModal(false);
    setEditingCustomCatId(null);
    setCustomCatName('');
    setCustomCatBudget('');
  };

  const handleDeleteCustomCategory = (catId: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== catId));
    if (editingCustomCatId === catId) {
      setShowCustomCatModal(false);
      setEditingCustomCatId(null);
    }
  };

  const handleToggleHideCategory = (catId: string, hide: boolean) => {
    const now = new Date().toISOString();
    setCategories((prev) =>
      prev.map((c) =>
        c.id === catId
          ? { ...c, isHidden: hide, updatedAt: now }
          : c
      )
    );
  };

  // Step 6: Loan Handlers
  const resetLoanForm = () => {
    setLoanType('');
    setCustomLoanType('');
    setLoanName('');
    setLoanEmi('');
    setLoanBalance('');
    setLoanContrib('');
    setLoanFrequency('Monthly');
    setLoanNextPaymentDate('');
    setLoanPaymentsRemaining('');
    setEditingLoanId(null);
    setLoanError(null);
  };

  const handleStartEditLoan = (item: Loan) => {
    setEditingLoanId(item.id);
    const standardTypes = [
      'Personal Loan',
      'Car Loan',
      'Mortgage / Home Loan',
      'Credit Card EMI',
      'Buy Now Pay Later / BNPL',
      'Education Loan',
      'Salary Advance',
      'Family Loan',
    ];
    if (standardTypes.includes(item.loanType)) {
      setLoanType(item.loanType);
      setCustomLoanType('');
    } else {
      setLoanType('Other');
      setCustomLoanType(item.customLoanType || item.loanType || '');
    }
    setLoanName(item.name || item.loanName || '');
    setLoanEmi((item.totalEmi || item.emiAmount || 0).toString());
    setLoanBalance(item.outstandingBalance > 0 ? item.outstandingBalance.toString() : '');
    const contrib = item.externalContribution ?? (item.contributions && item.contributions[0]?.amount) ?? 0;
    setLoanContrib(contrib > 0 ? contrib.toString() : '');
    setLoanFrequency(item.frequency || 'Monthly');
    setLoanNextPaymentDate(item.nextPaymentDate || '');
    setLoanPaymentsRemaining(item.paymentsRemaining ? item.paymentsRemaining.toString() : '');
    setLoanError(null);
  };

  const handleDeleteLoan = (loanId: string) => {
    setLoans((prev) => prev.filter((l) => l.id !== loanId));
    if (editingLoanId === loanId) {
      resetLoanForm();
    }
  };

  const handleAddOrUpdateLoan = () => {
    setLoanError(null);

    if (!loanType) {
      setLoanError('Please select a loan type');
      return;
    }

    if (loanType === 'Other' && !customLoanType.trim()) {
      setLoanError('Please specify the custom loan type');
      return;
    }

    const trimmedName = loanName.trim();
    if (!trimmedName) {
      setLoanError('Please enter a loan name (e.g. ADCB Car Loan)');
      return;
    }

    const parsedEmi = parseFloat(loanEmi);
    if (isNaN(parsedEmi) || parsedEmi <= 0) {
      setLoanError('Please enter a valid monthly EMI greater than 0');
      return;
    }

    const parsedContrib = loanContrib.trim() === '' ? 0 : parseFloat(loanContrib);
    if (isNaN(parsedContrib) || parsedContrib < 0) {
      setLoanError("Other person's contribution must be 0 or higher");
      return;
    }

    if (parsedContrib > parsedEmi) {
      setLoanError("Other person's contribution cannot exceed the total EMI");
      return;
    }

    const parsedBalance = loanBalance.trim() === '' ? 0 : parseFloat(loanBalance);
    if (!isNaN(parsedBalance) && parsedBalance < 0) {
      setLoanError('Outstanding balance cannot be negative');
      return;
    }

    const parsedRemaining = loanPaymentsRemaining.trim() === '' ? 0 : parseInt(loanPaymentsRemaining, 10);
    if (!isNaN(parsedRemaining) && parsedRemaining < 0) {
      setLoanError('Payments remaining cannot be negative');
      return;
    }

    const effectiveType = loanType === 'Other' ? (customLoanType.trim() || 'Other') : loanType;
    const now = new Date().toISOString();
    const userObligation = Math.max(0, parsedEmi - parsedContrib);

    const defaultNextDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const finalNextDate = loanNextPaymentDate.trim() || defaultNextDate;

    if (editingLoanId) {
      setLoans((prev) =>
        prev.map((l) => {
          if (l.id !== editingLoanId) return l;
          return {
            ...l,
            loanType: effectiveType,
            customLoanType: loanType === 'Other' ? customLoanType.trim() : undefined,
            loanName: trimmedName,
            name: trimmedName,
            emiAmount: parsedEmi,
            totalEmi: parsedEmi,
            userEmi: userObligation,
            outstandingBalance: parsedBalance > 0 ? parsedBalance : (l.outstandingBalance || (parsedRemaining > 0 ? parsedEmi * parsedRemaining : parsedEmi * 12)),
            originalAmount: parsedBalance > 0 ? parsedBalance : (l.originalAmount || (parsedRemaining > 0 ? parsedEmi * parsedRemaining : parsedEmi * 12)),
            externalContribution: parsedContrib > 0 ? parsedContrib : 0,
            frequency: loanFrequency,
            nextPaymentDate: finalNextDate,
            paymentsRemaining: parsedRemaining > 0 ? parsedRemaining : (l.paymentsRemaining || 12),
            totalPayments: parsedRemaining > 0 ? parsedRemaining : (l.totalPayments || 12),
            active: true,
            contributions: parsedContrib > 0 ? [
              {
                id: l.contributions?.[0]?.id || `contrib-${Date.now()}`,
                contributorName: 'External Contributor',
                amount: parsedContrib,
                frequency: 'monthly',
              }
            ] : [],
            updatedAt: now,
          };
        })
      );
      resetLoanForm();
    } else {
      const newLoanItem: Loan = {
        id: `loan-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        loanType: effectiveType,
        customLoanType: loanType === 'Other' ? customLoanType.trim() : undefined,
        loanName: trimmedName,
        name: trimmedName,
        emiAmount: parsedEmi,
        totalEmi: parsedEmi,
        userEmi: userObligation,
        outstandingBalance: parsedBalance > 0 ? parsedBalance : (parsedRemaining > 0 ? parsedEmi * parsedRemaining : parsedEmi * 12),
        originalAmount: parsedBalance > 0 ? parsedBalance : (parsedRemaining > 0 ? parsedEmi * parsedRemaining : parsedEmi * 12),
        externalContribution: parsedContrib > 0 ? parsedContrib : 0,
        frequency: loanFrequency,
        startDate: now.split('T')[0],
        nextPaymentDate: finalNextDate,
        paymentsRemaining: parsedRemaining > 0 ? parsedRemaining : 12,
        totalPayments: parsedRemaining > 0 ? parsedRemaining : 12,
        active: true,
        contributions: parsedContrib > 0 ? [
          {
            id: `contrib-${Date.now()}`,
            contributorName: 'External Contributor',
            amount: parsedContrib,
            frequency: 'monthly',
          }
        ] : [],
        createdAt: now,
        updatedAt: now,
      };
      setLoans((prev) => [...prev, newLoanItem]);
      resetLoanForm();
    }
  };

  // Step 8: Savings
  const [savingsStrategy, setSavingsStrategy] = useState<SavingsStrategy>(
    initialProfile?.savingsStrategy || 'none'
  );
  const [savingsTargetAmount, setSavingsTargetAmount] = useState<number>(
    initialProfile?.savingsTargetAmount || 0
  );
  const [savingsPercentage, setSavingsPercentage] = useState<number>(
    initialProfile?.savingsPercentage || 10
  );

  // Calculations for Final Screen: YOUR MONEY PLAN
  const totalIncome = incomeSources.reduce((sum, i) => sum + (i.amount || 0), 0);
  const totalCommitments = commitments.reduce((sum, c) => sum + (c.amount || 0), 0);
  const totalLoans = loans.reduce((sum, l) => sum + (l.userEmi || l.totalEmi || 0), 0);

  let plannedSavings = 0;
  if (savingsStrategy === 'fixed') plannedSavings = savingsTargetAmount;
  else if (savingsStrategy === 'percentage') plannedSavings = (totalIncome * savingsPercentage) / 100;

  const flexibleSpending = Math.max(0, totalIncome - totalCommitments - totalLoans - plannedSavings);
  const safeDaily = Math.max(0, Math.round(flexibleSpending / 30));

  const handleFinish = () => {
    const finalProfile: UserFinancialProfile = {
      hasCompletedOnboarding: true,
      currency,
      financialCycle: {
        type: 'fixed_day',
        startDay: cycleStartDay,
      },
      incomeSources,
      commitments,
      loans,
      categories,
      savingsStrategy,
      savingsTargetAmount,
      savingsPercentage,
      savingsBuckets: [
        {
          id: 'bucket-emergency',
          name: 'Emergency Fund',
          targetAmount: plannedSavings > 0 ? plannedSavings * 6 : 20000,
          currentAmount: 0,
          iconName: 'Shield',
          color: '#10B981',
          monthlyContribution: plannedSavings,
        },
      ],
      transactions: [],
      dailyCheckIns: [],
      strictMode: false,
      darkMode: true,
      isDemoData: false,
    };
    onComplete(finalProfile);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#090E17] text-slate-900 dark:text-white flex flex-col justify-between p-4 max-w-md mx-auto">
      {/* Top Bar: Progress Indicator */}
      <div className="pt-2 pb-4">
        <div className="flex items-center justify-between text-xs text-slate-400 font-semibold mb-2">
          <span>
            {step === 9 ? 'Final Review' : `Step ${step} of 8`}
          </span>
          {onCancelOrDemo && step === 1 && (
            <button
              onClick={onCancelOrDemo}
              className="text-emerald-500 font-bold hover:underline"
            >
              Explore with Demo Data
            </button>
          )}
        </div>
        <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-emerald-500 transition-all duration-300 rounded-full"
            style={{ width: `${(step / 9) * 100}%` }}
          />
        </div>
      </div>

      {/* Main Step Content */}
      <div className="flex-1 py-4">
        {/* ========================================================================= */}
        {/* STEP 1: WELCOME */}
        {/* ========================================================================= */}
        {step === 1 && (
          <div className="space-y-6 text-center my-auto pt-8 animate-in fade-in">
            <div className="w-16 h-16 rounded-3xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto shadow-sm border border-emerald-500/20">
              <img src="/pwa-192x192.png" alt="Money Reset" className="w-12 h-12 rounded-2xl" />
            </div>

            <div className="space-y-2">
              <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">
                Money Reset
              </h1>
              <p className="text-emerald-600 dark:text-emerald-400 font-bold text-sm">
                “Spend with control. Save with purpose.”
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto pt-2 leading-relaxed">
                Let’s understand your money and build a plan around your life. Answer a few simple questions to know exactly what you can safely spend every single day.
              </p>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* STEP 2: CURRENCY */}
        {/* ========================================================================= */}
        {step === 2 && (
          <div className="space-y-4 animate-in fade-in">
            <div>
              <span className="text-xs font-bold text-emerald-500 uppercase tracking-wider">
                Step 2 · Currency
              </span>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                Choose your currency
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Default is AED (UAE Dirham). Displayed as AED 4,000.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 max-h-[60vh] overflow-y-auto pr-1">
              {(Object.keys(SUPPORTED_CURRENCIES) as CurrencyCode[]).map((code) => {
                const item = SUPPORTED_CURRENCIES[code];
                const isSelected = currency === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setCurrency(code)}
                    className={`p-3 rounded-2xl border text-left transition-all ${
                      isSelected
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-900 dark:text-white shadow-sm ring-2 ring-emerald-500/20'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span className="text-base font-black block">{code}</span>
                    <span className="text-[11px] text-slate-400 truncate block mt-0.5">
                      {item.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* STEP 3: INCOME */}
        {/* ========================================================================= */}
        {step === 3 && (
          <div className="space-y-4 animate-in fade-in">
            <div>
              <span className="text-xs font-bold text-emerald-500 uppercase tracking-wider">
                Step 3 · Income
              </span>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                What money normally comes in?
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Salary, freelance, business, or allowances. Add all sources.
              </p>
            </div>

            {/* Income List (Newly added items shown above the form as compact summary cards) */}
            {incomeSources.length === 0 ? (
              <div className="p-3.5 rounded-2xl bg-white dark:bg-[#0F172A] border border-dashed border-slate-200 dark:border-slate-800 text-center py-4">
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  No income sources added yet. Add your salary or primary income below.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {incomeSources.map((item) => {
                  const isEditingThis = editingIncomeId === item.id;
                  const freqLabel = (() => {
                    switch (item.frequency) {
                      case 'weekly':
                        return '/ week';
                      case 'fortnightly':
                      case 'bi-weekly':
                        return '/ fortnight';
                      case 'quarterly':
                        return '/ quarter';
                      case 'annually':
                        return '/ year';
                      case 'one-time':
                        return '(one-time)';
                      case 'monthly':
                      default:
                        return '/ month';
                    }
                  })();

                  return (
                    <div
                      key={item.id}
                      className={`p-3.5 rounded-2xl bg-white dark:bg-[#0F172A] border transition shadow-sm flex items-center justify-between gap-3 ${
                        isEditingThis
                          ? 'border-emerald-500/60 ring-1 ring-emerald-500/30'
                          : 'border-slate-200/80 dark:border-slate-800'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <span className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white block truncate">
                          {item.name}
                        </span>
                        <span className="font-extrabold text-xs text-emerald-600 dark:text-emerald-400 mt-0.5 inline-block">
                          {formatCurrency(item.amount, currency)} {freqLabel}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingIncomeId(item.id);
                            setNewIncomeName(item.name);
                            setNewIncomeAmount(item.amount.toString());
                            setNewIncomeFrequency(item.frequency || 'monthly');
                            setIncomeError(null);
                          }}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition flex items-center gap-1 cursor-pointer ${
                            isEditingThis
                              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                              : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300'
                          }`}
                          aria-label={`Edit ${item.name}`}
                        >
                          <Edit2 className="w-3 h-3" />
                          <span>{isEditingThis ? 'Editing' : 'Edit'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIncomeSources(incomeSources.filter((i) => i.id !== item.id));
                            if (editingIncomeId === item.id) {
                              setEditingIncomeId(null);
                              setNewIncomeName('');
                              setNewIncomeAmount('');
                              setNewIncomeFrequency('monthly');
                              setIncomeError(null);
                            }
                          }}
                          className="px-2 py-1 rounded-lg text-red-500 hover:text-red-600 hover:bg-red-500/10 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-500/15 font-semibold text-xs transition flex items-center gap-1 cursor-pointer"
                          aria-label={`Delete ${item.name}`}
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Redesigned Compact Dark Card: Add another income source */}
            <div className="rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm space-y-3.5">
              <div>
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                  {editingIncomeId ? 'Edit income source' : 'Add another income source'}
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                  Optional — add salary, freelance, allowance, commission, or any other recurring income.
                </p>
              </div>

              {/* Row 1: Income Name */}
              <div className="space-y-1">
                <label
                  htmlFor="input-income-name"
                  className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block"
                >
                  Income Name
                </label>
                <input
                  id="input-income-name"
                  type="text"
                  placeholder="e.g. Freelance Income"
                  value={newIncomeName}
                  onChange={(e) => {
                    setNewIncomeName(e.target.value);
                    if (incomeError) setIncomeError(null);
                  }}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 transition font-medium"
                />
              </div>

              {/* Row 2: Amount & Frequency */}
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
                {/* Amount */}
                <div className="sm:col-span-3 space-y-1">
                  <label
                    htmlFor="input-income-amount"
                    className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block"
                  >
                    Amount
                  </label>
                  <input
                    id="input-income-amount"
                    type="number"
                    inputMode="decimal"
                    step="any"
                    min="0"
                    placeholder={`${currency} 0`}
                    value={newIncomeAmount}
                    onChange={(e) => {
                      setNewIncomeAmount(e.target.value);
                      if (incomeError) setIncomeError(null);
                    }}
                    className="w-full rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs sm:text-sm font-bold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 transition"
                  />
                </div>

                {/* Frequency */}
                <div className="sm:col-span-2 space-y-1">
                  <label
                    htmlFor="select-income-frequency"
                    className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block"
                  >
                    Frequency
                  </label>
                  <select
                    id="select-income-frequency"
                    value={newIncomeFrequency}
                    onChange={(e) => setNewIncomeFrequency(e.target.value as IncomeFrequency)}
                    className="w-full rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-white outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 transition font-medium cursor-pointer"
                  >
                    <option value="monthly" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Monthly</option>
                    <option value="weekly" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Weekly</option>
                    <option value="fortnightly" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Fortnightly</option>
                    <option value="quarterly" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Quarterly</option>
                    <option value="annually" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Annually</option>
                    <option value="one-time" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">One-Time</option>
                  </select>
                </div>
              </div>

              {/* Inline Validation Error */}
              {incomeError && (
                <p className="text-[11px] text-red-500 font-medium">
                  {incomeError}
                </p>
              )}

              {/* Bottom Clean Secondary Action Button */}
              <div className="pt-1 flex items-center gap-2">
                <button
                  id="btn-add-income-source"
                  type="button"
                  onClick={() => {
                    const trimmedName = newIncomeName.trim();
                    const parsedAmount = parseFloat(newIncomeAmount);

                    if (!trimmedName) {
                      setIncomeError('Please enter an income name');
                      return;
                    }
                    if (isNaN(parsedAmount) || parsedAmount <= 0) {
                      setIncomeError('Please enter an amount greater than 0');
                      return;
                    }

                    setIncomeError(null);

                    if (editingIncomeId) {
                      setIncomeSources(
                        incomeSources.map((item) =>
                          item.id === editingIncomeId
                            ? {
                                ...item,
                                name: trimmedName,
                                amount: parsedAmount,
                                frequency: newIncomeFrequency,
                                isRecurring: newIncomeFrequency !== 'one-time',
                              }
                            : item
                        )
                      );
                      setEditingIncomeId(null);
                    } else {
                      setIncomeSources([
                        ...incomeSources,
                        {
                          id: `inc-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
                          name: trimmedName,
                          amount: parsedAmount,
                          type: trimmedName.toLowerCase().includes('salary') ? 'Salary' : 'Other',
                          frequency: newIncomeFrequency,
                          isRecurring: newIncomeFrequency !== 'one-time',
                          includeInBudget: true,
                          expectedDayOfMonth: 26,
                        },
                      ]);
                    }

                    setNewIncomeName('');
                    setNewIncomeAmount('');
                    setNewIncomeFrequency('monthly');
                  }}
                  className="w-full sm:w-auto px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white dark:text-slate-100 font-semibold text-xs border border-slate-700/40 shadow-sm active:scale-95 transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-slate-400" />
                  <span>{editingIncomeId ? 'Save Changes' : '+ Add Income Source'}</span>
                </button>

                {editingIncomeId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingIncomeId(null);
                      setNewIncomeName('');
                      setNewIncomeAmount('');
                      setNewIncomeFrequency('monthly');
                      setIncomeError(null);
                    }}
                    className="px-3 py-2 rounded-xl bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs font-semibold transition cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* STEP 4: FINANCIAL CYCLE */}
        {/* ========================================================================= */}
        {step === 4 && (
          <div className="space-y-4 animate-in fade-in">
            <div>
              <span className="text-xs font-bold text-emerald-500 uppercase tracking-wider">
                Step 4 · Financial Cycle
              </span>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                When does your main salary arrive?
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Your financial cycle aligns your daily spending allowances.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[1, 5, 10, 15, 20, 25, 26, 28, 30].map((day) => {
                const isSelected = cycleStartDay === day;
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setCycleStartDay(day)}
                    className={`p-3 rounded-2xl border text-center transition-all ${
                      isSelected
                        ? 'bg-emerald-600 text-white border-emerald-600 font-bold shadow-md'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span className="text-lg font-black block">{day}th</span>
                    <span className="text-[10px] opacity-80 block">of month</span>
                  </button>
                );
              })}
            </div>

            {/* Cycle Preview Explanation */}
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-500/20 text-xs text-emerald-800 dark:text-emerald-300">
              <span className="font-bold block mb-1">Your Cycle Preview:</span>
              <p>
                From the <strong>{cycleStartDay}th</strong> of this month to the{' '}
                <strong>{cycleStartDay === 1 ? 'last day' : `${cycleStartDay - 1}th`}</strong> of next month.
              </p>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* STEP 5: FIXED COMMITMENTS */}
        {/* ========================================================================= */}
        {step === 5 && (
          <div className="space-y-4 animate-in fade-in">
            <div>
              <span className="text-xs font-bold text-emerald-500 uppercase tracking-wider">
                Step 5 · Commitments
              </span>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                What must you pay regularly?
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Rent, DEWA, Wi-Fi, school fees, insurance.
              </p>
            </div>

            {/* Commitments Summary Cards (Shown above form) */}
            {commitments.length === 0 ? (
              <div className="p-3.5 rounded-2xl bg-white dark:bg-[#0F172A] border border-dashed border-slate-200 dark:border-slate-800 text-center py-4">
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  No commitments added yet. Add rent, insurance, bills, or tap Next if none.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {commitments.map((item) => {
                  const isEditingThis = editingCommitmentId === item.id;
                  const freqLabel = (() => {
                    switch (item.frequency) {
                      case 'weekly': return '/ week';
                      case 'fortnightly': return '/ fortnight';
                      case 'quarterly': return '/ quarter';
                      case 'annually':
                      case 'annual': return '/ year';
                      case 'one-time': return '(one-time)';
                      case 'monthly':
                      default: return '/ month';
                    }
                  })();

                  return (
                    <div
                      key={item.id}
                      className={`p-3.5 rounded-2xl bg-white dark:bg-[#0F172A] border transition shadow-sm flex items-center justify-between gap-3 ${
                        isEditingThis
                          ? 'border-amber-500/60 ring-1 ring-amber-500/30'
                          : 'border-slate-200/80 dark:border-slate-800'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <span className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white block truncate">
                          {item.name}
                        </span>
                        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                          <span className="font-extrabold text-xs text-amber-600 dark:text-amber-400">
                            {formatCurrency(item.amount, currency)} {freqLabel}
                          </span>
                          {item.dueDateDescription ? (
                            <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              · {item.dueDateDescription}
                            </span>
                          ) : item.dueDayOfMonth ? (
                            <span className="text-[11px] text-slate-500 dark:text-slate-400">
                              · Due on the {item.dueDayOfMonth}th
                            </span>
                          ) : null}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleStartEditCommitment(item)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition flex items-center gap-1 cursor-pointer ${
                            isEditingThis
                              ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                              : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300'
                          }`}
                          aria-label={`Edit ${item.name}`}
                        >
                          <Edit2 className="w-3 h-3" />
                          <span>{isEditingThis ? 'Editing' : 'Edit'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCommitment(item.id)}
                          className="px-2 py-1 rounded-lg text-red-500 hover:text-red-600 hover:bg-red-500/10 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-500/15 font-semibold text-xs transition flex items-center gap-1 cursor-pointer"
                          aria-label={`Delete ${item.name}`}
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Redesigned Compact Dark Card: Add another commitment */}
            <div className="rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm space-y-3.5">
              <div>
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                  Add another commitment
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                  Optional — add rent, insurance, subscriptions, family support, bills, or any other recurring obligation.
                </p>
              </div>

              {/* Row 1: Commitment Name */}
              <div className="space-y-1">
                <label
                  htmlFor="input-commitment-name"
                  className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block"
                >
                  Commitment Name
                </label>
                <input
                  id="input-commitment-name"
                  type="text"
                  placeholder="e.g. Health Insurance"
                  value={newComName}
                  onChange={(e) => {
                    setNewComName(e.target.value);
                    if (commitmentError) setCommitmentError(null);
                  }}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 transition font-medium"
                />
              </div>

              {/* Row 2: Amount & Frequency */}
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
                {/* Amount */}
                <div className="sm:col-span-3 space-y-1">
                  <label
                    htmlFor="input-commitment-amount"
                    className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block"
                  >
                    Amount
                  </label>
                  <input
                    id="input-commitment-amount"
                    type="number"
                    inputMode="decimal"
                    step="any"
                    min="0"
                    placeholder={`${currency} 0`}
                    value={newComAmount}
                    onChange={(e) => {
                      setNewComAmount(e.target.value);
                      if (commitmentError) setCommitmentError(null);
                    }}
                    className="w-full rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs sm:text-sm font-bold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 transition"
                  />
                </div>

                {/* Frequency */}
                <div className="sm:col-span-2 space-y-1">
                  <label
                    htmlFor="select-commitment-frequency"
                    className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block"
                  >
                    Frequency
                  </label>
                  <select
                    id="select-commitment-frequency"
                    value={newComFrequency}
                    onChange={(e) => setNewComFrequency(e.target.value as CommitmentFrequency)}
                    className="w-full rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-white outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 transition font-medium cursor-pointer"
                  >
                    <option value="monthly" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Monthly</option>
                    <option value="weekly" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Weekly</option>
                    <option value="fortnightly" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Fortnightly</option>
                    <option value="quarterly" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Quarterly</option>
                    <option value="annually" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Annually</option>
                    <option value="one-time" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">One-Time</option>
                  </select>
                </div>
              </div>

              {/* Row 3: Optional Due Date */}
              <div className="space-y-1">
                <label
                  htmlFor="input-commitment-due-date"
                  className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block"
                >
                  Due Date (Optional)
                </label>
                <input
                  id="input-commitment-due-date"
                  type="text"
                  placeholder="e.g. 15th of every month"
                  value={newComDueDate}
                  onChange={(e) => setNewComDueDate(e.target.value)}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 transition font-medium"
                />
              </div>

              {/* Inline Validation Error */}
              {commitmentError && (
                <p className="text-[11px] text-red-500 font-medium">
                  {commitmentError}
                </p>
              )}

              {/* Bottom Clean Secondary-Action Button */}
              <div className="pt-1 flex items-center gap-2">
                <button
                  id="btn-add-commitment"
                  type="button"
                  onClick={handleAddOrUpdateCommitment}
                  className="w-full sm:w-auto px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white dark:text-slate-100 font-semibold text-xs border border-slate-700/40 shadow-sm active:scale-95 transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-slate-400" />
                  <span>{editingCommitmentId ? 'Save Changes' : '+ Add Commitment'}</span>
                </button>

                {editingCommitmentId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCommitmentId(null);
                      setNewComName('');
                      setNewComAmount('');
                      setNewComFrequency('monthly');
                      setNewComDueDate('');
                      setCommitmentError(null);
                    }}
                    className="px-3 py-2 rounded-xl bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs font-semibold transition cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* STEP 6: LOANS & EMI */}
        {/* ========================================================================= */}
        {step === 6 && (
          <div className="space-y-4 animate-in fade-in">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-xs font-bold text-emerald-500 uppercase tracking-wider">
                  Step 6 · Loans & EMI
                </span>
                <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                  Do you currently have any loans or instalments?
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Car loan, personal loan, BNPL, credit card EMI, or salary advance.
                </p>
              </div>
              {hasLoans === true && (
                <button
                  type="button"
                  onClick={() => {
                    setHasLoans(false);
                    setLoans([]);
                    resetLoanForm();
                    setStep(7);
                  }}
                  className="text-[11px] text-slate-400 hover:text-slate-300 underline font-medium shrink-0 pt-1 cursor-pointer"
                >
                  I have no loans
                </button>
              )}
            </div>

            {hasLoans === null && (
              <div className="grid grid-cols-2 gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setHasLoans(true)}
                  className="py-6 rounded-3xl bg-white dark:bg-slate-900 border-2 border-emerald-500/40 hover:border-emerald-500 p-4 text-center font-extrabold text-base shadow-sm cursor-pointer"
                >
                  Yes, I have loans
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setHasLoans(false);
                    setLoans([]);
                    setStep(7); // Skip directly to step 7
                  }}
                  className="py-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 text-center font-bold text-base text-slate-600 dark:text-slate-400 cursor-pointer"
                >
                  No, zero loans
                </button>
              </div>
            )}

            {hasLoans === true && (
              <div className="space-y-4">
                {/* Added Loan Display (Above Form) */}
                {loans.length > 0 && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between px-1">
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        Active Liabilities ({loans.length})
                      </span>
                      <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                        Your Obligation: {formatCurrency(loans.reduce((sum, l) => sum + (l.userEmi ?? l.totalEmi ?? 0), 0), currency)}/mo
                      </span>
                    </div>

                    <div className="space-y-3">
                      {loans.map((item) => {
                        const isEditingThis = editingLoanId === item.id;
                        const contribAmount = item.externalContribution ?? (item.contributions && item.contributions[0]?.amount) ?? 0;
                        const displayEmi = item.totalEmi || item.emiAmount || 0;
                        const userShare = item.userEmi ?? Math.max(0, displayEmi - contribAmount);
                        const freqLabel = item.frequency ? item.frequency.toLowerCase() : 'month';

                        return (
                          <div
                            key={item.id}
                            className={`p-4 rounded-2xl bg-white dark:bg-[#0F172A] border transition shadow-sm ${
                              isEditingThis
                                ? 'border-amber-500/60 ring-1 ring-amber-500/30'
                                : 'border-slate-200/80 dark:border-slate-800'
                            }`}
                          >
                            {/* Card Header with Loan Type Badge & Actions */}
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0 flex-1">
                                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/20">
                                  {item.loanType}
                                </span>
                                <h4 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white mt-1.5 truncate">
                                  {item.name || item.loanName}
                                </h4>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handleStartEditLoan(item)}
                                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition flex items-center gap-1 cursor-pointer ${
                                    isEditingThis
                                      ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                                      : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300'
                                  }`}
                                  aria-label={`Edit ${item.name}`}
                                >
                                  <Edit2 className="w-3 h-3" />
                                  <span>{isEditingThis ? 'Editing' : 'Edit'}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteLoan(item.id)}
                                  className="px-2 py-1 rounded-lg text-red-500 hover:text-red-600 hover:bg-red-500/10 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-500/15 font-semibold text-xs transition flex items-center gap-1 cursor-pointer"
                                  aria-label={`Delete ${item.name}`}
                                >
                                  <Trash2 className="w-3 h-3" />
                                  <span>Delete</span>
                                </button>
                              </div>
                            </div>

                            {/* Summary Metrics Grid */}
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                              <div>
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                                  EMI
                                </span>
                                <span className="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-white">
                                  {formatCurrency(displayEmi, currency)}{' '}
                                  <span className="text-[10px] font-normal text-slate-400">/ {freqLabel}</span>
                                </span>
                              </div>

                              <div>
                                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block">
                                  Your Share
                                </span>
                                <span className="font-black text-xs sm:text-sm text-emerald-600 dark:text-emerald-400">
                                  {formatCurrency(userShare, currency)}
                                </span>
                              </div>

                              {contribAmount > 0 && (
                                <div>
                                  <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider block">
                                    External Contribution
                                  </span>
                                  <span className="font-extrabold text-xs sm:text-sm text-amber-600 dark:text-amber-400">
                                    {formatCurrency(contribAmount, currency)}
                                  </span>
                                </div>
                              )}
                            </div>

                            {/* Optional Details (Payments remaining, next date, balance) */}
                            {(Boolean(item.paymentsRemaining) || Boolean(item.nextPaymentDate) || Boolean(item.outstandingBalance > 0)) && (
                              <div className="flex items-center gap-3 mt-2.5 pt-2 border-t border-slate-100/60 dark:border-slate-800/60 text-[11px] text-slate-500 dark:text-slate-400 flex-wrap">
                                {item.paymentsRemaining ? (
                                  <span className="inline-flex items-center gap-1 font-medium">
                                    <Clock className="w-3 h-3 text-slate-400" />
                                    {item.paymentsRemaining} payments remaining
                                  </span>
                                ) : null}
                                {item.nextPaymentDate ? (
                                  <span className="inline-flex items-center gap-1 font-medium">
                                    <Calendar className="w-3 h-3 text-slate-400" />
                                    Next: {new Date(item.nextPaymentDate).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                                  </span>
                                ) : null}
                                {item.outstandingBalance > 0 ? (
                                  <span className="inline-flex items-center gap-1 font-medium">
                                    Balance: {formatCurrency(item.outstandingBalance, currency)}
                                  </span>
                                ) : null}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Compact Dark Card: Add a Loan or EMI Form */}
                <div className="rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-3.5">
                  <div>
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                      {editingLoanId ? 'Edit Loan or EMI' : 'Add a loan or EMI'}
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                      Optional — add any active loan, instalment or repayment commitment.
                    </p>
                  </div>

                  <div className="space-y-3 pt-1">
                    {/* Field 1: Loan Type Dropdown */}
                    <div className="space-y-1">
                      <label
                        htmlFor="select-loan-type"
                        className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block"
                      >
                        Loan Type
                      </label>
                      <select
                        id="select-loan-type"
                        value={loanType}
                        onChange={(e) => {
                          setLoanType(e.target.value);
                          if (loanError) setLoanError(null);
                        }}
                        className="w-full rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 px-3 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-white outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 transition font-medium cursor-pointer"
                      >
                        <option value="" disabled className="bg-white dark:bg-slate-900 text-slate-400">
                          Select loan type
                        </option>
                        <option value="Personal Loan" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Personal Loan</option>
                        <option value="Car Loan" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Car Loan</option>
                        <option value="Mortgage / Home Loan" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Mortgage / Home Loan</option>
                        <option value="Credit Card EMI" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Credit Card EMI</option>
                        <option value="Buy Now Pay Later / BNPL" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Buy Now Pay Later / BNPL</option>
                        <option value="Education Loan" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Education Loan</option>
                        <option value="Salary Advance" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Salary Advance</option>
                        <option value="Family Loan" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Family Loan</option>
                        <option value="Other" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Other</option>
                      </select>
                    </div>

                    {/* Conditional: Custom Type if "Other" is selected */}
                    {loanType === 'Other' && (
                      <div className="space-y-1 animate-in fade-in">
                        <label
                          htmlFor="input-custom-loan-type"
                          className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block"
                        >
                          Custom Loan Type
                        </label>
                        <input
                          id="input-custom-loan-type"
                          type="text"
                          placeholder="e.g. Peer-to-peer loan"
                          value={customLoanType}
                          onChange={(e) => {
                            setCustomLoanType(e.target.value);
                            if (loanError) setLoanError(null);
                          }}
                          className="w-full rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 transition font-medium"
                        />
                      </div>
                    )}

                    {/* Field 2: Loan Name */}
                    <div className="space-y-1">
                      <label
                        htmlFor="input-loan-name"
                        className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block"
                      >
                        Loan Name
                      </label>
                      <input
                        id="input-loan-name"
                        type="text"
                        placeholder="e.g. ADCB Car Loan"
                        value={loanName}
                        onChange={(e) => {
                          setLoanName(e.target.value);
                          if (loanError) setLoanError(null);
                        }}
                        className="w-full rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 transition font-medium"
                      />
                    </div>

                    {/* Field 3 & Field 5: Monthly EMI and Other Person's Contribution */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label
                          htmlFor="input-monthly-emi"
                          className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block"
                        >
                          Monthly EMI
                        </label>
                        <input
                          id="input-monthly-emi"
                          type="number"
                          inputMode="decimal"
                          step="any"
                          min="0"
                          placeholder={`${currency} 0`}
                          value={loanEmi}
                          onChange={(e) => {
                            setLoanEmi(e.target.value);
                            if (loanError) setLoanError(null);
                          }}
                          className="w-full rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs sm:text-sm font-bold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 transition"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <label
                            htmlFor="input-loan-contrib"
                            className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block truncate"
                          >
                            Other Person’s Contribution
                          </label>
                          <span className="text-[10px] text-slate-400 font-medium">Optional</span>
                        </div>
                        <input
                          id="input-loan-contrib"
                          type="number"
                          inputMode="decimal"
                          step="any"
                          min="0"
                          placeholder={`${currency} 0`}
                          value={loanContrib}
                          onChange={(e) => {
                            setLoanContrib(e.target.value);
                            if (loanError) setLoanError(null);
                          }}
                          className="w-full rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs sm:text-sm font-bold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 transition"
                        />
                        <p className="text-[10px] text-slate-400 leading-tight">
                          Use this if someone else contributes toward the instalment.
                        </p>
                      </div>
                    </div>

                    {/* Live Obligation Preview Pill */}
                    {parseFloat(loanEmi) > 0 && (
                      <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between gap-2 text-xs">
                        <span className="text-emerald-700 dark:text-emerald-300 font-medium text-[11px]">
                          {parseFloat(loanContrib) > 0 ? (
                            <>
                              Total EMI {formatCurrency(parseFloat(loanEmi), currency)} − Contributor {formatCurrency(parseFloat(loanContrib), currency)}
                            </>
                          ) : (
                            'Your Net Monthly Obligation:'
                          )}
                        </span>
                        <span className="font-extrabold text-emerald-600 dark:text-emerald-400 text-xs sm:text-sm shrink-0">
                          Your Obligation: {formatCurrency(Math.max(0, parseFloat(loanEmi) - (parseFloat(loanContrib) || 0)), currency)}
                        </span>
                      </div>
                    )}

                    {/* Field 4 & Field 6: Outstanding Balance & Frequency */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <label
                            htmlFor="input-loan-balance"
                            className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block"
                          >
                            Outstanding Balance
                          </label>
                          <span className="text-[10px] text-slate-400 font-medium">Optional</span>
                        </div>
                        <input
                          id="input-loan-balance"
                          type="number"
                          inputMode="decimal"
                          step="any"
                          min="0"
                          placeholder={`${currency} 0`}
                          value={loanBalance}
                          onChange={(e) => {
                            setLoanBalance(e.target.value);
                            if (loanError) setLoanError(null);
                          }}
                          className="w-full rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 transition font-medium"
                        />
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor="select-loan-frequency"
                          className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block"
                        >
                          Frequency
                        </label>
                        <select
                          id="select-loan-frequency"
                          value={loanFrequency}
                          onChange={(e) => setLoanFrequency(e.target.value)}
                          className="w-full rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-white outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 transition font-medium cursor-pointer"
                        >
                          <option value="Weekly" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Weekly</option>
                          <option value="Fortnightly" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Fortnightly</option>
                          <option value="Monthly" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Monthly</option>
                          <option value="Quarterly" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Quarterly</option>
                          <option value="Custom" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Custom</option>
                        </select>
                      </div>
                    </div>

                    {/* Field 7 & Field 8: Next Payment Date & Payments Remaining */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <label
                            htmlFor="input-next-payment-date"
                            className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block"
                          >
                            Next Payment Date
                          </label>
                          <span className="text-[10px] text-slate-400 font-medium">Optional</span>
                        </div>
                        <input
                          id="input-next-payment-date"
                          type="date"
                          value={loanNextPaymentDate}
                          onChange={(e) => setLoanNextPaymentDate(e.target.value)}
                          className="w-full rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-white outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 transition font-medium cursor-pointer"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <label
                            htmlFor="input-payments-remaining"
                            className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block"
                          >
                            Payments Remaining
                          </label>
                          <span className="text-[10px] text-slate-400 font-medium">Optional</span>
                        </div>
                        <input
                          id="input-payments-remaining"
                          type="number"
                          inputMode="numeric"
                          min="1"
                          placeholder="e.g. 12"
                          value={loanPaymentsRemaining}
                          onChange={(e) => setLoanPaymentsRemaining(e.target.value)}
                          className="w-full rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 transition font-medium"
                        />
                      </div>
                    </div>

                    {/* Inline Validation Error */}
                    {loanError && (
                      <p className="text-[11px] text-red-500 font-semibold pt-1">
                        {loanError}
                      </p>
                    )}

                    {/* Form Action Buttons */}
                    <div className="pt-1 flex items-center gap-2">
                      <button
                        id="btn-add-loan"
                        type="button"
                        onClick={handleAddOrUpdateLoan}
                        className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white dark:text-slate-100 font-semibold text-xs border border-slate-700/40 shadow-sm active:scale-95 transition flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5 text-slate-400" />
                        <span>{editingLoanId ? 'Save Changes' : '+ Add Loan'}</span>
                      </button>

                      {editingLoanId && (
                        <button
                          type="button"
                          onClick={resetLoanForm}
                          className="px-3 py-2 rounded-xl bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs font-semibold transition cursor-pointer"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* STEP 7: VARIABLE SPENDING CATEGORIES & CUSTOM CATEGORIES */}
        {/* ========================================================================= */}
        {step === 7 && (
          <div className="space-y-4 animate-in fade-in">
            <div>
              <span className="text-xs font-bold text-emerald-500 uppercase tracking-wider">
                Step 7 · Flexible Spending
              </span>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                Category Budgets
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Adjust baseline monthly targets or add custom categories for everyday expenses.
              </p>
            </div>

            {/* Natural page scrolling list of active categories */}
            <div className="space-y-2">
              {categories
                .filter((cat) => !cat.isHidden)
                .map((cat) => {
                  const isCustom = !cat.isDefault;
                  return (
                    <div
                      key={cat.id}
                      className="p-3 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2 shadow-sm transition"
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <span
                          className="w-3 h-3 rounded-full shrink-0 flex items-center justify-center text-[10px]"
                          style={{ backgroundColor: cat.color || cat.accent || '#10B981' }}
                        />
                        <div className="min-w-0 flex-1">
                          <span className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white block truncate">
                            {cat.name}
                          </span>
                          {isCustom && (
                            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold block">
                              Custom
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-900 px-2 py-1 rounded-xl border border-slate-200 dark:border-slate-800">
                          <span className="text-xs font-semibold text-slate-400">{currency}</span>
                          <input
                            type="number"
                            inputMode="decimal"
                            step="any"
                            min="0"
                            value={cat.monthlyBudget === 0 ? '' : cat.monthlyBudget}
                            placeholder="0"
                            onChange={(e) => {
                              const val = parseFloat(e.target.value) || 0;
                              setCategories((prev) =>
                                prev.map((c) => (c.id === cat.id ? { ...c, monthlyBudget: val } : c))
                              );
                            }}
                            className="w-16 sm:w-20 text-right font-bold text-xs text-slate-900 dark:text-white outline-none bg-transparent"
                            aria-label={`${cat.name} budget amount`}
                          />
                        </div>

                        {/* Action buttons */}
                        {isCustom ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleOpenEditCustomCategory(cat)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                              title="Edit custom category"
                              aria-label={`Edit ${cat.name}`}
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCustomCategory(cat.id)}
                              className="p-1.5 rounded-lg text-red-400 hover:text-red-600 hover:bg-red-500/10 transition cursor-pointer"
                              title="Delete custom category"
                              aria-label={`Delete ${cat.name}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleToggleHideCategory(cat.id, true)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                            title="Hide unused category"
                            aria-label={`Hide ${cat.name}`}
                          >
                            <EyeOff className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>

            {/* Clean Action Button: + Add Custom Category */}
            <button
              id="btn-add-custom-category"
              type="button"
              onClick={handleOpenAddCustomCategory}
              className="w-full py-3 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 hover:border-emerald-500/60 dark:hover:border-emerald-500/60 bg-white/40 dark:bg-[#0F172A]/40 text-slate-700 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer shadow-sm active:scale-95"
            >
              <Plus className="w-4 h-4 text-emerald-500" />
              <span>+ Add Custom Category</span>
            </button>

            {/* Hidden Categories Section (Allows Unhiding Default Categories) */}
            {categories.some((c) => c.isHidden) && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setShowHiddenCategories(!showHiddenCategories)}
                  className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 font-medium flex items-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>
                    {showHiddenCategories ? 'Hide' : 'Show'} hidden categories (
                    {categories.filter((c) => c.isHidden).length})
                  </span>
                </button>

                {showHiddenCategories && (
                  <div className="space-y-2 mt-2 pt-2 border-t border-slate-200/60 dark:border-slate-800">
                    {categories
                      .filter((c) => c.isHidden)
                      .map((cat) => (
                        <div
                          key={cat.id}
                          className="p-2.5 rounded-xl bg-slate-100/60 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 flex items-center justify-between opacity-80"
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className="w-2.5 h-2.5 rounded-full"
                              style={{ backgroundColor: cat.color }}
                            />
                            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                              {cat.name} (Hidden)
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleToggleHideCategory(cat.id, false)}
                            className="px-2.5 py-1 rounded-lg text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 flex items-center gap-1 cursor-pointer"
                          >
                            <Eye className="w-3 h-3" />
                            <span>Unhide</span>
                          </button>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* STEP 8: SAVINGS */}
        {/* ========================================================================= */}
        {step === 8 && (
          <div className="space-y-4 animate-in fade-in">
            <div>
              <span className="text-xs font-bold text-emerald-500 uppercase tracking-wider">
                Step 8 · Savings Plan
              </span>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                Would you like to regularly set money aside?
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Saving with purpose ensures control before spending starts.
              </p>
            </div>

            <div className="space-y-2.5">
              {[
                { id: 'fixed', label: 'Fixed Monthly Amount', desc: 'Set aside a consistent sum each cycle' },
                { id: 'percentage', label: 'Percentage of Income', desc: 'e.g. 10% - 20% of your total earnings' },
                { id: 'remainder', label: 'Whatever Remains', desc: 'Save whatever is left at cycle end' },
                { id: 'none', label: 'No Monthly Target for now', desc: 'Focus strictly on spending control' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSavingsStrategy(opt.id as SavingsStrategy)}
                  className={`w-full p-3.5 rounded-2xl border text-left transition-all ${
                    savingsStrategy === opt.id
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-slate-900 dark:text-white shadow-sm'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <span className="font-bold text-xs text-slate-900 dark:text-white block">
                    {opt.label}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-0.5">
                    {opt.desc}
                  </span>
                </button>
              ))}
            </div>

            {savingsStrategy === 'fixed' && (
              <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Monthly Savings Target ({currency})
                </label>
                <input
                  type="number"
                  value={savingsTargetAmount}
                  onChange={(e) => setSavingsTargetAmount(parseFloat(e.target.value) || 0)}
                  className="w-full text-xl font-bold rounded-xl bg-slate-50 dark:bg-slate-800 p-2 text-slate-900 dark:text-white outline-none"
                />
              </div>
            )}

            {savingsStrategy === 'percentage' && (
              <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Savings Percentage ({savingsPercentage}%)
                </label>
                <input
                  type="range"
                  min="1"
                  max="50"
                  value={savingsPercentage}
                  onChange={(e) => setSavingsPercentage(parseInt(e.target.value))}
                  className="w-full accent-emerald-500"
                />
                <span className="text-xs font-bold text-emerald-500 mt-1 block">
                  {formatCurrency((totalIncome * savingsPercentage) / 100, currency)} per cycle
                </span>
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* FINAL SCREEN: YOUR MONEY PLAN */}
        {/* ========================================================================= */}
        {step === 9 && (
          <div className="space-y-4 animate-in fade-in">
            <div className="text-center">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto mb-2">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight">
                Your Money Plan
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Here is your baseline financial blueprint
              </p>
            </div>

            <div className="rounded-3xl bg-white dark:bg-slate-900 p-5 shadow-sm border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Expected Income</span>
                <span className="font-extrabold text-slate-900 dark:text-white">
                  {formatCurrency(totalIncome, currency)}
                </span>
              </div>

              <div className="py-2.5 flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Fixed Commitments</span>
                <span className="font-extrabold text-amber-600 dark:text-amber-400">
                  - {formatCurrency(totalCommitments, currency)}
                </span>
              </div>

              <div className="py-2.5 flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Loan / EMI Payments</span>
                <span className="font-extrabold text-indigo-600 dark:text-indigo-400">
                  - {formatCurrency(totalLoans, currency)}
                </span>
              </div>

              <div className="py-2.5 flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Planned Savings</span>
                <span className="font-extrabold text-teal-600 dark:text-teal-400">
                  - {formatCurrency(plannedSavings, currency)}
                </span>
              </div>

              <div className="py-3 flex items-center justify-between bg-emerald-500/10 -mx-5 px-5 rounded-2xl">
                <div>
                  <span className="font-black text-slate-900 dark:text-white uppercase tracking-wide block">
                    Flexible Spending Budget
                  </span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400">
                    Safe to spend across your full cycle
                  </span>
                </div>
                <span className="text-base font-black text-emerald-600 dark:text-emerald-400">
                  {formatCurrency(flexibleSpending, currency)}
                </span>
              </div>

              <div className="pt-3 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900 dark:text-white block">
                    Safe Daily Budget
                  </span>
                  <span className="text-[10px] text-slate-400">
                    Average daily guidance for {flexibleSpending > 0 ? '30' : '0'} days
                  </span>
                </div>
                <span className="text-lg font-black text-slate-900 dark:text-white">
                  {formatCurrency(safeDaily, currency)}/day
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Navigation Buttons */}
      <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 flex items-center gap-3">
        {step > 1 && (
          <button
            type="button"
            onClick={() => setStep(step - 1)}
            className="h-12 px-4 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
        )}

        {step < 9 ? (
          <button
            type="button"
            onClick={() => setStep(step + 1)}
            className="flex-1 h-12 rounded-2xl bg-slate-900 dark:bg-emerald-600 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-md active:scale-95 transition"
          >
            <span>{step === 1 ? 'Start Setup' : 'Continue'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleFinish}
            className="flex-1 h-12 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-black text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 active:scale-95 transition"
          >
            <span>Start My Plan</span>
            <Check className="w-4 h-4 stroke-[3]" />
          </button>
        )}
      </div>

      {/* Custom Category Modal / Bottom Sheet */}
      {showCustomCatModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div 
            className="w-full max-w-md bg-white dark:bg-[#0F172A] rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-5 sm:p-6 space-y-4 max-h-[90vh] overflow-y-auto animate-in slide-in-from-bottom-6 duration-300"
            role="dialog"
            aria-modal="true"
            aria-labelledby="custom-cat-modal-title"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 id="custom-cat-modal-title" className="text-base font-extrabold text-slate-900 dark:text-white">
                  {editingCustomCatId ? 'Edit Custom Category' : 'Add Custom Category'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Create a custom spending bucket for your everyday tracking.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCustomCatModal(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCustomCategory} className="space-y-4 pt-1">
              {/* Category Name */}
              <div className="space-y-1">
                <label
                  htmlFor="input-custom-cat-name"
                  className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block"
                >
                  Category Name
                </label>
                <input
                  id="input-custom-cat-name"
                  type="text"
                  autoFocus
                  placeholder="e.g. Pets"
                  value={customCatName}
                  onChange={(e) => {
                    setCustomCatName(e.target.value);
                    if (customCatError) setCustomCatError(null);
                  }}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 px-3 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 transition font-medium"
                />
              </div>

              {/* Monthly Budget */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="input-custom-cat-budget"
                    className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block"
                  >
                    Monthly Budget
                  </label>
                  <span className="text-[10px] text-slate-400 font-medium">
                    0 to track without a limit
                  </span>
                </div>
                <input
                  id="input-custom-cat-budget"
                  type="number"
                  inputMode="decimal"
                  step="any"
                  min="0"
                  placeholder={`${currency} 0`}
                  value={customCatBudget}
                  onChange={(e) => {
                    setCustomCatBudget(e.target.value);
                    if (customCatError) setCustomCatError(null);
                  }}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 px-3 py-2.5 text-xs sm:text-sm font-bold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 transition"
                />
              </div>

              {/* Choose Icon (Optional) */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                  Choose Icon (Optional)
                </label>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 max-h-36 overflow-y-auto p-1.5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/60 dark:border-slate-800/60">
                  {PRESET_CATEGORY_ICONS.map((iconItem) => {
                    const isSelected = customCatIcon === iconItem.name;
                    return (
                      <button
                        key={iconItem.name}
                        type="button"
                        onClick={() => setCustomCatIcon(iconItem.name)}
                        className={`p-1.5 rounded-xl flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
                          isSelected
                            ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 ring-2 ring-emerald-500'
                            : 'bg-white dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                        title={iconItem.label}
                      >
                        <CategoryIcon iconName={iconItem.name} className="w-4 h-4" />
                        <span className="text-[9px] font-medium truncate w-full text-center">
                          {iconItem.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Choose Accent Colour */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                  Choose Accent Colour
                </label>
                <div className="flex items-center gap-2 flex-wrap">
                  {PRESET_ACCENT_COLORS.map((clr) => {
                    const isSelected = customCatColor.toLowerCase() === clr.toLowerCase();
                    return (
                      <button
                        key={clr}
                        type="button"
                        onClick={() => setCustomCatColor(clr)}
                        className={`w-7 h-7 rounded-full transition flex items-center justify-center cursor-pointer ${
                          isSelected ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-slate-900 scale-110' : 'hover:scale-105'
                        }`}
                        style={{ backgroundColor: clr }}
                        aria-label={`Color ${clr}`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5 text-white drop-shadow" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Error */}
              {customCatError && (
                <p className="text-xs text-red-500 font-medium">
                  {customCatError}
                </p>
              )}

              {/* Submit / Cancel Buttons */}
              <div className="pt-2 flex items-center gap-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm active:scale-95 transition shadow-sm cursor-pointer"
                >
                  {editingCustomCatId ? 'Save Changes' : 'Add Category'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCustomCatModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-xs sm:text-sm transition cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
