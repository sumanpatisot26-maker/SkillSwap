import { useState, useEffect } from 'react';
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
      <div className="relative w-full max-w-xl rounded-2xl border border-violet-200 dark:border-slate-700 bg-white dark:bg-[#161936] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#111329] to-[#28245C] px-6 py-4 text-white flex items-start justify-between gap-4">
          <div className="min-w-0">
            <span className="inline-flex items-center rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#22D3EE] mb-1.5">
              {offer.category} · {offer.level}
            </span>
            <h2 id="booking-modal-title" className="font-display text-lg font-bold leading-snug">
              {offer.title}
            </h2>
            <p className="text-xs text-slate-300 mt-1 flex items-center gap-3 flex-wrap">
              <span className="inline-flex items-center gap-1">
                <User className="h-3.5 w-3.5 text-[#22D3EE]" />
                Mentor: {mentor?.name ?? 'Unknown'}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-[#22D3EE]" />
                {offer.duration} min
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-amber-300">
                <Coins className="h-3.5 w-3.5" />
                {offer.creditCost} credit{offer.creditCost === 1 ? '' : 's'}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking modal"
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-4">
          {/* Learner Wallet & Limit Status Bar */}
          <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#F5F3FF] dark:bg-slate-900/70 border border-violet-100 dark:border-slate-800 p-3 text-xs">
            <div>
              <span className="text-slate-500 dark:text-slate-400 block">Your Balance</span>
              <span className="font-bold text-sm text-[#111329] dark:text-white">
                {activeBalance} credits
              </span>
              {activeBalance < offer.creditCost && (
                <span className="text-[11px] text-rose-600 dark:text-rose-400 block font-medium">
                  Needs {offer.creditCost} credits
                </span>
              )}
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400 block">Active Bookings</span>
              <span className="font-bold text-sm text-[#111329] dark:text-white">
                {activeBookingsCount} / {MAX_ACTIVE_BOOKINGS}
              </span>
              {activeBookingsCount >= MAX_ACTIVE_BOOKINGS && (
                <span className="text-[11px] text-rose-600 dark:text-rose-400 block font-medium">
                  Limit reached
                </span>
              )}
            </div>
          </div>

          {isOwnOffer && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 dark:border-amber-700/60 bg-amber-50 dark:bg-amber-950/40 p-3 text-xs text-amber-900 dark:text-amber-200">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
              <span>
                This is your own skill offer. Members cannot book their own offers (clicking Confirm Booking below will demonstrate the block).
              </span>
            </div>
          )}

          {confirmedBooking ? (
            <div className="rounded-xl border border-emerald-300 dark:border-emerald-700/60 bg-emerald-50 dark:bg-emerald-950/40 p-4 space-y-3">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-display text-base font-bold text-emerald-900 dark:text-emerald-200">
                    Session Booked Successfully!
                  </h3>
                  <p className="text-xs text-emerald-800 dark:text-emerald-300 mt-1">
                    Booking ID:{' '}
                    <span className="font-mono font-bold px-2 py-0.5 rounded bg-emerald-200/70 dark:bg-emerald-900/70">
                      {confirmedBooking.id}
                    </span>
                  </p>
                  <p className="text-xs text-emerald-800 dark:text-emerald-300 mt-1.5">
                    {formatDateTimeRange(confirmedBooking.startTime, confirmedBooking.endTime)} ·{' '}
                    {confirmedBooking.creditCost} credits deducted from your wallet.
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
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
                >
                  <span>View in My Sessions</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-emerald-300 dark:border-emerald-700 px-4 py-2 text-xs font-semibold text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2 flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#8B5CF6]" />
                  Select a Time Slot ({sortedSlots.length} total)
                </h3>

                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {sortedSlots.map((slot) => {
                    const status = getSlotStatus(slot, state.bookings, now);
                    const isSelected = selectedSlotId === slot.id;
                    const statusBadge =
                      status === 'Available'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : status === 'Taken'
                          ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                          : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-400';

                    return (
                      <label
                        key={slot.id}
                        className={`flex items-center justify-between gap-3 rounded-xl border p-3 transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[#8B5CF6] bg-violet-50/80 dark:bg-violet-950/30 ring-2 ring-[#8B5CF6]/20'
                            : 'border-slate-200 dark:border-slate-700 hover:border-violet-300 dark:hover:border-slate-600'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <input
                            type="radio"
                            name="booking-slot"
                            value={slot.id}
                            checked={isSelected}
                            onChange={() => {
                              setSelectedSlotId(slot.id);
                              setErrorMsg(null);
                            }}
                            className="h-4 w-4 accent-[#8B5CF6] shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-semibold text-[#111329] dark:text-white truncate">
                              {formatDateTimeRange(slot.startTime, slot.endTime)}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              {formatRelativeTime(slot.startTime, now)} · 1-on-1 ({offer.duration} min)
                            </p>
                          </div>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${statusBadge}`}
                        >
                          {status}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-rose-300 dark:border-rose-700 bg-rose-50 dark:bg-rose-950/50 p-3.5 text-xs sm:text-sm text-rose-800 dark:text-rose-200"
                >
                  <AlertCircle className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                  <span className="font-medium">{errorMsg}</span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        {!confirmedBooking && (
          <div className="border-t border-slate-200 dark:border-slate-800 px-6 py-4 bg-slate-50/80 dark:bg-slate-900/60 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-indigo-600 hover:from-violet-600 hover:to-indigo-700 px-5 py-2 text-xs sm:text-sm font-bold text-white shadow-md shadow-violet-500/20 transition-all cursor-pointer"
            >
              <span>Confirm Booking ({offer.creditCost} cr)</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
