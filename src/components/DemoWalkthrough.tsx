import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Store,
  CalendarPlus,
  Wallet,
  GraduationCap,
  Star,
  X,
  ArrowRight,
  UserCheck,
} from 'lucide-react';
import type { NavTab } from './NavigationTabs';

interface DemoWalkthroughProps {
  isOpen: boolean;
  stepIndex: number;
  onStepChange: (index: number) => void;
  onClose: () => void;
  onNavigateTab: (tab: NavTab) => void;
  onSelectMember: (memberId: string) => void;
  onOpenSampleOffer: (offerId: string) => void;
}

interface DemoStep {
  id: string;
  title: string;
  tab: NavTab;
  icon: typeof Store;
  summary: string;
  tryIt: string;
  primaryActionLabel: string;
  memberAction?: { label: string; memberId: string };
  offerId?: string;
}

const DEMO_STEPS: DemoStep[] = [
  {
    id: 'marketplace',
    title: '1. Skill Marketplace',
    tab: 'marketplace',
    icon: Store,
    summary:
      'Browse 14 peer skill offers across 6 categories. Search by title or mentor, filter by category & level, and sort by cost or rating simultaneously.',
    tryIt:
      'Switch to Aarav Sharma (10 credits), filter by Programming or search "Rohan", and note Priya’s "Fully Booked" offer.',
    primaryActionLabel: 'Go to Marketplace',
    memberAction: { label: 'Switch to Aarav (10 cr)', memberId: 'm-aarav' },
  },
  {
    id: 'booking',
    title: '2. Session Booking & Rules',
    tab: 'marketplace',
    icon: CalendarPlus,
    summary:
      'Booking runs 5 real validations: credit check, taken/past slot block, 3-booking limit, overlapping time check, and self-booking block.',
    tryIt:
      'Open "TypeScript & React State Architecture", pick an Available slot, and confirm to receive a real BK-ID and deduct 3 credits.',
    primaryActionLabel: 'Open TypeScript Offer',
    offerId: 'off-1',
    memberAction: { label: 'Switch to Aarav (10 cr)', memberId: 'm-aarav' },
  },
  {
    id: 'wallet',
    title: '3. Credit Wallet & Ledger',
    tab: 'wallet',
    icon: Wallet,
    summary:
      'Wallet balances are never mutable numbers—they are always computed as 10 starting credits + sum of every ledger transaction.',
    tryIt:
      'Inspect the reconciled Time-Credit Pass, review real Booking/Refund/Earning entries, or download the ledger CSV.',
    primaryActionLabel: 'Open Credit Wallet',
  },
  {
    id: 'mentor',
    title: '4. Mentor Completion & Payout',
    tab: 'mentor',
    icon: GraduationCap,
    summary:
      'Mentors can mark sessions Completed only after start time. Credits transfer to the mentor’s wallet solely upon completion.',
    tryIt:
      'Switch to Rohan Verma, try completing Meera’s future session (blocked), then complete her started session (-30m) to earn +3 cr.',
    primaryActionLabel: 'Open Mentor Desk',
    memberAction: { label: 'Switch to Rohan (Mentor)', memberId: 'm-rohan' },
  },
  {
    id: 'rating',
    title: '5. My Sessions & Rating',
    tab: 'sessions',
    icon: Star,
    summary:
      'Learners can cancel Booked sessions using the real-time 2-hour refund rule (100% >=2h, 50% rounded down <2h) and rate Completed sessions once.',
    tryIt:
      'Switch to Meera Nair, submit a 1–5 star rating on her Completed session, or cancel her +1h session for a 1-credit (50%) refund.',
    primaryActionLabel: 'Open My Sessions',
    memberAction: { label: 'Switch to Meera (Learner)', memberId: 'm-meera' },
  },
];

