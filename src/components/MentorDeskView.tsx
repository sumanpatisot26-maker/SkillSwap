import { useMemo, useState } from 'react';
import {
  GraduationCap,
  PlusCircle,
  CalendarPlus,
  Trash2,
  CheckCircle2,
  Clock,
  Coins,
  User,
  Trophy,
  Medal,
  AlertCircle,
  BookOpen,
} from 'lucide-react';
import type {
  BookingStatus,
  CreateOfferInput,
  Member,
  SessionDuration,
  SkillCategory,
  SkillLevel,
  SkillSwapState,
} from '../types/skillswap';
import {
  CATEGORIES,
  LEVELS,
  getMentorBookings,
  getOpenFutureSlotsCount,
  getTopMentorsLeaderboard,
} from '../core/skillSwapEngine';
import {
  formatDateTimeRange,
  formatRelativeTime,
  toLocalDateTimeInputValue,
} from '../utils/format';
import { MentorAvatar } from './MentorAvatar';

interface MentorDeskViewProps {
  state: SkillSwapState;
  activeMember: Member;
  onCreateOffer: (
    input: CreateOfferInput
  ) => { ok: true; message: string } | { ok: false; error: string };
  onCompleteBooking: (bookingId: string) => void;
}

const BOOKING_STATUS_BADGES: Record<BookingStatus, string> = {
  Booked: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/25',
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/25',
  Cancelled: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/25',
};

