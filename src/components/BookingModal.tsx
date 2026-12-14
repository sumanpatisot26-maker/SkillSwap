import { useEffect, useState } from 'react';
import {
  X,
  Clock,
  Coins,
  Calendar,
  AlertCircle,
  CheckCircle2,
  ShieldAlert,
  ArrowRight,
  User,
  Wallet,
} from 'lucide-react';
import type { Booking, Member, SkillOffer, SkillSwapState } from '../types/skillswap';
import { getSlotStatus, MAX_ACTIVE_BOOKINGS } from '../core/skillSwapEngine';
import { formatDateTimeRange, formatRelativeTime } from '../utils/format';

interface BookingModalProps {
  offer: SkillOffer | null;
  state: SkillSwapState;
  activeMember: Member;
  activeBalance: number;
  activeBookingsCount: number;
  onClose: () => void;
  onConfirmBooking: (
    offerId: string,
    slotId: string
  ) => { ok: true; booking: Booking; message: string } | { ok: false; error: string };
  onGoToSessions: () => void;
}

export function BookingModal({
  offer,
  state,
  activeMember,
  activeBalance,
  activeBookingsCount,
  onClose,
  onConfirmBooking,
  onGoToSessions,
}: BookingModalProps) {
  const [selectedSlotId, setSelectedSlotId] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  useEffect(() => {
    if (!offer) return;
    const now = Date.now();
    const sorted = [...offer.slots].sort((a, b) => a.startTime - b.startTime);
    const firstAvailable = sorted.find(
      (s) => getSlotStatus(s, state.bookings, now) === 'Available'
    );
    setSelectedSlotId(firstAvailable?.id ?? sorted[0]?.id ?? '');
    setErrorMsg(null);
    setConfirmedBooking(null);
  }, [offer?.id]);

  if (!offer) return null;

  const now = Date.now();
  const mentor = state.members.find((m) => m.id === offer.mentorId);
  const isOwnOffer = offer.mentorId === activeMember.id;
  const sortedSlots = [...offer.slots].sort((a, b) => a.startTime - b.startTime);
  const projectedBalance = activeBalance - offer.creditCost;

  const handleConfirm = () => {
    if (!selectedSlotId) {
      setErrorMsg('Please select a time slot first.');
      return;
    }
    const result = onConfirmBooking(offer.id, selectedSlotId);
    if (!result.ok) {
      setErrorMsg(result.error);
      setConfirmedBooking(null);
    } else {
      setErrorMsg(null);
      setConfirmedBooking(result.booking);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="relative w-full max-w-2xl rounded-2xl border border-[#C4B5FD] dark:border-slate-800 bg-[#EFE9FC] dark:bg-[#111827] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Top Modal Header */}
        <div className="border-b border-[#FFBF45]/35 dark:border-slate-800 bg-gradient-to-r from-[#1B0D36] via-[#2C1654] to-[#4A2585] dark:bg-none dark:bg-slate-900/90 px-6 py-4 flex items-start justify-between gap-4 text-white">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="inline-flex items-center rounded-md bg-white/15 dark:bg-indigo-500/15 border border-[#FFBF45]/50 dark:border-indigo-400/25 px-2 py-0.5 text-[11px] font-semibold text-[#FFBF45] dark:text-indigo-300">
                {offer.category} · {offer.level}
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#E5DAFF] dark:text-slate-300">
                <Clock className="h-3.5 w-3.5 text-[#FFBF45] dark:text-slate-400" />
                {offer.duration} min
              </span>
            </div>
            <h2
              id="booking-modal-title"
              className="font-display text-lg font-extrabold text-white leading-snug"
            >
              {offer.title}
            </h2>
            <p className="text-xs text-[#E5DAFF] dark:text-slate-400 mt-0.5 flex items-center gap-2">
              <User className="h-3.5 w-3.5 text-[#FFBF45] dark:text-indigo-500" />
              <span>
                Mentor: <strong className="text-white dark:text-slate-200">{mentor?.name ?? 'Mentor'}</strong>
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking modal"
            className="rounded-lg p-1.5 text-[#E5DAFF] dark:text-slate-400 hover:bg-white/15 dark:hover:bg-slate-800 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-4">
          {/* Live Wallet Preview & Booking Limit Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/70 p-3.5">
            <div className="flex items-center justify-between sm:block">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Wallet className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                Wallet Preview
              </span>
              <div className="mt-1 flex items-center gap-1.5 font-mono text-sm font-bold tabular-nums">
                <span className="text-slate-900 dark:text-white">{activeBalance} cr</span>
                <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                <span
                  className={
                    projectedBalance < 0
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-emerald-600 dark:text-emerald-400'
                  }
                >
                  {projectedBalance} cr
                </span>
                <span className="text-[11px] font-normal text-slate-500">
                  (-{offer.creditCost})
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between sm:block sm:border-l sm:border-slate-200 dark:sm:border-slate-800 sm:pl-3.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Active Bookings
              </span>
              <p className="mt-1 font-mono text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                {activeBookingsCount} / {MAX_ACTIVE_BOOKINGS}{' '}
                {activeBookingsCount >= MAX_ACTIVE_BOOKINGS && (
                  <span className="font-sans text-xs font-semibold text-rose-600 dark:text-rose-400">
                    (Limit reached)
                  </span>
                )}
              </p>
            </div>
          </div>

          {isOwnOffer && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-300/90 dark:border-amber-600/40 bg-amber-50 dark:bg-amber-950/30 p-3 text-xs text-amber-900 dark:text-amber-200">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
              <span>
                This is your own skill offer. Clicking <strong>Confirm Booking</strong> will demonstrate the self-booking block.
              </span>
            </div>
          )}

          {confirmedBooking ? (
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-700/50 bg-emerald-50/90 dark:bg-emerald-950/35 p-5 space-y-3">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-display text-base font-bold text-emerald-950 dark:text-emerald-200">
                    Booking Confirmed
                  </h3>
                  <p className="text-xs text-emerald-800 dark:text-emerald-300 mt-1 flex flex-wrap items-center gap-2">
                    <span>Reference ID:</span>
                    <span className="font-mono font-bold px-2 py-0.5 rounded-md bg-emerald-200/80 dark:bg-emerald-900/80 text-emerald-950 dark:text-emerald-100">
                      {confirmedBooking.id}
                    </span>
                  </p>
                  <p className="text-xs text-emerald-800 dark:text-emerald-300 mt-2">
                    {formatDateTimeRange(confirmedBooking.startTime, confirmedBooking.endTime)} ·{' '}
                    <span className="font-mono font-semibold">{confirmedBooking.creditCost} credits</span> deducted.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onGoToSessions();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-xs font-bold text-white transition-colors cursor-pointer"
                >
                  <span>Go to My Sessions</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-emerald-300 dark:border-emerald-700 px-4 py-2 text-xs font-semibold text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            <>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5 flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                  Step 1 — Choose a Time Slot ({sortedSlots.length})
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-64 overflow-y-auto pr-1">
                  {sortedSlots.map((slot) => {
                    const status = getSlotStatus(slot, state.bookings, now);
                    const isSelected = selectedSlotId === slot.id;
                    const statusBadge =
                      status === 'Available'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/20'
                        : status === 'Taken'
                          ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/20'
                          : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700';

                    return (
                      <label
                        key={slot.id}
                        className={`flex flex-col justify-between gap-2 rounded-xl border p-3.5 transition-all cursor-pointer ${
                          isSelected
                            ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-500/10 ring-2 ring-indigo-500/20'
                            : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <input
                              type="radio"
                              name="booking-slot"
                              value={slot.id}
                              checked={isSelected}
                              onChange={() => {
                                setSelectedSlotId(slot.id);
                                setErrorMsg(null);
                              }}
                              className="h-4 w-4 accent-indigo-600 shrink-0"
                            />
                            <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                              {formatRelativeTime(slot.startTime, now)}
                            </span>
                          </div>
                          <span
                            className={`shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${statusBadge}`}
                          >
                            {status}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-slate-900 dark:text-white pl-6">
                          {formatDateTimeRange(slot.startTime, slot.endTime)}
                        </p>
                      </label>
                    );
                  })}
                </div>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="animate-toast-in flex items-start gap-2.5 rounded-xl border border-rose-300 dark:border-rose-700/60 bg-rose-50 dark:bg-rose-950/45 p-3.5 text-xs sm:text-sm text-rose-800 dark:text-rose-200"
                >
                  <AlertCircle className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                  <span className="font-semibold">{errorMsg}</span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        {!confirmedBooking && (
          <div className="border-t border-[#C4B5FD] dark:border-slate-800 px-6 py-4 bg-[#E5DAFB] dark:bg-slate-900/70 flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#1F0F3D] dark:text-slate-300">
              <Coins className="h-4 w-4 text-[#7138F5] dark:text-indigo-400" />
              Cost: {offer.creditCost} credit{offer.creditCost === 1 ? '' : 's'}
            </span>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-[#C4B5FD] dark:border-slate-700 bg-white/75 dark:bg-transparent px-4 py-2 text-xs font-semibold text-[#1F0F3D] dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#FFBF45] to-[#F59E0B] text-[#1B0D36] hover:brightness-105 dark:bg-none dark:bg-indigo-600 dark:hover:bg-indigo-700 px-5 py-2 text-xs sm:text-sm font-extrabold dark:text-white shadow-sm transition-colors cursor-pointer"
              >
                <span>Confirm Booking</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
