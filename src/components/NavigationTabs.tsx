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
    badgeTone?: string;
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
      badgeTone: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
    },
    {
      id: 'sessions',
      label: 'My Sessions',
      icon: CalendarCheck2,
      badge: activeBookingsCount > 0 ? `${activeBookingsCount}/3` : undefined,
      badgeTone: 'bg-violet-100 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300',
    },
    {
      id: 'mentor',
      label: 'Mentor Desk',
      icon: GraduationCap,
      badge: mentorActionableCount > 0 ? `${mentorActionableCount}` : undefined,
      badgeTone: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-300',
    },
  ];

  return (
    <nav aria-label="Primary navigation" className="border-b border-violet-200/70 dark:border-slate-800 bg-white/95 dark:bg-[#111329]/95">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto py-2 no-scrollbar">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-[#111329] to-[#28245C] text-white shadow-md shadow-violet-500/15 dark:from-[#8B5CF6] dark:to-indigo-600'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-violet-100/70 dark:hover:bg-slate-800/80 hover:text-[#111329] dark:hover:text-white'
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? 'text-[#22D3EE] dark:text-white' : ''}`} />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : tab.badgeTone ?? 'bg-slate-100 text-slate-700'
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
