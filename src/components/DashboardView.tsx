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
  Repeat2,
  Share2,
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
import { HERO_IMAGE, HOW_IT_WORKS_IMAGES } from '../utils/media';
import { SmartImage } from './SmartImage';
import { MentorAvatar } from './MentorAvatar';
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
}

const BADGE_ICONS: Record<AchievementBadge['id'], typeof Award> = {
  'first-session': CheckCircle2,
  'knowledge-sharer': Share2,
  'top-mentor': Crown,
  'active-learner': Flame,
};

const PODIUM_STYLES = [
  {
    card: 'border-amber-300/90 dark:border-amber-400/35 bg-gradient-to-br from-amber-50/90 via-white to-amber-50/40 dark:from-amber-500/10 dark:via-[#191236] dark:to-[#100D27]',
    badge: 'bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950',
    label: '1st · Gold',
    medalColor: 'text-amber-500',
  },
  {
    card: 'border-slate-300/90 dark:border-slate-500/35 bg-gradient-to-br from-slate-50/90 via-white to-slate-100/50 dark:from-slate-500/10 dark:via-[#191236] dark:to-[#100D27]',
    badge: 'bg-gradient-to-r from-slate-300 to-slate-400 text-slate-950',
    label: '2nd · Silver',
    medalColor: 'text-slate-400',
  },
  {
    card: 'border-orange-300/90 dark:border-orange-500/35 bg-gradient-to-br from-orange-50/80 via-white to-amber-50/30 dark:from-orange-500/10 dark:via-[#191236] dark:to-[#100D27]',
    badge: 'bg-gradient-to-r from-amber-600 to-orange-600 text-white',
    label: '3rd · Bronze',
    medalColor: 'text-amber-700 dark:text-orange-400',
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
}: DashboardViewProps) {
  const impact = useMemo(() => getPlatformImpactStats(state), [state]);
  const topMentors = useMemo(
    () => getTopMentorsLeaderboard(state).slice(0, 3),
    [state]
  );
  const regionalMentors = useMemo(
    () => getBestMentorsByLocation(state, selectedLocation).slice(0, 6),
    [state, selectedLocation]
  );
  const achievements = useMemo(
    () => getMemberAchievements(state, activeMember.id),
    [state, activeMember.id]
  );
  const activity = useMemo(() => getRecentLearningActivity(state), [state]);

  // Animated count-up statistics
  const animExchanges = useAnimatedNumber(impact.completedExchanges);
  const animSessions = useAnimatedNumber(impact.completedSessions);
  const animMentors = useAnimatedNumber(impact.activeMentors);
  const animCredits = useAnimatedNumber(impact.totalCreditsExchanged);

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  const howItWorksSteps = [
    {
      step: 'STEP 1',
      title: 'SHARE YOUR SKILLS',
      desc: 'Publish the skills you can teach.',
      detail: 'Set 30 or 60-minute sessions, credit cost (1–5), and open weekly slots on Mentor Desk.',
      icon: Share2,
      gradient: 'from-[#7138F5] to-[#9333EA]',
      image: HOW_IT_WORKS_IMAGES.share,
    },
    {
      step: 'STEP 2',
      title: 'EXCHANGE TIME CREDITS',
      desc: 'Book sessions using your available credits.',
      detail: 'Spend credits transparently with clash detection and automatic 2-hour refund protection.',
      icon: Coins,
      gradient: 'from-[#9333EA] to-[#22D3EE]',
      image: HOW_IT_WORKS_IMAGES.exchange,
    },
    {
      step: 'STEP 3',
      title: 'LEARN AND GROW',
      desc: 'Complete sessions, earn credits and learn new skills.',
      detail: 'Mentors earn credits upon completion, learners rate sessions, and badges unlock live.',
      icon: GraduationCap,
      gradient: 'from-[#22D3EE] to-emerald-500',
      image: HOW_IT_WORKS_IMAGES.learn,
    },
  ];

  return (
    <div className="space-y-6 animate-section-in">
      {/* 4. Large Purple Gradient Hero Section with Photographic Workspace Blend */}
      <section className="relative overflow-hidden rounded-3xl purple-hero-bg p-6 sm:p-8 lg:p-9 text-white shadow-xl shadow-[#7138F5]/20 border border-white/10">
        {/* Blended background photography on large screens */}
        <div className="absolute inset-0 pointer-events-none opacity-20 mix-blend-luminosity">
          <SmartImage
            src={HERO_IMAGE.src}
            alt=""
            eager
            className="h-full w-full"
            fallback={<div className="h-full w-full" />}
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#100D27]/95 via-[#241044]/85 to-[#7138F5]/65 pointer-events-none"
        />

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 border border-white/20 px-3 py-1 text-xs font-semibold text-[#22D3EE]">
                <Sparkles className="h-3.5 w-3.5" />
                Welcome back, {activeMember.name}
              </span>
              <span className="rounded-full bg-[#100D27]/70 border border-[#C4B5FD]/30 px-3 py-1 font-mono text-[11px] font-bold text-[#C4B5FD]">
                Roll No: 2601040093
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-4xl lg:text-[40px] font-extrabold tracking-tight leading-[1.12]">
              Exchange Skills. Empower Each Other.
            </h1>

            <p className="text-sm sm:text-base text-[#C4B5FD] max-w-2xl leading-relaxed">
              Learn something new, share what you know, and grow together through the power of peer learning.
            </p>

            {/* Member Wallet Pill + CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigateTab('marketplace')}
                className="inline-flex items-center gap-2 rounded-xl bg-white text-[#100D27] hover:bg-[#C4B5FD]/25 hover:text-white border border-white/20 px-5 py-2.5 text-xs sm:text-sm font-bold shadow-lg transition-all cursor-pointer"
              >
                <Store className="h-4 w-4 text-[#7138F5]" />
                <span>Explore Marketplace</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onStartDemo}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#22D3EE] to-cyan-400 hover:from-cyan-300 hover:to-[#22D3EE] text-[#100D27] px-5 py-2.5 text-xs sm:text-sm font-extrabold shadow-lg shadow-[#22D3EE]/25 transition-all cursor-pointer"
              >
                <Compass className="h-4 w-4" />
                <span>Explore Demo</span>
              </button>
            </div>
          </div>

          {/* Right Photographic Hero Card + Member Wallet Overlay */}
          <div className="lg:col-span-5 space-y-3">
            <div className="relative overflow-hidden rounded-2xl border border-white/20 shadow-2xl aspect-video bg-[#241044]">
              <SmartImage
                src={HERO_IMAGE.src}
                alt={HERO_IMAGE.alt}
                eager
                className="h-full w-full"
                fallback={
                  <div className="h-full w-full bg-gradient-to-br from-[#241044] to-[#7138F5] flex items-center justify-center">
                    <Sparkles className="h-10 w-10 text-[#22D3EE]" />
                  </div>
                }
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#100D27]/90 via-[#100D27]/20 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <MentorAvatar
                    member={activeMember}
                    sizeClass="h-9 w-9"
                    ringClass="ring-2 ring-[#22D3EE]"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">{activeMember.name}</p>
                    <p className="text-[11px] text-[#C4B5FD] truncate">
                      {activeBookingsCount}/{MAX_ACTIVE_BOOKINGS} active sessions
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateTab('wallet')}
                  className="rounded-xl bg-[#100D27]/85 border border-[#22D3EE]/40 px-3 py-1.5 text-right hover:border-[#22D3EE] transition-colors cursor-pointer shrink-0"
                >
                  <span className="block text-[10px] text-[#C4B5FD]">Wallet</span>
                  <span className="font-mono text-sm font-extrabold text-[#22D3EE] tabular-nums">
                    {activeBalance} cr
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Four Glassmorphism Impact Statistics Cards */}
      <section aria-label="SkillSwap Impact Statistics" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base sm:text-lg font-extrabold text-[#100D27] dark:text-white flex items-center gap-2">
            <Activity className="h-5 w-5 text-[#7138F5] dark:text-[#22D3EE]" />
            <span>Platform Impact Statistics</span>
          </h2>
          <span className="font-mono text-[11px] font-semibold text-[#7138F5] dark:text-[#22D3EE] bg-violet-100/80 dark:bg-[#241044] border border-violet-200 dark:border-[#7138F5]/30 px-2.5 py-1 rounded-full">
            Live localStorage Telemetry
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-violet-200/80 dark:border-[#7138F5]/30 bg-white/90 dark:bg-[#191236]/85 p-5 shadow-sm hover:-translate-y-0.5 hover:shadow-md hover:border-[#7138F5]/60 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-[#C4B5FD]">
                Completed Skill Exchanges
              </span>
              <span className="h-9 w-9 rounded-xl bg-gradient-to-br from-[#7138F5] to-[#9333EA] text-white flex items-center justify-center shadow-xs">
                <Repeat2 className="h-4.5 w-4.5" />
              </span>
            </div>
            <p className="mt-3 font-mono text-3xl font-extrabold tabular-nums text-[#100D27] dark:text-white">
              {animExchanges}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-[#C4B5FD]/75">
              {impact.uniqueCompletedSkills} distinct skill{impact.uniqueCompletedSkills === 1 ? '' : 's'} · {impact.activeBookingsCount} active
            </p>
          </div>

          <div className="rounded-2xl border border-violet-200/80 dark:border-[#7138F5]/30 bg-white/90 dark:bg-[#191236]/85 p-5 shadow-sm hover:-translate-y-0.5 hover:shadow-md hover:border-[#7138F5]/60 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-[#C4B5FD]">
                Completed Sessions
              </span>
              <span className="h-9 w-9 rounded-xl bg-gradient-to-br from-[#9333EA] to-indigo-600 text-white flex items-center justify-center shadow-xs">
                <BookOpenCheck className="h-4.5 w-4.5" />
              </span>
            </div>
            <p className="mt-3 font-mono text-3xl font-extrabold tabular-nums text-[#100D27] dark:text-white">
              {animSessions}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-[#C4B5FD]/75">
              {impact.totalCompletedMinutes} mentoring minutes taught
            </p>
          </div>

          <div className="rounded-2xl border border-violet-200/80 dark:border-[#7138F5]/30 bg-white/90 dark:bg-[#191236]/85 p-5 shadow-sm hover:-translate-y-0.5 hover:shadow-md hover:border-[#22D3EE]/60 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-[#C4B5FD]">
                Active Mentors
              </span>
              <span className="h-9 w-9 rounded-xl bg-gradient-to-br from-[#22D3EE] to-indigo-600 text-white flex items-center justify-center shadow-xs">
                <Users className="h-4.5 w-4.5" />
              </span>
            </div>
            <p className="mt-3 font-mono text-3xl font-extrabold tabular-nums text-[#100D27] dark:text-white">
              {animMentors}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-[#C4B5FD]/75">
              Sharing {state.offers.length} skill offers live
            </p>
          </div>

          <div className="rounded-2xl border border-violet-200/80 dark:border-[#7138F5]/30 bg-white/90 dark:bg-[#191236]/85 p-5 shadow-sm hover:-translate-y-0.5 hover:shadow-md hover:border-emerald-400/60 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-[#C4B5FD]">
                Total Credits Exchanged
              </span>
              <span className="h-9 w-9 rounded-xl bg-gradient-to-br from-emerald-500 to-[#22D3EE] text-white flex items-center justify-center shadow-xs">
                <Coins className="h-4.5 w-4.5" />
              </span>
            </div>
            <p className="mt-3 font-mono text-3xl font-extrabold tabular-nums text-[#100D27] dark:text-white">
              {animCredits} <span className="text-sm font-semibold text-[#7138F5] dark:text-[#22D3EE]">cr</span>
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-[#C4B5FD]/75">
              {impact.settledMentorCredits} cr earned by mentors
            </p>
          </div>
        </div>
      </section>

      {/* Best Mentors in Your Area */}
      <section
        aria-label="Best Mentors in Your Area"
        className="rounded-2xl border border-violet-200/80 dark:border-[#7138F5]/30 bg-white/95 dark:bg-[#191236]/90 p-5 sm:p-6 shadow-sm space-y-4"
      >
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h2 className="font-display text-base sm:text-lg font-extrabold text-[#100D27] dark:text-white flex items-center gap-2">
              <MapPin className="h-5 w-5 text-[#7138F5] dark:text-[#22D3EE]" />
              <span>
                {selectedLocation === 'All'
                  ? 'Best Mentors Across All Locations'
                  : `Best Mentors in ${selectedLocation}`}
              </span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#C4B5FD]/75">
              Choose your city or area to discover top-rated peer mentors nearby
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onSelectLocation('All')}
              className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
                selectedLocation === 'All'
                  ? 'bg-[#7138F5] text-white'
                  : 'bg-violet-50 dark:bg-[#241044] text-slate-600 dark:text-[#C4B5FD] hover:text-[#7138F5]'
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
                    ? 'bg-[#7138F5] text-white shadow-xs'
                    : 'bg-violet-50 dark:bg-[#241044] text-slate-600 dark:text-[#C4B5FD] hover:text-[#7138F5]'
                }`}
              >
                {city}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {regionalMentors.map((match, idx) => (
            <div
              key={match.member.id}
              className="flex flex-col justify-between rounded-2xl border border-violet-100 dark:border-[#241044] bg-gradient-to-b from-violet-50/50 to-white dark:from-[#241044]/50 dark:to-[#100D27]/80 p-4 hover:border-[#7138F5]/60 hover:shadow-md transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <MentorAvatar
                      member={match.member}
                      sizeClass="h-11 w-11"
                      ringClass="ring-2 ring-violet-200 dark:ring-[#7138F5]/40"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-sm font-extrabold text-[#100D27] dark:text-white truncate">
                          {match.member.name}
                        </p>
                        {idx === 0 && (
                          <span className="rounded-md bg-amber-100 dark:bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-800 dark:text-amber-300">
                            #1 Area Pick
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-[#C4B5FD]/75 truncate">
                        {match.member.role}
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1 rounded-lg bg-violet-100 dark:bg-[#241044] px-2 py-0.5 text-[11px] font-bold text-[#7138F5] dark:text-[#22D3EE] shrink-0">
                    <MapPin className="h-3 w-3" />
                    {match.member.location}
                  </span>
                </div>

                <div className="rounded-xl bg-white dark:bg-[#100D27]/70 border border-slate-200/80 dark:border-[#241044] p-2.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-[#C4B5FD]/60">
                    Top Skill Offer
                  </p>
                  <p className="text-xs font-bold text-[#100D27] dark:text-white truncate mt-0.5">
                    {match.topOffer.title}
                  </p>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-slate-100 dark:border-[#241044] flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 text-xs">
                  <span className="inline-flex items-center gap-1 font-mono font-bold text-amber-700 dark:text-amber-300">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {match.averageRating > 0 ? match.averageRating.toFixed(1) : 'New'}
                  </span>
                  <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-300 font-semibold">
                    {match.openSlots} slot{match.openSlots === 1 ? '' : 's'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenOffer(match.topOffer)}
                  className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-[#7138F5] to-[#9333EA] hover:from-[#5f2ce0] hover:to-[#7e22ce] px-3 py-1.5 text-[11px] font-bold text-white cursor-pointer"
                >
                  <span>Book Top Skill</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Top Mentors Leaderboard + 8. Achievement Center */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Top 3 Mentors Leaderboard */}
        <section className="lg:col-span-5 rounded-2xl border border-violet-200/80 dark:border-[#7138F5]/30 bg-white/95 dark:bg-[#191236]/90 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base sm:text-lg font-extrabold text-[#100D27] dark:text-white flex items-center gap-2">
                <Trophy className="h-5 w-5 text-amber-500" />
                <span>Top Mentors Leaderboard</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-[#C4B5FD]/75">
                Ranked from completed peer mentoring sessions
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('mentor')}
              className="text-xs font-bold text-[#7138F5] dark:text-[#22D3EE] hover:underline cursor-pointer"
            >
              Mentor Desk →
            </button>
          </div>

          <div className="space-y-3">
            {topMentors.map((entry, idx) => {
              const podium = PODIUM_STYLES[idx] ?? PODIUM_STYLES[2];
              return (
                <div
                  key={entry.member.id}
                  className={`rounded-2xl border p-4 transition-all hover:shadow-sm ${podium.card}`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative shrink-0">
                        <MentorAvatar
                          member={entry.member}
                          sizeClass="h-12 w-12"
                          textClass="text-sm"
                          ringClass="ring-2 ring-white dark:ring-[#100D27] shadow-sm"
                        />
                        <Medal
                          className={`h-4.5 w-4.5 absolute -bottom-1 -right-1 drop-shadow ${podium.medalColor}`}
                        />
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="text-sm font-extrabold text-[#100D27] dark:text-white truncate">
                            {entry.member.name}
                          </p>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide ${podium.badge}`}
                          >
                            {podium.label}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-[#C4B5FD]/75 mt-0.5">
                          {entry.activeOffers} active offer{entry.activeOffers === 1 ? '' : 's'}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="font-mono text-sm font-extrabold tabular-nums text-[#100D27] dark:text-white">
                        {entry.completedCount} completed
                      </p>
                      <p className="font-mono text-xs font-bold tabular-nums text-emerald-600 dark:text-[#22D3EE]">
                        +{entry.creditsEarned} cr earned
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Achievement Center */}
        <section className="lg:col-span-7 rounded-2xl border border-violet-200/80 dark:border-[#7138F5]/30 bg-white/95 dark:bg-[#191236]/90 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base sm:text-lg font-extrabold text-[#100D27] dark:text-white flex items-center gap-2">
                <Award className="h-5 w-5 text-[#7138F5] dark:text-[#22D3EE]" />
                <span>Achievement Center — {activeMember.name}</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-[#C4B5FD]/75">
                Real-time badges unlocked as you complete and share skills
              </p>
            </div>
            <span className="font-mono text-xs font-bold rounded-xl bg-violet-100 dark:bg-[#7138F5]/25 border border-violet-200 dark:border-[#7138F5]/40 px-3 py-1 text-[#7138F5] dark:text-[#22D3EE]">
              {unlockedCount} / {achievements.length} Unlocked
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {achievements.map((badge) => {
              const Icon = BADGE_ICONS[badge.id];
              return (
                <div
                  key={badge.id}
                  className={`rounded-2xl border p-4 transition-all ${
                    badge.unlocked
                      ? 'border-emerald-300/80 dark:border-emerald-400/35 bg-gradient-to-br from-emerald-50/80 via-white to-cyan-50/40 dark:from-emerald-500/10 dark:via-[#191236] dark:to-[#100D27] shadow-xs'
                      : 'border-slate-200 dark:border-[#241044] bg-slate-50/70 dark:bg-[#100D27]/60 opacity-85'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`h-10 w-10 shrink-0 rounded-xl flex items-center justify-center transition-transform ${
                          badge.unlocked
                            ? 'bg-gradient-to-br from-[#7138F5] to-[#22D3EE] text-white shadow-md shadow-[#7138F5]/25 scale-105'
                            : 'bg-slate-200 dark:bg-[#241044] text-slate-500 dark:text-[#C4B5FD]/60'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-[#100D27] dark:text-white truncate">
                          {badge.title}
                        </h3>
                        <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-[#C4B5FD]/75">
                          {badge.progressLabel}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide shrink-0 ${
                        badge.unlocked
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                          : 'bg-slate-200 text-slate-600 dark:bg-[#241044] dark:text-[#C4B5FD]/70'
                      }`}
                    >
                      {!badge.unlocked && <Lock className="h-2.5 w-2.5" />}
                      {badge.unlocked ? 'Unlocked' : 'Locked'}
                    </span>
                  </div>

                  <p className="mt-2.5 text-xs text-slate-600 dark:text-[#C4B5FD]/80 leading-relaxed">
                    {badge.description}
                  </p>

                  {/* Progress Indicator */}
                  <div className="mt-3 h-1.5 w-full rounded-full bg-slate-200 dark:bg-[#241044] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        badge.unlocked
                          ? 'bg-gradient-to-r from-[#7138F5] to-[#22D3EE]'
                          : 'bg-slate-400 dark:bg-[#7138F5]/50'
                      }`}
                      style={{ width: `${badge.progressPercent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* 7. How SkillSwap Works — Three-Step Section */}
      <section className="rounded-2xl border border-violet-200/80 dark:border-[#7138F5]/30 bg-white/95 dark:bg-[#191236]/90 p-6 shadow-sm space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 dark:bg-[#241044] border border-violet-200 dark:border-[#7138F5]/30 px-3 py-1 text-xs font-bold text-[#7138F5] dark:text-[#22D3EE]">
            <Sparkles className="h-3.5 w-3.5" />
            How SkillSwap Works
          </span>
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#100D27] dark:text-white">
            Three Simple Steps to Peer Learning
          </h2>
        </div>

        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Desktop Connecting Line */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-12 left-[18%] right-[18%] h-0.5 border-t-2 border-dashed border-[#7138F5]/40 dark:border-[#C4B5FD]/30 pointer-events-none"
          />

          {howItWorksSteps.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="relative z-10 overflow-hidden flex flex-col rounded-2xl border border-violet-100 dark:border-[#241044] bg-white dark:bg-[#100D27]/85 shadow-sm hover:-translate-y-0.5 hover:border-[#7138F5]/60 hover:shadow-md transition-all"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-[#241044]">
                  <SmartImage
                    src={item.image.src}
                    alt={item.image.alt}
                    className="h-full w-full transition-transform duration-300 hover:scale-105"
                    fallback={
                      <div
                        className={`h-full w-full bg-gradient-to-br ${item.gradient} flex items-center justify-center`}
                      >
                        <Icon className="h-10 w-10 text-white" />
                      </div>
                    }
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#100D27]/80 via-[#100D27]/15 to-transparent" />
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="h-7 w-7 rounded-full bg-[#100D27]/90 border border-[#22D3EE]/50 text-[#22D3EE] font-mono text-xs font-extrabold flex items-center justify-center shadow">
                      {index + 1}
                    </span>
                    <span className="rounded-full bg-[#100D27]/80 px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-white">
                      {item.step}
                    </span>
                  </div>
                  <div
                    className={`absolute bottom-3 right-3 h-9 w-9 rounded-xl bg-gradient-to-br ${item.gradient} text-white flex items-center justify-center shadow-md`}
                  >
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                </div>

                <div className="p-5 text-center flex-1 flex flex-col justify-center">
                  <h3 className="font-display text-sm sm:text-base font-extrabold text-[#100D27] dark:text-white">
                    {item.step}: {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs font-semibold text-[#7138F5] dark:text-[#22D3EE]">
                    {item.desc}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-[#C4B5FD]/75 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 9. Learning Activity Section */}
      <section className="rounded-2xl border border-violet-200/80 dark:border-[#7138F5]/30 bg-white/95 dark:bg-[#191236]/90 p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="font-display text-base sm:text-lg font-extrabold text-[#100D27] dark:text-white flex items-center gap-2">
              <CalendarCheck2 className="h-5 w-5 text-[#7138F5] dark:text-[#22D3EE]" />
              <span>Learning &amp; Mentor Activity</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#C4B5FD]/75">
              Real-time feed of bookings, completed sessions, credits spent, and mentor earnings
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 text-xs">
            <span className="rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 px-3 py-1.5 font-mono font-bold text-emerald-700 dark:text-emerald-300">
              Completed: {activity.recentCompletedCount}
            </span>
            <span className="rounded-xl bg-violet-50 dark:bg-[#7138F5]/20 border border-violet-200 dark:border-[#7138F5]/35 px-3 py-1.5 font-mono font-bold text-[#7138F5] dark:text-[#C4B5FD]">
              Active Bookings: {activity.recentBookingsCount}
            </span>
            <span className="rounded-xl bg-cyan-50 dark:bg-[#22D3EE]/15 border border-cyan-200 dark:border-[#22D3EE]/30 px-3 py-1.5 font-mono font-bold text-cyan-800 dark:text-[#22D3EE]">
              Earned: +{activity.creditsEarnedTotal} cr
            </span>
            <span className="rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 px-3 py-1.5 font-mono font-bold text-rose-700 dark:text-rose-300">
              Spent: -{activity.creditsSpentTotal} cr
            </span>
          </div>
        </div>

        {activity.items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-violet-200 dark:border-[#241044] p-8 text-center text-xs text-slate-500 dark:text-[#C4B5FD]">
            No activity recorded yet. Book a session in Marketplace to begin!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {activity.items.map((item) => {
              const isPositive =
                item.kind === 'Earning' || item.kind === 'Completed' || item.kind === 'Cancelled';
              const iconEl =
                item.kind === 'Completed' ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                ) : item.kind === 'Cancelled' ? (
                  <XCircle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                ) : item.kind === 'Earning' ? (
                  <ArrowDownLeft className="h-4 w-4 text-[#22D3EE]" />
                ) : (
                  <ArrowUpRight className="h-4 w-4 text-[#7138F5] dark:text-[#C4B5FD]" />
                );

              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/90 dark:border-[#241044] bg-slate-50/70 dark:bg-[#100D27]/70 px-4 py-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="h-8 w-8 shrink-0 rounded-lg bg-white dark:bg-[#241044] border border-slate-200 dark:border-[#7138F5]/30 flex items-center justify-center mt-0.5">
                      {iconEl}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] font-bold text-[#7138F5] dark:text-[#22D3EE]">
                          {item.bookingId}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-500 dark:text-[#C4B5FD]/70">
                          {item.kind}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm font-bold text-[#100D27] dark:text-white truncate">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-[#C4B5FD]/75 truncate">
                        {item.subtitle} · {formatShortDateTime(item.timestamp)}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`font-mono text-xs sm:text-sm font-extrabold tabular-nums shrink-0 ${
                      item.kind === 'Booked'
                        ? 'text-rose-600 dark:text-rose-400'
                        : isPositive
                          ? 'text-emerald-600 dark:text-[#22D3EE]'
                          : 'text-slate-600'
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

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-[#241044] text-xs">
          <span className="text-slate-500 dark:text-[#C4B5FD]/75">
            Project Evaluation Roll No:{' '}
            <strong className="font-mono text-[#100D27] dark:text-white">2601040093</strong>
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigateTab('sessions')}
              className="inline-flex items-center gap-1 font-bold text-[#7138F5] dark:text-[#22D3EE] hover:underline cursor-pointer"
            >
              <CalendarCheck2 className="h-3.5 w-3.5" />
              <span>My Sessions</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('wallet')}
              className="inline-flex items-center gap-1 font-bold text-[#7138F5] dark:text-[#22D3EE] hover:underline cursor-pointer"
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
