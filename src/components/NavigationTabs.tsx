import { Store, Wallet, CalendarCheck2, GraduationCap } from 'lucide-react';

export type NavTab = 'marketplace' | 'wallet' | 'sessions' | 'mentor';

interface NavigationTabsProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  activeBookingsCount: number;
  mentorActionableCount: number;
  balance: number;
}

export function NavigationTabs({
  activeTab,
  onSelectTab,
  activeBookingsCount,
  mentorActionableCount,
  balance,
}: NavigationTabsProps) {
  const tabs: Array<{
    id: NavTab;
    label: string;
    icon: typeof Store;
    badge?: string;
    badgeClass?: string;
  }> = [
    {
      id: 'marketplace',
      label: 'Marketplace',
      icon: Store,
    },
    {
      id: 'wallet',
      label: 'Credit Wallet',
      icon: Wallet,
      badge: `${balance} cr`,
      badgeClass:
        'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/20',
    },
    {
      id: 'sessions',
      label: 'My Sessions',
      icon: CalendarCheck2,
      badge: activeBookingsCount > 0 ? `${activeBookingsCount}/3` : undefined,
      badgeClass:
        'bg-indigo-50 text-indigo-700 border-indigo-200/80 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/20',
    },
    {
      id: 'mentor',
      label: 'Mentor Desk',
      icon: GraduationCap,
      badge: mentorActionableCount > 0 ? `${mentorActionableCount}` : undefined,
      badgeClass:
        'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/20',
    },
  ];

  return (
    <nav
      aria-label="Primary navigation"
      className="border-b border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0F172A]/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="inline-flex max-w-full items-center gap-1 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-slate-100/90 dark:bg-slate-900/90 p-1 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs ring-1 ring-slate-200/80 dark:ring-slate-700'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${
                    isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'
                  }`}
                />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span
                    className={`rounded-md border px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${
                      tab.badgeClass ??
                      'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
