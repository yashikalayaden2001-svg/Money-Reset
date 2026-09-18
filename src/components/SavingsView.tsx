import React, { useState } from 'react';
import { 
  PiggyBank, 
  Target, 
  CreditCard, 
  Plus, 
  ArrowUpRight, 
  ArrowDownLeft, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  X,
  Users,
  ChevronRight
} from 'lucide-react';
import { 
  SavingsBucket, 
  Loan, 
  UserFinancialProfile, 
  FinancialSummary, 
  Transaction 
} from '../types';
import { formatCurrency } from '../utils/calculations';

interface SavingsViewProps {
  profile: UserFinancialProfile;
  summary: FinancialSummary;
  onUpdateBucketAmount: (bucketId: string, delta: number, reason?: string) => void;
  onAddSavingsBucket: (bucket: SavingsBucket) => void;
  onAddLoan: (loan: Loan) => void;
  onOpenQuickAdd: () => void;
}

export const SavingsView: React.FC<SavingsViewProps> = ({
  profile,
  summary,
  onUpdateBucketAmount,
  onAddSavingsBucket,
  onAddLoan,
  onOpenQuickAdd,
}) => {
  const [subTab, setSubTab] = useState<'savings' | 'loans'>('savings');
  
  // Withdrawal modal state
  const [withdrawingBucket, setWithdrawingBucket] = useState<SavingsBucket | null>(null);
  const [withdrawAmount, setWithdrawAmount] = useState<string>('');
  const [withdrawReason, setWithdrawReason] = useState<string>('Medical Emergency');

  // Deposit modal state
  const [depositingBucket, setDepositingBucket] = useState<SavingsBucket | null>(null);
  const [depositAmount, setDepositAmount] = useState<string>('');

  // Add Bucket modal state
  const [showAddBucketModal, setShowAddBucketModal] = useState(false);
  const [newBucketName, setNewBucketName] = useState('');
  const [newBucketTarget, setNewBucketTarget] = useState('');

  // Add Loan modal state
  const [showAddLoanModal, setShowAddLoanModal] = useState(false);
  const [newLoanName, setNewLoanName] = useState('');
  const [newLoanType, setNewLoanType] = useState('Car Loan');
  const [newLoanTotal, setNewLoanTotal] = useState('');
  const [newLoanBalance, setNewLoanBalance] = useState('');
  const [newLoanEmi, setNewLoanEmi] = useState('');
  const [newLoanContrib, setNewLoanContrib] = useState('');

  // Savings math
  const totalSavings = profile.savingsBuckets.reduce((sum, b) => sum + b.currentAmount, 0);
  const totalTarget = profile.savingsBuckets.reduce((sum, b) => sum + b.targetAmount, 0);
  const overallProgress = Math.min(100, Math.round((totalSavings / (totalTarget || 1)) * 100));

  // Loan math
  const totalDebt = profile.loans.reduce((sum, l) => sum + l.outstandingBalance, 0);
  const totalUserEmi = profile.loans.reduce((sum, l) => sum + (l.userEmi || l.totalEmi), 0);

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!withdrawingBucket) return;
    const num = parseFloat(withdrawAmount);
    if (!isNaN(num) && num > 0) {
      onUpdateBucketAmount(withdrawingBucket.id, -num, withdrawReason);
    }
    setWithdrawingBucket(null);
    setWithdrawAmount('');
  };

  const handleDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!depositingBucket) return;
    const num = parseFloat(depositAmount);
    if (!isNaN(num) && num > 0) {
      onUpdateBucketAmount(depositingBucket.id, num);
    }
    setDepositingBucket(null);
    setDepositAmount('');
  };

  const handleCreateBucket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBucketName.trim()) return;
    const tNum = parseFloat(newBucketTarget) || 5000;
    const newB: SavingsBucket = {
      id: `bucket-${Date.now()}`,
      name: newBucketName.trim(),
      targetAmount: tNum,
      currentAmount: 0,
      iconName: 'PiggyBank',
      color: '#10B981',
    };
    onAddSavingsBucket(newB);
    setShowAddBucketModal(false);
    setNewBucketName('');
    setNewBucketTarget('');
  };

  const handleCreateLoan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLoanName.trim()) return;
    const orig = parseFloat(newLoanTotal) || 10000;
    const bal = parseFloat(newLoanBalance) || orig;
    const emi = parseFloat(newLoanEmi) || 500;
    const contrib = parseFloat(newLoanContrib) || 0;

    const newL: Loan = {
      id: `loan-${Date.now()}`,
      name: newLoanName.trim(),
      loanType: newLoanType as any,
      originalAmount: orig,
      outstandingBalance: bal,
      totalEmi: emi,
      userEmi: Math.max(0, emi - contrib),
      startDate: new Date().toISOString().split('T')[0],
      nextPaymentDate: new Date(Date.now() + 86400000 * 15).toISOString().split('T')[0],
      paymentsRemaining: Math.ceil(bal / (emi || 1)),
      totalPayments: Math.ceil(orig / (emi || 1)),
      contributions: contrib > 0 ? [{ id: `contrib-${Date.now()}`, contributorName: 'Co-payer / Family', amount: contrib, frequency: 'monthly' }] : [],
    };
    onAddLoan(newL);
    setShowAddLoanModal(false);
    setNewLoanName('');
    setNewLoanTotal('');
    setNewLoanBalance('');
    setNewLoanEmi('');
    setNewLoanContrib('');
  };

  return (
    <div id="savings-view" className="space-y-4 pb-14">
      {/* Sub-tab Pill Switcher */}
      <div className="flex rounded-2xl bg-slate-200/80 dark:bg-slate-800 p-1 shadow-inner">
        <button
          id="btn-subtab-savings"
          onClick={() => setSubTab('savings')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            subTab === 'savings'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <PiggyBank className="w-4 h-4" />
          <span>Savings & Goals</span>
        </button>
        <button
          id="btn-subtab-loans"
          onClick={() => setSubTab('loans')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            subTab === 'loans'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>Loans & EMI ({profile.loans.length})</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 1: SAVINGS & GOALS */}
      {/* ========================================================================= */}
      {subTab === 'savings' && (
        <div className="space-y-4">
          {/* Total Savings Hero */}
          <div className="rounded-3xl bg-gradient-to-tr from-emerald-950/60 via-slate-900 to-slate-900 p-6 text-white border border-emerald-500/20 shadow-lg shadow-emerald-950/20">
            <div className="flex items-center justify-between text-xs text-emerald-400 font-semibold mb-1">
              <span className="uppercase tracking-wider text-[10px]">Total Accumulated Savings</span>
              <span>{overallProgress}% of goals</span>
            </div>

            <div className="text-3xl sm:text-4xl font-black text-white mt-1">
              {formatCurrency(totalSavings, profile.currency)}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-300">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase">This Cycle Saved</span>
                <span className="font-bold text-white">
                  {formatCurrency(summary.thisCycleSaved, profile.currency)}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase">Combined Target</span>
                <span className="font-bold text-white">
                  {formatCurrency(totalTarget, profile.currency)}
                </span>
              </div>
            </div>

            {/* Target bar */}
            <div className="w-full h-2 rounded-full bg-slate-800 mt-3 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-400 transition-all duration-500"
                style={{ width: `${overallProgress}%` }}
              />
            </div>
          </div>

          {/* Buckets Header */}
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Savings Buckets & Goals
            </h3>
            <button
              id="btn-add-bucket"
              onClick={() => setShowAddBucketModal(true)}
              className="flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ New Goal</span>
            </button>
          </div>

          {/* Buckets Cards */}
          <div className="space-y-3">
            {profile.savingsBuckets.map((bucket) => {
              const bProgress = Math.min(
                100,
                Math.round((bucket.currentAmount / (bucket.targetAmount || 1)) * 100)
              );

              return (
                <div
                  key={bucket.id}
                  className="rounded-3xl bg-white dark:bg-slate-900 p-5 shadow-sm border border-slate-200/80 dark:border-slate-800 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                        <PiggyBank className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                          {bucket.name}
                        </h4>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          Target: {formatCurrency(bucket.targetAmount, profile.currency)}
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {formatCurrency(bucket.currentAmount, profile.currency)}
                      </div>
                      <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                        {bProgress}%
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                      style={{ width: `${bProgress}%` }}
                    />
                  </div>

                  {/* Action Buttons: Deposit & Withdraw */}
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={() => setDepositingBucket(bucket)}
                      className="flex-1 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-bold text-xs border border-emerald-500/30 flex items-center justify-center gap-1.5 active:scale-95 transition"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Deposit</span>
                    </button>

                    <button
                      onClick={() => setWithdrawingBucket(bucket)}
                      className="flex-1 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs border border-slate-200 dark:border-slate-700 flex items-center justify-center gap-1.5 active:scale-95 transition hover:bg-slate-200"
                    >
                      <ArrowDownLeft className="w-3.5 h-3.5" />
                      <span>Withdraw</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SECTION 2: LOANS & EMI (Sections 17 & 18) */}
      {/* ========================================================================= */}
      {subTab === 'loans' && (
        <div className="space-y-4">
          {/* Loans Overview Hero */}
          <div className="rounded-3xl bg-slate-900 p-6 text-white border border-slate-800 shadow-lg">
            <div className="flex items-center justify-between text-xs text-slate-400 font-semibold mb-1">
              <span className="uppercase tracking-wider text-[10px]">Total Outstanding Debt</span>
              <span className="text-amber-400">Monthly EMI: {formatCurrency(totalUserEmi, profile.currency)}</span>
            </div>

            <div className="text-3xl sm:text-4xl font-black text-white mt-1">
              {formatCurrency(totalDebt, profile.currency)}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-300">
              <span>{profile.loans.length} active loan / instalment obligations</span>
              <button
                id="btn-add-loan"
                onClick={() => setShowAddLoanModal(true)}
                className="font-bold text-emerald-400 hover:underline flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Loan</span>
              </button>
            </div>
          </div>

          {/* Empty Loans State */}
          {profile.loans.length === 0 && (
            <div className="rounded-3xl bg-white dark:bg-slate-900 p-8 text-center border border-slate-200 dark:border-slate-800">
              <ShieldCheck className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
              <h4 className="text-base font-bold text-slate-900 dark:text-white">No active loans</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                You have zero recorded loan or EMI obligations.
              </p>
              <button
                onClick={() => setShowAddLoanModal(true)}
                className="mt-4 px-4 py-2 rounded-xl bg-slate-900 dark:bg-emerald-600 text-white font-bold text-xs"
              >
                + Add Loan or EMI
              </button>
            </div>
          )}

          {/* Loans List */}
          <div className="space-y-3">
            {profile.loans.map((loan) => {
              const paidAmount = loan.originalAmount - loan.outstandingBalance;
              const loanProgress = Math.min(
                100,
                Math.round((paidAmount / (loan.originalAmount || 1)) * 100)
              );

              return (
                <div
                  key={loan.id}
                  className="rounded-3xl bg-white dark:bg-slate-900 p-5 shadow-sm border border-slate-200/80 dark:border-slate-800 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {loan.loanType}
                      </span>
                      <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                        {loan.name}
                      </h4>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {formatCurrency(loan.userEmi || loan.totalEmi, profile.currency)}
                        <span className="text-[10px] text-slate-400 font-normal">/mo</span>
                      </div>
                      <span className="text-[10px] text-slate-400">
                        Next: {new Date(loan.nextPaymentDate).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}
                      </span>
                    </div>
                  </div>

                  {/* Loan Split / Contributions Tag (Section 18) */}
                  {loan.contributions && loan.contributions.length > 0 && (
                    <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-600 dark:text-slate-300">
                      <Users className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>
                        Total EMI: <strong>{formatCurrency(loan.totalEmi, profile.currency)}</strong>. Contributor pays{' '}
                        <strong>{formatCurrency(loan.contributions[0].amount, profile.currency)}</strong>. You pay{' '}
                        <strong>{formatCurrency(loan.userEmi, profile.currency)}</strong>.
                      </span>
                    </div>
                  )}

                  {/* Numbers Grid */}
                  <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                      <span className="text-[10px] text-slate-400 block">Outstanding</span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {formatCurrency(loan.outstandingBalance, profile.currency)}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                      <span className="text-[10px] text-slate-400 block">Remaining</span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {loan.paymentsRemaining} of {loan.totalPayments} payments
                      </span>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span>Loan repayment progress</span>
                      <span>{loanProgress}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-indigo-500 transition-all duration-500"
                        style={{ width: `${loanProgress}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 22. WITHDRAW FROM SAVINGS BOTTOM SHEET MODAL */}
      {/* ========================================================================= */}
      {withdrawingBucket && (
        <div
          id="modal-savings-withdrawal"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in"
          onClick={() => setWithdrawingBucket(null)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-500">
                  Withdrawal
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Withdraw from {withdrawingBucket.name}?
                </h3>
              </div>
              <button
                onClick={() => setWithdrawingBucket(null)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
              This will reduce your savings balance. We track reasons to help you maintain financial mindfulness.
            </p>

            <form onSubmit={handleWithdrawSubmit} className="mt-4 space-y-3.5">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Amount to Withdraw ({profile.currency})
                </label>
                <input
                  type="number"
                  step="any"
                  inputMode="decimal"
                  autoFocus
                  placeholder="500"
                  max={withdrawingBucket.currentAmount}
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  className="w-full text-2xl font-bold rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 text-slate-900 dark:text-white outline-none focus:border-amber-500"
                  required
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Available in this bucket: {formatCurrency(withdrawingBucket.currentAmount, profile.currency)}
                </span>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Withdrawal Reason
                </label>
                <select
                  value={withdrawReason}
                  onChange={(e) => setWithdrawReason(e.target.value)}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2.5 text-xs text-slate-900 dark:text-white outline-none"
                >
                  <option value="Medical Emergency">Medical Emergency</option>
                  <option value="Job Loss / Transition">Job Loss / Transition</option>
                  <option value="Urgent Family Need">Urgent Family Need</option>
                  <option value="Essential Travel">Essential Travel</option>
                  <option value="Essential Purchase">Essential Purchase</option>
                  <option value="Goal Purchase">Goal Purchase</option>
                  <option value="Account Transfer">Account Transfer</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setWithdrawingBucket(null)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold shadow-md active:scale-95 transition"
                >
                  Confirm Withdrawal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DEPOSIT MODAL */}
      {depositingBucket && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in"
          onClick={() => setDepositingBucket(null)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Deposit into {depositingBucket.name}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Add funds toward this savings milestone.
            </p>

            <form onSubmit={handleDepositSubmit} className="mt-4 space-y-3.5">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Amount ({profile.currency})
                </label>
                <input
                  type="number"
                  step="any"
                  inputMode="decimal"
                  autoFocus
                  placeholder="500"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  className="w-full text-2xl font-bold rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 text-slate-900 dark:text-white outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setDepositingBucket(null)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md active:scale-95 transition"
                >
                  Confirm Deposit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE BUCKET MODAL */}
      {showAddBucketModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in"
          onClick={() => setShowAddBucketModal(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-slate-900 dark:text-white">New Savings Goal</h3>
            <form onSubmit={handleCreateBucket} className="mt-4 space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Goal Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Wedding, New Car, Laptop"
                  value={newBucketName}
                  onChange={(e) => setNewBucketName(e.target.value)}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2.5 text-xs text-slate-900 dark:text-white outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Target Amount ({profile.currency})
                </label>
                <input
                  type="number"
                  placeholder="10000"
                  value={newBucketTarget}
                  onChange={(e) => setNewBucketTarget(e.target.value)}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2.5 text-xs text-slate-900 dark:text-white outline-none"
                  required
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddBucketModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                >
                  Create Goal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE LOAN MODAL */}
      {showAddLoanModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in"
          onClick={() => setShowAddLoanModal(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Add Loan or EMI</h3>
            <form onSubmit={handleCreateLoan} className="mt-4 space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Loan Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Car Loan, Credit Card EMI"
                  value={newLoanName}
                  onChange={(e) => setNewLoanName(e.target.value)}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2.5 text-xs text-slate-900 dark:text-white outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Total Monthly EMI ({profile.currency})
                </label>
                <input
                  type="number"
                  placeholder="1300"
                  value={newLoanEmi}
                  onChange={(e) => setNewLoanEmi(e.target.value)}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2.5 text-xs text-slate-900 dark:text-white outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Friend / Family Contribution (Optional)
                </label>
                <input
                  type="number"
                  placeholder="e.g. 550"
                  value={newLoanContrib}
                  onChange={(e) => setNewLoanContrib(e.target.value)}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2.5 text-xs text-slate-900 dark:text-white outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Outstanding Balance ({profile.currency})
                </label>
                <input
                  type="number"
                  placeholder="30000"
                  value={newLoanBalance}
                  onChange={(e) => setNewLoanBalance(e.target.value)}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2.5 text-xs text-slate-900 dark:text-white outline-none"
                  required
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddLoanModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold"
                >
                  Save Loan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
