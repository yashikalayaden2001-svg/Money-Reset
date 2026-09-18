import React, { useState } from 'react';
import { X, Check, Smile, Meh, Frown, Flame } from 'lucide-react';
import { DailyCheckIn, UserFinancialProfile, FinancialSummary } from '../types';
import { formatCurrency } from '../utils/calculations';

interface DailyCheckInModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserFinancialProfile;
  summary: FinancialSummary;
  onSaveCheckIn: (checkIn: DailyCheckIn) => void;
}

export const DailyCheckInModal: React.FC<DailyCheckInModalProps> = ({
  isOpen,
  onClose,
  profile,
  summary,
  onSaveCheckIn,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];
  const todaySpent = profile.transactions
    .filter((tx) => tx.date === todayStr && tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const existingCheckIn = profile.dailyCheckIns.find((c) => c.date === todayStr);

  const [mood, setMood] = useState<'good' | 'normal' | 'stressed' | 'motivated'>(
    existingCheckIn?.mood || 'good'
  );
  const [unnecessarySpend, setUnnecessarySpend] = useState<boolean>(
    existingCheckIn?.unnecessarySpend || false
  );
  const [unnecessaryAmount, setUnnecessaryAmount] = useState<string>(
    existingCheckIn?.unnecessaryAmount ? existingCheckIn.unnecessaryAmount.toString() : ''
  );
  const [unnecessaryReason, setUnnecessaryReason] = useState<string>(
    existingCheckIn?.unnecessaryReason || ''
  );

  if (!isOpen) return null;

  const diff = summary.safeDailySpend - todaySpent;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const entry: DailyCheckIn = {
      date: todayStr,
      mood,
      unnecessarySpend,
      unnecessaryAmount: unnecessarySpend ? parseFloat(unnecessaryAmount) || 0 : undefined,
      unnecessaryReason: unnecessarySpend ? unnecessaryReason.trim() : undefined,
    };
    onSaveCheckIn(entry);
    onClose();
  };

  return (
    <div
      id="modal-daily-checkin"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-t-[32px] sm:rounded-3xl bg-white dark:bg-[#0E1524] p-6 shadow-2xl border-t sm:border border-slate-200 dark:border-slate-800 pb-[max(env(safe-area-inset-bottom,0px),24px)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Daily Check-in
            </span>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              How did today feel?
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Daily Stats Summary */}
        <div className="mt-4 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 text-xs grid grid-cols-3 gap-2 text-center">
          <div>
            <span className="text-[10px] text-slate-400 block uppercase">Spent Today</span>
            <span className="font-extrabold text-slate-900 dark:text-white">
              {formatCurrency(todaySpent, profile.currency)}
            </span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block uppercase">Safe Target</span>
            <span className="font-extrabold text-slate-900 dark:text-white">
              {formatCurrency(summary.safeDailySpend, profile.currency)}
            </span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block uppercase">Difference</span>
            <span
              className={`font-extrabold ${
                diff >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'
              }`}
            >
              {diff >= 0 ? '+' : ''}
              {formatCurrency(diff, profile.currency)}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Mood Selector */}
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-2">
              Spending Emotion / State
            </label>
            <div className="grid grid-cols-4 gap-2 text-center">
              {[
                { id: 'good', label: 'Good', emoji: '😊' },
                { id: 'normal', label: 'Normal', emoji: '😐' },
                { id: 'stressed', label: 'Stressed', emoji: '😟' },
                { id: 'motivated', label: 'Motivated', emoji: '🔥' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMood(item.id as any)}
                  className={`p-2.5 rounded-2xl border text-xs font-bold transition-all ${
                    mood === item.id
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-700 dark:text-emerald-300 shadow-sm scale-105'
                      : 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <div className="text-xl mb-1">{item.emoji}</div>
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Unnecessary Spend Question */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-2">
              Did you spend unnecessarily today?
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setUnnecessarySpend(false)}
                className={`flex-1 py-2 rounded-xl text-xs font-bold border transition ${
                  !unnecessarySpend
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                }`}
              >
                No, all necessary
              </button>
              <button
                type="button"
                onClick={() => setUnnecessarySpend(true)}
                className={`flex-1 py-2 rounded-xl text-xs font-bold border transition ${
                  unnecessarySpend
                    ? 'bg-amber-600 text-white border-amber-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                }`}
              >
                Yes, some impulse
              </button>
            </div>

            {unnecessarySpend && (
              <div className="mt-3 space-y-2 animate-in fade-in">
                <input
                  type="number"
                  placeholder={`Amount (${profile.currency})`}
                  value={unnecessaryAmount}
                  onChange={(e) => setUnnecessaryAmount(e.target.value)}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 text-xs text-slate-900 dark:text-white outline-none"
                />
                <input
                  type="text"
                  placeholder="What triggered it? (e.g. food delivery, sales)"
                  value={unnecessaryReason}
                  onChange={(e) => setUnnecessaryReason(e.target.value)}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 text-xs text-slate-900 dark:text-white outline-none"
                />
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-emerald-600 text-white font-bold text-xs shadow-md active:scale-95 transition"
          >
            Save Check-in
          </button>
        </form>
      </div>
    </div>
  );
};
