import React, { useState } from 'react';
import { Sparkles, X, CheckCircle2, AlertTriangle, AlertCircle, ArrowRight } from 'lucide-react';
import { UserFinancialProfile, FinancialSummary } from '../types';
import { evaluateAffordability, formatCurrency } from '../utils/calculations';

interface CanIAffordItModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserFinancialProfile;
  summary: FinancialSummary;
}

export const CanIAffordItModal: React.FC<CanIAffordItModalProps> = ({
  isOpen,
  onClose,
  profile,
  summary,
}) => {
  const [purchaseAmountStr, setPurchaseAmountStr] = useState('');
  const [categoryId, setCategoryId] = useState(profile.categories[0]?.id || '');

  if (!isOpen) return null;

  const purchaseAmount = parseFloat(purchaseAmountStr) || 0;
  const evaluation = purchaseAmount > 0 
    ? evaluateAffordability(purchaseAmount, categoryId, summary, profile)
    : null;

  return (
    <div
      id="modal-can-i-afford-it"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-[32px] sm:rounded-3xl bg-white dark:bg-[#0E1524] p-6 shadow-2xl border-t sm:border border-slate-200 dark:border-slate-800 pb-[max(env(safe-area-inset-bottom,0px),24px)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Can I Afford It?
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Instant simulation against your real plan
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Inputs */}
        <div className="space-y-3 mt-4">
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
              Purchase Amount ({profile.currency})
            </label>
            <input
              type="number"
              step="any"
              inputMode="decimal"
              autoFocus
              placeholder="e.g. 450"
              value={purchaseAmountStr}
              onChange={(e) => setPurchaseAmountStr(e.target.value)}
              className="w-full text-2xl font-bold rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 text-slate-900 dark:text-white outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
              Category
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 text-xs font-semibold text-slate-900 dark:text-white outline-none"
            >
              {profile.categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Results Preview */}
        {evaluation && (
          <div className="mt-4 p-4 rounded-2xl border space-y-3 animate-in fade-in transition-all">
            {/* Status Pill */}
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Evaluation:</span>
              <span
                className={`text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider ${
                  evaluation.status === 'COMFORTABLE'
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                    : evaluation.status === 'TIGHT'
                    ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                    : 'bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/30'
                }`}
              >
                {evaluation.status}
              </span>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {evaluation.message}
            </p>

            {/* Metric Comparison */}
            <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-200/80 dark:border-slate-800">
              <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-900/60">
                <span className="text-[10px] text-slate-400 block uppercase">New Available Spend</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {formatCurrency(evaluation.newAvailableToSpend, profile.currency)}
                </span>
              </div>

              <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-900/60">
                <span className="text-[10px] text-slate-400 block uppercase">New Safe Daily</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {formatCurrency(evaluation.newSafeDailySpend, profile.currency)}/day
                </span>
              </div>
            </div>
          </div>
        )}

        <button
          onClick={onClose}
          className="w-full mt-4 py-3 rounded-2xl bg-slate-900 dark:bg-slate-800 text-white font-bold text-xs shadow active:scale-95 transition"
        >
          Close Simulator
        </button>
      </div>
    </div>
  );
};
