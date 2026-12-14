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
  Booked: 'bg-violet-100 text-violet-800 dark:bg-violet-950/60 dark:text-violet-300',
  Completed: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
  Cancelled: 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl border border-violet-200/80 dark:border-slate-800 bg-white dark:bg-[#161936] p-5 shadow-sm">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#111329] dark:text-white flex items-center gap-2.5">
            <CalendarCheck2 className="h-6 w-6 text-[#8B5CF6]" />
            <span>My Learning Sessions</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Track bookings, cancel with the 2-hour refund rule, and rate completed sessions once.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-xl bg-[#F5F3FF] dark:bg-slate-900 border border-violet-200 dark:border-slate-700 px-3.5 py-2 text-xs font-bold text-[#28245C] dark:text-cyan-300">
            Active Bookings: {activeCount} / {MAX_ACTIVE_BOOKINGS}
          </span>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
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
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#111329] text-white dark:bg-[#8B5CF6]'
                  : 'bg-white dark:bg-[#161936] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-[#8B5CF6]'
              }`}
            >
              {status} ({count})
            </button>
          );
        })}
      </div>

      {/* Sessions List */}
      {filteredBookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-violet-300 dark:border-slate-700 bg-white dark:bg-[#161936] p-12 text-center space-y-3">
          <CalendarCheck2 className="h-10 w-10 text-violet-400 mx-auto" />
          <h2 className="font-display text-lg font-bold text-[#111329] dark:text-white">
            No {filterStatus === 'All' ? '' : `${filterStatus.toLowerCase()} `}sessions found
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Browse the Skill Marketplace to book a 1-on-1 peer mentoring session using your credits.
          </p>
          <button
            type="button"
            onClick={onGoToMarketplace}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#8B5CF6] hover:bg-violet-700 px-4 py-2 text-xs font-bold text-white transition-colors cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Explore Marketplace</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => {
            const mentor = memberMap.get(booking.mentorId);
            const selectedDraft = draftRatings[booking.id] ?? 5;
            const { refundAmount, isFullRefund } = previewCancellationRefund(booking, now);

            return (
              <article
                key={booking.id}
                className="rounded-2xl border border-violet-200/80 dark:border-slate-800 bg-white dark:bg-[#161936] p-5 shadow-sm transition-all"
              >
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  {/* Session Info */}
                  <div className="space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold rounded-lg bg-[#111329] text-[#22D3EE] px-2.5 py-1">
                        {booking.id}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${STATUS_BADGES[booking.status]}`}
                      >
                        {booking.status}
                      </span>
                      <span className="text-xs font-semibold text-violet-700 dark:text-violet-300 bg-violet-50 dark:bg-violet-950/40 px-2.5 py-0.5 rounded-lg">
                        {booking.category}
                      </span>
                    </div>

                    <h3 className="font-display text-base sm:text-lg font-bold text-[#111329] dark:text-white">
                      {booking.skillTitle}
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                      <span className="inline-flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5 text-[#8B5CF6]" />
                        Mentor: <strong>{mentor?.name ?? 'Mentor'}</strong>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-[#8B5CF6]" />
                        {formatDateTimeRange(booking.startTime, booking.endTime)} (
                        {formatRelativeTime(booking.startTime, now)})
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#28245C] dark:text-cyan-300">
                        <Coins className="h-3.5 w-3.5 text-[#8B5CF6]" />
                        {booking.creditCost} credit{booking.creditCost === 1 ? '' : 's'}
                      </span>
                    </div>
                  </div>

                  {/* Actions based on Status */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 shrink-0">
                    {booking.status === 'Booked' && (
                      <div className="flex flex-col sm:items-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmCancelId(booking.id)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/60 px-4 py-2 text-xs font-bold text-rose-700 dark:text-rose-300 transition-colors cursor-pointer"
                        >
                          <XCircle className="h-4 w-4" />
                          <span>Cancel Session</span>
                        </button>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          Refund now: <strong>{refundAmount} cr</strong> (
                          {isFullRefund ? '100% >=2h' : '50% <2h rounded down'})
                        </span>
                      </div>
                    )}

                    {booking.status === 'Cancelled' && (
                      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 px-3.5 py-2 text-xs text-slate-600 dark:text-slate-300">
                        Cancelled · Refunded{' '}
                        <strong className="text-cyan-700 dark:text-cyan-300">
                          +{booking.refundAmount ?? 0} cr
                        </strong>
                      </div>
                    )}

                    {booking.status === 'Completed' && (
                      <div className="rounded-xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-3">
                        {booking.rating !== undefined ? (
                          <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 dark:text-emerald-300">
                            <CheckCircle2 className="h-4 w-4" />
                            <span>Already rated ({booking.rating}/5)</span>
                            <div className="flex items-center gap-0.5 ml-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  className={`h-3.5 w-3.5 ${
                                    star <= (booking.rating ?? 0)
                                      ? 'fill-amber-400 text-amber-400'
                                      : 'text-slate-300 dark:text-slate-600'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="text-xs font-bold text-[#111329] dark:text-white">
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
                                  className="p-0.5 cursor-pointer transition-transform hover:scale-110"
                                >
                                  <Star
                                    className={`h-5 w-5 ${
                                      star <= selectedDraft
                                        ? 'fill-amber-400 text-amber-400'
                                        : 'text-slate-300 dark:text-slate-600'
                                    }`}
                                  />
                                </button>
                              ))}
                            </div>
                            <button
                              type="button"
                              onClick={() => onRateBooking(booking.id, selectedDraft)}
                              className="rounded-lg bg-[#8B5CF6] hover:bg-violet-700 px-3 py-1.5 text-xs font-bold text-white transition-colors cursor-pointer"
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

      {/* Cancellation Confirmation Modal */}
      {cancelTarget && cancelPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-dialog-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-violet-200 dark:border-slate-700 bg-white dark:bg-[#161936] p-6 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-rose-100 dark:bg-rose-950/60 p-2.5 text-rose-600 dark:text-rose-400 shrink-0">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h2
                  id="cancel-dialog-title"
                  className="font-display text-lg font-bold text-[#111329] dark:text-white"
                >
                  Confirm Session Cancellation
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Booking <strong>{cancelTarget.id}</strong> · {cancelTarget.skillTitle}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F5F3FF]/70 dark:bg-slate-900/70 p-4 space-y-1.5 text-xs">
              <p className="text-slate-600 dark:text-slate-300">
                Session Start: <strong>{formatDateTimeRange(cancelTarget.startTime, cancelTarget.endTime)}</strong>
              </p>
              <p className="text-slate-600 dark:text-slate-300">
                Original Cost: <strong>{cancelTarget.creditCost} credits</strong>
              </p>
              <p className="text-sm font-bold text-[#111329] dark:text-white pt-1">
                Refund Preview:{' '}
                <span className="text-emerald-600 dark:text-emerald-400">
                  +{cancelPreview.refundAmount} credit{cancelPreview.refundAmount === 1 ? '' : 's'}
                </span>{' '}
                <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                  ({cancelPreview.isFullRefund
                    ? '100% refund — at least 2 hours before start'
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
                Keep Booking
              </button>
              <button
                type="button"
                onClick={() => {
                  onCancelBooking(cancelTarget.id);
                  setConfirmCancelId(null);
                }}
                className="rounded-xl bg-rose-600 hover:bg-rose-700 px-4 py-2 text-xs font-bold text-white shadow-sm cursor-pointer"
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
