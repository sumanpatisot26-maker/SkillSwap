import { describe, expect, it } from 'vitest';
import {
  STARTING_CREDITS,
  bookSession,
  cancelBooking,
  completeBooking,
  createInitialState,
  createSkillOffer,
  getMemberBalance,
  getOpenFutureSlotsCount,
  getWalletSummary,
  rateBooking,
} from '../skillSwapEngine';

const NOW = 1_765_700_000_000;
const HOUR_MS = 60 * 60 * 1000;

describe('SkillSwap Engine & Business Rules', () => {
  it('initializes 25 demo members across 6 cities, 34 offers, and exact starting ledger balances', () => {
    const state = createInitialState(NOW);
    expect(state.members).toHaveLength(25);
    expect(state.offers).toHaveLength(34);

    // Exact expected balances: Aarav=10, Meera=4, Kabir=6, Rohan=10, Priya=10, and 10 for regional mentors
    expect(getMemberBalance(state, 'm-aarav')).toBe(10);
    expect(getMemberBalance(state, 'm-meera')).toBe(4);
    expect(getMemberBalance(state, 'm-kabir')).toBe(6);
    expect(getMemberBalance(state, 'm-rohan')).toBe(10);
    expect(getMemberBalance(state, 'm-priya')).toBe(10);
    expect(getMemberBalance(state, 'm-vikram')).toBe(10);
    expect(getMemberBalance(state, 'm-ananya')).toBe(10);
    expect(getMemberBalance(state, 'm-ved')).toBe(10);

    for (const m of state.members) {
      const summary = getWalletSummary(state, m.id);
      expect(summary.isReconciled).toBe(true);
      expect(summary.balance).toBe(STARTING_CREDITS + summary.ledgerSum);
    }

    // Priya's off-4 has 0 open future slots (Fully Booked)
    const fullyBookedOffer = state.offers.find((o) => o.id === 'off-4')!;
    expect(getOpenFutureSlotsCount(fullyBookedOffer, state.bookings, NOW)).toBe(0);
  });

  it('Scenario 1: books a 3-credit session with 10 credits -> balance becomes 7 and mentor is NOT credited yet', () => {
    const state = createInitialState(NOW);
    const res = bookSession(state, 'm-aarav', 'off-1', 'slot-103', NOW);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.data.id).toMatch(/^BK-/);
    expect(getMemberBalance(res.state, 'm-aarav')).toBe(7);
    expect(getMemberBalance(res.state, 'm-rohan')).toBe(10); // Not credited until completed!
    expect(getWalletSummary(res.state, 'm-aarav').isReconciled).toBe(true);
  });

  it('Scenario 2: blocks booking a 5-credit session when learner has 4 credits (Meera)', () => {
    const state = createInitialState(NOW);
    const res = bookSession(state, 'm-meera', 'off-3', 'slot-109', NOW);
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error).toContain('Insufficient credits');
  });

  it('Scenario 3: blocks booking own offer', () => {
    const state = createInitialState(NOW);
    const res = bookSession(state, 'm-rohan', 'off-1', 'slot-103', NOW);
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error).toContain('cannot book your own skill offer');
  });

  it('Scenario 4: blocks booking an already-taken slot and a past slot', () => {
    const state = createInitialState(NOW);
    // slot-105 is booked by Meera; Aarav tries to book it
    const takenRes = bookSession(state, 'm-aarav', 'off-2', 'slot-105', NOW);
    expect(takenRes.ok).toBe(false);
    if (!takenRes.ok) {
      expect(takenRes.error).toContain('already booked');
    }

    // slot-106 is in the past
    const pastRes = bookSession(state, 'm-aarav', 'off-2', 'slot-106', NOW);
    expect(pastRes.ok).toBe(false);
    if (!pastRes.ok) {
      expect(pastRes.error).toContain('in the past');
    }
  });

  it('Scenario 5: blocks 4th active booking when learner already holds 3 active bookings (Kabir)', () => {
    const state = createInitialState(NOW);
    const res = bookSession(state, 'm-kabir', 'off-5', 'slot-113', NOW);
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error).toContain('maximum of 3 active bookings');
  });

  it('Scenario 6: blocks booking an overlapping session', () => {
    const state = createInitialState(NOW);
    // Aarav books off-1 at sharedSlotStart (slot-102)
    const first = bookSession(state, 'm-aarav', 'off-1', 'slot-102', NOW);
    expect(first.ok).toBe(true);
    if (!first.ok) return;

    // Aarav tries to book off-13 at the exact same sharedSlotStart (slot-138)
    const second = bookSession(first.state, 'm-aarav', 'off-13', 'slot-138', NOW);
    expect(second.ok).toBe(false);
    if (second.ok) return;
    expect(second.error).toContain('overlaps with an existing booking');
  });

  it('Scenario 7: cancels 5 hours before a 3-credit session -> 100% refund (3 credits) and reopens slot', () => {
    const state = createInitialState(NOW);
    // slot-103 starts at NOW + 5 hours, cost 3
    const booked = bookSession(state, 'm-aarav', 'off-1', 'slot-103', NOW);
    expect(booked.ok).toBe(true);
    if (!booked.ok) return;

    const cancelled = cancelBooking(booked.state, 'm-aarav', booked.data.id, NOW);
    expect(cancelled.ok).toBe(true);
    if (!cancelled.ok) return;

    expect(cancelled.data.refundAmount).toBe(3);
    expect(cancelled.data.isFullRefund).toBe(true);
    expect(getMemberBalance(cancelled.state, 'm-aarav')).toBe(10);

    // Slot is freed and can be booked again
    const rebook = bookSession(cancelled.state, 'm-priya', 'off-1', 'slot-103', NOW);
    expect(rebook.ok).toBe(true);
  });

  it('Scenario 8: cancels 1 hour before a 3-credit session -> 50% rounded down (1 credit)', () => {
    const state = createInitialState(NOW);
    // Meera's BK-1002 starts NOW + 1 hour, cost 3, current balance 4
    const cancelled = cancelBooking(state, 'm-meera', 'BK-1002', NOW);
    expect(cancelled.ok).toBe(true);
    if (!cancelled.ok) return;

    expect(cancelled.data.refundAmount).toBe(1);
    expect(cancelled.data.isFullRefund).toBe(false);
    expect(getMemberBalance(cancelled.state, 'm-meera')).toBe(5);
    expect(getWalletSummary(cancelled.state, 'm-meera').isReconciled).toBe(true);

    // Duplicate cancellation blocked
    const dup = cancelBooking(cancelled.state, 'm-meera', 'BK-1002', NOW);
    expect(dup.ok).toBe(false);
  });

  it('Scenarios 9, 10, 11, 12: blocks early completion, completes after start time, blocks cancel on completed, rates once & blocks 2nd rating', () => {
    const state = createInitialState(NOW);

    // Scenario 10: Rohan tries to complete BK-1002 (starts in +1 hour) -> blocked
    const early = completeBooking(state, 'm-rohan', 'BK-1002', NOW);
    expect(early.ok).toBe(false);
    if (!early.ok) {
      expect(early.error).toContain('Cannot complete before the session start time');
    }

    // Scenario 11: Rohan completes BK-1001 (started 30m ago, cost 3) -> Rohan earns +3 credits (10 -> 13)
    const completed = completeBooking(state, 'm-rohan', 'BK-1001', NOW);
    expect(completed.ok).toBe(true);
    if (!completed.ok) return;
    expect(getMemberBalance(completed.state, 'm-rohan')).toBe(13);
    expect(getWalletSummary(completed.state, 'm-rohan').isReconciled).toBe(true);

    // Scenario 9: Meera tries to cancel Completed BK-1001 -> blocked
    const cancelCompleted = cancelBooking(completed.state, 'm-meera', 'BK-1001', NOW);
    expect(cancelCompleted.ok).toBe(false);

    // Scenario 12: Meera rates BK-1001 once (5 stars) -> updates off-1 averageRating, blocks 2nd rating
    const ratedOnce = rateBooking(completed.state, 'm-meera', 'BK-1001', 5, NOW);
    expect(ratedOnce.ok).toBe(true);
    if (!ratedOnce.ok) return;
    expect(ratedOnce.data.offer.ratingCount).toBe(13);
    expect(ratedOnce.data.offer.averageRating).toBe(4.91);

    const ratedTwice = rateBooking(ratedOnce.state, 'm-meera', 'BK-1001', 2, NOW);
    expect(ratedTwice.ok).toBe(false);
    if (!ratedTwice.ok) {
      expect(ratedTwice.error).toContain('Already rated');
    }
  });

  it('Scenario 13: rejects creating an offer with no time slots or invalid inputs', () => {
    const state = createInitialState(NOW);

    const noSlots = createSkillOffer(
      state,
      'm-aarav',
      {
        title: 'Docker Fundamentals',
        description: 'Containers for beginners',
        category: 'Programming',
        level: 'Beginner',
        duration: 60,
        creditCost: 3,
        slotStartTimes: [],
      },
      NOW
    );
    expect(noSlots.ok).toBe(false);

    const validOffer = createSkillOffer(
      state,
      'm-aarav',
      {
        title: 'Docker Fundamentals',
        description: 'Containers for beginners',
        category: 'Programming',
        level: 'Beginner',
        duration: 60,
        creditCost: 3,
        slotStartTimes: [NOW + 3 * HOUR_MS],
      },
      NOW
    );
    expect(validOffer.ok).toBe(true);
    if (validOffer.ok) {
      expect(validOffer.state.offers).toHaveLength(35);
    }
  });
});