export function MentorDeskView({
  state,
  activeMember,
  onCreateOffer,
  onCompleteBooking,
}: MentorDeskViewProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<SkillCategory>('Programming');
  const [level, setLevel] = useState<SkillLevel>('Beginner');
  const [duration, setDuration] = useState<SessionDuration>(60);
  const [creditCost, setCreditCost] = useState<number>(3);
  const [slotInput, setSlotInput] = useState<string>(() =>
    toLocalDateTimeInputValue(Date.now() + 4 * 60 * 60 * 1000)
  );
  const [slotTimes, setSlotTimes] = useState<number[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [showAllMentors, setShowAllMentors] = useState(false);

  const now = Date.now();

  const memberMap = useMemo(() => {
    const map = new Map<string, Member>();
    for (const m of state.members) map.set(m.id, m);
    return map;
  }, [state.members]);

  const incomingBookings = getMentorBookings(state, activeMember.id);
  const myOffers = state.offers.filter((o) => o.mentorId === activeMember.id);
  const leaderboard = getTopMentorsLeaderboard(state);

  const addSlotFromInput = () => {
    setFormError(null);
    if (!slotInput) {
      setFormError('Choose a date and time before clicking Add Slot.');
      return;
    }
    const parsed = new Date(slotInput).getTime();
    if (!Number.isFinite(parsed) || parsed <= Date.now()) {
      setFormError('Time slot must be in the future.');
      return;
    }
    const durMs = duration * 60 * 1000;
    const overlapsExisting = slotTimes.some(
      (t) => parsed < t + durMs && parsed + durMs > t
    );
    if (overlapsExisting) {
      setFormError('This slot overlaps with another slot already added to this offer.');
      return;
    }
    setSlotTimes((prev) => [...prev, parsed].sort((a, b) => a - b));
  };

  const addQuickOffsetSlot = (hoursAhead: number) => {
    setFormError(null);
    const candidate = Date.now() + hoursAhead * 60 * 60 * 1000;
    const durMs = duration * 60 * 1000;
    const overlaps = slotTimes.some(
      (t) => candidate < t + durMs && candidate + durMs > t
    );
    if (overlaps) {
      setFormError('A slot near that time is already added.');
      return;
    }
    setSlotTimes((prev) => [...prev, candidate].sort((a, b) => a - b));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    const res = onCreateOffer({
      title,
      description,
      category,
      level,
      duration,
      creditCost,
      slotStartTimes: slotTimes,
    });

    if (!res.ok) {
      setFormError(res.error);
    } else {
      setFormSuccess(res.message);
      setTitle('');
      setDescription('');
      setSlotTimes([]);
    }
  };

  const rankBadge = (idx: number) => {
    if (idx === 0) return <Medal className="h-4 w-4 text-amber-500" />;
    if (idx === 1) return <Medal className="h-4 w-4 text-slate-400" />;
    if (idx === 2) return <Medal className="h-4 w-4 text-amber-700" />;
    return <span className="font-mono text-xs font-bold text-slate-400">#{idx + 1}</span>;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-[#C4B5FD] dark:border-slate-800 bg-[#EDE5FC]/95 dark:bg-[#111827] p-5 shadow-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#1F0F3D] dark:text-white flex items-center gap-2.5">
            <GraduationCap className="h-6 w-6 text-[#7138F5] dark:text-indigo-400" />
            <span>Mentor Desk — {activeMember.name}</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#4B3278] dark:text-slate-400 mt-1">
            Publish new skill offers, complete started sessions, and transfer credits into your wallet.
          </p>
        </div>
        <div className="font-mono text-xs font-bold rounded-xl bg-[#28154C] dark:bg-slate-800 border border-[#FFBF45]/50 dark:border-slate-700 px-3.5 py-2 text-[#FFBF45] dark:text-slate-200 shrink-0">
          {myOffers.length} Offer{myOffers.length === 1 ? '' : 's'} · {incomingBookings.length} Booking{incomingBookings.length === 1 ? '' : 's'}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Create New Skill Offer */}
        <section className="lg:col-span-5 rounded-2xl border border-[#C4B5FD] dark:border-slate-800 bg-[#EDE5FC]/95 dark:bg-[#111827] p-5 sm:p-6 shadow-md space-y-4">
          <h2 className="font-display text-base font-bold text-[#1F0F3D] dark:text-white flex items-center gap-2">
            <PlusCircle className="h-5 w-5 text-[#7138F5] dark:text-indigo-400" />
            <span>Create New Skill Offer</span>
          </h2>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="offer-title"
                className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1"
              >
                Skill Title <span className="text-rose-500">*</span>
              </label>
              <input
                id="offer-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setFormError(null);
                }}
                placeholder="e.g. Docker & CI/CD Basics"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900 px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
              />
            </div>

            <div>
              <label
                htmlFor="offer-desc"
                className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1"
              >
                Short Description
              </label>
              <textarea
                id="offer-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What will learners practice in this session?"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900 px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="offer-category"
                  className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1"
                >
                  Category
                </label>
                <select
                  id="offer-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as SkillCategory)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900 px-3 py-2 text-sm font-medium text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15 cursor-pointer"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="offer-level"
                  className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1"
                >
                  Difficulty Level
                </label>
                <select
                  id="offer-level"
                  value={level}
                  onChange={(e) => setLevel(e.target.value as SkillLevel)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900 px-3 py-2 text-sm font-medium text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15 cursor-pointer"
                >
                  {LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <span className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Duration
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {([30, 60] as SessionDuration[]).map((dur) => (
                    <button
                      key={dur}
                      type="button"
                      onClick={() => setDuration(dur)}
                      className={`rounded-xl py-2 font-mono text-xs font-bold border transition-colors cursor-pointer ${
                        duration === dur
                          ? 'border-[#28154C] bg-[#28154C] text-[#FFBF45] dark:border-indigo-600 dark:bg-indigo-600 dark:text-white'
                          : 'border-[#C4B5FD] dark:border-slate-700 bg-white/80 dark:bg-slate-900 text-[#1F0F3D] dark:text-slate-200 hover:border-[#7138F5] dark:hover:border-slate-300'
                      }`}
                    >
                      {dur}m
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="offer-cost"
                  className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1"
                >
                  Credit Cost (1–5)
                </label>
                <input
                  id="offer-cost"
                  type="number"
                  min={1}
                  max={5}
                  value={creditCost}
                  onChange={(e) => setCreditCost(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900 px-3.5 py-2 font-mono text-sm font-bold text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
                />
              </div>
            </div>

            {/* Time Slot Builder */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="offer-slot-picker"
                  className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5"
                >
                  <CalendarPlus className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Time Slots ({slotTimes.length}) *</span>
                </label>
                <div className="flex items-center gap-1">
                  {[
                    { hours: 3, label: '+3h' },
                    { hours: 24, label: '+1d' },
                    { hours: 48, label: '+2d' },
                  ].map((preset) => (
                    <button
                      key={preset.hours}
                      type="button"
                      onClick={() => addQuickOffsetSlot(preset.hours)}
                      className="rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2.5 py-1 font-mono text-[11px] font-bold text-indigo-600 dark:text-indigo-300 hover:border-indigo-400 transition-colors cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="offer-slot-picker"
                  type="datetime-local"
                  value={slotInput}
                  onChange={(e) => setSlotInput(e.target.value)}
                  className="min-w-0 w-full flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={addSlotFromInput}
                  className="rounded-xl bg-slate-900 dark:bg-indigo-600 hover:bg-indigo-600 dark:hover:bg-indigo-500 px-3.5 py-2 text-xs font-bold text-white transition-colors cursor-pointer shrink-0"
                >
                  Add Slot
                </button>
              </div>

              {slotTimes.length === 0 ? (
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  No slots added yet. Pick a future date/time or tap a quick preset chip.
                </p>
              ) : (
                <ul className="space-y-1.5 max-h-36 overflow-y-auto">
                  {slotTimes.map((start) => (
                    <li
                      key={start}
                      className="flex items-center justify-between gap-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs"
                    >
                      <span className="font-medium text-slate-900 dark:text-white">
                        {formatDateTimeRange(start, start + duration * 60 * 1000)}
                      </span>
                      <button
                        type="button"
                        aria-label="Remove slot"
                        onClick={() =>
                          setSlotTimes((prev) => prev.filter((item) => item !== start))
                        }
                        className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {formError && (
              <div
                role="alert"
                className="animate-toast-in flex items-start gap-2 rounded-xl border border-rose-300 dark:border-rose-700/60 bg-rose-50 dark:bg-rose-950/45 p-3 text-xs font-semibold text-rose-800 dark:text-rose-200"
              >
                <AlertCircle className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            {formSuccess && (
              <div
                role="status"
                className="animate-toast-in flex items-start gap-2 rounded-xl border border-emerald-300 dark:border-emerald-700/60 bg-emerald-50 dark:bg-emerald-950/45 p-3 text-xs font-semibold text-emerald-800 dark:text-emerald-200"
              >
                <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>{formSuccess}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-gradient-to-r from-[#FFBF45] to-[#F59E0B] text-[#1B0D36] hover:brightness-105 dark:bg-none dark:bg-indigo-600 dark:hover:bg-indigo-700 py-2.5 px-4 text-sm font-extrabold dark:text-white shadow-sm transition-colors cursor-pointer"
            >
              Publish Skill Offer
            </button>
          </form>
        </section>

        {/* Right Column: Incoming Bookings + My Offers + Leaderboard */}
        <div className="lg:col-span-7 space-y-6">
          {/* Incoming Bookings */}
          <section className="rounded-2xl border border-[#FFBF45]/40 dark:border-slate-800 bg-[#271549]/94 dark:bg-[#111827] p-5 sm:p-6 shadow-md space-y-4 text-white">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-white flex items-center gap-2">
                <Clock className="h-4.5 w-4.5 text-[#FFBF45] dark:text-indigo-400" />
                <span>Incoming Bookings on My Offers</span>
              </h2>
              <span className="text-xs text-[#E5DAFF]/80 dark:text-slate-400">
                Chronological
              </span>
            </div>

            {incomingBookings.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#C4B5FD]/35 dark:border-slate-700 p-8 text-center space-y-1.5">
                <BookOpen className="h-8 w-8 text-[#FFBF45]/75 dark:text-slate-600 mx-auto" />
                <p className="text-sm font-bold text-white">
                  No incoming bookings yet
                </p>
                <p className="text-xs text-[#E5DAFF]/80 dark:text-slate-400">
                  Switch to another demo member to book one of {activeMember.name}’s offers, then switch back to complete it.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {incomingBookings.map((booking) => {
                  const learner = memberMap.get(booking.learnerId);
                  const hasStarted = now >= booking.startTime;

                  return (
                    <div
                      key={booking.id}
                      className="rounded-xl border border-[#C4B5FD]/25 dark:border-slate-800 bg-[#361E63]/80 dark:bg-slate-900/50 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                    >
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold rounded-md bg-[#1A0D33] dark:bg-slate-800 border border-[#FFBF45]/45 dark:border-transparent text-[#FFBF45] dark:text-white px-2 py-0.5">
                            {booking.id}
                          </span>
                          <span
                            className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${BOOKING_STATUS_BADGES[booking.status]}`}
                          >
                            {booking.status}
                          </span>
                          <span className="font-mono text-[11px] font-semibold text-[#C4B5FD] dark:text-slate-400">
                            {formatRelativeTime(booking.startTime, now)}
                          </span>
                        </div>

                        <p className="text-sm font-bold text-white">
                          {booking.skillTitle}
                        </p>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#E5DAFF]/85 dark:text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <User className="h-3.5 w-3.5 text-[#FFBF45] dark:text-indigo-400" />
                            Learner: <strong className="text-white dark:text-slate-200">{learner?.name ?? 'Learner'}</strong>
                          </span>
                          <span>{formatDateTimeRange(booking.startTime, booking.endTime)}</span>
                          <span className="inline-flex items-center gap-1 font-mono font-bold text-[#FFBF45] dark:text-white">
                            <Coins className="h-3.5 w-3.5 text-[#FFBF45] dark:text-indigo-400" />
                            {booking.creditCost} cr
                          </span>
                        </div>
                      </div>

                      <div className="shrink-0">
                        {booking.status === 'Booked' && (
                          <div className="flex flex-col sm:items-end gap-1">
                            <button
                              type="button"
                              onClick={() => onCompleteBooking(booking.id)}
                              className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
                                hasStarted
                                  ? 'bg-emerald-500 hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white shadow-xs'
                                  : 'border border-[#FFBF45]/60 dark:border-amber-700/70 bg-[#1A0D33] dark:bg-amber-950/35 text-[#FFBF45] dark:text-amber-300 hover:bg-[#FFBF45]/20 dark:hover:bg-amber-100'
                              }`}
                            >
                              <CheckCircle2 className="h-4 w-4" />
                              <span>Mark Completed</span>
                            </button>
                            <span className="text-[10px] text-[#E5DAFF]/75 dark:text-slate-400">
                              {hasStarted
                                ? 'Started — ready to credit wallet'
                                : 'Starts later (early complete blocked)'}
                            </span>
                          </div>
                        )}

                        {booking.status === 'Completed' && (
                          <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-emerald-300 dark:text-emerald-400">
                            <CheckCircle2 className="h-4 w-4" />
                            +{booking.creditCost} cr earned
                          </span>
                        )}

                        {booking.status === 'Cancelled' && (
                          <span className="text-xs font-semibold text-[#E5DAFF]/75 dark:text-slate-400">
                            Cancelled by learner
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* My Published Offers */}
          <section className="rounded-2xl border border-[#C4B5FD] dark:border-slate-800 bg-[#EDE5FC]/95 dark:bg-[#111827] p-5 shadow-md space-y-3">
            <h2 className="font-display text-sm font-bold text-[#1F0F3D] dark:text-white">
              My Published Offers ({myOffers.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {myOffers.map((offer) => {
                const open = getOpenFutureSlotsCount(offer, state.bookings, now);
                return (
                  <div
                    key={offer.id}
                    className="rounded-xl border border-[#C4B5FD] dark:border-slate-800 bg-white/80 dark:bg-slate-900/40 p-3 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#1F0F3D] dark:text-white truncate">
                        {offer.title}
                      </p>
                      <p className="font-mono text-[11px] text-[#5A4288] dark:text-slate-400">
                        {offer.category} · {offer.duration}m · {offer.creditCost} cr
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-md px-2 py-0.5 font-mono text-[10px] font-bold ${
                        open === 0
                          ? 'bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300'
                          : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300'
                      }`}
                    >
                      {open === 0 ? 'Fully Booked' : `${open} open`}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Top Mentors Leaderboard */}
          <section className="rounded-2xl border border-[#FFBF45]/45 dark:border-slate-800 bg-[#271549]/94 dark:bg-[#111827] p-5 shadow-md space-y-3 text-white">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-white flex items-center gap-2">
                <Trophy className="h-4 w-4 text-[#FFBF45]" />
                <span>Top Mentors Leaderboard</span>
              </h2>
              <span className="text-[11px] text-[#E5DAFF]/80 dark:text-slate-400">
                By completed sessions
              </span>
            </div>

            <div className="space-y-2">
              {(showAllMentors ? leaderboard : leaderboard.slice(0, 6)).map((row, idx) => (
                <div
                  key={row.member.id}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs ${
                    idx === 0
                      ? 'border-[#FFBF45]/60 bg-[#FFBF45]/12 dark:border-amber-500/20 dark:bg-amber-500/5'
                      : 'border-[#C4B5FD]/25 dark:border-slate-800 bg-[#361E63]/75 dark:bg-slate-900/40'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-6 flex items-center justify-center shrink-0">
                      {rankBadge(idx)}
                    </div>
                    <MentorAvatar
                      member={row.member}
                      sizeClass="h-8 w-8"
                      textClass="text-[10px]"
                      ringClass="ring-1 ring-[#FFBF45]/50 dark:ring-slate-700"
                    />
                    <div className="min-w-0">
                      <p className="font-bold text-white truncate">
                        {row.member.name}
                      </p>
                      <p className="text-[11px] text-[#E5DAFF]/80 dark:text-slate-400">
                        {row.activeOffers} offer{row.activeOffers === 1 ? '' : 's'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono font-bold text-white">
                      {row.completedCount} completed
                    </p>
                    <p className="font-mono text-[11px] text-[#FFBF45] dark:text-emerald-400 font-semibold">
                      +{row.creditsEarned} cr earned
                    </p>
                  </div>
                </div>
              ))}
            </div>
            {leaderboard.length > 6 && (
              <button
                type="button"
                onClick={() => setShowAllMentors((prev) => !prev)}
                className="w-full rounded-xl border border-[#FFBF45]/45 dark:border-slate-800 bg-[#1A0D33] dark:bg-slate-900/60 hover:bg-[#361E63] dark:hover:bg-slate-800 py-2 text-xs font-bold text-[#FFBF45] dark:text-indigo-300 transition-colors cursor-pointer"
              >
                {showAllMentors
                  ? 'Show Top 6 Mentors'
                  : `Show All ${leaderboard.length} Mentors`}
              </button>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
