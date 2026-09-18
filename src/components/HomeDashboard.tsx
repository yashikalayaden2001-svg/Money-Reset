import React from 'react';
import { 
  Plus, 
  Calendar, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Sparkles, 
  ShieldCheck, 
  AlertTriangle, 
  CreditCard, 
  TrendingUp, 
  ChevronRight,
  Flame,
  HelpCircle,
  Clock
} from 'lucide-react';
import { UserFinancialProfile, FinancialSummary } from '../types';
import { formatCurrency } from '../utils/calculations';
import { PWAInstallBanner } from './PWAInstallBanner';

interface HomeDashboardProps {
  profile: UserFinancialProfile;
  summary: FinancialSummary;
  onOpenQuickAdd: () => void;
  onOpenAffordability?: () => void;
  onOpenCanIAffordIt?: () => void;
  onOpenCheckIn?: () => void;
  onOpenDailyCheckIn?: () => void;
  onSelectTab?: (tab: any) => void;
  onNavigateToBudget?: () => void;
  onNavigateToSavings?: () => void;
  onNavigateToTransactions?: () => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  profile,
  summary,
  onOpenQuickAdd,
  onOpenAffordability,
  onOpenCanIAffordIt,
  onOpenCheckIn,
  onOpenDailyCheckIn,
  onSelectTab,
  onNavigateToBudget,
  onNavigateToSavings,
  onNavigateToTransactions,
}) => {
  const handleOpenAffordability = onOpenAffordability || onOpenCanIAffordIt || (() => {});
  const handleOpenCheckIn = onOpenCheckIn || onOpenDailyCheckIn || (() => {});
  const handleSelectTab = onSelectTab || ((t: any) => {
    if (t === 'budget' && onNavigateToBudget) onNavigateToBudget();
    else if ((t === 'savings' || t === 'goals') && onNavigateToSavings) onNavigateToSavings();
    else if (t === 'transactions' && onNavigateToTransactions) onNavigateToTransactions();
  });
  // Today's total spending so far
  const todayStr = new Date().toISOString().split('T')[0];
  const todaySpent = profile.transactions
    .filter((tx) => tx.date === todayStr && tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const isTodayOverSafe = todaySpent > summary.safeDailySpend && summary.safeDailySpend > 0;
  const isAvailableLow = summary.availableToSpend < summary.safeDailySpend * 3;

  return (
    <div id="home-dashboard-view" className="space-y-4 pb-12">
      {/* PWA In-App Install Card (auto-hides once installed) */}
      <PWAInstallBanner />

      {/* Strict Mode Active Badge */}
      {profile.strictMode && (
        <div
          id="strict-mode-indicator"
          className="flex items-center justify-between rounded-xl bg-amber-500/10 border border-amber-500/20 px-3.5 py-2 text-xs text-amber-700 dark:text-amber-400"
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-amber-500" />
            <span className="font-semibold">Strict Mode Active</span>
          </div>
          <span className="text-[11px] opacity-80">Limits strictly enforced</span>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 9. PRIMARY FINANCIAL HERO CARD: AVAILABLE TO SPEND & SAFE TO SPEND TODAY */}
      {/* ========================================================================= */}
      <div
        id="hero-available-spend-card"
        className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-slate-900 via-slate-900 to-[#080D18] text-white p-6 shadow-xl shadow-slate-950/20 border border-slate-800"
      >
        {/* Subtle Background Emerald Radial Glow */}
        <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-emerald-500/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-teal-500/10 blur-3xl pointer-events-none" />

        {/* Top Meta Line: Financial Cycle Span */}
        <div className="flex items-center justify-between text-xs text-slate-400 font-medium mb-3">
          <span className="flex items-center gap-1.5 uppercase tracking-wider text-[10px] text-emerald-400 font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Available to Spend
          </span>
          <span className="bg-slate-800/80 px-2.5 py-1 rounded-full text-[11px] text-slate-300 border border-slate-700/50">
            {summary.daysRemainingInCycle} days left in cycle
          </span>
        </div>

        {/* Big Number: AVAILABLE TO SPEND */}
        <div className="mb-5">
          <div className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white flex items-baseline gap-1">
            <span>{formatCurrency(summary.availableToSpend, profile.currency)}</span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real discretionary cash remaining after all obligations & savings
          </p>
        </div>

        {/* 3 Metric Grid: SAFE TO SPEND TODAY | NEXT INCOME | NEXT PAYMENT */}
        <div className="grid grid-cols-3 [grid-template-columns:repeat(3,minmax(0,1fr))] gap-1.5 sm:gap-2.5 pt-4 border-t border-slate-800/80 w-full">
          {/* SAFE TO SPEND TODAY */}
          <div
            id="metric-safe-spend"
            className={`rounded-2xl p-2 sm:p-2.5 md:p-3 border transition-colors min-w-0 flex flex-col justify-between h-full ${
              isTodayOverSafe
                ? 'bg-red-500/15 border-red-500/30'
                : 'bg-emerald-500/10 border-emerald-500/25'
            }`}
          >
            <span className="text-[9px] sm:text-[10px] uppercase tracking-wider font-semibold text-slate-400 block whitespace-nowrap leading-tight">
              Safe Today
            </span>
            <div className="text-[clamp(0.75rem,2.5vw+0.3rem,1.125rem)] font-bold text-white mt-0.5 whitespace-nowrap leading-tight tracking-tight">
              {formatCurrency(summary.safeDailySpend, profile.currency)}
            </div>
            <span
              className={`text-[9px] sm:text-[10px] font-medium block mt-0.5 whitespace-nowrap leading-tight ${
                isTodayOverSafe ? 'text-red-400' : 'text-emerald-400'
              }`}
            >
              Spent {formatCurrency(todaySpent, profile.currency)}
            </span>
          </div>

          {/* NEXT INCOME */}
          <div
            id="metric-next-income"
            className="rounded-2xl p-2 sm:p-2.5 md:p-3 bg-slate-800/50 border border-slate-700/50 min-w-0 flex flex-col justify-between h-full"
          >
            <span className="text-[9px] sm:text-[10px] uppercase tracking-wider font-semibold text-slate-400 block whitespace-nowrap leading-tight">
              Next Income
            </span>
            <div className="text-[clamp(0.75rem,2.5vw+0.3rem,1.125rem)] font-bold text-white mt-0.5 whitespace-nowrap leading-tight tracking-tight">
              {summary.nextIncomeDays} <span className="text-[10px] sm:text-xs font-normal text-slate-400">days</span>
            </div>
            <span className="text-[9px] sm:text-[10px] text-slate-400 block mt-0.5 whitespace-nowrap leading-tight">
              {summary.nextIncomeDate ? new Date(summary.nextIncomeDate).toLocaleDateString('en-US', { day: 'numeric', month: 'short' }) : 'Scheduled'}
            </span>
          </div>

          {/* NEXT PAYMENT */}
          <div
            id="metric-next-payment"
            className="rounded-2xl p-2 sm:p-2.5 md:p-3 bg-slate-800/50 border border-slate-700/50 min-w-0 flex flex-col justify-between h-full"
          >
            <span className="text-[9px] sm:text-[10px] uppercase tracking-wider font-semibold text-slate-400 block whitespace-nowrap leading-tight">
              Next Due
            </span>
            <div className="text-[clamp(0.75rem,2.5vw+0.3rem,1.125rem)] font-bold text-white mt-0.5 whitespace-nowrap leading-tight tracking-tight">
              {summary.nextPaymentAmount > 0
                ? formatCurrency(summary.nextPaymentAmount, profile.currency)
                : 'None'}
            </div>
            <span className="text-[9px] sm:text-[10px] text-slate-400 block mt-0.5 whitespace-nowrap leading-tight">
              {summary.nextPaymentDate || 'All set'}
            </span>
          </div>
        </div>

        {/* Primary Action Button: Prominent + Add button */}
        <div className="mt-5 flex items-center gap-3">
          <button
            id="btn-primary-add-expense"
            onClick={onOpenQuickAdd}
            className="flex-1 h-12 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 active:scale-[0.98] transition-all hover:brightness-110"
          >
            <Plus className="w-5 h-5 stroke-[2.75]" />
            <span>+ Add Expense</span>
          </button>

          <button
            id="btn-can-i-afford-it"
            onClick={handleOpenAffordability}
            className="h-12 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-all"
            title="Can I Afford It? Calculator"
          >
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span className="hidden sm:inline">Can I Afford It?</span>
            <span className="sm:hidden">Afford?</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 11. MONEY FLOW: THIS CYCLE CARD */}
      {/* ========================================================================= */}
      <div
        id="this-cycle-money-flow-card"
        className="rounded-3xl bg-white dark:bg-slate-900 p-5 shadow-sm border border-slate-200/80 dark:border-slate-800"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            This Cycle Cash Flow
          </h3>
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/80 px-2.5 py-0.5 rounded-full border border-slate-200/60 dark:border-slate-700/50">
            {new Date(summary.cycleStartDate).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })} –{' '}
            {new Date(summary.cycleEndDate).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}
          </span>
        </div>

        {/* 4 Contributing Pillars (2x2 Balanced Grid - never cramped) */}
        <div className="grid grid-cols-2 gap-2.5">
          {/* Money In */}
          <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-100 dark:border-slate-800/80">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide block truncate">
              Money In
            </span>
            <span className="text-sm font-extrabold text-slate-900 dark:text-white mt-0.5 block whitespace-nowrap">
              {formatCurrency(summary.totalIncome, profile.currency)}
            </span>
          </div>

          {/* Committed */}
          <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-100 dark:border-slate-800/80">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide block truncate">
              Committed
            </span>
            <span className="text-sm font-extrabold text-amber-600 dark:text-amber-400 mt-0.5 block whitespace-nowrap">
              {formatCurrency(summary.mandatoryCommitments + summary.loanObligations, profile.currency)}
            </span>
          </div>

          {/* Saved */}
          <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-100 dark:border-slate-800/80">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide block truncate">
              Saved
            </span>
            <span className="text-sm font-extrabold text-teal-600 dark:text-teal-400 mt-0.5 block whitespace-nowrap">
              {formatCurrency(summary.plannedSavings, profile.currency)}
            </span>
          </div>

          {/* Spent */}
          <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-100 dark:border-slate-800/80">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide block truncate">
              Spent
            </span>
            <span className="text-sm font-extrabold text-slate-900 dark:text-white mt-0.5 block whitespace-nowrap">
              {formatCurrency(summary.actualVariableSpending, profile.currency)}
            </span>
          </div>
        </div>

        {/* Featured Remaining / Discretionary Highlight Banner */}
        <div className="mt-3 bg-emerald-500/10 dark:bg-emerald-950/40 p-3.5 rounded-2xl border border-emerald-500/25 dark:border-emerald-500/30 flex items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider block whitespace-nowrap">
              Remaining to Spend
            </span>
            <span className="text-lg font-black text-emerald-700 dark:text-emerald-300 block mt-0.5 whitespace-nowrap">
              {formatCurrency(summary.availableToSpend, profile.currency)}
            </span>
          </div>
          <div className="text-right">
            <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 block whitespace-nowrap">
              Plan: {formatCurrency(summary.plannedFlexibleMoney, profile.currency)}
            </span>
            <span className={`text-xs font-extrabold block mt-0.5 whitespace-nowrap ${
              summary.availableToSpend < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
            }`}>
              {Math.min(100, Math.round((summary.actualVariableSpending / (summary.plannedFlexibleMoney || 1)) * 100))}% spent
            </span>
          </div>
        </div>

        {/* Real Visual Progress Bar */}
        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-1.5">
          <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                summary.availableToSpend < 0
                  ? 'bg-rose-500'
                  : (summary.actualVariableSpending / (summary.plannedFlexibleMoney || 1)) > 0.8
                  ? 'bg-amber-500'
                  : 'bg-gradient-to-r from-emerald-500 to-teal-400'
              }`}
              style={{
                width: `${Math.min(100, Math.max(0, Math.round((summary.actualVariableSpending / (summary.plannedFlexibleMoney || 1)) * 100)))}%`,
              }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-medium">
            <span>
              Spent: <strong className="text-slate-700 dark:text-slate-300 font-semibold">{formatCurrency(summary.actualVariableSpending, profile.currency)}</strong>
            </span>
            <span>
              Flexible Plan: <strong className="text-slate-700 dark:text-slate-300 font-semibold">{formatCurrency(summary.plannedFlexibleMoney, profile.currency)}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* QUICK ACTIONS & NO-SPEND STREAK */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-2 gap-3">
        {/* Daily Check-in Card */}
        <button
          id="btn-trigger-daily-checkin"
          onClick={handleOpenCheckIn}
          className="rounded-3xl bg-white dark:bg-slate-900 p-4 shadow-sm border border-slate-200/80 dark:border-slate-800 text-left hover:border-emerald-500/40 transition active:scale-[0.98]"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Daily Check-in
            </span>
            <Clock className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-sm font-bold text-slate-900 dark:text-white">
            Log Today's Mood
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Calibrate discipline & spend feels
          </p>
        </button>

        {/* No-Spend Days Card */}
        <div
          id="card-no-spend-days"
          className="rounded-3xl bg-white dark:bg-slate-900 p-4 shadow-sm border border-slate-200/80 dark:border-slate-800 text-left"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              No-Spend Days
            </span>
            <Flame className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-sm font-bold text-slate-900 dark:text-white flex items-baseline gap-1">
            <span>{summary.noSpendDaysCount}</span>
            <span className="text-xs font-normal text-slate-500 dark:text-slate-400">days this cycle</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            AED 0 discretionary spending
          </p>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 16. CATEGORY BUDGET PREVIEW (Quick Glance) */}
      {/* ========================================================================= */}
      <div
        id="section-quick-budgets"
        className="rounded-3xl bg-white dark:bg-slate-900 p-5 shadow-sm border border-slate-200/80 dark:border-slate-800"
      >
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Category Budgets
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Discretionary allowances for this cycle
            </p>
          </div>
          <button
            id="btn-view-all-budgets"
            onClick={() => handleSelectTab('budget')}
            className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 hover:underline"
          >
            <span>View All</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-3">
          {profile.categories.slice(0, 3).map((cat) => {
            // Calculate spent in this category
            const spent = profile.transactions
              .filter(
                (tx) =>
                  tx.categoryId === cat.id &&
                  tx.type === 'expense' &&
                  tx.date >= summary.cycleStartDate &&
                  tx.date <= summary.cycleEndDate
              )
              .reduce((sum, tx) => sum + tx.amount, 0);

            const percent = Math.min(100, Math.round((spent / (cat.monthlyBudget || 1)) * 100));
            const remaining = cat.monthlyBudget - spent;
            const isExhausted = remaining <= 0;
            const isNear = remaining > 0 && remaining < cat.monthlyBudget * 0.2;

            let colorStatus = 'bg-emerald-500';
            if (isExhausted) colorStatus = 'bg-red-500';
            else if (isNear) colorStatus = 'bg-amber-500';

            return (
              <div
                key={cat.id}
                onClick={() => handleSelectTab('budget')}
                className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/80 hover:bg-slate-100/60 dark:hover:bg-slate-800/80 transition cursor-pointer"
              >
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-bold text-slate-900 dark:text-white">{cat.name}</span>
                  <span className="font-semibold text-slate-600 dark:text-slate-300">
                    {formatCurrency(spent, profile.currency)} / {formatCurrency(cat.monthlyBudget, profile.currency)}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${colorStatus} transition-all duration-500`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 mt-1.5">
                  <span>{percent}% used</span>
                  <span className={isExhausted ? 'text-red-500 font-semibold' : ''}>
                    {isExhausted ? 'Budget exhausted' : `${formatCurrency(remaining, profile.currency)} remaining`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 24. UPCOMING PAYMENTS PREVIEW (Next 7 Days) */}
      {/* ========================================================================= */}
      <div
        id="section-upcoming-payments"
        className="rounded-3xl bg-white dark:bg-slate-900 p-5 shadow-sm border border-slate-200/80 dark:border-slate-800"
      >
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Upcoming Commitments
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Reserved expenses & loan EMIs
            </p>
          </div>
          <button
            id="btn-view-all-commitments"
            onClick={() => handleSelectTab('transactions')}
            className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 hover:underline"
          >
            <span>History</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-2">
          {profile.commitments.slice(0, 3).map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/80"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-200 dark:bg-slate-700/60 flex items-center justify-center text-slate-700 dark:text-slate-300 font-bold text-xs">
                  {item.dueDayOfMonth}th
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">{item.name}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {item.paidThisCycle ? 'Paid this cycle' : 'Scheduled obligation'}
                  </div>
                </div>
              </div>

              <div className="text-right">
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  {formatCurrency(item.amount, profile.currency)}
                </div>
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full inline-block mt-0.5 ${
                    item.paidThisCycle
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                      : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                  }`}
                >
                  {item.paidThisCycle ? 'Paid' : 'Upcoming'}
                </span>
              </div>
            </div>
          ))}

          {/* If loans exist */}
          {profile.loans.map((loan) => (
            <div
              key={loan.id}
              className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/80"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs">
                  EMI
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">{loan.name}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {loan.contributions && loan.contributions.length > 0 ? 'Split EMI' : 'Full obligation'} · Due {new Date(loan.nextPaymentDate).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}
                  </div>
                </div>
              </div>

              <div className="text-right">
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  {formatCurrency(loan.userEmi || loan.totalEmi, profile.currency)}
                </div>
                <span className="text-[10px] text-slate-400 block">
                  {loan.paymentsRemaining} payments left
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
