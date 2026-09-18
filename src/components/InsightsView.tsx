import React from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  PieChart, 
  PiggyBank, 
  CreditCard, 
  Calendar,
  AlertCircle,
  CheckCircle2,
  Wallet
} from 'lucide-react';
import { UserFinancialProfile, FinancialSummary } from '../types';
import { formatCurrency } from '../utils/calculations';

interface InsightsViewProps {
  profile: UserFinancialProfile;
  summary: FinancialSummary;
  onOpenQuickAdd: () => void;
}

export const InsightsView: React.FC<InsightsViewProps> = ({
  profile,
  summary,
  onOpenQuickAdd,
}) => {
  const currentYearMonth = new Date().toISOString().slice(0, 7);

  // Filter transactions for this cycle/month
  const expensesThisCycle = profile.transactions.filter(
    (tx) => tx.type === 'expense' && tx.date >= summary.cycleStartDate && tx.date <= summary.cycleEndDate
  );

  const totalSpentThisCycle = expensesThisCycle.reduce((sum, tx) => sum + tx.amount, 0);

  const incomeThisCycle = profile.transactions
    .filter((tx) => tx.type === 'income' && tx.date.startsWith(currentYearMonth))
    .reduce((sum, tx) => sum + tx.amount, 0);

  // Fallback to monthly net income if no income transactions recorded yet
  const effectiveIncome = incomeThisCycle > 0 ? incomeThisCycle : summary.monthlyNetIncome;
  const netCashFlow = effectiveIncome - totalSpentThisCycle;

  // Category spending breakdown
  const categorySpending = profile.categories.map((cat) => {
    const spent = expensesThisCycle
      .filter((tx) => tx.categoryId === cat.id)
      .reduce((sum, tx) => sum + tx.amount, 0);
    const budget = cat.monthlyBudget || 0;
    const percentOfBudget = budget > 0 ? Math.round((spent / budget) * 100) : 0;
    const percentOfTotal = totalSpentThisCycle > 0 ? Math.round((spent / totalSpentThisCycle) * 100) : 0;

    return {
      id: cat.id,
      name: cat.name,
      spent,
      budget,
      percentOfBudget,
      percentOfTotal,
      color: cat.color || '#10B981',
    };
  }).filter((c) => c.spent > 0 || c.budget > 0);

  // Sort by spent descending
  categorySpending.sort((a, b) => b.spent - a.spent);

  // Savings summary
  const totalSaved = profile.savingsBuckets.reduce((acc, b) => acc + (b.currentAmount || 0), 0);
  const totalTarget = profile.savingsBuckets.reduce((acc, b) => acc + (b.targetAmount || 0), 0);
  const savingsProgress = totalTarget > 0 ? Math.min(100, Math.round((totalSaved / totalTarget) * 100)) : 0;

  // Loans summary
  const totalDebt = profile.loans.reduce((acc, l) => acc + (l.outstandingBalance || 0), 0);
  const totalEmi = profile.loans.reduce((acc, l) => acc + (l.userEmi || l.totalEmi || 0), 0);

  const hasTransactions = profile.transactions.length > 0;

  return (
    <div id="insights-view" className="space-y-4 pb-14">
      {/* Header */}
      <div>
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-emerald-500" />
          Financial Insights
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Cycle: {summary.cycleStartDate} to {summary.cycleEndDate}
        </p>
      </div>

      {!hasTransactions && (
        <div className="rounded-3xl bg-amber-500/10 border border-amber-500/20 p-4 text-center">
          <AlertCircle className="w-6 h-6 text-amber-500 mx-auto mb-1.5" />
          <p className="text-xs font-bold text-amber-900 dark:text-amber-200">
            No transaction records yet
          </p>
          <p className="text-[11px] text-amber-700 dark:text-amber-300/80 mt-1 mb-3 max-w-sm mx-auto">
            Insights and analytics are dynamically generated from your logged expenses, incomes, and savings.
          </p>
          <button
            onClick={onOpenQuickAdd}
            className="px-4 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shadow-sm transition active:scale-95"
          >
            + Add First Entry
          </button>
        </div>
      )}

      {/* Cash Flow Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {/* Effective Income */}
        <div className="p-3.5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-1.5 text-slate-400 mb-1">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Income
            </span>
          </div>
          <div className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
            {formatCurrency(effectiveIncome, profile.currency)}
          </div>
          <span className="text-[10px] text-slate-400 block mt-0.5">
            {incomeThisCycle > 0 ? 'Recorded this month' : 'Profile monthly base'}
          </span>
        </div>

        {/* Expenses */}
        <div className="p-3.5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-1.5 text-slate-400 mb-1">
            <TrendingDown className="w-3.5 h-3.5 text-rose-500" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Discretionary Spent
            </span>
          </div>
          <div className="text-sm font-extrabold text-rose-600 dark:text-rose-400">
            {formatCurrency(totalSpentThisCycle, profile.currency)}
          </div>
          <span className="text-[10px] text-slate-400 block mt-0.5">
            {expensesThisCycle.length} expenses this cycle
          </span>
        </div>

        {/* Net Flow */}
        <div className="p-3.5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm col-span-2 sm:col-span-1">
          <div className="flex items-center gap-1.5 text-slate-400 mb-1">
            <Wallet className="w-3.5 h-3.5 text-indigo-500" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Net Flow
            </span>
          </div>
          <div className={`text-sm font-extrabold ${netCashFlow >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
            {netCashFlow >= 0 ? '+' : ''}{formatCurrency(netCashFlow, profile.currency)}
          </div>
          <span className="text-[10px] text-slate-400 block mt-0.5">
            {netCashFlow >= 0 ? 'Surplus' : 'Deficit'}
          </span>
        </div>
      </div>

      {/* Budget vs Actual Spending */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 p-5 shadow-sm border border-slate-200/80 dark:border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <PieChart className="w-4 h-4 text-emerald-500" />
              Budget vs. Actual
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Discretionary spending against allowance
            </p>
          </div>
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
            {formatCurrency(totalSpentThisCycle, profile.currency)} / {formatCurrency(summary.discretionaryBudget, profile.currency)}
          </span>
        </div>

        <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              summary.discretionaryBudget > 0 && totalSpentThisCycle > summary.discretionaryBudget
                ? 'bg-rose-500'
                : totalSpentThisCycle > summary.discretionaryBudget * 0.8
                ? 'bg-amber-500'
                : 'bg-emerald-500'
            }`}
            style={{
              width: `${Math.min(100, summary.discretionaryBudget > 0 ? (totalSpentThisCycle / summary.discretionaryBudget) * 100 : 0)}%`,
            }}
          />
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-1">
          <span>
            {summary.discretionaryBudget > 0
              ? `${Math.round((totalSpentThisCycle / summary.discretionaryBudget) * 100)}% of budget utilized`
              : 'No budget ceiling set'}
          </span>
          <span className="font-semibold text-emerald-600 dark:text-emerald-400">
            Safe Daily: {formatCurrency(summary.safeDailySpend, profile.currency)}
          </span>
        </div>
      </div>

      {/* Spending by Category */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 p-5 shadow-sm border border-slate-200/80 dark:border-slate-800 space-y-3">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          Spending by Category
        </h3>

        {categorySpending.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-400">
            No category spend recorded for this cycle.
          </div>
        ) : (
          <div className="space-y-3">
            {categorySpending.map((cat) => (
              <div key={cat.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span className="font-semibold text-slate-900 dark:text-white">{cat.name}</span>
                  </div>
                  <div className="font-bold text-slate-900 dark:text-white">
                    {formatCurrency(cat.spent, profile.currency)}
                    {cat.budget > 0 && (
                      <span className="text-slate-400 text-[10px] font-normal ml-1">
                        / {formatCurrency(cat.budget, profile.currency)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.min(100, cat.budget > 0 ? (cat.spent / cat.budget) * 100 : cat.percentOfTotal)}%`,
                      backgroundColor: cat.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Savings & Loans Status */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Savings */}
        <div className="rounded-3xl bg-white dark:bg-slate-900 p-4 shadow-sm border border-slate-200/80 dark:border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <PiggyBank className="w-4 h-4 text-teal-500" />
              Savings Progress
            </span>
            <span className="text-xs font-bold text-teal-600 dark:text-teal-400">
              {savingsProgress}%
            </span>
          </div>
          <div className="text-sm font-extrabold text-slate-900 dark:text-white">
            {formatCurrency(totalSaved, profile.currency)}
            <span className="text-xs font-normal text-slate-400 ml-1">
              / {formatCurrency(totalTarget, profile.currency)} target
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-teal-500 transition-all duration-500"
              style={{ width: `${savingsProgress}%` }}
            />
          </div>
          <p className="text-[10px] text-slate-400">
            {profile.savingsBuckets.length} active savings bucket(s)
          </p>
        </div>

        {/* Loans */}
        <div className="rounded-3xl bg-white dark:bg-slate-900 p-4 shadow-sm border border-slate-200/80 dark:border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <CreditCard className="w-4 h-4 text-indigo-500" />
              Debt & EMI Obligations
            </span>
            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
              {profile.loans.length} Loan{profile.loans.length === 1 ? '' : 's'}
            </span>
          </div>
          <div className="text-sm font-extrabold text-slate-900 dark:text-white">
            {formatCurrency(totalDebt, profile.currency)}
            <span className="text-xs font-normal text-slate-400 ml-1">
              remaining debt
            </span>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            Monthly EMI commitment: <strong className="text-slate-900 dark:text-white">{formatCurrency(totalEmi, profile.currency)}</strong>
          </div>
        </div>
      </div>
    </div>
  );
};
