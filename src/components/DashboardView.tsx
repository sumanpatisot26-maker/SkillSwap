import { useMemo } from 'react';
import {
  Activity,
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpenCheck,
  CalendarCheck2,
  CheckCircle2,
  Coins,
  Compass,
  Crown,
  Flame,
  GraduationCap,
  Lock,
  MapPin,
  Medal,
  Mic,
  Repeat2,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  Trophy,
  Users,
  Wallet,
  XCircle,
} from 'lucide-react';
import type { CityLocation, Member, SkillOffer, SkillSwapState } from '../types/skillswap';
import {
  LOCATIONS,
  MAX_ACTIVE_BOOKINGS,
  getOpenFutureSlotsCount,
  getTopMentorsLeaderboard,
} from '../core/skillSwapEngine';
import {
  getBestMentorsByLocation,
  getMemberAchievements,
  getPlatformImpactStats,
  getRecentLearningActivity,
  type AchievementBadge,
} from '../core/analytics';
import { useAnimatedNumber } from '../hooks/useAnimatedNumber';
import { formatShortDateTime } from '../utils/format';
import { HOW_IT_WORKS_IMAGES } from '../utils/media';
import { SmartImage } from './SmartImage';
import { MentorAvatar } from './MentorAvatar';
import { HeroCarousel } from './HeroCarousel';
import { AiVideoAdStudio } from './AiVideoAdStudio';
import type { NavTab } from './NavigationTabs';

interface DashboardViewProps {
  state: SkillSwapState;
  activeMember: Member;
  activeBalance: number;
  activeBookingsCount: number;
  selectedLocation: 'All' | CityLocation;
  onSelectLocation: (location: 'All' | CityLocation) => void;
  onOpenOffer: (offer: SkillOffer) => void;
  onNavigateTab: (tab: NavTab) => void;
  onStartDemo: () => void;
  onOpenAiVoice: (prompt?: string) => void;
}

const BADGE_ICONS: Record<AchievementBadge['id'], typeof Award> = {
  'first-session': CheckCircle2,
  'knowledge-sharer': Share2,
  'top-mentor': Crown,
  'active-learner': Flame,
};

const PODIUM_STYLES = [
  {
    card: 'border-[#FFBF45]/75 dark:border-amber-400/45 bg-gradient-to-b from-[#251346] via-[#2D1855] to-[#1D0F38] text-white dark:bg-gradient-to-b dark:from-amber-500/10 dark:via-[#191236] dark:to-[#130E2D]',
    badge: 'bg-gradient-to-r from-[#FFBF45] to-[#F59E0B] text-[#1B0D36]',
    label: '#1 · Gold Mentor',
    ring: 'ring-[#FFBF45]',
    medalColor: 'text-[#FFBF45]',
    locationText: 'text-[#E9DDFD] dark:text-[#C4B5FD]',
    titleText: 'text-white',
    roleText: 'text-[#E5DAFF] dark:text-[#C4B5FD]/80',
    offerText: 'text-[#FFBF45] dark:text-[#22D3EE]',
    statBox: 'bg-white/10 dark:bg-[#100D27]/70',
    statLabel: 'text-[#E5DAFF]/75 dark:text-slate-400',
    statNum: 'text-white',
    earnedBox: 'bg-[#FFBF45]/15 dark:bg-emerald-500/10',
    earnedLabel: 'text-[#FFBF45] dark:text-emerald-300/80',
    earnedNum: 'text-[#FFBF45] dark:text-[#22D3EE]',
  },
  {
    card: 'border-[#C4B5FD] dark:border-slate-400/40 bg-[#EFE9FC]/95 text-[#1F0F3D] dark:text-white dark:bg-gradient-to-b dark:from-slate-400/10 dark:via-[#191236] dark:to-[#130E2D]',
    badge: 'bg-gradient-to-r from-[#E9DDFD] to-[#C4B5FD] text-[#1F0F3D]',
    label: '#2 · Silver Mentor',
    ring: 'ring-[#7138F5] dark:ring-slate-300',
    medalColor: 'text-[#7138F5] dark:text-slate-400',
    locationText: 'text-[#4B3278] dark:text-[#C4B5FD]',
    titleText: 'text-[#1F0F3D] dark:text-white',
    roleText: 'text-[#5A4288] dark:text-[#C4B5FD]/80',
    offerText: 'text-[#7138F5] dark:text-[#22D3EE]',
    statBox: 'bg-white/80 dark:bg-[#100D27]/70',
    statLabel: 'text-[#5A4288] dark:text-slate-400',
    statNum: 'text-[#1F0F3D] dark:text-white',
    earnedBox: 'bg-[#28154C] dark:bg-emerald-500/10',
    earnedLabel: 'text-[#FFBF45] dark:text-emerald-300/80',
    earnedNum: 'text-[#FFBF45] dark:text-[#22D3EE]',
  },
  {
    card: 'border-[#F472B6]/45 dark:border-orange-400/40 bg-gradient-to-b from-[#331B5E]/95 to-[#241242]/95 text-white dark:bg-gradient-to-b dark:from-orange-500/10 dark:via-[#191236] dark:to-[#130E2D]',
    badge: 'bg-gradient-to-r from-[#EC4899] to-[#9333EA] text-white',
    label: '#3 · Bronze Mentor',
    ring: 'ring-[#F472B6] dark:ring-orange-400',
    medalColor: 'text-[#FFBF45] dark:text-orange-400',
    locationText: 'text-[#E9DDFD] dark:text-[#C4B5FD]',
    titleText: 'text-white',
    roleText: 'text-[#E5DAFF] dark:text-[#C4B5FD]/80',
    offerText: 'text-[#FFBF45] dark:text-[#22D3EE]',
    statBox: 'bg-white/10 dark:bg-[#100D27]/70',
    statLabel: 'text-[#E5DAFF]/75 dark:text-slate-400',
    statNum: 'text-white',
    earnedBox: 'bg-[#FFBF45]/15 dark:bg-emerald-500/10',
    earnedLabel: 'text-[#FFBF45] dark:text-emerald-300/80',
    earnedNum: 'text-[#FFBF45] dark:text-[#22D3EE]',
  },
];

