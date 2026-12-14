import { useMemo } from 'react';
import {
  Activity,
  Award,
  BookOpenCheck,
  CheckCircle2,
  Coins,
  Crown,
  Flame,
  GraduationCap,
  Info,
  Lock,
  Medal,
  Repeat2,
  Share2,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import type { Member, SkillSwapState } from '../types/skillswap';
import { getTopMentorsLeaderboard } from '../core/skillSwapEngine';
import {
  getMemberAchievements,
  getPlatformImpactStats,
  type AchievementBadge,
} from '../core/analytics';

interface ImpactSectionProps {
  state: SkillSwapState;
  activeMember: Member;
  onStartDemo: () => void;
}

const BADGE_ICONS: Record<AchievementBadge['id'], typeof Award> = {
  'first-session': CheckCircle2,
  'knowledge-sharer': Share2,
  'top-mentor': Crown,
  'active-learner': Flame,
};

export function ImpactSection({
  state,
  activeMember,
  onStartDemo,
}: ImpactSectionProps) {
  const impact = useMemo(() => getPlatformImpactStats(state), [state]);
  const topMentors = useMemo(
    () => getTopMentorsLeaderboard(state).slice(0, 3),
    [state]
  );
  const achievements = useMemo(
    () => getMemberAchievements(state, activeMember.id),
    [state, activeMember.id]
  );
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  const rankBadge = (idx: number) => {
    if (idx === 0) return <Medal className="h-5 w-5 text-amber-500" />;
    if (idx === 1) return <Medal className="h-5 w-5 text-slate-400" />;
    return <Medal className="h-5 w-5 text-amber-700" />;
  };

  const steps = [
    {
      num: '01',
      title: 'Share Your Skills',
      desc: 'List 30 or 60-minute sessions in Programming, Design, Music, or Academics with open time slots.',
      icon: Share2,
      accent: 'from-violet-600 to-indigo-600',
    },
    {
      num: '02',
      title: 'Exchange Time Credits',
      desc: 'Every member starts with 10 credits. Teach to earn credits; book peers for 1–5 credits with a strict ledger.',
      icon: Repeat2,
      accent: 'from-indigo-600 to-cyan-500',
    },
    {
      num: '03',
      title: 'Learn Something New',
      desc: 'Join clash-free 1-on-1 sessions, cancel fairly with the 2-hour rule, and rate mentors once completed.',
      icon: BookOpenCheck,
      accent: 'from-cyan-500 to-emerald-500',
    },
  ];

  return (
    <div className="space-y-6 pt-2">
      {/* 1. SkillSwap Impact Dashboard */}
      <section className="rounded-2xl border border-violet-200/80 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="font-display text-base sm:text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Activity className="h-5 w-5 text-violet-600 dark:text-cyan-400" />
              <span>SkillSwap Impact Dashboard</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Live metrics computed directly from persisted localStorage sessions, offers, and ledger transactions.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 dark:bg-violet-500/15 border border-violet-200/80 dark:border-violet-500/25 px-3 py-1 font-mono text-[11px] font-semibold text-violet-700 dark:text-cyan-300 self-start sm:self-auto">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Live Ledger Telemetry
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="rounded-xl border border-violet-100 dark:border-slate-800 bg-gradient-to-br from-violet-50/80 to-white dark:from-violet-950/25 dark:to-slate-900/60 p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span>Completed Skill Exchanges</span>
              <Repeat2 className="h-4 w-4 text-violet-600 dark:text-violet-400" />
            </div>
            <p
              data-testid="impact-completed-exchanges"
              className="mt-2 font-mono text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white"
            >
              {impact.completedExchanges}
            </p>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              {impact.uniqueCompletedSkills} distinct skill{impact.uniqueCompletedSkills === 1 ? '' : 's'} · {impact.activeBookingsCount} active
            </p>
          </div>

          <div className="rounded-xl border border-indigo-100 dark:border-slate-800 bg-gradient-to-br from-indigo-50/80 to-white dark:from-indigo-950/25 dark:to-slate-900/60 p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span>Total Completed Sessions</span>
              <BookOpenCheck className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            </div>
            <p
              data-testid="impact-completed-sessions"
              className="mt-2 font-mono text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white"
            >
              {impact.completedSessions}
            </p>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              {impact.totalCompletedMinutes} mentoring mins delivered
            </p>
          </div>

          <div className="rounded-xl border border-cyan-100 dark:border-slate-800 bg-gradient-to-br from-cyan-50/80 to-white dark:from-cyan-950/25 dark:to-slate-900/60 p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span>Active Mentors</span>
              <Users className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
            </div>
            <p
              data-testid="impact-active-mentors"
              className="mt-2 font-mono text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white"
            >
              {impact.activeMentors}
            </p>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              Across {state.offers.length} live marketplace offers
            </p>
          </div>

          <div className="rounded-xl border border-emerald-100 dark:border-slate-800 bg-gradient-to-br from-emerald-50/80 to-white dark:from-emerald-950/25 dark:to-slate-900/60 p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span>Total Credits Exchanged</span>
              <Coins className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <p
              data-testid="impact-credits-exchanged"
              className="mt-2 font-mono text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white"
            >
              {impact.totalCreditsExchanged} cr
            </p>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              {impact.settledMentorCredits} cr settled to mentors
            </p>
          </div>
        </div>
      </section>

      {/* 2. Top 3 Mentor Leaderboard + 4. Achievement Badges */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Top 3 Mentor Leaderboard */}
        <section className="lg:col-span-5 rounded-2xl border border-violet-200/80 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Trophy className="h-5 w-5 text-amber-500" />
                <span>Top Mentor Leaderboard</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Top 3 mentors ranked by completed sessions
              </p>
            </div>
            <span className="rounded-lg bg-amber-50 dark:bg-amber-500/15 border border-amber-200/80 dark:border-amber-500/20 px-2.5 py-1 text-[11px] font-bold text-amber-800 dark:text-amber-300">
              Top 3
            </span>
          </div>

          <div className="space-y-2.5">
            {topMentors.map((entry, idx) => (
              <div
                key={entry.member.id}
                className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 transition-colors ${
                  idx === 0
                    ? 'border-amber-200/90 bg-amber-50/45 dark:border-amber-500/25 dark:bg-amber-500/5'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-6 flex items-center justify-center shrink-0">
                    {rankBadge(idx)}
                  </div>
                  <div
                    className={`h-9 w-9 shrink-0 rounded-full bg-gradient-to-br ${entry.member.avatarColor} flex items-center justify-center text-xs font-bold text-white ring-2 ring-white dark:ring-slate-900`}
                  >
                    {entry.member.initials}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                      {entry.member.name}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {entry.activeOffers} skill offer{entry.activeOffers === 1 ? '' : 's'}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="font-mono text-xs sm:text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                    {entry.completedCount} session{entry.completedCount === 1 ? '' : 's'}
                  </p>
                  <p className="font-mono text-[11px] font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                    +{entry.creditsEarned} cr earned
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Achievement Badges */}
        <section className="lg:col-span-7 rounded-2xl border border-violet-200/80 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Award className="h-5 w-5 text-violet-600 dark:text-cyan-400" />
                <span>Achievement Badges — {activeMember.name}</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Automatically unlocked as you book, teach, and complete sessions
              </p>
            </div>
            <span className="font-mono text-xs font-bold rounded-lg bg-violet-50 dark:bg-violet-500/15 border border-violet-200 dark:border-violet-500/25 px-2.5 py-1 text-violet-700 dark:text-violet-300">
              {unlockedCount} / {achievements.length} Unlocked
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {achievements.map((badge) => {
              const Icon = BADGE_ICONS[badge.id];
              return (
                <div
                  key={badge.id}
                  className={`rounded-xl border p-3.5 transition-all ${
                    badge.unlocked
                      ? 'border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-950/20'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 opacity-85'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`h-8 w-8 shrink-0 rounded-lg flex items-center justify-center ${
                          badge.unlocked
                            ? 'bg-gradient-to-br from-violet-600 to-cyan-500 text-white shadow-xs'
                            : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                          {badge.title}
                        </h3>
                        <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          {badge.progressLabel}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide shrink-0 ${
                        badge.unlocked
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                          : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      {!badge.unlocked && <Lock className="h-2.5 w-2.5" />}
                      {badge.unlocked ? 'Unlocked' : 'Locked'}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {badge.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* 3. How SkillSwap Works */}
      <section className="rounded-2xl border border-violet-200/80 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 sm:p-6 shadow-xs space-y-5">
        <div className="text-center max-w-xl mx-auto space-y-1">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200/80 dark:border-indigo-500/25 px-3 py-0.5 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
            <Sparkles className="h-3 w-3" />
            Simple Peer Exchange Flow
          </span>
          <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
            How SkillSwap Works
          </h2>
        </div>

        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Connecting dashed line on desktop */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-11 left-[18%] right-[18%] h-0.5 border-t-2 border-dashed border-violet-300/80 dark:border-slate-700 pointer-events-none"
          />

          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="relative z-10 flex flex-col items-center text-center rounded-xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-5 hover:border-violet-300 dark:hover:border-indigo-500/40 transition-colors"
              >
                <div
                  className={`h-12 w-12 rounded-2xl bg-gradient-to-br ${step.accent} text-white flex items-center justify-center shadow-md mb-3.5`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <span className="font-mono text-[11px] font-bold text-violet-600 dark:text-cyan-400 mb-1">
                  STEP {step.num}
                </span>
                <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7. Evaluation Presentation / Project Information */}
      <section className="rounded-2xl border border-violet-200/80 dark:border-slate-800 bg-gradient-to-r from-[#111329] via-[#28245C] to-[#1E1B4B] p-5 sm:p-6 text-white shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-300">
                <Info className="h-3.5 w-3.5" />
                Project Information
              </span>
              <span className="rounded-md bg-white/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-white">
                Roll No: 2601040093
              </span>
            </div>
            <h2 className="font-display text-base sm:text-lg font-extrabold">
              SkillSwap — Peer Skill Exchange &amp; Time-Credit Platform
            </h2>
            <p className="text-xs sm:text-sm text-slate-200/90 leading-relaxed">
              Built to make peer tutoring fair and accessible: every student starts with 10 time credits, spends 1–5 credits per booked session, earns credits only after mentoring sessions begin and are completed, and follows strict anti-clash, 3-booking cap, and 2-hour refund rules backed by an auditable localStorage ledger.
            </p>
          </div>

          <button
            type="button"
            onClick={onStartDemo}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-cyan-500 hover:from-violet-600 hover:to-cyan-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-md shrink-0 transition-all cursor-pointer"
          >
            <GraduationCap className="h-4 w-4" />
            <span>Explore Demo</span>
          </button>
        </div>
      </section>
    </div>
  );
}
