import { Sun, Moon, Layers, Coins, ChevronDown, Compass, Menu, MapPin, Mic } from 'lucide-react';
import type { CityLocation, Member, SkillSwapState } from '../types/skillswap';
import { LOCATIONS, getMemberBalance } from '../core/skillSwapEngine';
import { MentorAvatar } from './MentorAvatar';

interface HeaderProps {
  state: SkillSwapState;
  activeMember: Member;
  activeBalance: number;
  selectedLocation: 'All' | CityLocation;
  darkMode: boolean;
  demoOpen: boolean;
  onSelectLocation: (location: 'All' | CityLocation) => void;
  onToggleDarkMode: () => void;
  onSelectMember: (memberId: string) => void;
  onToggleDemo: () => void;
  onOpenAiVoice: () => void;
  onOpenMobileSidebar: () => void;
}

export function Header({
  state,
  activeMember,
  activeBalance,
  selectedLocation,
  darkMode,
  demoOpen,
  onSelectLocation,
  onToggleDarkMode,
  onSelectMember,
  onToggleDemo,
  onOpenAiVoice,
  onOpenMobileSidebar,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 backdrop-blur-md bg-[#241242]/92 dark:bg-[#100D27]/90 border-b border-[#C4B5FD]/30 dark:border-[#241044] shadow-md shadow-[#1B0D36]/20">
      <div className="px-3 sm:px-6 lg:px-8 min-h-16 py-2.5 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
        {/* Left: Mobile Sidebar Toggle + Logo + Roll No */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            aria-label="Open navigation menu"
            className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#C4B5FD]/35 dark:border-[#241044] bg-[#361E63] dark:bg-[#241044]/60 text-white hover:border-[#FFBF45] dark:hover:border-[#7138F5] cursor-pointer shrink-0"
          >
            <Menu className="h-4.5 w-4.5" />
          </button>

          <div className="lg:hidden flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#3D1D72] via-[#7138F5] to-[#FFBF45] dark:from-[#100D27] dark:via-[#241044] dark:to-[#7138F5] text-white shadow-sm">
            <Layers className="h-4.5 w-4.5 text-[#FFBF45] dark:text-[#22D3EE]" />
          </div>

          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="lg:hidden font-display text-lg font-extrabold tracking-tight text-white">
              SkillSwap
            </span>
            <span
              data-testid="roll-number-badge"
              className="inline-flex items-center rounded-lg bg-[#1A0D33] dark:bg-gradient-to-r dark:from-[#7138F5]/25 dark:to-[#9333EA]/25 border border-[#FFBF45]/60 dark:border-[#7138F5]/40 px-2 sm:px-2.5 py-1 font-mono text-[10px] sm:text-[11px] font-bold tracking-tight text-[#FFBF45] dark:text-[#22D3EE] shadow-xs whitespace-nowrap"
            >
              Roll No: 2601040093
            </span>
            <span className="hidden xl:inline-block text-xs text-[#E4D9FF]/85 dark:text-[#C4B5FD]/75 border-l border-[#C4B5FD]/30 dark:border-[#241044] pl-2.5">
              Peer Skill Exchange &amp; Time-Credit Platform
            </span>
          </div>
        </div>

        {/* Right: Location Selector + Member Switcher + Balance + Explore Demo + Theme Toggle */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 w-full sm:w-auto justify-between sm:justify-end">
          {/* Location Area Selector */}
          <div className="relative hidden md:flex items-center gap-1.5 rounded-xl border border-[#C4B5FD]/35 dark:border-[#241044] bg-[#361E63]/90 dark:bg-[#191236] px-2.5 py-1.5 shadow-xs hover:border-[#FFBF45]/70 dark:hover:border-[#7138F5]/60 transition-colors">
            <MapPin className="h-3.5 w-3.5 text-[#FFBF45] dark:text-[#22D3EE] shrink-0" />
            <label htmlFor="header-location-select" className="sr-only">
              Select Your Location
            </label>
            <select
              id="header-location-select"
              value={selectedLocation}
              onChange={(e) => onSelectLocation(e.target.value as 'All' | CityLocation)}
              className="appearance-none bg-transparent pr-4 text-xs font-semibold text-white focus:outline-none cursor-pointer"
            >
              <option value="All" className="bg-[#241242] dark:bg-[#100D27] text-white">
                All Areas
              </option>
              {LOCATIONS.map((city) => (
                <option key={city} value={city} className="bg-[#241242] dark:bg-[#100D27] text-white">
                  {city}
                </option>
              ))}
            </select>
            <ChevronDown className="h-3 w-3 text-[#E4D9FF] dark:text-slate-400 pointer-events-none absolute right-2" />
          </div>

          {/* Active Demo Member Selector */}
          <div className="relative flex items-center gap-2 rounded-xl border border-[#C4B5FD]/35 dark:border-[#241044] bg-[#361E63]/90 dark:bg-[#191236] pl-2 pr-2.5 py-1.5 shadow-xs flex-1 sm:flex-initial min-w-0 max-w-full hover:border-[#FFBF45]/70 dark:hover:border-[#7138F5]/60 transition-colors">
            <MentorAvatar
              member={activeMember}
              sizeClass="h-6 w-6"
              textClass="text-[10px]"
              ringClass="ring-1 ring-[#FFBF45]/60 dark:ring-[#7138F5]/40"
            />

            <div className="relative flex items-center min-w-0 flex-1">
              <label htmlFor="active-member-select" className="sr-only">
                Active Demo Member
              </label>
              <select
                id="active-member-select"
                value={activeMember.id}
                onChange={(e) => onSelectMember(e.target.value)}
                className="appearance-none bg-transparent pr-5 text-xs sm:text-sm font-semibold text-white focus:outline-none cursor-pointer truncate w-full"
              >
                {state.members.map((member) => {
                  const bal = getMemberBalance(state, member.id);
                  return (
                    <option
                      key={member.id}
                      value={member.id}
                      className="bg-[#241242] dark:bg-[#100D27] text-white"
                    >
                      {member.name} ({bal} cr)
                    </option>
                  );
                })}
              </select>
              <ChevronDown className="h-3.5 w-3.5 text-[#E4D9FF] dark:text-slate-400 pointer-events-none absolute right-0" />
            </div>

            <span className="hidden md:inline-flex items-center gap-1 rounded-lg bg-[#1A0D33] dark:bg-[#7138F5]/20 border border-[#FFBF45]/50 dark:border-[#7138F5]/40 px-2 py-0.5 font-mono text-xs font-bold tabular-nums text-[#FFBF45] dark:text-[#22D3EE] shrink-0">
              <Coins className="h-3 w-3" />
              {activeBalance} cr
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onOpenAiVoice}
              aria-label="Open AI Voice Mentor Finder"
              title="AI Voice Mentor Finder"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#FFBF45]/55 dark:border-cyan-400/50 bg-[#1A0D33] dark:bg-[#22D3EE]/15 px-2.5 py-2 text-xs font-bold text-[#FFBF45] dark:text-[#22D3EE] hover:border-[#FFBF45] dark:hover:border-[#22D3EE] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Mic className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">AI Voice</span>
            </button>

            <button
              type="button"
              onClick={onToggleDemo}
              className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 sm:px-3 py-2 text-xs font-extrabold whitespace-nowrap transition-all cursor-pointer ${
                demoOpen
                  ? 'bg-white text-[#1B0D36] dark:bg-[#22D3EE] dark:text-[#100D27] shadow-sm'
                  : 'bg-gradient-to-r from-[#FFBF45] to-[#F59E0B] text-[#1B0D36] hover:brightness-105 dark:bg-gradient-to-r dark:from-[#7138F5] dark:to-[#9333EA] dark:hover:from-[#5f2ce0] dark:hover:to-[#7e22ce] dark:text-white shadow-sm shadow-[#FFBF45]/25 dark:shadow-[#7138F5]/25'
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
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#FFBF45]/45 dark:border-[#241044] bg-[#361E63] dark:bg-[#191236] text-[#FFBF45] dark:text-[#C4B5FD] hover:border-[#FFBF45] dark:hover:border-[#7138F5] dark:hover:text-[#22D3EE] transition-colors cursor-pointer"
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