export function DashboardView({
  state,
  activeMember,
  activeBalance,
  activeBookingsCount,
  selectedLocation,
  onSelectLocation,
  onOpenOffer,
  onNavigateTab,
  onStartDemo,
  onOpenAiVoice,
}: DashboardViewProps) {
  const now = Date.now();
  const impact = useMemo(() => getPlatformImpactStats(state), [state]);
  const topMentors = useMemo(
    () => getTopMentorsLeaderboard(state).slice(0, 3),
    [state]
  );
  const regionalMentors = useMemo(
    () => getBestMentorsByLocation(state, selectedLocation, now).slice(0, 6),
    [state, selectedLocation, now]
  );
  const achievements = useMemo(
    () => getMemberAchievements(state, activeMember.id),
    [state, activeMember.id]
  );
  const activity = useMemo(() => getRecentLearningActivity(state), [state]);

  const totalOpenSlots = useMemo(
    () =>
      state.offers.reduce(
        (sum, o) => sum + getOpenFutureSlotsCount(o, state.bookings, now),
        0
      ),
    [state.offers, state.bookings, now]
  );

  // Animated count-up statistics
  const animExchanges = useAnimatedNumber(impact.completedExchanges);
  const animSessions = useAnimatedNumber(impact.completedSessions);
  const animMentors = useAnimatedNumber(impact.activeMentors);
  const animCredits = useAnimatedNumber(impact.totalCreditsExchanged);

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  const howItWorksSteps = [
    {
      num: '01',
      title: 'Share Your Skills',
      desc: 'Publish 30 or 60-minute peer sessions on Mentor Desk with open weekly slots.',
      icon: Share2,
      gradient: 'from-[#7138F5] to-[#9333EA]',
      image: HOW_IT_WORKS_IMAGES.share,
    },
    {
      num: '02',
      title: 'Exchange Time Credits',
      desc: 'Book sessions for 1–5 credits with clash checks and 2-hour refund protection.',
      icon: Coins,
      gradient: 'from-[#9333EA] to-[#22D3EE]',
      image: HOW_IT_WORKS_IMAGES.exchange,
    },
    {
      num: '03',
      title: 'Learn Something New',
      desc: 'Complete sessions to transfer mentor credits, rate mentors, and unlock badges.',
      icon: GraduationCap,
      gradient: 'from-[#22D3EE] to-emerald-500',
      image: HOW_IT_WORKS_IMAGES.learn,
    },
  ];

  return (
    <div className="space-y-7 animate-section-in">
      {/* 1. TWO-COLUMN PHOTOGRAPHIC HERO SECTION */}
      <section className="relative overflow-hidden rounded-3xl border border-[#FFBF45]/45 dark:border-[#7138F5]/35 bg-gradient-to-br from-[#1B0D36] via-[#2B1554] to-[#4A2585] dark:bg-none dark:bg-[#150F2E] p-4 sm:p-8 lg:p-10 shadow-2xl shadow-[#1B0D36]/35">
        {/* Soft glowing decorative elements */}
        <div
          aria-hidden="true"
          className="absolute -right-20 -top-24 h-96 w-96 rounded-full bg-gradient-to-br from-[#FFBF45]/25 via-[#EC4899]/18 to-[#7138F5]/20 dark:from-[#7138F5]/15 dark:via-[#9333EA]/12 dark:to-[#22D3EE]/15 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute -left-24 -bottom-24 h-72 w-72 rounded-full bg-gradient-to-tr from-[#A855F7]/20 via-[#FFBF45]/12 to-transparent pointer-events-none dark:hidden"
        />

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-center">
          {/* LEFT COLUMN: Crisp Copy, CTAs, Trust Indicators */}
          <div className="lg:col-span-6 min-w-0 space-y-4 sm:space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 dark:bg-[#7138F5]/20 border border-[#FFBF45]/45 dark:border-[#7138F5]/40 px-3 py-1 text-xs font-bold text-[#FFBF45] dark:text-[#22D3EE]">
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                Welcome back, {activeMember.name}
              </span>
              <span className="rounded-full bg-[#150A28] dark:bg-[#241044] border border-[#FFBF45]/50 dark:border-transparent px-3 py-1 font-mono text-[11px] font-bold text-[#FFBF45] dark:text-[#22D3EE]">
                Roll No: 2601040093
              </span>
            </div>

            <h1 className="font-display text-[26px] sm:text-4xl lg:text-[42px] xl:text-[44px] font-extrabold tracking-tight text-white leading-[1.12] break-words">
              Exchange Skills.{' '}
              <span className="bg-gradient-to-r from-[#FFBF45] via-[#FFD87A] to-[#F472B6] dark:from-[#7138F5] dark:via-[#9333EA] dark:to-[#22D3EE] bg-clip-text text-transparent">
                Empower Each Other.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-[#E9DDFD] dark:text-[#C4B5FD] max-w-xl leading-relaxed">
              Learn something new, share what you know, and grow together through fair 1-on-1 peer mentoring backed by time credits.
            </p>

            {/* Primary & Secondary Action Buttons */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigateTab('marketplace')}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#FFBF45] to-[#F59E0B] text-[#1B0D36] hover:brightness-105 dark:from-[#7138F5] dark:to-[#9333EA] dark:hover:from-[#5f2ce0] dark:hover:to-[#7e22ce] dark:text-white px-5 py-3 text-xs sm:text-sm font-extrabold shadow-lg shadow-[#FFBF45]/25 dark:shadow-[#7138F5]/25 transition-all cursor-pointer"
              >
                <Store className="h-4 w-4 text-[#1B0D36] dark:text-[#22D3EE]" />
                <span>Explore Marketplace</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onStartDemo}
                className="inline-flex items-center gap-2 rounded-xl border border-[#C4B5FD]/50 dark:border-[#7138F5]/50 bg-white/12 dark:bg-[#241044] hover:border-[#FFBF45] dark:hover:border-[#7138F5] px-5 py-3 text-xs sm:text-sm font-bold text-white dark:text-[#22D3EE] backdrop-blur-xs transition-all cursor-pointer"
              >
                <Compass className="h-4 w-4 text-[#FFBF45] dark:text-[#22D3EE]" />
                <span>Explore Demo</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenAiVoice()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#180B30]/90 dark:bg-[#22D3EE]/15 border border-[#FFBF45]/60 dark:border-[#22D3EE]/50 hover:border-[#FFBF45] dark:hover:border-[#22D3EE] px-4 py-3 text-xs sm:text-sm font-bold text-[#FFBF45] dark:text-[#22D3EE] transition-all cursor-pointer"
              >
                <Mic className="h-4 w-4" />
                <span>AI Voice Finder</span>
              </button>
            </div>

            {/* Trust Indicators */}
            <div className="pt-2 flex flex-wrap items-center gap-4 border-t border-white/15 dark:border-[#241044]">
              <div className="flex items-center -space-x-2">
                {state.members.slice(0, 4).map((m) => (
                  <MentorAvatar
                    key={m.id}
                    member={m}
                    sizeClass="h-8 w-8"
                    ringClass="ring-2 ring-[#FFBF45]/60 dark:ring-[#150F2E]"
                  />
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#E9DDFD] dark:text-[#C4B5FD]">
                <span className="inline-flex items-center gap-1 font-semibold">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#FFBF45] dark:text-emerald-500" />
                  {state.members.length} Peer Mentors
                </span>
                <span className="inline-flex items-center gap-1 font-semibold">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#F472B6] dark:text-[#22D3EE]" />
                  {state.offers.length} Live Offers
                </span>
                <span className="inline-flex items-center gap-1 font-semibold">
                  <Coins className="h-3.5 w-3.5 text-[#FFBF45]" />
                  100% Ledger Verified
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Multi-Image Hero Carousel + Purple Glow + Floating Cards */}
          <div className="lg:col-span-6 min-w-0">
            <div className="relative mx-auto max-w-xl lg:max-w-none">
              <HeroCarousel />

              {/* Floating Card 1 (Top Left, sm+ overlay): Active Member & Wallet */}
              <button
                type="button"
                onClick={() => onNavigateTab('wallet')}
                className="hidden sm:flex animate-float-slow absolute top-3 left-3 z-20 rounded-2xl border border-[#FFBF45]/60 dark:border-[#7138F5]/50 bg-[#251245]/92 dark:bg-[#191236]/95 backdrop-blur-md px-3.5 py-2.5 shadow-xl items-center gap-2.5 hover:border-[#FFBF45] dark:hover:border-[#7138F5] transition-colors cursor-pointer"
              >
                <MentorAvatar
                  member={activeMember}
                  sizeClass="h-9 w-9"
                  ringClass="ring-2 ring-[#FFBF45]/60 dark:ring-[#7138F5]/40"
                />
                <div className="text-left">
                  <p className="text-xs font-extrabold text-white leading-tight">
                    {activeMember.name}
                  </p>
                  <p className="font-mono text-[11px] font-bold text-[#FFBF45] dark:text-[#22D3EE]">
                    {activeBalance} credits available
                  </p>
                </div>
              </button>

              {/* Floating Card 2 (Bottom Right, sm+ overlay): Live Activity & Open Slots */}
              <button
                type="button"
                onClick={() => onNavigateTab('sessions')}
                className="hidden sm:flex absolute bottom-3 right-3 z-20 rounded-2xl border border-[#C4B5FD]/50 dark:border-[#22D3EE]/40 bg-[#1A0D33]/92 dark:bg-[#100D27]/95 backdrop-blur-md px-3.5 py-2.5 text-white shadow-xl items-center gap-2.5 hover:border-[#FFBF45] dark:hover:border-[#22D3EE] transition-colors cursor-pointer"
              >
                <span className="h-8 w-8 rounded-xl bg-gradient-to-br from-[#FFBF45] to-[#EC4899] dark:from-[#7138F5] dark:to-[#22D3EE] flex items-center justify-center shrink-0">
                  <CalendarCheck2 className="h-4 w-4 text-[#1B0D36] dark:text-white" />
                </span>
                <div className="text-left">
                  <p className="font-mono text-xs font-extrabold text-[#FFBF45] dark:text-[#22D3EE] leading-tight">
                    {totalOpenSlots} Open Slots Live
                  </p>
                  <p className="text-[11px] text-[#E5DAFF] dark:text-[#C4B5FD]">
                    {activeBookingsCount}/{MAX_ACTIVE_BOOKINGS} active · {impact.completedSessions} completed
                  </p>
                </div>
              </button>

              {/* Mobile-only compact quick-status cards below carousel so image stays unobstructed */}
              <div className="grid grid-cols-2 gap-2.5 mt-3 sm:hidden">
                <button
                  type="button"
                  onClick={() => onNavigateTab('wallet')}
                  className="rounded-xl border border-[#FFBF45]/55 dark:border-[#7138F5]/50 bg-[#251245]/92 dark:bg-[#191236]/95 p-2.5 shadow-sm flex items-center gap-2 min-w-0 cursor-pointer"
                >
                  <MentorAvatar
                    member={activeMember}
                    sizeClass="h-8 w-8"
                    ringClass="ring-2 ring-[#FFBF45]/50 dark:ring-[#7138F5]/40"
                  />
                  <div className="text-left min-w-0">
                    <p className="text-[11px] font-extrabold text-white leading-tight truncate">
                      {activeMember.name}
                    </p>
                    <p className="font-mono text-[10px] font-bold text-[#FFBF45] dark:text-[#22D3EE] truncate">
                      {activeBalance} credits
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('sessions')}
                  className="rounded-xl border border-[#C4B5FD]/45 dark:border-[#22D3EE]/40 bg-[#1A0D33]/92 dark:bg-[#100D27]/95 p-2.5 text-white shadow-sm flex items-center gap-2 min-w-0 cursor-pointer"
                >
                  <span className="h-7 w-7 rounded-lg bg-gradient-to-br from-[#FFBF45] to-[#EC4899] dark:from-[#7138F5] dark:to-[#22D3EE] flex items-center justify-center shrink-0">
                    <CalendarCheck2 className="h-3.5 w-3.5 text-[#1B0D36] dark:text-white" />
                  </span>
                  <div className="text-left min-w-0">
                    <p className="font-mono text-[11px] font-extrabold text-[#FFBF45] dark:text-[#22D3EE] leading-tight truncate">
                      {totalOpenSlots} Open Slots
                    </p>
                    <p className="text-[10px] text-[#E5DAFF] dark:text-[#C4B5FD] truncate">
                      {activeBookingsCount}/{MAX_ACTIVE_BOOKINGS} active
                    </p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FOUR IMPACT ANALYTICS CARDS */}
      <section aria-label="SkillSwap Impact Statistics" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
            <Activity className="h-5 w-5 text-[#FFBF45] dark:text-[#22D3EE]" />
            <span>Impact Analytics</span>
          </h2>
          <span className="font-mono text-[11px] font-semibold text-[#FFBF45] dark:text-[#22D3EE] bg-[#241242]/90 dark:bg-[#241044] border border-[#FFBF45]/50 dark:border-[#7138F5]/30 px-2.5 py-1 rounded-full">
            Live localStorage Data
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-[#FFBF45]/45 dark:border-[#7138F5]/30 bg-[#271449]/92 dark:bg-[#191236] backdrop-blur-md p-5 shadow-md hover:-translate-y-0.5 hover:border-[#FFBF45] transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#E9DDFD] dark:text-[#C4B5FD]">
                Completed Skill Exchanges
              </span>
              <span className="h-9 w-9 rounded-xl bg-gradient-to-br from-[#FFBF45] to-[#F59E0B] dark:from-[#7138F5] dark:to-[#9333EA] text-[#1B0D36] dark:text-white flex items-center justify-center shadow-xs">
                <Repeat2 className="h-4.5 w-4.5" />
              </span>
            </div>
            <p className="mt-3 font-mono text-3xl font-extrabold tabular-nums text-[#FFBF45] dark:text-white">
              {animExchanges}
            </p>
            <p className="mt-1 text-xs text-[#E5DAFF]/80 dark:text-[#C4B5FD]/75">
              {impact.uniqueCompletedSkills} distinct skill{impact.uniqueCompletedSkills === 1 ? '' : 's'} · {impact.activeBookingsCount} active
            </p>
          </div>

          <div className="rounded-2xl border border-[#C4B5FD] dark:border-[#7138F5]/30 bg-[#EFE9FC]/95 dark:bg-[#191236] p-5 shadow-md hover:-translate-y-0.5 hover:border-[#FFBF45] transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#4B3278] dark:text-[#C4B5FD]">
                Completed Sessions
              </span>
              <span className="h-9 w-9 rounded-xl bg-gradient-to-br from-[#7138F5] to-[#EC4899] dark:from-[#9333EA] dark:to-indigo-600 text-white flex items-center justify-center shadow-xs">
                <BookOpenCheck className="h-4.5 w-4.5" />
              </span>
            </div>
            <p className="mt-3 font-mono text-3xl font-extrabold tabular-nums text-[#1F0F3D] dark:text-white">
              {animSessions}
            </p>
            <p className="mt-1 text-xs text-[#5A4288] dark:text-[#C4B5FD]/75">
              {impact.totalCompletedMinutes} mentoring mins taught
            </p>
          </div>

          <div className="rounded-2xl border border-[#FFBF45]/45 dark:border-[#7138F5]/30 bg-[#271449]/92 dark:bg-[#191236] backdrop-blur-md p-5 shadow-md hover:-translate-y-0.5 hover:border-[#FFBF45] transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#E9DDFD] dark:text-[#C4B5FD]">
                Active Mentors
              </span>
              <span className="h-9 w-9 rounded-xl bg-gradient-to-br from-[#EC4899] to-[#7138F5] dark:from-[#22D3EE] dark:to-indigo-600 text-white flex items-center justify-center shadow-xs">
                <Users className="h-4.5 w-4.5" />
              </span>
            </div>
            <p className="mt-3 font-mono text-3xl font-extrabold tabular-nums text-[#FFBF45] dark:text-white">
              {animMentors}
            </p>
            <p className="mt-1 text-xs text-[#E5DAFF]/80 dark:text-[#C4B5FD]/75">
              Sharing {state.offers.length} live skill offers
            </p>
          </div>

          <div className="rounded-2xl border border-[#C4B5FD] dark:border-[#7138F5]/30 bg-[#EFE9FC]/95 dark:bg-[#191236] p-5 shadow-md hover:-translate-y-0.5 hover:border-[#FFBF45] transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#4B3278] dark:text-[#C4B5FD]">
                Total Credits Exchanged
              </span>
              <span className="h-9 w-9 rounded-xl bg-gradient-to-br from-[#FFBF45] to-[#D97706] dark:from-emerald-500 dark:to-[#22D3EE] text-[#1B0D36] dark:text-white flex items-center justify-center shadow-xs">
                <Coins className="h-4.5 w-4.5" />
              </span>
            </div>
            <p className="mt-3 font-mono text-3xl font-extrabold tabular-nums text-[#1F0F3D] dark:text-white">
              {animCredits} <span className="text-sm font-semibold text-[#7138F5] dark:text-[#22D3EE]">cr</span>
            </p>
            <p className="mt-1 text-xs text-[#5A4288] dark:text-[#C4B5FD]/75">
              {impact.settledMentorCredits} cr settled to mentors
            </p>
          </div>
        </div>
      </section>

      {/* 3. TOP MENTORS LEADERBOARD — 3 PROMINENT CARDS */}
      <section aria-label="Top Mentors Leaderboard" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-white flex items-center gap-2">
              <Trophy className="h-5 w-5 text-[#FFBF45]" />
              <span>Top Mentors Leaderboard</span>
            </h2>
            <p className="text-xs text-[#EDE3FF] dark:text-[#C4B5FD]/75">
              Top 3 peer mentors ranked dynamically by completed sessions and credits earned
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('mentor')}
            className="text-xs font-bold text-[#FFBF45] dark:text-[#22D3EE] hover:underline cursor-pointer"
          >
            Open Mentor Desk →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {topMentors.map((entry, idx) => {
            const podium = PODIUM_STYLES[idx] ?? PODIUM_STYLES[2];
            return (
              <div
                key={entry.member.id}
                className={`rounded-2xl border p-5 shadow-md hover:-translate-y-0.5 hover:shadow-lg transition-all ${podium.card}`}
              >
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide ${podium.badge}`}
                  >
                    <Medal className="h-3.5 w-3.5" />
                    {podium.label}
                  </span>
                  <span className={`inline-flex items-center gap-1 text-[11px] font-bold ${podium.locationText}`}>
                    <MapPin className={`h-3 w-3 ${podium.medalColor}`} />
                    {entry.member.location}
                  </span>
                </div>

                <div className="flex items-center gap-3.5">
                  <MentorAvatar
                    member={entry.member}
                    sizeClass="h-16 w-16"
                    textClass="text-base"
                    ringClass={`ring-3 ${podium.ring} shadow-md`}
                  />
                  <div className="min-w-0">
                    <h3 className={`font-display text-base font-extrabold truncate ${podium.titleText}`}>
                      {entry.member.name}
                    </h3>
                    <p className={`text-xs truncate ${podium.roleText}`}>
                      {entry.member.role}
                    </p>
                    <p className={`text-[11px] font-semibold mt-0.5 ${podium.offerText}`}>
                      {entry.activeOffers} live offer{entry.activeOffers === 1 ? '' : 's'}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-3.5 border-t border-white/15 dark:border-white/10 grid grid-cols-2 gap-3 text-center">
                  <div className={`rounded-xl p-2.5 ${podium.statBox}`}>
                    <span className={`block text-[10px] font-bold uppercase tracking-wider ${podium.statLabel}`}>
                      Completed
                    </span>
                    <span className={`font-mono text-base font-extrabold tabular-nums ${podium.statNum}`}>
                      {entry.completedCount}
                    </span>
                  </div>
                  <div className={`rounded-xl p-2.5 ${podium.earnedBox}`}>
                    <span className={`block text-[10px] font-bold uppercase tracking-wider ${podium.earnedLabel}`}>
                      Earned
                    </span>
                    <span className={`font-mono text-base font-extrabold tabular-nums ${podium.earnedNum}`}>
                      +{entry.creditsEarned} cr
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* AI VIDEO ADVERTISEMENT & MENTOR SPOTLIGHT STUDIO */}
      <AiVideoAdStudio
        state={state}
        activeMember={activeMember}
        selectedLocation={selectedLocation}
        onSelectLocation={onSelectLocation}
        onOpenOffer={onOpenOffer}
        onOpenVoice={onOpenAiVoice}
      />

      {/* BEST MENTORS IN YOUR AREA */}
      <section
        aria-label="Best Mentors in Your Area"
        className="rounded-2xl border border-[#C4B5FD] dark:border-[#7138F5]/30 bg-[#EDE5FC]/95 dark:bg-[#191236] p-5 sm:p-6 shadow-md space-y-4"
      >
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h2 className="font-display text-base sm:text-lg font-extrabold text-[#1F0F3D] dark:text-white flex items-center gap-2">
              <MapPin className="h-5 w-5 text-[#7138F5] dark:text-[#22D3EE]" />
              <span>
                {selectedLocation === 'All'
                  ? 'Best Mentors Across All Locations'
                  : `Best Mentors in ${selectedLocation}`}
              </span>
            </h2>
            <p className="text-xs text-[#5A4288] dark:text-[#C4B5FD]/75">
              Select your city or area to find top-rated mentors near you
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onSelectLocation('All')}
              className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
                selectedLocation === 'All'
                  ? 'bg-[#28154C] text-[#FFBF45] dark:bg-[#7138F5] dark:text-white'
                  : 'bg-white/80 dark:bg-[#241044] text-[#3B2563] dark:text-[#C4B5FD] hover:text-[#7138F5]'
              }`}
            >
              All Areas
            </button>
            {LOCATIONS.map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => onSelectLocation(city)}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
                  selectedLocation === city
                    ? 'bg-[#28154C] text-[#FFBF45] dark:bg-[#7138F5] dark:text-white shadow-xs'
                    : 'bg-white/80 dark:bg-[#241044] text-[#3B2563] dark:text-[#C4B5FD] hover:text-[#7138F5]'
                }`}
              >
                {city}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {regionalMentors.map((match, idx) => (
            <div
              key={match.member.id}
              className="flex flex-col justify-between rounded-2xl border border-[#FFBF45]/35 dark:border-[#241044] bg-gradient-to-b from-[#2E1A56] to-[#231242] dark:from-[#241044]/50 dark:to-[#100D27]/80 text-white p-4 hover:border-[#FFBF45] dark:hover:border-[#7138F5]/60 hover:shadow-md transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <MentorAvatar
                      member={match.member}
                      sizeClass="h-11 w-11"
                      ringClass="ring-2 ring-[#FFBF45]/55 dark:ring-[#7138F5]/40"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="text-sm font-extrabold text-white">
                          {match.member.name}
                        </p>
                        {idx === 0 && (
                          <span className="rounded-md bg-[#FFBF45] text-[#1B0D36] dark:bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-extrabold dark:text-amber-300 shrink-0">
                            #1 Area Pick
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#E5DAFF]/80 dark:text-[#C4B5FD]/75 truncate">
                        {match.member.role}
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1 rounded-lg bg-[#1A0D33] dark:bg-[#241044] border border-[#FFBF45]/40 dark:border-transparent px-2 py-0.5 text-[11px] font-bold text-[#FFBF45] dark:text-[#22D3EE] shrink-0">
                    <MapPin className="h-3 w-3" />
                    {match.member.location}
                  </span>
                </div>

                <div className="rounded-xl bg-[#1A0D33]/85 dark:bg-[#100D27]/70 border border-[#C4B5FD]/25 dark:border-[#241044] p-2.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#C4B5FD]/75 dark:text-[#C4B5FD]/60">
                    Top Skill Offer
                  </p>
                  <p className="text-xs font-bold text-white truncate mt-0.5">
                    {match.topOffer.title}
                  </p>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-white/15 dark:border-[#241044] flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 text-xs">
                  <span className="inline-flex items-center gap-1 font-mono font-bold text-[#FFBF45] dark:text-amber-300">
                    <Star className="h-3.5 w-3.5 fill-[#FFBF45] text-[#FFBF45] dark:fill-amber-400 dark:text-amber-400" />
                    {match.averageRating > 0 ? match.averageRating.toFixed(1) : 'New'}
                  </span>
                  <span className="font-mono text-[11px] text-emerald-300 font-semibold">
                    {match.openSlots} slot{match.openSlots === 1 ? '' : 's'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenOffer(match.topOffer)}
                  className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-[#FFBF45] to-[#F59E0B] text-[#1B0D36] hover:brightness-105 dark:from-[#7138F5] dark:to-[#9333EA] dark:hover:from-[#5f2ce0] dark:hover:to-[#7e22ce] px-3 py-1.5 text-[11px] font-extrabold dark:text-white cursor-pointer"
                >
                  <span>Book Top Skill</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. HOW SKILLSWAP WORKS — 3 HORIZONTAL PHOTOGRAPHIC CARDS */}
      <section className="rounded-2xl border border-[#C4B5FD]/35 dark:border-[#7138F5]/30 bg-[#261347]/92 dark:bg-[#191236] backdrop-blur-md p-6 shadow-md space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1A0D33] dark:bg-[#241044] border border-[#FFBF45]/50 dark:border-[#7138F5]/30 px-3 py-1 text-xs font-bold text-[#FFBF45] dark:text-[#22D3EE]">
            <Sparkles className="h-3.5 w-3.5" />
            How SkillSwap Works
          </span>
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white">
            Three Steps to Fair Peer Learning
          </h2>
        </div>

        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-5">
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-24 left-[18%] right-[18%] h-0.5 border-t-2 border-dashed border-[#FFBF45]/45 dark:border-[#C4B5FD]/30 pointer-events-none"
          />

          {howItWorksSteps.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.num}
                className="group relative z-10 overflow-hidden flex flex-col rounded-2xl border border-[#FFBF45]/45 dark:border-[#241044] bg-[#EFE9FC]/95 dark:bg-[#100D27]/90 shadow-sm hover:-translate-y-0.5 hover:border-[#FFBF45] dark:hover:border-[#7138F5]/60 hover:shadow-md transition-all"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#241044]">
                  <SmartImage
                    src={item.image.src}
                    alt={item.image.alt}
                    className="h-full w-full"
                    imgClassName="transition-transform duration-300 group-hover:scale-105"
                    fallback={
                      <div
                        className={`h-full w-full bg-gradient-to-br ${item.gradient} flex items-center justify-center`}
                      >
                        <Icon className="h-10 w-10 text-white" />
                      </div>
                    }
                  />
                  <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#100D27]/75 to-transparent pointer-events-none" />
                  <span className="absolute top-3 left-3 h-8 w-8 rounded-full bg-[#1B0D36]/90 border border-[#FFBF45]/75 dark:border-[#22D3EE]/60 text-[#FFBF45] dark:text-[#22D3EE] font-mono text-xs font-extrabold flex items-center justify-center shadow">
                    {item.num}
                  </span>
                  <div
                    className={`absolute bottom-3 right-3 h-9 w-9 rounded-xl bg-gradient-to-br ${item.gradient} text-white flex items-center justify-center shadow-md`}
                  >
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                </div>

                <div className="p-5 flex-1">
                  <h3 className="font-display text-base font-extrabold text-[#1F0F3D] dark:text-white">
                    {item.num} — {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm text-[#4B3278] dark:text-[#C4B5FD]/80 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. ACHIEVEMENT GALLERY — 4-COLUMN GRID */}
      <section className="rounded-2xl border border-[#C4B5FD] dark:border-[#7138F5]/30 bg-[#EDE5FC]/95 dark:bg-[#191236] p-5 sm:p-6 shadow-md space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base sm:text-lg font-extrabold text-[#1F0F3D] dark:text-white flex items-center gap-2">
              <Award className="h-5 w-5 text-[#7138F5] dark:text-[#22D3EE]" />
              <span>Achievements — {activeMember.name}</span>
            </h2>
            <p className="text-xs text-[#5A4288] dark:text-[#C4B5FD]/75">
              Unlocks automatically when real session, offer, and ranking conditions are met
            </p>
          </div>
          <span className="font-mono text-xs font-bold rounded-xl bg-[#28154C] dark:bg-[#7138F5]/25 border border-[#FFBF45]/50 dark:border-[#7138F5]/40 px-3 py-1 text-[#FFBF45] dark:text-[#22D3EE]">
            {unlockedCount} / {achievements.length} Unlocked
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {achievements.map((badge) => {
            const Icon = BADGE_ICONS[badge.id];
            return (
              <div
                key={badge.id}
                className={`rounded-2xl border p-4 flex flex-col justify-between transition-all ${
                  badge.unlocked
                    ? 'border-[#FFBF45] dark:border-emerald-400/35 bg-gradient-to-br from-[#2C1852] via-[#251345] to-[#1A0D33] text-white dark:from-emerald-500/10 dark:via-[#191236] dark:to-[#100D27] shadow-md'
                    : 'border-[#C4B5FD] dark:border-[#241044] bg-[#DDD2F6]/85 text-[#2D1754] dark:bg-[#100D27]/60 opacity-90'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div
                      className={`relative h-11 w-11 rounded-2xl flex items-center justify-center ${
                        badge.unlocked
                          ? 'bg-gradient-to-br from-[#FFBF45] to-[#EC4899] dark:from-[#7138F5] dark:via-[#9333EA] dark:to-[#22D3EE] text-[#1B0D36] dark:text-white shadow-md shadow-[#FFBF45]/25'
                          : 'bg-[#CBBBF2] dark:bg-[#241044] text-[#4B3278] dark:text-[#C4B5FD]/60'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide shrink-0 ${
                        badge.unlocked
                          ? 'bg-[#FFBF45] text-[#1B0D36] dark:bg-emerald-500/20 dark:text-emerald-300'
                          : 'bg-[#CBBBF2] text-[#3B2563] dark:bg-[#241044] dark:text-[#C4B5FD]/70'
                      }`}
                    >
                      {!badge.unlocked && <Lock className="h-2.5 w-2.5" />}
                      {badge.unlocked ? 'Unlocked' : 'Locked'}
                    </span>
                  </div>

                  <h3 className={`text-sm font-extrabold ${badge.unlocked ? 'text-white' : 'text-[#1F0F3D] dark:text-white'}`}>
                    {badge.title}
                  </h3>
                  <p className={`mt-1 text-xs leading-relaxed ${badge.unlocked ? 'text-[#E5DAFF] dark:text-[#C4B5FD]/80' : 'text-[#4B3278] dark:text-[#C4B5FD]/80'}`}>
                    {badge.description}
                  </p>
                </div>

                <div className="mt-3 pt-2">
                  <div className={`flex items-center justify-between font-mono text-[11px] font-semibold mb-1.5 ${badge.unlocked ? 'text-[#FFBF45] dark:text-[#C4B5FD]/75' : 'text-[#4B3278] dark:text-[#C4B5FD]/75'}`}>
                    <span>Progress</span>
                    <span>{badge.progressLabel}</span>
                  </div>
                  <div className={`h-1.5 w-full rounded-full overflow-hidden ${badge.unlocked ? 'bg-white/15 dark:bg-[#241044]' : 'bg-[#C4B5FD]/65 dark:bg-[#241044]'}`}>
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        badge.unlocked
                          ? 'bg-gradient-to-r from-[#FFBF45] to-[#EC4899] dark:from-[#7138F5] dark:to-[#22D3EE]'
                          : 'bg-[#7138F5] dark:bg-[#7138F5]/50'
                      }`}
                      style={{ width: `${badge.progressPercent}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* LEARNING ACTIVITY SECTION */}
      <section className="rounded-2xl border border-[#C4B5FD]/35 dark:border-[#7138F5]/30 bg-[#261347]/92 dark:bg-[#191236] backdrop-blur-md p-5 sm:p-6 shadow-md space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="font-display text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
              <CalendarCheck2 className="h-5 w-5 text-[#FFBF45] dark:text-[#22D3EE]" />
              <span>Learning &amp; Mentor Activity</span>
            </h2>
            <p className="text-xs text-[#E5DAFF]/80 dark:text-[#C4B5FD]/75">
              Real-time feed from persisted bookings and wallet ledger records
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 text-xs">
            <span className="rounded-xl bg-emerald-500/20 dark:bg-emerald-500/15 border border-emerald-400/40 dark:border-emerald-500/30 px-3 py-1.5 font-mono font-bold text-emerald-200 dark:text-emerald-300">
              Completed: {activity.recentCompletedCount}
            </span>
            <span className="rounded-xl bg-[#7138F5]/35 dark:bg-[#7138F5]/20 border border-[#C4B5FD]/40 dark:border-[#7138F5]/35 px-3 py-1.5 font-mono font-bold text-[#E9DDFD] dark:text-[#C4B5FD]">
              Active: {activity.recentBookingsCount}
            </span>
            <span className="rounded-xl bg-[#FFBF45]/20 dark:bg-[#22D3EE]/15 border border-[#FFBF45]/45 dark:border-[#22D3EE]/30 px-3 py-1.5 font-mono font-bold text-[#FFBF45] dark:text-[#22D3EE]">
              Earned: +{activity.creditsEarnedTotal} cr
            </span>
            <span className="rounded-xl bg-rose-500/20 dark:bg-rose-500/15 border border-rose-400/40 dark:border-rose-500/30 px-3 py-1.5 font-mono font-bold text-rose-200 dark:text-rose-300">
              Spent: -{activity.creditsSpentTotal} cr
            </span>
          </div>
        </div>

        {activity.items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#C4B5FD]/40 dark:border-[#241044] p-8 text-center text-xs text-[#E5DAFF] dark:text-[#C4B5FD]">
            No activity recorded yet. Book a session in Marketplace to begin!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {activity.items.map((item) => {
              const isPositive =
                item.kind === 'Earning' || item.kind === 'Completed' || item.kind === 'Cancelled';
              const iconEl =
                item.kind === 'Completed' ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-300 dark:text-emerald-400" />
                ) : item.kind === 'Cancelled' ? (
                  <XCircle className="h-4 w-4 text-[#FFBF45] dark:text-amber-400" />
                ) : item.kind === 'Earning' ? (
                  <ArrowDownLeft className="h-4 w-4 text-[#FFBF45] dark:text-[#22D3EE]" />
                ) : (
                  <ArrowUpRight className="h-4 w-4 text-[#E9DDFD] dark:text-[#C4B5FD]" />
                );

              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#C4B5FD]/25 dark:border-[#241044] bg-[#361E63]/85 dark:bg-[#100D27]/70 px-4 py-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="h-8 w-8 shrink-0 rounded-lg bg-[#1A0D33] dark:bg-[#241044] border border-[#FFBF45]/35 dark:border-[#7138F5]/30 flex items-center justify-center mt-0.5">
                      {iconEl}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] font-bold text-[#FFBF45] dark:text-[#22D3EE]">
                          {item.bookingId}
                        </span>
                        <span className="text-[11px] font-semibold text-[#E5DAFF]/75 dark:text-[#C4B5FD]/70">
                          {item.kind}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm font-bold text-white truncate">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-[#E5DAFF]/80 dark:text-[#C4B5FD]/75 truncate">
                        {item.subtitle} · {formatShortDateTime(item.timestamp)}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`font-mono text-xs sm:text-sm font-extrabold tabular-nums shrink-0 ${
                      item.kind === 'Booked'
                        ? 'text-rose-300 dark:text-rose-400'
                        : isPositive
                          ? 'text-[#FFBF45] dark:text-[#22D3EE]'
                          : 'text-[#E5DAFF]'
                    }`}
                  >
                    {item.kind === 'Booked'
                      ? `${item.credits} cr`
                      : `+${Math.abs(item.credits)} cr`}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/15 dark:border-[#241044] text-xs">
          <span className="text-[#E5DAFF]/85 dark:text-[#C4B5FD]/75">
            Evaluation Roll No:{' '}
            <strong className="font-mono text-[#FFBF45] dark:text-white">2601040093</strong>
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigateTab('sessions')}
              className="inline-flex items-center gap-1 font-bold text-[#FFBF45] dark:text-[#22D3EE] hover:underline cursor-pointer"
            >
              <CalendarCheck2 className="h-3.5 w-3.5" />
              <span>My Sessions</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('wallet')}
              className="inline-flex items-center gap-1 font-bold text-[#FFBF45] dark:text-[#22D3EE] hover:underline cursor-pointer"
            >
              <Wallet className="h-3.5 w-3.5" />
              <span>Credit Wallet</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
