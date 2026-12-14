import {
  LayoutDashboard,
  Store,
  Wallet,
  CalendarCheck2,
  GraduationCap,
} from 'lucide-react';

export type NavTab = 'dashboard' | 'marketplace' | 'wallet' | 'sessions' | 'mentor';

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
    icon: typeof LayoutDashboard;
    badge?: string;
  }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'marketplace', label: 'Marketplace', icon: Store },
    { id: 'wallet', label: 'Credit Wallet', icon: Wallet, badge: `${balance} cr` },
    {
      id: 'sessions',
      label: 'My Sessions',
      icon: CalendarCheck2,
      badge: activeBookingsCount > 0 ? `${activeBookingsCount}/3` : undefined,
    },
    {
      id: 'mentor',
      label: 'Mentor Desk',
      icon: GraduationCap,
      badge: mentorActionableCount > 0 ? `${mentorActionableCount}` : undefined,
    },
  ];

  return (
    <nav
      aria-label="Quick navigation"
      className="lg:hidden border-b border-[#C4B5FD]/25 dark:border-[#241044] bg-[#2D1752]/95 dark:bg-[#100D27]/95"
    >
      <div className="px-4 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? 'bg-gradient-to-r from-[#FFBF45] to-[#F59E0B] text-[#1B0D36] font-extrabold dark:from-[#7138F5] dark:to-[#9333EA] dark:text-white shadow-sm'
                  : 'text-[#E5DAFF] dark:text-[#C4B5FD]/80 hover:bg-white/10 dark:hover:bg-[#241044]'
              }`}
            >
              <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-[#1B0D36] dark:text-[#22D3EE]' : ''}`} />
              <span>{tab.label}</span>
              {tab.badge && (
                <span
                  className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                    isActive
                      ? 'bg-[#1B0D36]/15 text-[#1B0D36] dark:bg-white/20 dark:text-white'
                      : 'bg-[#1A0D33] text-[#FFBF45] dark:bg-[#241044] dark:text-[#22D3EE]'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