export function DemoWalkthrough({
  isOpen,
  stepIndex,
  onStepChange,
  onClose,
  onNavigateTab,
  onSelectMember,
  onOpenSampleOffer,
}: DemoWalkthroughProps) {
  if (!isOpen) return null;

  const step = DEMO_STEPS[stepIndex] ?? DEMO_STEPS[0];
  const Icon = step.icon;

  const goToStep = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(DEMO_STEPS.length - 1, nextIdx));
    onStepChange(clamped);
    onNavigateTab(DEMO_STEPS[clamped].tab);
  };

  return (
    <aside
      aria-label="Interactive Demo Walkthrough"
      className="animate-toast-in fixed bottom-4 left-4 right-4 sm:right-auto sm:w-[420px] z-40 rounded-2xl border border-violet-300 dark:border-violet-500/40 bg-white/95 dark:bg-[#111827]/95 shadow-2xl overflow-hidden"
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-[#111329] via-[#28245C] to-violet-700 px-4 py-3 text-white flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Compass className="h-4 w-4 text-cyan-300 shrink-0" />
          <span className="font-display text-xs sm:text-sm font-bold truncate">
            Interactive Demo Guide ({stepIndex + 1}/{DEMO_STEPS.length})
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Exit Demo Guide"
          className="rounded-lg p-1 text-slate-200 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Step Indicator Pills */}
      <div className="px-4 pt-3 flex items-center gap-1.5">
        {DEMO_STEPS.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            onClick={() => goToStep(idx)}
            aria-label={`Jump to ${s.title}`}
            className={`h-1.5 flex-1 rounded-full transition-colors cursor-pointer ${
              idx === stepIndex
                ? 'bg-violet-600 dark:bg-cyan-400'
                : idx < stepIndex
                  ? 'bg-emerald-500'
                  : 'bg-slate-200 dark:bg-slate-700'
            }`}
          />
        ))}
      </div>

      {/* Body */}
      <div className="p-4 space-y-3">
        <div className="flex items-start gap-2.5">
          <div className="h-9 w-9 shrink-0 rounded-xl bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-cyan-300 flex items-center justify-center">
            <Icon className="h-4.5 w-4.5" />
          </div>
          <div>
            <h3 className="font-display text-sm font-extrabold text-slate-900 dark:text-white">
              {step.title}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
              {step.summary}
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-violet-50/80 dark:bg-slate-900/80 border border-violet-200/70 dark:border-slate-800 p-3 text-xs text-slate-700 dark:text-slate-300">
          <span className="font-bold text-violet-700 dark:text-cyan-300 block mb-0.5">
            Try it live:
          </span>
          {step.tryIt}
        </div>

        {/* Real Action Helpers */}
        <div className="flex flex-wrap items-center gap-2">
          {step.memberAction && (
            <button
              type="button"
              onClick={() => onSelectMember(step.memberAction!.memberId)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-violet-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-violet-400 px-2.5 py-1.5 text-[11px] font-bold text-slate-800 dark:text-slate-100 transition-colors cursor-pointer"
            >
              <UserCheck className="h-3.5 w-3.5 text-violet-600 dark:text-cyan-400" />
              <span>{step.memberAction.label}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              if (step.offerId) {
                onNavigateTab('marketplace');
                onOpenSampleOffer(step.offerId);
              } else {
                onNavigateTab(step.tab);
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 px-3 py-1.5 text-[11px] font-bold text-white transition-colors cursor-pointer"
          >
            <span>{step.primaryActionLabel}</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Footer Nav */}
      <div className="border-t border-slate-200 dark:border-slate-800 px-4 py-2.5 bg-slate-50/90 dark:bg-slate-900/70 flex items-center justify-between">
        <button
          type="button"
          disabled={stepIndex === 0}
          onClick={() => goToStep(stepIndex - 1)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 disabled:opacity-40 hover:text-slate-900 dark:hover:text-white cursor-pointer disabled:cursor-not-allowed"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Previous</span>
        </button>

        {stepIndex < DEMO_STEPS.length - 1 ? (
          <button
            type="button"
            onClick={() => goToStep(stepIndex + 1)}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 dark:bg-indigo-600 hover:bg-violet-700 px-3 py-1.5 text-xs font-bold text-white transition-colors cursor-pointer"
          >
            <span>Next Step</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white transition-colors cursor-pointer"
          >
            <span>Finish Demo</span>
          </button>
        )}
      </div>
    </aside>
  );
}
