import React from 'react';
import { Home, ReceiptText, PieChart, Target, Plus, BarChart3 } from 'lucide-react';

export type TabType = 'home' | 'transactions' | 'budget' | 'goals' | 'savings' | 'insights';

interface NavbarProps {
  activeTab?: TabType;
  currentTab?: TabType;
  onSelectTab?: (tab: TabType) => void;
  onChangeTab?: (tab: TabType) => void;
  onOpenQuickAdd: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  currentTab,
  onSelectTab,
  onChangeTab,
  onOpenQuickAdd,
}) => {
  const current = activeTab || currentTab || 'home';
  const handleTabSelect = onSelectTab || onChangeTab || (() => {});

  const isHome = current === 'home';
  const isTransactions = current === 'transactions';
  const isBudget = current === 'budget';
  const isSavings = current === 'goals' || current === 'savings';
  const isInsights = current === 'insights';

  return (
    <nav
      id="bottom-navbar"
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/90 dark:bg-[#090E17]/95 backdrop-blur-xl border-t border-slate-200/80 dark:border-slate-800/80 pb-[max(env(safe-area-inset-bottom,0px),8px)] pt-1.5 shadow-[0_-4px_24px_rgba(0,0,0,0.06)] dark:shadow-[0_-4px_24px_rgba(0,0,0,0.4)]"
    >
      <div className="max-w-md mx-auto px-2 flex items-center justify-between relative">
        {/* Tab 1: Home */}
        <button
          id="nav-tab-home"
          onClick={() => handleTabSelect('home')}
          className={`flex flex-col items-center justify-center flex-1 py-1 min-h-[46px] transition-colors ${
            isHome
              ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <Home className={`w-5 h-5 ${isHome ? 'stroke-[2.5]' : 'stroke-2'}`} />
          <span className="text-[10px] mt-1">Home</span>
        </button>

        {/* Tab 2: Transactions */}
        <button
          id="nav-tab-transactions"
          onClick={() => handleTabSelect('transactions')}
          className={`flex flex-col items-center justify-center flex-1 py-1 min-h-[46px] transition-colors ${
            isTransactions
              ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <ReceiptText className={`w-5 h-5 ${isTransactions ? 'stroke-[2.5]' : 'stroke-2'}`} />
          <span className="text-[10px] mt-1">History</span>
        </button>

        {/* Central Floating Quick Add Button */}
        <div className="flex-1 flex justify-center -mt-5">
          <button
            id="btn-quick-add-fab"
            onClick={onOpenQuickAdd}
            className="w-12 h-12 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center shadow-lg shadow-emerald-600/30 hover:shadow-emerald-600/50 active:scale-95 transition-all border-4 border-[#F8FAFC] dark:border-[#090E17]"
            aria-label="Add transaction or entry"
          >
            <Plus className="w-6 h-6 stroke-[2.75]" />
          </button>
        </div>

        {/* Tab 3: Budget */}
        <button
          id="nav-tab-budget"
          onClick={() => handleTabSelect('budget')}
          className={`flex flex-col items-center justify-center flex-1 py-1 min-h-[46px] transition-colors ${
            isBudget
              ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <PieChart className={`w-5 h-5 ${isBudget ? 'stroke-[2.5]' : 'stroke-2'}`} />
          <span className="text-[10px] mt-1">Budget</span>
        </button>

        {/* Tab 4: Goals / Savings */}
        <button
          id="nav-tab-goals"
          onClick={() => handleTabSelect('goals')}
          className={`flex flex-col items-center justify-center flex-1 py-1 min-h-[46px] transition-colors ${
            isSavings
              ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <Target className={`w-5 h-5 ${isSavings ? 'stroke-[2.5]' : 'stroke-2'}`} />
          <span className="text-[10px] mt-1">Savings</span>
        </button>

        {/* Tab 5: Insights */}
        <button
          id="nav-tab-insights"
          onClick={() => handleTabSelect('insights')}
          className={`flex flex-col items-center justify-center flex-1 py-1 min-h-[46px] transition-colors ${
            isInsights
              ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <BarChart3 className={`w-5 h-5 ${isInsights ? 'stroke-[2.5]' : 'stroke-2'}`} />
          <span className="text-[10px] mt-1">Insights</span>
        </button>
      </div>
    </nav>
  );
};
