import { UserFinancialProfile, FinancialSummary, CurrencyCode } from '../types';

export const SUPPORTED_CURRENCIES: Record<CurrencyCode, { code: CurrencyCode; name: string }> = {
  AED: { code: 'AED', name: 'UAE Dirham' },
  USD: { code: 'USD', name: 'US Dollar' },
  EUR: { code: 'EUR', name: 'Euro' },
  GBP: { code: 'GBP', name: 'British Pound' },
  SAR: { code: 'SAR', name: 'Saudi Riyal' },
  QAR: { code: 'QAR', name: 'Qatari Riyal' },
  KWD: { code: 'KWD', name: 'Kuwaiti Dinar' },
  BHD: { code: 'BHD', name: 'Bahraini Dinar' },
  OMR: { code: 'OMR', name: 'Omani Rial' },
  INR: { code: 'INR', name: 'Indian Rupee' },
  CAD: { code: 'CAD', name: 'Canadian Dollar' },
  AUD: { code: 'AUD', name: 'Australian Dollar' },
};

/**
 * Format currency with exact requested format:
 * "AED 4,000" (Currency code in front with space, then formatted number)
 */
export function formatCurrency(amount: number, currency: CurrencyCode = 'AED', hideDecimalsIfZero: boolean = true): string {
  const isWhole = Number.isInteger(amount) || (Math.round(amount * 100) % 100 === 0);
  const formattedNumber = Math.abs(amount).toLocaleString('en-US', {
    minimumFractionDigits: hideDecimalsIfZero && isWhole ? 0 : 2,
    maximumFractionDigits: 2,
  });

  const sign = amount < 0 ? '-' : '';
  return `${sign}${currency} ${formattedNumber}`;
}

/**
 * Compute current financial cycle start and end dates based on user configuration
 */
export function getCycleDates(startDay: number = 26, refDate: Date = new Date()): { start: Date; end: Date; startStr: string; endStr: string } {
  const year = refDate.getFullYear();
  const month = refDate.getMonth(); // 0-indexed
  const day = refDate.getDate();

  let cycleStart: Date;
  let cycleEnd: Date;

  if (startDay === 1) {
    // Standard calendar month
    cycleStart = new Date(year, month, 1);
    cycleEnd = new Date(year, month + 1, 0); // last day of current month
  } else if (day >= startDay) {
    // Current cycle began this month on startDay
    cycleStart = new Date(year, month, startDay);
    // Ends next month on (startDay - 1)
    const nextMonthDays = new Date(year, month + 2, 0).getDate();
    const endTargetDay = Math.min(startDay - 1, nextMonthDays);
    cycleEnd = new Date(year, month + 1, endTargetDay);
  } else {
    // Current cycle began last month on startDay
    const prevMonthDays = new Date(year, month, 0).getDate();
    const startTargetDay = Math.min(startDay, prevMonthDays);
    cycleStart = new Date(year, month - 1, startTargetDay);
    // Ends this month on (startDay - 1)
    cycleEnd = new Date(year, month, startDay - 1);
  }

  const toDateStr = (d: Date) => d.toISOString().split('T')[0];

  return {
    start: cycleStart,
    end: cycleEnd,
    startStr: toDateStr(cycleStart),
    endStr: toDateStr(cycleEnd),
  };
}

/**
 * Calculate the complete financial summary for the current cycle
 */
