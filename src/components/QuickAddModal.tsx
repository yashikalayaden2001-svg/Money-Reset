import React, { useState } from 'react';
import { 
  X, 
  Check, 
  ShoppingBag, 
  Utensils, 
  Coffee, 
  Car, 
  Tag, 
  Home, 
  Film, 
  HeartPulse, 
  ArrowDownCircle, 
  ArrowUpCircle, 
  PiggyBank, 
  CreditCard, 
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { 
  Transaction, 
  TransactionType, 
  PaymentMethod, 
  SpendingCategory, 
  UserFinancialProfile, 
  CurrencyCode,
  FinancialSummary
} from '../types';
import { formatCurrency } from '../utils/calculations';

interface QuickAddModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserFinancialProfile;
  summary?: FinancialSummary;
  onSaveTransaction?: (tx: Transaction) => void;
  onAddTransaction?: (tx: Transaction) => void;
  onUpdateSavingsBucket?: (bucketId: string, amount: number) => void;
}

const TYPE_OPTIONS: { type: TransactionType; label: string; icon: any }[] = [
  { type: 'expense', label: 'Expense', icon: ArrowDownCircle },
  { type: 'commitment_payment', label: 'Bill / Commitment', icon: CreditCard },
  { type: 'income', label: 'Income', icon: ArrowUpCircle },
  { type: 'savings_deposit', label: 'Savings', icon: PiggyBank },
  { type: 'loan_payment', label: 'Loan / EMI', icon: CreditCard },
  { type: 'refund', label: 'Refund', icon: RefreshCw },
  { type: 'reimbursement', label: 'Reimbursement', icon: RefreshCw },
];

const PAYMENT_METHODS: PaymentMethod[] = ['Apple Pay', 'Card', 'Cash', 'Bank Transfer', 'Other'];

