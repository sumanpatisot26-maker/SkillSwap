import { RotateCcw, Sun, Moon, Layers, Coins, ChevronDown } from 'lucide-react';
import type { Member, SkillSwapState } from '../types/skillswap';
import { getMemberBalance } from '../core/skillSwapEngine';

interface HeaderProps {
  state: SkillSwapState;
  activeMember: Member;
  activeBalance: number;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onSelectMember: (memberId: string) => void;
  onRequestReset: () => void;
}

export function Header({
  state,
  activeMember,
  activeBalance,
  darkMode,
  onToggleDarkMode,
  onSelectMember,
  onRequestReset,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 backdrop-blur-md bg-white/85 dark:bg-slate-900/85 border-b border-slate-200/80 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-auto min-h-16 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Left: Brand + Roll Number */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 to-indigo-600 text-white shadow-sm ring-1 ring-inset ring-white/15">
            <Layers className="h-4.5 w-4.5 text-indigo-200" />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <span className="font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
              SkillSwap
            </span>
            <span
              data-testid="roll-number-badge"
              className="inline-flex items-center rounded-md bg-slate-900 dark:bg-indigo-500/15 border border-slate-800 dark:border-indigo-400/30 px-2.5 py-0.5 font-mono text-[11px] font-semibold tracking-tight text-white dark:text-indigo-300 shadow-xs"
            >
              Roll No: 2601040093
            </span>
            <span className="hidden xl:inline-block text-xs text-slate-500 dark:text-slate-400 border-l border-slate-200 dark:border-slate-700 pl-2.5">
              Exchange Skills. Share Knowledge.
            </span>
          </div>
        </div>

        {/* Right: Member Switcher + Credit Pill + Theme + Reset */}
        <div className="flex items-center gap-2 sm:gap-2.5 w-full sm:w-auto justify-between sm:justify-end">
          {/* Active Member Selector */}
          <div className="relative flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-950/70 pl-2 pr-2.5 py-1.5 shadow-xs flex-1 sm:flex-initial min-w-0 hover:border-slate-300 dark:hover:border-slate-600 transition-colors">
            <div
              className={`h-6 w-6 shrink-0 rounded-full bg-gradient-to-br ${activeMember.avatarColor} flex items-center justify-center text-[10px] font-bold text-white ring-2 ring-white dark:ring-slate-900`}
              aria-hidden="true"
            >
              {activeMember.initials}
            </div>

            <div className="relative flex items-center min-w-0 flex-1">
              <label htmlFor="active-member-select" className="sr-only">
                Active Member
              </label>
              <select
                id="active-member-select"
                value={activeMember.id}
                onChange={(e) => onSelectMember(e.target.value)}
                className="appearance-none bg-transparent pr-5 text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 focus:outline-none cursor-pointer truncate w-full"
              >
                {state.members.map((member) => {
                  const bal = getMemberBalance(state, member.id);
                  return (
                    <option
                      key={member.id}
                      value={member.id}
                      className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    >
                      {member.name} ({bal} cr)
                    </option>
                  );
                })}
              </select>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400 pointer-events-none absolute right-0" />
            </div>

            <span className="hidden md:inline-flex items-center gap-1 rounded-lg bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200/80 dark:border-indigo-400/20 px-2 py-0.5 font-mono text-xs font-semibold tabular-nums text-indigo-700 dark:text-indigo-300 shrink-0">
              <Coins className="h-3 w-3" />
              {activeBalance} cr
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-950/70 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              {darkMode ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={onRequestReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-950/70 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 dark:hover:border-rose-800 dark:hover:bg-rose-950/40 dark:hover:text-rose-300 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset Demo</span>
              <span className="sm:hidden">Reset</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
