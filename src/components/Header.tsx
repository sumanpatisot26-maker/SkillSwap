import { RotateCcw, Sun, Moon, Sparkles, UserCheck, Coins } from 'lucide-react';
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
    <header className="sticky top-0 z-30 border-b border-violet-200/80 dark:border-slate-800 bg-white/95 dark:bg-[#111329]/95">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Brand + Roll Number Badge */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#111329] via-[#28245C] to-[#8B5CF6] text-white shadow-md shadow-violet-500/20">
              <Sparkles className="h-5 w-5 text-[#22D3EE]" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-[#111329] dark:text-white">
                  SkillSwap
                </span>
                <span
                  data-testid="roll-number-badge"
                  className="inline-flex items-center rounded-full bg-[#111329] dark:bg-violet-600/30 border border-[#8B5CF6]/50 px-2.5 py-0.5 text-xs font-bold tracking-wide text-[#22D3EE] shadow-sm"
                >
                  Roll No: 2601040093
                </span>
              </div>
              <p className="hidden sm:block text-xs text-slate-500 dark:text-slate-400 truncate">
                Exchange Skills. Share Knowledge. Grow Together.
              </p>
            </div>
          </div>

          {/* Right Controls: Active Member Switcher, Theme Toggle, Reset Demo */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto justify-between sm:justify-end">
            {/* Active Member Dropdown */}
            <div className="flex items-center gap-2 rounded-xl border border-violet-200 dark:border-slate-700 bg-[#F5F3FF]/80 dark:bg-slate-900/80 px-2.5 py-1.5 shadow-sm flex-1 sm:flex-initial min-w-0">
              <div
                className={`h-7 w-7 shrink-0 rounded-lg bg-gradient-to-br ${activeMember.avatarColor} flex items-center justify-center text-[11px] font-bold text-white shadow-sm`}
                aria-hidden="true"
              >
                {activeMember.initials}
              </div>
              <div className="flex flex-col min-w-0 flex-1">
                <label
                  htmlFor="active-member-select"
                  className="text-[10px] font-semibold uppercase tracking-wider text-violet-700 dark:text-cyan-300 flex items-center gap-1"
                >
                  <UserCheck className="h-3 w-3" />
                  Active Member
                </label>
                <select
                  id="active-member-select"
                  value={activeMember.id}
                  onChange={(e) => onSelectMember(e.target.value)}
                  className="bg-transparent text-xs sm:text-sm font-semibold text-[#111329] dark:text-white focus:outline-none cursor-pointer truncate pr-1"
                >
                  {state.members.map((member) => {
                    const bal = getMemberBalance(state, member.id);
                    return (
                      <option
                        key={member.id}
                        value={member.id}
                        className="bg-white dark:bg-slate-900 text-[#111329] dark:text-white"
                      >
                        {member.name} ({bal} cr)
                      </option>
                    );
                  })}
                </select>
              </div>
              <span className="hidden md:inline-flex items-center gap-1 rounded-lg bg-white dark:bg-slate-800 border border-violet-200 dark:border-slate-700 px-2 py-1 text-xs font-bold text-[#28245C] dark:text-cyan-300 shrink-0">
                <Coins className="h-3.5 w-3.5 text-[#8B5CF6]" />
                {activeBalance} cr
              </span>
            </div>

            {/* Theme Toggle + Reset */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onToggleDarkMode}
                aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-[#8B5CF6] hover:text-[#8B5CF6] transition-colors cursor-pointer"
              >
                {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={onRequestReset}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 px-3 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/60 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Demo Data</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