export const QuickAddModal: React.FC<QuickAddModalProps> = ({
  isOpen,
  onClose,
  profile,
  onSaveTransaction,
  onAddTransaction,
}) => {
  const [selectedType, setSelectedType] = useState<TransactionType>('expense');
  const [amountStr, setAmountStr] = useState<string>('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(
    profile.categories[0]?.id || ''
  );
  const [description, setDescription] = useState<string>('');
  const [merchant, setMerchant] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Apple Pay');
  const [selectedCommitmentId, setSelectedCommitmentId] = useState<string>(
    profile.commitments[0]?.id || ''
  );
  const [selectedLoanId, setSelectedLoanId] = useState<string>(profile.loans[0]?.id || '');
  const [selectedSavingsBucketId, setSelectedSavingsBucketId] = useState<string>(
    profile.savingsBuckets[0]?.id || ''
  );
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleQuickAddCategory = (catId: string) => {
    setSelectedCategoryId(catId);
  };

  const handleSelectCommitment = (comId: string) => {
    setSelectedCommitmentId(comId);
    const com = profile.commitments.find((c) => c.id === comId);
    if (com) {
      if (!amountStr) setAmountStr(com.amount.toString());
      if (!description) setDescription(`Paid: ${com.name}`);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const numericAmount = parseFloat(amountStr);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      setErrorMessage('Please enter a valid amount greater than 0.');
      return;
    }

    const currentCategory = profile.categories.find((c) => c.id === selectedCategoryId);

    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    let defaultDesc = description.trim();
    if (!defaultDesc) {
      if (selectedType === 'expense') {
        defaultDesc = currentCategory ? currentCategory.name : 'Expense';
      } else if (selectedType === 'commitment_payment') {
        const com = profile.commitments.find((c) => c.id === selectedCommitmentId);
        defaultDesc = com ? `Paid: ${com.name}` : 'Commitment Payment';
      } else if (selectedType === 'income') {
        defaultDesc = 'Additional Income';
      } else if (selectedType === 'savings_deposit') {
        defaultDesc = 'Savings Deposit';
      } else if (selectedType === 'loan_payment') {
        defaultDesc = 'Loan EMI Payment';
      } else {
        defaultDesc = selectedType.replace('_', ' ');
      }
    }

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      amount: numericAmount,
      type: selectedType,
      categoryId: selectedType === 'expense' ? selectedCategoryId : undefined,
      categoryName: selectedType === 'expense' ? currentCategory?.name : undefined,
      date,
      time: timeStr,
      description: defaultDesc,
      merchant: merchant.trim() || undefined,
      paymentMethod,
      linkedCommitmentId: selectedType === 'commitment_payment' ? selectedCommitmentId : undefined,
      relatedLoanId: selectedType === 'loan_payment' ? selectedLoanId : undefined,
      relatedSavingsBucketId: selectedType === 'savings_deposit' ? selectedSavingsBucketId : undefined,
      isDiscretionary: selectedType === 'expense',
    };

    const saveFn = onSaveTransaction || onAddTransaction;
    if (saveFn) {
      saveFn(newTx);
    }
    onClose();
  };

  return (
    <div
      id="quick-add-backdrop"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        id="quick-add-bottom-sheet"
        className="w-full max-w-lg rounded-t-[32px] sm:rounded-3xl bg-white dark:bg-[#0E1524] p-6 shadow-2xl border-t sm:border border-slate-200 dark:border-slate-800 max-h-[92vh] overflow-y-auto pb-[max(env(safe-area-inset-bottom,0px),24px)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Handle / Close Bar */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Quick Add
            </span>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              What would you like to add?
            </h3>
          </div>
          <button
            id="btn-close-quick-add"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Transaction Type Selector Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-3 no-scrollbar">
          {TYPE_OPTIONS.map((item) => {
            const Icon = item.icon;
            const isSelected = selectedType === item.type;
            return (
              <button
                key={item.type}
                type="button"
                onClick={() => setSelectedType(item.type)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {errorMessage && (
          <div className="mt-2 p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-xs font-semibold text-red-600 dark:text-red-400">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-3 space-y-4">
          {/* Big Numeric Amount Input (Takes 2 seconds to enter) */}
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-900/80 p-4 border border-slate-200 dark:border-slate-800 text-center">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-1">
              Amount ({profile.currency})
            </label>
            <div className="flex items-center justify-center gap-2">
              <span className="text-2xl font-bold text-slate-400 dark:text-slate-500">
                {profile.currency}
              </span>
              <input
                id="input-quick-amount"
                type="number"
                step="any"
                inputMode="decimal"
                autoFocus
                placeholder="0.00"
                value={amountStr}
                onChange={(e) => setAmountStr(e.target.value)}
                className="w-48 text-4xl font-black text-center text-slate-900 dark:text-white bg-transparent outline-none border-b-2 border-transparent focus:border-emerald-500 transition-colors"
                required
              />
            </div>
          </div>

          {/* Conditional: Expense Category Chips */}
          {selectedType === 'expense' && (
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-2">
                Category
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {profile.categories.map((cat) => {
                  const isSelected = selectedCategoryId === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleQuickAddCategory(cat.id)}
                      className={`flex items-center gap-2 p-2.5 rounded-xl text-xs font-semibold border transition-all text-left truncate ${
                        isSelected
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-800 dark:text-emerald-300 shadow-sm'
                          : 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span className="truncate">{cat.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Conditional: Commitment / Bill Target */}
          {selectedType === 'commitment_payment' && (
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                Select Commitment / Bill to Settle
              </label>
              {profile.commitments.length > 0 ? (
                <select
                  value={selectedCommitmentId}
                  onChange={(e) => handleSelectCommitment(e.target.value)}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2.5 text-xs font-semibold text-slate-900 dark:text-white outline-none"
                >
                  {profile.commitments.map((com) => (
                    <option key={com.id} value={com.id}>
                      {com.name} ({formatCurrency(com.amount, profile.currency)} · Due Day {com.dueDayOfMonth})
                    </option>
                  ))}
                </select>
              ) : (
                <p className="text-xs text-slate-500 italic p-2 rounded-xl bg-slate-100 dark:bg-slate-800/60">
                  No commitments configured yet. Add your rent, utilities, or fixed bills in the Budget tab.
                </p>
              )}
            </div>
          )}

          {/* Conditional: Loan Target */}
          {selectedType === 'loan_payment' && profile.loans.length > 0 && (
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                Select Loan to Pay
              </label>
              <select
                value={selectedLoanId}
                onChange={(e) => setSelectedLoanId(e.target.value)}
                className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2.5 text-xs font-semibold text-slate-900 dark:text-white outline-none"
              >
                {profile.loans.map((loan) => (
                  <option key={loan.id} value={loan.id}>
                    {loan.name} (EMI: {formatCurrency(loan.userEmi || loan.totalEmi, profile.currency)})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Conditional: Savings Target Bucket */}
          {selectedType === 'savings_deposit' && profile.savingsBuckets.length > 0 && (
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                Select Savings Goal / Bucket
              </label>
              <select
                value={selectedSavingsBucketId}
                onChange={(e) => setSelectedSavingsBucketId(e.target.value)}
                className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2.5 text-xs font-semibold text-slate-900 dark:text-white outline-none"
              >
                {profile.savingsBuckets.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} (Target: {formatCurrency(b.targetAmount, profile.currency)})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Description & Merchant (Optional) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400 block mb-1">
                Description (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Weekly Groceries"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400 block mb-1">
                Merchant / Store (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Carrefour, Spinneys"
                value={merchant}
                onChange={(e) => setMerchant(e.target.value)}
                className="w-full rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Payment Method & Date */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400 block mb-1">
                Payment Method
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="w-full rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 px-3 py-2 text-xs text-slate-900 dark:text-white outline-none"
              >
                {PAYMENT_METHODS.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400 block mb-1">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 px-3 py-2 text-xs text-slate-900 dark:text-white outline-none"
              />
            </div>
          </div>

          {/* Submit Action */}
          <button
            id="btn-save-quick-transaction"
            type="submit"
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold text-sm shadow-lg shadow-emerald-600/30 active:scale-[0.98] transition-all flex items-center justify-center gap-2 hover:brightness-105"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>
              Save {selectedType === 'expense' ? 'Expense' : 'Entry'}{' '}
              {amountStr ? `(${profile.currency} ${parseFloat(amountStr || '0').toLocaleString()})` : ''}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
};
