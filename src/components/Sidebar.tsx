import {
  LayoutDashboard,
  Store,
  Wallet,
  CalendarCheck2,
  GraduationCap,
  Layers,
  Compass,
  Coins,
  X,
  Mic,
} from 'lucide-react';
import type { Member } from '../types/skillswap';
import type { NavTab } from './NavigationTabs';
import { MentorAvatar } from './MentorAvatar';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  activeMember: Member;
  activeBalance: number;
  activeBookingsCount: number;
  mentorActionableCount: number;
  offersCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onStartDemo: () => void;
  onOpenAiVoice: () => void;
}

export function Sidebar({
  activeTab,
  onSelectTab,
  activeMember,
  activeBalance,
  activeBookingsCount,
  mentorActionableCount,
  offersCount,
  mobileOpen,
  onCloseMobile,
  onStartDemo,
  onOpenAiVoice,
}: SidebarProps) {
  const navItems: Array<{
    id: NavTab;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: string;
  }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'marketplace', label: 'Marketplace', icon: Store, badge: `${offersCount}` },
    { id: 'wallet', label: 'Credit Wallet', icon: Wallet, badge: `${activeBalance} cr` },
    {
      id: 'sessions',
      label: 'My Sessions',
      icon: CalendarCheck2,
      badge: `${activeBookingsCount}/3`,
    },
    {
      id: 'mentor',
      label: 'Mentor Desk',
      icon: GraduationCap,
      badge: mentorActionableCount > 0 ? `${mentorActionableCount}` : undefined,
    },
  ];

  const handleNavClick = (tab: NavTab) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  const sidebarBody = (
    <div className="flex h-full flex-col justify-between bg-gradient-to-b from-[#100D27] via-[#1B123B] to-[#241044] text-white p-4 border-r border-white/10">
      <div className="space-y-6">
        {/* Brand */}
        <div className="flex items-center justify-between px-2 pt-1">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#7138F5] to-[#22D3EE] shadow-md shadow-[#7138F5]/30">
              <Layers className="h-4.5 w-4.5 text-white" />
            </div>
            <div>
              <span className="font-display text-base font-extrabold tracking-tight block leading-none">
                SkillSwap
              </span>
              <span className="font-mono text-[10px] text-[#C4B5FD] tracking-wide">
                Roll No: 2601040093
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="lg:hidden rounded-lg p-1.5 text-[#C4B5FD] hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Sidebar navigation" className="space-y-1.5">
          <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-[#C4B5FD]/60 mb-2">
            Platform
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-[#7138F5] to-[#9333EA] text-white shadow-md shadow-[#7138F5]/30 ring-1 ring-white/20'
                    : 'text-[#C4B5FD]/85 hover:bg-white/8 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-[#22D3EE]' : 'text-[#C4B5FD]/70'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge && (
                  <span
                    className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-bold ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-white/8 text-[#22D3EE]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Active Member Card & Demo Trigger */}
      <div className="space-y-3 pt-4 border-t border-white/10">
        <div className="rounded-xl bg-white/8 border border-white/10 p-3 space-y-2">
          <div className="flex items-center gap-2.5">
            <MentorAvatar
              member={activeMember}
              sizeClass="h-9 w-9"
              textClass="text-xs"
              ringClass="ring-2 ring-white/25"
            />
            <div className="min-w-0">
              <p className="text-xs font-bold text-white truncate">{activeMember.name}</p>
              <p className="text-[10px] text-[#C4B5FD]/80 truncate">{activeMember.role}</p>
            </div>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-[#100D27]/70 px-2.5 py-1.5 text-xs">
            <span className="text-[#C4B5FD]/80 flex items-center gap-1">
              <Coins className="h-3.5 w-3.5 text-[#22D3EE]" />
              Balance
            </span>
            <span className="font-mono font-bold text-[#22D3EE] tabular-nums">
              {activeBalance} credits
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onOpenAiVoice();
            onCloseMobile();
          }}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#7138F5] to-[#22D3EE] px-3 py-2.5 text-xs font-extrabold text-white shadow-sm hover:opacity-95 transition-opacity cursor-pointer"
        >
          <Mic className="h-4 w-4" />
          <span>AI Voice Finder</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onStartDemo();
            onCloseMobile();
          }}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white/10 hover:bg-[#7138F5] border border-white/15 px-3 py-2.5 text-xs font-bold text-white transition-colors cursor-pointer"
        >
          <Compass className="h-4 w-4 text-[#22D3EE]" />
          <span>Explore Demo</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {sidebarBody}
      </aside>

      {/* Mobile Collapsible Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#100D27]/70"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            {sidebarBody}
          </aside>
        </div>
      )}
    </>
  );
}