export function calculateFinancialSummary(profile: UserFinancialProfile, today: Date = new Date()): FinancialSummary {
  const todayStr = today.toISOString().split('T')[0];
  const cycle = getCycleDates(profile.financialCycle.startDay, today);

  // 1. Calculate Total Active Income for this cycle (never display future/unreceived income)
  let totalIncome = 0;
  profile.incomeSources.forEach((income) => {
    if (!income.includeInBudget) return;
    
    // Check start and end dates
    if (income.startDate && income.startDate > todayStr) return; // Future income not yet received
    if (income.expectedDate && income.expectedDate > todayStr && !income.isRecurring) return; // Future one-off income
    if (income.startDate && income.startDate > cycle.endStr) return;
    if (income.endDate && income.endDate < cycle.startStr) return;

    totalIncome += income.amount;
  });

  // 2. Calculate Mandatory Commitments for this cycle
  let mandatoryCommitments = 0;
  profile.commitments.forEach((commitment) => {
    if (!commitment.includeInAvailableSpend) return;

    // Check temporary commitment validity
    if (commitment.startDate && commitment.startDate > cycle.endStr) return;
    if (commitment.endDate && commitment.endDate < cycle.startStr) return;

    mandatoryCommitments += commitment.amount;
  });

  // 3. Calculate Loan Obligations (Net user EMI, accounting for active contributions)
  let loanObligations = 0;
  profile.loans.forEach((loan) => {
    let effectiveEmi = loan.totalEmi;

    if (loan.contributions && loan.contributions.length > 0) {
      let activeContribs = 0;
      loan.contributions.forEach((contrib) => {
        // Verify if contribution is active
        if (contrib.startDate && contrib.startDate > cycle.endStr) return;
        if (contrib.endDate && contrib.endDate < cycle.startStr) return;
        activeContribs += contrib.amount;
      });
      effectiveEmi = Math.max(0, loan.totalEmi - activeContribs);
    }

    loanObligations += effectiveEmi;
  });

  // 4. Calculate Planned Savings
  let plannedSavings = 0;
  if (profile.savingsStrategy === 'fixed') {
    plannedSavings = profile.savingsTargetAmount || 0;
  } else if (profile.savingsStrategy === 'percentage') {
    plannedSavings = (totalIncome * (profile.savingsPercentage || 10)) / 100;
  } else {
    // 'remainder' or 'none'
    plannedSavings = 0;
  }

  // 5. Planned Flexible Money
  const plannedFlexibleMoney = Math.max(0, totalIncome - mandatoryCommitments - loanObligations - plannedSavings);

  // 6. Actual Variable Spending in this cycle
  // PREVENT DOUBLE COUNTING:
  // Payments linked to commitments, loans, or savings are executions of pre-budgeted obligations.
  // Deducting them again under variable spending would double-penalize Available to Spend.
  let actualVariableSpending = 0;
  let thisCycleSaved = 0;

  profile.transactions.forEach((tx) => {
    if (tx.date >= cycle.startStr && tx.date <= cycle.endStr) {
      if (tx.type === 'expense') {
        const isLinkedObligation = Boolean(
          tx.linkedCommitmentId || 
          tx.relatedLoanId || 
          tx.linkedLoanId || 
          tx.relatedSavingsBucketId || 
          tx.linkedGoalId ||
          tx.isDiscretionary === false
        );

        if (!isLinkedObligation) {
          actualVariableSpending += tx.amount;
        }
      } else if (tx.type === 'refund' || tx.type === 'reimbursement') {
        // Refunds directly offset variable spending
        actualVariableSpending = Math.max(0, actualVariableSpending - tx.amount);
      } else if (tx.type === 'savings_deposit') {
        thisCycleSaved += tx.amount;
      }
    }
  });

  // 7. Available to Spend (Real discretionary spend remaining)
  const availableToSpend = plannedFlexibleMoney - actualVariableSpending;

  // 8. Remaining Days in Cycle (including today)
  const diffTime = cycle.end.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  const daysRemainingInCycle = Math.max(1, diffDays);

  // 9. Safe Daily Spending (Never show negative daily allowance)
  const safeDailySpend = availableToSpend <= 0 ? 0 : Math.round(availableToSpend / daysRemainingInCycle);

  // 10. Next Income calculation
  let nextIncomeDays = 0;
  let nextIncomeDate = '';
  const primaryIncome = profile.incomeSources[0];
  if (primaryIncome) {
    const startDay = profile.financialCycle.startDay || 26;
    const nextInc = new Date(today);
    if (today.getDate() < startDay) {
      nextInc.setDate(startDay);
    } else {
      nextInc.setMonth(nextInc.getMonth() + 1);
      nextInc.setDate(startDay);
    }
    const daysUntil = Math.max(1, Math.ceil((nextInc.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)));
    nextIncomeDays = daysUntil;
    nextIncomeDate = nextInc.toISOString().split('T')[0];
  }

  // 11. Next Payment calculation
  let nextPaymentAmount = 0;
  let nextPaymentName = 'No upcoming payments';
  let nextPaymentDate = '';
  
  // Find earliest upcoming commitment or loan
  const upcomingItems: { name: string; amount: number; dueDay: number }[] = [];

  profile.commitments.forEach((c) => {
    if (!c.paidThisCycle) {
      upcomingItems.push({ name: c.name, amount: c.amount, dueDay: c.dueDayOfMonth });
    }
  });

  profile.loans.forEach((l) => {
    if (!l.isPaidThisCycle && l.totalEmi > 0) {
      const nextDue = new Date(l.nextPaymentDate);
      upcomingItems.push({ name: `${l.name} EMI`, amount: l.userEmi || l.totalEmi, dueDay: nextDue.getDate() || 1 });
    }
  });

  if (upcomingItems.length > 0) {
    const todayDay = today.getDate();
    // Sort items: those >= todayDay come first, then wrap to next month
    upcomingItems.sort((a, b) => {
      const diffA = a.dueDay >= todayDay ? a.dueDay - todayDay : a.dueDay + 31 - todayDay;
      const diffB = b.dueDay >= todayDay ? b.dueDay - todayDay : b.dueDay + 31 - todayDay;
      return diffA - diffB;
    });

    const nextOne = upcomingItems[0];
    nextPaymentAmount = nextOne.amount;
    nextPaymentName = nextOne.name;

    const targetDate = new Date(today);
    if (nextOne.dueDay < todayDay) {
      targetDate.setMonth(targetDate.getMonth() + 1);
    }
    targetDate.setDate(nextOne.dueDay);
    nextPaymentDate = targetDate.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
  }

  // 12. No-Spend Days count
  // Group discretionary transactions by date
  const spendByDay = new Map<string, number>();
  profile.transactions.forEach((tx) => {
    if (tx.date >= cycle.startStr && tx.date <= todayStr && tx.type === 'expense') {
      spendByDay.set(tx.date, (spendByDay.get(tx.date) || 0) + tx.amount);
    }
  });

  // Count past days in cycle where spend was 0
  let noSpendDaysCount = 0;
  const cursor = new Date(cycle.start);
  while (cursor < today) {
    const dStr = cursor.toISOString().split('T')[0];
    if ((spendByDay.get(dStr) || 0) === 0) {
      noSpendDaysCount++;
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  // 13. Total Saved across buckets
  const totalSaved = profile.savingsBuckets.reduce((sum, b) => sum + (b.currentAmount || 0), 0);

  return {
    totalIncome,
    mandatoryCommitments,
    loanObligations,
    plannedSavings,
    plannedFlexibleMoney,
    actualVariableSpending,
    availableToSpend,
    safeDailySpend,
    daysRemainingInCycle,
    cycleStartDate: cycle.startStr,
    cycleEndDate: cycle.endStr,
    nextIncomeDays,
    nextIncomeDate,
    nextPaymentAmount,
    nextPaymentName,
    nextPaymentDate,
    noSpendDaysCount,
    totalSaved,
    thisCycleSaved,
  };
}

/**
 * Can I Afford It? Calculator
 */
export function evaluateAffordability(
  purchaseAmount: number,
  categoryId: string,
  summary: FinancialSummary,
  profile: UserFinancialProfile
): {
  status: 'COMFORTABLE' | 'TIGHT' | 'OVER BUDGET';
  newAvailableToSpend: number;
  newSafeDailySpend: number;
  categoryBudgetRemaining: number;
  message: string;
} {
  const newAvailable = summary.availableToSpend - purchaseAmount;
  const newSafeDaily = Math.max(0, Math.round(newAvailable / summary.daysRemainingInCycle));

  const category = profile.categories.find((c) => c.id === categoryId);
  let categorySpent = 0;
  profile.transactions.forEach((tx) => {
    if (tx.categoryId === categoryId && tx.type === 'expense' && tx.date >= summary.cycleStartDate && tx.date <= summary.cycleEndDate) {
      categorySpent += tx.amount;
    }
  });

  const categoryBudgetRemaining = category ? category.monthlyBudget - (categorySpent + purchaseAmount) : 0;

  let status: 'COMFORTABLE' | 'TIGHT' | 'OVER BUDGET' = 'COMFORTABLE';

  if (newAvailable < 0) {
    status = 'OVER BUDGET';
  } else if (newAvailable < summary.safeDailySpend * 2 || (category && categoryBudgetRemaining < 0)) {
    status = 'TIGHT';
  }

  let message = '';
  if (status === 'COMFORTABLE') {
    message = `This purchase fits comfortably inside your flexible spending plan. You will still have ${formatCurrency(newAvailable, profile.currency)} available this cycle.`;
  } else if (status === 'TIGHT') {
    message = `You can afford this, but it will tighten your daily allowance down to ${formatCurrency(newSafeDaily, profile.currency)}/day for the remaining ${summary.daysRemainingInCycle} days.`;
  } else {
    message = `This purchase exceeds your remaining flexible spending by ${formatCurrency(Math.abs(newAvailable), profile.currency)}. It may require dipping into commitments or savings.`;
  }

  return {
    status,
    newAvailableToSpend: newAvailable,
    newSafeDailySpend: newSafeDaily,
    categoryBudgetRemaining,
    message,
  };
}
