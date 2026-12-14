import { useMemo, useState } from 'react';
import {
  CalendarCheck2,
  Clock,
  Coins,
  User,
  XCircle,
  CheckCircle2,
  Star,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import type { Booking, BookingStatus, Member, SkillSwapState } from '../types/skillswap';
import {
  MAX_ACTIVE_BOOKINGS,
  getLearnerBookings,
  previewCancellationRefund,
} from '../core/skillSwapEngine';
import { formatDateTimeRange, formatRelativeTime } from '../utils/format';

interface MySessionsViewProps {
  state: SkillSwapState;
  activeMember: Member;
  onCancelBooking: (bookingId: string) => void;
  onRateBooking: (bookingId: string, rating: number) => void;
  onGoToMarketplace: () => void;
}

const STATUS_BADGES: Record<BookingStatus, string> = {
  Booked: 'bg-[#FFBF45]/20 text-[#FFBF45] border-[#FFBF45]/50 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/25',
  Completed: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/25',
  Cancelled: 'bg-rose-500/20 text-rose-200 border-rose-400/40 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/25',
};

const LEFT_STRIP: Record<BookingStatus, string> = {
  Booked: 'border-l-4 border-l-[#FFBF45] dark:border-l-indigo-600',
  Completed: 'border-l-4 border-l-emerald-400 dark:border-l-emerald-600',
  Cancelled: 'border-l-4 border-l-rose-400 dark:border-l-rose-500',
};

export function MySessionsView({
  state,
  activeMember,
  onCancelBooking,
  onRateBooking,
  onGoToMarketplace,
}: MySessionsViewProps) {
  const [filterStatus, setFilterStatus] = useState<'All' | BookingStatus>('All');
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [draftRatings, setDraftRatings] = useState<Record<string, number>>({});

  const now = Date.now();
  const memberMap = useMemo(() => {
    const map = new Map<string, Member>();
    for (const m of state.members) map.set(m.id, m);
    return map;
  }, [state.members]);

  const bookings = getLearnerBookings(state, activeMember.id);
  const activeCount = bookings.filter((b) => b.status === 'Booked').length;

  const filteredBookings =
    filterStatus === 'All'
      ? bookings
      : bookings.filter((b) => b.status === filterStatus);

  const cancelTarget: Booking | undefined = bookings.find((b) => b.id === confirmCancelId);
  const cancelPreview = cancelTarget ? previewCancellationRefund(cancelTarget, now) : null;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl border border-[#C4B5FD] dark:border-slate-800 bg-[#EDE5FC]/95 dark:bg-[#111827] p-5 shadow-md">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#1F0F3D] dark:text-white flex items-center gap-2.5">
            <CalendarCheck2 className="h-6 w-6 text-[#7138F5] dark:text-indigo-400" />
            <span>My Learning Sessions</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#4B3278] dark:text-slate-400 mt-1">
            Manage booked sessions, view live 2-hour refund eligibility, and rate completed sessions once.
          </p>
        </div>

        <span className="inline-flex items-center gap-2 rounded-xl bg-[#28154C] dark:bg-indigo-500/15 border border-[#FFBF45]/50 dark:border-indigo-500/25 px-3.5 py-2 font-mono text-xs font-bold tabular-nums text-[#FFBF45] dark:text-indigo-300 shrink-0">
          Active Limit: {activeCount} / {MAX_ACTIVE_BOOKINGS}
        </span>
      </div>

      {/* Filter Segmented Control */}
      <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[#C4B5FD] dark:border-slate-800 bg-[#EDE5FC]/95 dark:bg-slate-900 p-1 shadow-sm">
        {(['All', 'Booked', 'Completed', 'Cancelled'] as const).map((status) => {
          const count =
            status === 'All'
              ? bookings.length
              : bookings.filter((b) => b.status === status).length;
          const isActive = filterStatus === status;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setFilterStatus(status)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#28154C] text-[#FFBF45] dark:bg-slate-800 dark:text-white shadow-xs'
                  : 'text-[#3B2563] dark:text-slate-400 hover:text-[#1F0F3D] dark:hover:text-white'
              }`}
            >
              {status} <span className="font-mono opacity-80">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Sessions Ticket List */}
      {filteredBookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#FFBF45]/60 dark:border-slate-700 bg-[#271549]/92 dark:bg-[#111827] p-12 text-center space-y-3 text-white">
          <CalendarCheck2 className="h-9 w-9 text-[#FFBF45] dark:text-slate-400 mx-auto" />
          <h2 className="font-display text-base font-bold text-white">
            No {filterStatus === 'All' ? '' : `${filterStatus.toLowerCase()} `}sessions found
          </h2>
          <p className="text-xs sm:text-sm text-[#E5DAFF] dark:text-slate-400 max-w-md mx-auto">
            Explore the Skill Marketplace to book a session using your time credits.
          </p>
          <button
            type="button"
            onClick={onGoToMarketplace}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#FFBF45] to-[#F59E0B] text-[#1B0D36] dark:bg-none dark:bg-indigo-600 dark:hover:bg-indigo-700 px-4 py-2 text-xs font-extrabold dark:text-white transition-colors cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Browse Marketplace</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredBookings.map((booking) => {
            const mentor = memberMap.get(booking.mentorId);
            const selectedDraft = draftRatings[booking.id] ?? 5;
            const { refundAmount, isFullRefund } = previewCancellationRefund(booking, now);

            return (
              <article
                key={booking.id}
                className={`rounded-2xl border border-[#C4B5FD]/35 dark:border-slate-800 ${LEFT_STRIP[booking.status]} bg-[#271549]/94 dark:bg-[#111827] p-5 shadow-md transition-shadow hover:shadow-lg text-white`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  {/* Ticket Details */}
                  <div className="space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold rounded-md bg-[#1A0D33] dark:bg-slate-800 border border-[#FFBF45]/45 dark:border-transparent text-[#FFBF45] dark:text-white px-2.5 py-0.5">
                        {booking.id}
                      </span>
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${STATUS_BADGES[booking.status]}`}
                      >
                        {booking.status}
                      </span>
                      <span className="text-[11px] font-semibold text-[#E5DAFF] dark:text-slate-300 bg-white/10 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                        {booking.category}
                      </span>
                      {booking.status === 'Booked' && (
                        <span
                          className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold ${
                            isFullRefund
                              ? 'bg-emerald-500/20 text-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300'
                              : 'bg-[#FFBF45]/20 text-[#FFBF45] dark:bg-amber-500/15 dark:text-amber-300'
                          }`}
                        >
                          {isFullRefund ? '>2h: 100% refund' : '<2h: 50% refund'}
                        </span>
                      )}
                    </div>

                    <h3 className="font-display text-base sm:text-lg font-bold text-white">
                      {booking.skillTitle}
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#E5DAFF]/85 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5 text-[#FFBF45] dark:text-indigo-400" />
                        Mentor: <strong className="text-white dark:text-slate-200">{mentor?.name ?? 'Mentor'}</strong>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-[#FFBF45] dark:text-indigo-400" />
                        <span>{formatDateTimeRange(booking.startTime, booking.endTime)}</span>
                        <span className="font-mono text-[11px] font-semibold text-[#C4B5FD] dark:text-slate-400">
                          ({formatRelativeTime(booking.startTime, now)})
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-mono font-bold text-[#FFBF45] dark:text-white">
                        <Coins className="h-3.5 w-3.5 text-[#FFBF45] dark:text-indigo-400" />
                        {booking.creditCost} cr
                      </span>
                    </div>
                  </div>

                  {/* Right Actions */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 shrink-0">
                    {booking.status === 'Booked' && (
                      <div className="flex flex-col sm:items-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmCancelId(booking.id)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-400/50 dark:border-rose-800/70 bg-rose-500/20 dark:bg-rose-950/35 hover:bg-rose-500/35 dark:hover:bg-rose-900/50 px-4 py-2 text-xs font-bold text-rose-200 dark:text-rose-300 transition-colors cursor-pointer"
                        >
                          <XCircle className="h-4 w-4" />
                          <span>Cancel Session</span>
                        </button>
                        <span className="font-mono text-[11px] text-[#E5DAFF]/80 dark:text-slate-400">
                          Refund preview: <strong className="text-[#FFBF45] dark:text-slate-200">+{refundAmount} cr</strong>
                        </span>
                      </div>
                    )}

                    {booking.status === 'Cancelled' && (
                      <div className="rounded-xl border border-white/15 dark:border-slate-800 bg-[#1A0D33]/80 dark:bg-slate-900/60 px-3.5 py-2 text-xs text-[#E5DAFF] dark:text-slate-300">
                        Cancelled · Refunded{' '}
                        <strong className="font-mono text-[#FFBF45] dark:text-sky-300">
                          +{booking.refundAmount ?? 0} cr
                        </strong>
                      </div>
                    )}

                    {booking.status === 'Completed' && (
                      <div className="rounded-xl border border-[#FFBF45]/45 dark:border-emerald-800/50 bg-[#1E0F3B]/90 dark:bg-emerald-950/25 p-3">
                        {booking.rating !== undefined ? (
                          <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                            <CheckCircle2 className="h-4 w-4" />
                            <span>Already rated ({booking.rating}/5)</span>
                            <div className="flex items-center gap-0.5 ml-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  className={`h-3.5 w-3.5 ${
                                    star <= (booking.rating ?? 0)
                                      ? 'fill-[#FFBF45] text-[#FFBF45] dark:fill-amber-500 dark:text-amber-500'
                                      : 'text-white/25 dark:text-slate-600'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="text-xs font-bold text-white">
                              Rate Session:
                            </span>
                            <div className="flex items-center gap-1" role="group" aria-label="Star rating">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  key={star}
                                  type="button"
                                  aria-label={`Rate ${star} stars`}
                                  onClick={() =>
                                    setDraftRatings((prev) => ({ ...prev, [booking.id]: star }))
                                  }
                                  className="p-0.5 cursor-pointer transition-transform duration-150 hover:scale-125"
                                >
                                  <Star
                                    className={`h-5 w-5 transition-colors ${
                                      star <= selectedDraft
                                        ? 'fill-[#FFBF45] text-[#FFBF45] dark:fill-amber-500 dark:text-amber-500'
                                        : 'text-white/30 dark:text-slate-600 hover:text-[#FFBF45]/70'
                                    }`}
                                  />
                                </button>
                              ))}
                            </div>
                            <button
                              type="button"
                              onClick={() => onRateBooking(booking.id, selectedDraft)}
                              className="rounded-lg bg-gradient-to-r from-[#FFBF45] to-[#F59E0B] text-[#1B0D36] hover:brightness-105 dark:bg-none dark:bg-indigo-600 dark:hover:bg-indigo-700 px-3 py-1.5 text-xs font-extrabold dark:text-white transition-colors cursor-pointer"
                            >
                              Submit Rating
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      {cancelTarget && cancelPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-dialog-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-rose-50 dark:bg-rose-500/15 p-2.5 text-rose-600 dark:text-rose-400 shrink-0">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h2
                  id="cancel-dialog-title"
                  className="font-display text-lg font-bold text-slate-900 dark:text-white"
                >
                  Cancel Booking?
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                    {cancelTarget.id}
                  </span>{' '}
                  · {cancelTarget.skillTitle}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 space-y-1.5 text-xs">
              <p className="text-slate-600 dark:text-slate-300">
                Scheduled: <strong>{formatDateTimeRange(cancelTarget.startTime, cancelTarget.endTime)}</strong>
              </p>
              <p className="text-slate-600 dark:text-slate-300">
                Original Fee: <strong className="font-mono">{cancelTarget.creditCost} credits</strong>
              </p>
              <p className="text-sm font-bold text-slate-900 dark:text-white pt-1">
                Refund Amount:{' '}
                <span className="font-mono text-emerald-600 dark:text-emerald-400">
                  +{cancelPreview.refundAmount} credit{cancelPreview.refundAmount === 1 ? '' : 's'}
                </span>{' '}
                <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                  ({cancelPreview.isFullRefund
                    ? '100% — at least 2 hours before start'
                    : '50% rounded down — less than 2 hours before start'})
                </span>
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setConfirmCancelId(null)}
                className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Keep Session
              </button>
              <button
                type="button"
                onClick={() => {
                  onCancelBooking(cancelTarget.id);
                  setConfirmCancelId(null);
                }}
                className="rounded-xl bg-rose-600 hover:bg-rose-700 px-4 py-2 text-xs font-bold text-white shadow-xs cursor-pointer"
              >
                Confirm Cancel &amp; Refund
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
