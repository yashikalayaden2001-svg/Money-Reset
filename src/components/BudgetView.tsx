import React, { useState } from 'react';
import { Plus, ChevronRight, AlertTriangle, CheckCircle2, TrendingUp, Sparkles, X, Edit3 } from 'lucide-react';
import { SpendingCategory, UserFinancialProfile, FinancialSummary, Transaction } from '../types';
import { formatCurrency } from '../utils/calculations';

interface BudgetViewProps {
  profile: UserFinancialProfile;
  summary: FinancialSummary;
  onUpdateCategoryBudget: (categoryId: string, newBudget: number) => void;
  onAddCustomCategory: (category: SpendingCategory) => void;
  onOpenQuickAdd: () => void;
}

export const BudgetView: React.FC<BudgetViewProps> = ({
  profile,
  summary,
  onUpdateCategoryBudget,
  onAddCustomCategory,
  onOpenQuickAdd,
}) => {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [editingCategory, setEditingCategory] = useState<SpendingCategory | null>(null);
  const [editBudgetAmount, setEditBudgetAmount] = useState<string>('');
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatBudget, setNewCatBudget] = useState('');

  // Total budgeted across all variable categories
  const totalBudgeted = profile.categories.reduce((sum, c) => sum + (c.monthlyBudget || 0), 0);
  const totalSpent = summary.actualVariableSpending;

  // Selected category transactions
  const selectedCategory = profile.categories.find((c) => c.id === selectedCategoryId);
  const categoryTransactions = selectedCategory
    ? profile.transactions.filter(
        (tx) =>
          tx.categoryId === selectedCategory.id &&
          tx.type === 'expense' &&
          tx.date >= summary.cycleStartDate &&
          tx.date <= summary.cycleEndDate
      )
    : [];

  const handleStartEdit = (cat: SpendingCategory, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingCategory(cat);
    setEditBudgetAmount(cat.monthlyBudget.toString());
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;
    const val = parseFloat(editBudgetAmount);
    if (!isNaN(val) && val >= 0) {
      onUpdateCategoryBudget(editingCategory.id, val);
    }
    setEditingCategory(null);
  };

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    const bVal = parseFloat(newCatBudget) || 0;
    const newCat: SpendingCategory = {
      id: `cat-${Date.now()}`,
      name: newCatName.trim(),
      iconName: 'Tag',
      monthlyBudget: bVal,
      color: '#10B981',
      isDefault: false,
    };
    onAddCustomCategory(newCat);
    setNewCatName('');
    setNewCatBudget('');
    setShowAddCategoryModal(false);
  };

  return (
    <div id="budget-view" className="space-y-4 pb-14">
      {/* Header & Overview Card */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
            Category Budgets
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Control discretionary allowances for this cycle
          </p>
        </div>
        <button
          id="btn-add-category"
          onClick={() => setShowAddCategoryModal(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-slate-800 text-white font-bold text-xs shadow-sm active:scale-95 transition"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>+ Custom</span>
        </button>
      </div>

      {/* Summary Card */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 p-5 shadow-sm border border-slate-200/80 dark:border-slate-800">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
          <span>Overall Variable Budget</span>
          <span className="font-bold text-slate-800 dark:text-slate-200">
            {summary.daysRemainingInCycle} days remaining in cycle
          </span>
        </div>
        <div className="flex items-baseline justify-between mb-3">
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {formatCurrency(totalSpent, profile.currency)}{' '}
            <span className="text-sm font-normal text-slate-400">
              / {formatCurrency(totalBudgeted, profile.currency)}
            </span>
          </div>
          <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
            {Math.round((totalSpent / (totalBudgeted || 1)) * 100)}%
          </span>
        </div>

        <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              totalSpent > totalBudgeted
                ? 'bg-red-500'
                : totalSpent > totalBudgeted * 0.85
                ? 'bg-amber-500'
                : 'bg-emerald-500'
            }`}
            style={{ width: `${Math.min(100, (totalSpent / (totalBudgeted || 1)) * 100)}%` }}
          />
        </div>
      </div>

      {/* Category Cards List */}
      <div className="space-y-3">
        {profile.categories.map((cat) => {
          // Calculate category spent this cycle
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
          const isApproaching = remaining > 0 && remaining < cat.monthlyBudget * 0.2;

          let badgeColor = 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/25';
          let barColor = 'bg-emerald-500';
          let statusLabel = 'Comfortable';

          if (isExhausted) {
            badgeColor = 'text-red-700 dark:text-red-400 bg-red-500/10 border-red-500/25';
            barColor = 'bg-red-500';
            statusLabel = 'Budget Exhausted';
          } else if (isApproaching) {
            badgeColor = 'text-amber-700 dark:text-amber-400 bg-amber-500/10 border-amber-500/25';
            barColor = 'bg-amber-500';
            statusLabel = 'Approaching Limit';
          }

          return (
            <div
              key={cat.id}
              onClick={() => setSelectedCategoryId(selectedCategoryId === cat.id ? null : cat.id)}
              className="rounded-3xl bg-white dark:bg-slate-900 p-4 shadow-sm border border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition cursor-pointer"
            >
              {/* Top Row: Name, Status Badge, Edit */}
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: cat.color }}
                  />
                  <h4 className="text-sm font-extrabold uppercase tracking-wide text-slate-900 dark:text-white">
                    {cat.name}
                  </h4>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${badgeColor}`}
                  >
                    {statusLabel}
                  </span>
                  <button
                    onClick={(e) => handleStartEdit(cat, e)}
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
                    title="Edit Budget"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Middle Row: Numbers & % */}
              <div className="flex items-baseline justify-between text-xs mb-2">
                <div className="font-bold text-slate-900 dark:text-white">
                  {formatCurrency(spent, profile.currency)}{' '}
                  <span className="font-normal text-slate-400">
                    / {formatCurrency(cat.monthlyBudget, profile.currency)}
                  </span>
                </div>
                <span className="font-bold text-slate-600 dark:text-slate-300">{percent}%</span>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full ${barColor} transition-all duration-500`}
                  style={{ width: `${percent}%` }}
                />
              </div>

              {/* Bottom Row: Remaining Amount & Days */}
              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mt-2 font-medium">
                <span className={isExhausted ? 'text-red-500 font-bold' : ''}>
                  {isExhausted
                    ? `Over by ${formatCurrency(Math.abs(remaining), profile.currency)}`
                    : `${formatCurrency(remaining, profile.currency)} remaining`}
                </span>
                <span>{summary.daysRemainingInCycle} days remaining</span>
              </div>

              {/* Expanded Category Transactions Preview */}
              {selectedCategoryId === cat.id && (
                <div
                  className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 animate-in fade-in"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                    <span>Recent transactions in {cat.name}</span>
                    <button
                      onClick={onOpenQuickAdd}
                      className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline"
                    >
                      + Add to Category
                    </button>
                  </div>

                  {categoryTransactions.length === 0 ? (
                    <p className="text-xs text-slate-400 italic py-1">
                      No expenses recorded in this category yet this cycle.
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {categoryTransactions.slice(0, 5).map((tx) => (
                        <div
                          key={tx.id}
                          className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs"
                        >
                          <div>
                            <span className="font-bold text-slate-900 dark:text-white block">
                              {tx.description}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {tx.date} {tx.merchant ? `· ${tx.merchant}` : ''}
                            </span>
                          </div>
                          <span className="font-extrabold text-slate-900 dark:text-white">
                            {formatCurrency(tx.amount, profile.currency)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Edit Budget Modal */}
      {editingCategory && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in"
          onClick={() => setEditingCategory(null)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Edit {editingCategory.name} Budget
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Adjust planned monthly allowance for this cycle.
            </p>

            <form onSubmit={handleSaveEdit} className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Monthly Budget ({profile.currency})
                </label>
                <input
                  type="number"
                  step="any"
                  inputMode="decimal"
                  autoFocus
                  value={editBudgetAmount}
                  onChange={(e) => setEditBudgetAmount(e.target.value)}
                  className="w-full text-xl font-bold rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 text-slate-900 dark:text-white outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingCategory(null)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold shadow-md active:scale-95 transition"
                >
                  Save Budget
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Custom Category Modal */}
      {showAddCategoryModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in"
          onClick={() => setShowAddCategoryModal(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Add Custom Category
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Create a custom discretionary spending bucket.
            </p>

            <form onSubmit={handleCreateCategory} className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Category Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Pet Care, Books, Subscriptions"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Monthly Budget ({profile.currency})
                </label>
                <input
                  type="number"
                  placeholder="300"
                  value={newCatBudget}
                  onChange={(e) => setNewCatBudget(e.target.value)}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddCategoryModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold shadow-md active:scale-95 transition"
                >
                  Create Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
