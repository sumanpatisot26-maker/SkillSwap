import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Store,
  CalendarPlus,
  Wallet,
  GraduationCap,
  CheckCircle2,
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
    title: '1. Marketplace',
    tab: 'marketplace',
    icon: Store,
    summary:
      'Browse 14 peer skill offers across 6 categories. Search by title or mentor, filter by category & difficulty, and sort by credit cost or rating.',
    tryIt:
      'Switch to Aarav Sharma (10 credits), filter by Programming or search "Rohan", and observe Priya’s "Fully Booked" offer.',
    primaryActionLabel: 'Go to Marketplace',
    memberAction: { label: 'Switch to Aarav (10 cr)', memberId: 'm-aarav' },
  },
  {
    id: 'booking',
    title: '2. Booking',
    tab: 'marketplace',
    icon: CalendarPlus,
    summary:
      'Session booking enforces 5 real validations: credit balance check, taken/past slot block, 3-booking cap, overlapping slot conflict, and self-booking block.',
    tryIt:
      'Open "TypeScript & React State Architecture", pick an Available slot, and click Confirm Booking to receive a real BK-ID and deduct 3 credits.',
    primaryActionLabel: 'Open TypeScript Offer',
    offerId: 'off-1',
    memberAction: { label: 'Switch to Aarav (10 cr)', memberId: 'm-aarav' },
  },
  {
    id: 'wallet',
    title: '3. Credit Wallet',
    tab: 'wallet',
    icon: Wallet,
    summary:
      'Every member starts with 10 credits and their live balance is strictly computed from 10 + sum of ledger transactions.',
    tryIt:
      'Verify the "Ledger Reconciled" badge, inspect the Booking/Refund/Earning feed, or export your ledger to CSV.',
    primaryActionLabel: 'Open Credit Wallet',
  },
  {
    id: 'mentor-desk',
    title: '4. Mentor Desk',
    tab: 'mentor',
    icon: GraduationCap,
    summary:
      'Mentors publish new offers (title, category, level, duration, cost 1–5, future slots) and view incoming bookings sorted chronologically.',
    tryIt:
      'Switch to Rohan Verma to inspect incoming bookings from Meera Nair, or create a new skill offer using the quick slot presets.',
    primaryActionLabel: 'Open Mentor Desk',
    memberAction: { label: 'Switch to Rohan (Mentor)', memberId: 'm-rohan' },
  },
  {
    id: 'completion',
    title: '5. Session Completion',
    tab: 'mentor',
    icon: CheckCircle2,
    summary:
      'Mentors can mark a Booked session Completed only after its start time. Credits transfer to the mentor solely upon completion.',
    tryIt:
      'As Rohan Verma, try completing Meera’s future (+1h) session (blocked!), then mark her started (-30m) session Completed to earn +3 cr.',
    primaryActionLabel: 'View Incoming Bookings',
    memberAction: { label: 'Switch to Rohan (Mentor)', memberId: 'm-rohan' },
  },
  {
    id: 'rating',
    title: '6. Rating & Cancellations',
    tab: 'sessions',
    icon: Star,
    summary:
      'Learners can cancel Booked sessions with the 2-hour rule (100% >=2h, 50% rounded down <2h) and submit ONE 1–5 star rating per completed session.',
    tryIt:
      'Switch to Meera Nair, rate her Completed session (updates average rating), or cancel her +1h session to test the 50% (1 cr) refund.',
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
      className="animate-toast-in fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:w-[430px] z-40 rounded-2xl border border-[#FFBF45]/55 dark:border-[#7138F5]/50 bg-[#EFE9FC]/96 dark:bg-[#191236]/95 shadow-2xl shadow-[#1B0D36]/30 dark:shadow-[#7138F5]/20 overflow-hidden"
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-[#1B0D36] via-[#2C1654] to-[#4A2585] dark:from-[#100D27] dark:via-[#241044] dark:to-[#7138F5] px-4 py-3 text-white flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Compass className="h-4 w-4 text-[#FFBF45] dark:text-[#22D3EE] shrink-0" />
          <span className="font-display text-xs sm:text-sm font-bold truncate">
            Explore Demo Walkthrough ({stepIndex + 1}/{DEMO_STEPS.length})
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Exit Demo"
          className="rounded-lg p-1 text-[#C4B5FD] hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Step Progress Bars */}
      <div className="px-4 pt-3 flex items-center gap-1.5">
        {DEMO_STEPS.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            onClick={() => goToStep(idx)}
            aria-label={`Jump to ${s.title}`}
            className={`h-1.5 flex-1 rounded-full transition-colors cursor-pointer ${
              idx === stepIndex
                ? 'bg-[#7138F5] dark:bg-[#22D3EE]'
                : idx < stepIndex
                  ? 'bg-emerald-500'
                  : 'bg-slate-200 dark:bg-[#241044]'
            }`}
          />
        ))}
      </div>

      {/* Body */}
      <div className="p-4 space-y-3">
        <div className="flex items-start gap-3">
          <div className="h-9 w-9 shrink-0 rounded-xl bg-violet-100 dark:bg-[#7138F5]/25 text-[#7138F5] dark:text-[#22D3EE] flex items-center justify-center">
            <Icon className="h-4.5 w-4.5" />
          </div>
          <div>
            <h3 className="font-display text-sm font-extrabold text-[#100D27] dark:text-white">
              {step.title}
            </h3>
            <p className="text-xs text-slate-600 dark:text-[#C4B5FD]/85 mt-1 leading-relaxed">
              {step.summary}
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-violet-50/80 dark:bg-[#100D27]/80 border border-violet-200/80 dark:border-[#7138F5]/30 p-3 text-xs text-slate-700 dark:text-[#C4B5FD]">
          <span className="font-bold text-[#7138F5] dark:text-[#22D3EE] block mb-0.5">
            Try it with real data:
          </span>
          {step.tryIt}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {step.memberAction && (
            <button
              type="button"
              onClick={() => onSelectMember(step.memberAction!.memberId)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-violet-200 dark:border-[#7138F5]/40 bg-white dark:bg-[#241044] hover:border-[#7138F5] px-2.5 py-1.5 text-[11px] font-bold text-[#100D27] dark:text-white transition-colors cursor-pointer"
            >
              <UserCheck className="h-3.5 w-3.5 text-[#7138F5] dark:text-[#22D3EE]" />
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
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#7138F5] to-[#9333EA] hover:from-[#5f2ce0] hover:to-[#7e22ce] px-3 py-1.5 text-[11px] font-bold text-white transition-colors cursor-pointer"
          >
            <span>{step.primaryActionLabel}</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Footer Nav */}
      <div className="border-t border-violet-100 dark:border-[#241044] px-4 py-2.5 bg-violet-50/60 dark:bg-[#100D27]/80 flex items-center justify-between">
        <button
          type="button"
          disabled={stepIndex === 0}
          onClick={() => goToStep(stepIndex - 1)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-[#C4B5FD] disabled:opacity-40 hover:text-[#100D27] dark:hover:text-white cursor-pointer disabled:cursor-not-allowed"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Previous</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-500 hover:text-rose-600 dark:text-[#C4B5FD]/75 dark:hover:text-rose-400 cursor-pointer"
          >
            Exit
          </button>

          {stepIndex < DEMO_STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => goToStep(stepIndex + 1)}
              className="inline-flex items-center gap-1 rounded-lg bg-[#100D27] dark:bg-[#22D3EE] hover:bg-[#7138F5] dark:hover:bg-cyan-300 px-3 py-1.5 text-xs font-bold text-white dark:text-[#100D27] transition-colors cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white transition-colors cursor-pointer"
            >
              <span>Finish</span>
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
