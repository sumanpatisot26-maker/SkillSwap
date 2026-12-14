import { Sun, Moon, Layers, Coins, ChevronDown, Compass, Menu } from 'lucide-react';
import type { Member, SkillSwapState } from '../types/skillswap';
import { getMemberBalance } from '../core/skillSwapEngine';

interface HeaderProps {
  state: SkillSwapState;
  activeMember: Member;
  activeBalance: number;
  darkMode: boolean;
  demoOpen: boolean;
  onToggleDarkMode: () => void;
  onSelectMember: (memberId: string) => void;
  onToggleDemo: () => void;
  onOpenMobileSidebar: () => void;
}

export function Header({
  state,
  activeMember,
  activeBalance,
  darkMode,
  demoOpen,
  onToggleDarkMode,
  onSelectMember,
  onToggleDemo,
  onOpenMobileSidebar,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 backdrop-blur-md bg-white/85 dark:bg-[#100D27]/90 border-b border-violet-200/80 dark:border-[#241044]">
      <div className="px-4 sm:px-6 lg:px-8 min-h-16 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Left: Mobile Sidebar Toggle + Logo + Roll No */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            aria-label="Open navigation menu"
            className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-xl border border-violet-200 dark:border-[#241044] bg-white dark:bg-[#241044]/60 text-[#100D27] dark:text-white hover:border-[#7138F5] cursor-pointer shrink-0"
          >
            <Menu className="h-4.5 w-4.5" />
          </button>

          <div className="lg:hidden flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#100D27] via-[#241044] to-[#7138F5] text-white shadow-sm">
            <Layers className="h-4.5 w-4.5 text-[#22D3EE]" />
          </div>

          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="lg:hidden font-display text-lg font-extrabold tracking-tight text-[#100D27] dark:text-white">
              SkillSwap
            </span>
            <span
              data-testid="roll-number-badge"
              className="inline-flex items-center rounded-lg bg-gradient-to-r from-[#100D27] to-[#241044] dark:from-[#7138F5]/25 dark:to-[#9333EA]/25 border border-[#7138F5]/40 px-2.5 py-1 font-mono text-[11px] font-bold tracking-tight text-[#22D3EE] shadow-xs"
            >
              Roll No: 2601040093
            </span>
            <span className="hidden xl:inline-block text-xs text-slate-500 dark:text-[#C4B5FD]/75 border-l border-violet-200 dark:border-[#241044] pl-2.5">
              Peer Skill Exchange &amp; Time-Credit Platform
            </span>
          </div>
        </div>

        {/* Right: Member Switcher + Balance + Explore Demo + Theme Toggle */}
        <div className="flex items-center gap-2 sm:gap-2.5 w-full sm:w-auto justify-between sm:justify-end">
          {/* Active Demo Member Selector */}
          <div className="relative flex items-center gap-2 rounded-xl border border-violet-200 dark:border-[#241044] bg-white dark:bg-[#191236] pl-2 pr-2.5 py-1.5 shadow-xs flex-1 sm:flex-initial min-w-0 hover:border-[#7138F5]/60 transition-colors">
            <div
              className={`h-6 w-6 shrink-0 rounded-full bg-gradient-to-br ${activeMember.avatarColor} flex items-center justify-center text-[10px] font-bold text-white ring-2 ring-white dark:ring-[#100D27]`}
              aria-hidden="true"
            >
              {activeMember.initials}
            </div>

            <div className="relative flex items-center min-w-0 flex-1">
              <label htmlFor="active-member-select" className="sr-only">
                Active Demo Member
              </label>
              <select
                id="active-member-select"
                value={activeMember.id}
                onChange={(e) => onSelectMember(e.target.value)}
                className="appearance-none bg-transparent pr-5 text-xs sm:text-sm font-semibold text-[#100D27] dark:text-white focus:outline-none cursor-pointer truncate w-full"
              >
                {state.members.map((member) => {
                  const bal = getMemberBalance(state, member.id);
                  return (
                    <option
                      key={member.id}
                      value={member.id}
                      className="bg-white dark:bg-[#100D27] text-[#100D27] dark:text-white"
                    >
                      {member.name} ({bal} cr)
                    </option>
                  );
                })}
              </select>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400 pointer-events-none absolute right-0" />
            </div>

            <span className="hidden md:inline-flex items-center gap-1 rounded-lg bg-violet-50 dark:bg-[#7138F5]/20 border border-violet-200 dark:border-[#7138F5]/40 px-2 py-0.5 font-mono text-xs font-bold tabular-nums text-[#7138F5] dark:text-[#22D3EE] shrink-0">
              <Coins className="h-3 w-3" />
              {activeBalance} cr
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleDemo}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-all cursor-pointer ${
                demoOpen
                  ? 'bg-[#22D3EE] text-[#100D27] shadow-sm'
                  : 'bg-gradient-to-r from-[#7138F5] to-[#9333EA] hover:from-[#5f2ce0] hover:to-[#7e22ce] text-white shadow-sm shadow-[#7138F5]/25'
              }`}
            >
              <Compass className="h-3.5 w-3.5" />
              <span>Explore Demo</span>
            </button>

            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-violet-200 dark:border-[#241044] bg-white dark:bg-[#191236] text-slate-700 dark:text-[#C4B5FD] hover:border-[#7138F5] hover:text-[#7138F5] dark:hover:text-[#22D3EE] transition-colors cursor-pointer"
            >
              {darkMode ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
