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

interface MentorDeskViewProps {
  state: SkillSwapState;
  activeMember: Member;
  onCreateOffer: (
    input: CreateOfferInput
  ) => { ok: true; message: string } | { ok: false; error: string };
  onCompleteBooking: (bookingId: string) => void;
}

const BOOKING_STATUS_BADGES: Record<BookingStatus, string> = {
  Booked: 'bg-violet-100 text-violet-800 dark:bg-violet-950/60 dark:text-violet-300',
  Completed: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
  Cancelled: 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-violet-200/80 dark:border-slate-800 bg-white dark:bg-[#161936] p-5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#111329] dark:text-white flex items-center gap-2.5">
            <GraduationCap className="h-6 w-6 text-[#8B5CF6]" />
            <span>Mentor Desk — {activeMember.name}</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Publish skill offers, manage incoming learner sessions, and earn credits once a session starts and completes.
          </p>
        </div>
        <div className="text-xs font-bold rounded-xl bg-[#F5F3FF] dark:bg-slate-900 border border-violet-200 dark:border-slate-700 px-3.5 py-2 text-[#28245C] dark:text-cyan-300 shrink-0">
          {myOffers.length} Offer{myOffers.length === 1 ? '' : 's'} · {incomingBookings.length} Incoming Booking{incomingBookings.length === 1 ? '' : 's'}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Section A: Create New Offer Form */}
        <section className="lg:col-span-5 rounded-2xl border border-violet-200/80 dark:border-slate-800 bg-white dark:bg-[#161936] p-5 shadow-sm space-y-4">
          <h2 className="font-display text-base sm:text-lg font-bold text-[#111329] dark:text-white flex items-center gap-2">
            <PlusCircle className="h-5 w-5 text-[#8B5CF6]" />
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
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F5F3FF]/60 dark:bg-slate-900 px-3.5 py-2.5 text-sm text-[#111329] dark:text-white focus:border-[#8B5CF6] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/20"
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
                placeholder="What will learners build or practice in this session?"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F5F3FF]/60 dark:bg-slate-900 px-3.5 py-2 text-sm text-[#111329] dark:text-white focus:border-[#8B5CF6] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/20"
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
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F5F3FF]/60 dark:bg-slate-900 px-3 py-2.5 text-sm font-medium text-[#111329] dark:text-white focus:border-[#8B5CF6] focus:outline-none cursor-pointer"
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
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F5F3FF]/60 dark:bg-slate-900 px-3 py-2.5 text-sm font-medium text-[#111329] dark:text-white focus:border-[#8B5CF6] focus:outline-none cursor-pointer"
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
                      className={`rounded-xl py-2 text-xs font-bold border transition-colors cursor-pointer ${
                        duration === dur
                          ? 'border-[#8B5CF6] bg-[#8B5CF6] text-white'
                          : 'border-slate-200 dark:border-slate-700 bg-[#F5F3FF]/60 dark:bg-slate-900 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {dur} min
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
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F5F3FF]/60 dark:bg-slate-900 px-3.5 py-2 text-sm font-bold text-[#111329] dark:text-white focus:border-[#8B5CF6] focus:outline-none"
                />
              </div>
            </div>

            {/* Time Slot Builder */}
            <div className="rounded-xl border border-violet-200/80 dark:border-slate-700 bg-[#F5F3FF]/60 dark:bg-slate-900/60 p-3.5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="offer-slot-picker"
                  className="text-xs font-bold text-[#111329] dark:text-white flex items-center gap-1.5"
                >
                  <CalendarPlus className="h-4 w-4 text-[#8B5CF6]" />
                  <span>Available Time Slots ({slotTimes.length}) *</span>
                </label>
                <div className="flex items-center gap-1">
                  {[3, 24, 48].map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => addQuickOffsetSlot(h)}
                      className="rounded-lg bg-white dark:bg-slate-800 border border-violet-200 dark:border-slate-700 px-2 py-1 text-[11px] font-bold text-[#28245C] dark:text-cyan-300 hover:border-[#8B5CF6] cursor-pointer"
                    >
                      +{h >= 24 ? `${h / 24}d` : `${h}h`}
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
                  className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-[#111329] dark:text-white focus:border-[#8B5CF6] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={addSlotFromInput}
                  className="rounded-xl bg-[#28245C] hover:bg-[#111329] dark:bg-[#8B5CF6] dark:hover:bg-violet-700 px-3.5 py-2 text-xs font-bold text-white transition-colors cursor-pointer shrink-0"
                >
                  Add Slot
                </button>
              </div>

              {slotTimes.length === 0 ? (
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  No slots added yet. Pick a date/time or tap a quick preset above.
                </p>
              ) : (
                <ul className="space-y-1.5 max-h-36 overflow-y-auto">
                  {slotTimes.map((start) => (
                    <li
                      key={start}
                      className="flex items-center justify-between gap-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs"
                    >
                      <span className="font-medium text-[#111329] dark:text-white">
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
                className="flex items-start gap-2 rounded-xl border border-rose-300 dark:border-rose-700 bg-rose-50 dark:bg-rose-950/50 p-3 text-xs font-medium text-rose-800 dark:text-rose-200"
              >
                <AlertCircle className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            {formSuccess && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 p-3 text-xs font-medium text-emerald-800 dark:text-emerald-200"
              >
                <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>{formSuccess}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-gradient-to-r from-[#8B5CF6] to-indigo-600 hover:from-violet-600 hover:to-indigo-700 py-2.5 px-4 text-sm font-bold text-white shadow-md shadow-violet-500/20 transition-all cursor-pointer"
            >
              Publish Skill Offer
            </button>
          </form>
        </section>

        {/* Section B: Incoming Bookings & Leaderboard */}
        <div className="lg:col-span-7 space-y-6">
          {/* Incoming Bookings */}
          <section className="rounded-2xl border border-violet-200/80 dark:border-slate-800 bg-white dark:bg-[#161936] p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base sm:text-lg font-bold text-[#111329] dark:text-white flex items-center gap-2">
                <Clock className="h-5 w-5 text-[#8B5CF6]" />
                <span>Incoming Bookings on My Offers</span>
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Sorted by start time
              </span>
            </div>

            {incomingBookings.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-700 p-8 text-center space-y-1.5">
                <BookOpen className="h-8 w-8 text-violet-300 mx-auto" />
                <p className="text-sm font-bold text-[#111329] dark:text-white">
                  No bookings on your offers yet
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Switch to another demo member to book one of {activeMember.name}’s offers, then switch back to complete it!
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
                      className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-[#F5F3FF]/50 dark:bg-slate-900/60 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                    >
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold rounded-md bg-[#111329] text-[#22D3EE] px-2 py-0.5">
                            {booking.id}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${BOOKING_STATUS_BADGES[booking.status]}`}
                          >
                            {booking.status}
                          </span>
                          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                            {formatRelativeTime(booking.startTime, now)}
                          </span>
                        </div>

                        <p className="text-sm font-bold text-[#111329] dark:text-white">
                          {booking.skillTitle}
                        </p>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
                          <span className="inline-flex items-center gap-1">
                            <User className="h-3.5 w-3.5 text-[#8B5CF6]" />
                            Learner: <strong>{learner?.name ?? 'Learner'}</strong>
                          </span>
                          <span>{formatDateTimeRange(booking.startTime, booking.endTime)}</span>
                          <span className="inline-flex items-center gap-1 font-bold text-[#28245C] dark:text-cyan-300">
                            <Coins className="h-3.5 w-3.5 text-[#8B5CF6]" />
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
                                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                                  : 'border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 hover:bg-amber-100'
                              }`}
                            >
                              <CheckCircle2 className="h-4 w-4" />
                              <span>Mark Completed</span>
                            </button>
                            <span className="text-[10px] text-slate-500 dark:text-slate-400">
                              {hasStarted
                                ? 'Session started — ready to earn credits'
                                : 'Starts in future (early complete blocked)'}
                            </span>
                          </div>
                        )}

                        {booking.status === 'Completed' && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 className="h-4 w-4" />
                            +{booking.creditCost} cr credited
                          </span>
                        )}

                        {booking.status === 'Cancelled' && (
                          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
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

          {/* My Published Offers Summary */}
          <section className="rounded-2xl border border-violet-200/80 dark:border-slate-800 bg-white dark:bg-[#161936] p-5 shadow-sm space-y-3">
            <h2 className="font-display text-base font-bold text-[#111329] dark:text-white">
              My Published Offers ({myOffers.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {myOffers.map((offer) => {
                const open = getOpenFutureSlotsCount(offer, state.bookings, now);
                return (
                  <div
                    key={offer.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-700/80 p-3 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#111329] dark:text-white truncate">
                        {offer.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {offer.category} · {offer.duration}m · {offer.creditCost} cr
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        open === 0
                          ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                          : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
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
          <section className="rounded-2xl border border-violet-200/80 dark:border-slate-800 bg-white dark:bg-[#161936] p-5 shadow-sm space-y-3">
            <h2 className="font-display text-base font-bold text-[#111329] dark:text-white flex items-center gap-2">
              <Trophy className="h-4 w-4 text-amber-500" />
              <span>Top Mentors Leaderboard</span>
            </h2>

            <div className="space-y-2">
              {leaderboard.map((row, idx) => (
                <div
                  key={row.member.id}
                  className="flex items-center justify-between gap-3 rounded-xl bg-[#F5F3FF]/60 dark:bg-slate-900/60 px-3.5 py-2.5 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-5 text-center font-display font-extrabold text-[#8B5CF6]">
                      #{idx + 1}
                    </span>
                    <div
                      className={`h-7 w-7 shrink-0 rounded-lg bg-gradient-to-br ${row.member.avatarColor} flex items-center justify-center text-[10px] font-bold text-white`}
                    >
                      {row.member.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-[#111329] dark:text-white truncate">
                        {row.member.name}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {row.activeOffers} offer{row.activeOffers === 1 ? '' : 's'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold text-[#111329] dark:text-white">
                      {row.completedCount} completed
                    </p>
                    <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                      +{row.creditsEarned} cr earned
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
