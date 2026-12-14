import { describe, expect, it } from 'vitest';
import {
  bookSession,
  completeBooking,
  createInitialState,
} from '../skillSwapEngine';
import {
  getBestMentorsByLocation,
  getMemberAchievements,
  getPlatformImpactStats,
  getRecentLearningActivity,
} from '../analytics';

const NOW = 1_765_700_000_000;

describe('Real-Time Analytics & Achievement Badges', () => {
  it('computes initial impact stats strictly from seed state without fake metrics', () => {
    const state = createInitialState(NOW);
    const stats = getPlatformImpactStats(state);

    expect(stats.completedExchanges).toBe(0);
    expect(stats.completedSessions).toBe(0);
    expect(stats.activeMentors).toBe(25);
    // Meera (3+3=6) + Kabir (2+1+1=4) = 10 credits committed in active bookings
    expect(stats.totalCreditsExchanged).toBe(10);
    expect(stats.settledMentorCredits).toBe(0);

    const puneMentors = getBestMentorsByLocation(state, 'Pune', NOW);
    expect(puneMentors).toHaveLength(5);
    expect(puneMentors.map((m) => m.member.location)).toEqual(['Pune', 'Pune', 'Pune', 'Pune', 'Pune']);
    expect(puneMentors.some((m) => m.member.name === 'Ved Kapoor')).toBe(true);

    const chennaiMentors = getBestMentorsByLocation(state, 'Chennai', NOW);
    expect(chennaiMentors).toHaveLength(4);
    expect(chennaiMentors.map((m) => m.member.location)).toEqual(['Chennai', 'Chennai', 'Chennai', 'Chennai']);

    const mumbaiMentors = getBestMentorsByLocation(state, 'Mumbai', NOW);
    expect(mumbaiMentors).toHaveLength(4);

    // Ensure Pune, Chennai, and Mumbai have completely distinct mentors
    const puneIds = new Set(puneMentors.map((m) => m.member.id));
    expect(chennaiMentors.some((m) => puneIds.has(m.member.id))).toBe(false);
    expect(mumbaiMentors.some((m) => puneIds.has(m.member.id))).toBe(false);

    const activity = getRecentLearningActivity(state);
    expect(activity.recentBookingsCount).toBe(5);
    expect(activity.recentCompletedCount).toBe(0);
    expect(activity.creditsSpentTotal).toBe(10);
    expect(activity.items.length).toBeGreaterThanOrEqual(5);
  });

  it('unlocks First Session Completed, Top Mentor, and Active Learner dynamically on real actions', () => {
    const state = createInitialState(NOW);

    // Initially Aarav has Knowledge Sharer only (0 bookings, 0 completed)
    const aaravInitial = getMemberAchievements(state, 'm-aarav');
    expect(aaravInitial.find((b) => b.id === 'knowledge-sharer')?.unlocked).toBe(true);
    expect(aaravInitial.find((b) => b.id === 'active-learner')?.unlocked).toBe(false);
    expect(aaravInitial.find((b) => b.id === 'first-session')?.unlocked).toBe(false);

    // Aarav books 2 non-overlapping sessions -> unlocks Active Learner
    const b1 = bookSession(state, 'm-aarav', 'off-1', 'slot-103', NOW);
    expect(b1.ok).toBe(true);
    if (!b1.ok) return;

    const b2 = bookSession(b1.state, 'm-aarav', 'off-3', 'slot-110', NOW);
    expect(b2.ok).toBe(true);
    if (!b2.ok) return;

    const aaravAfterTwo = getMemberAchievements(b2.state, 'm-aarav');
    expect(aaravAfterTwo.find((b) => b.id === 'active-learner')?.unlocked).toBe(true);

    // Rohan completes Meera's BK-1001 (cost 3, started 30m ago)
    const completed = completeBooking(b2.state, 'm-rohan', 'BK-1001', NOW);
    expect(completed.ok).toBe(true);
    if (!completed.ok) return;

    const statsAfter = getPlatformImpactStats(completed.state);
    expect(statsAfter.completedExchanges).toBe(1);
    expect(statsAfter.completedSessions).toBe(1);
    expect(statsAfter.settledMentorCredits).toBe(3);

    const rohanBadges = getMemberAchievements(completed.state, 'm-rohan');
    expect(rohanBadges.find((b) => b.id === 'first-session')?.unlocked).toBe(true);
    expect(rohanBadges.find((b) => b.id === 'top-mentor')?.unlocked).toBe(true);

    const meeraBadges = getMemberAchievements(completed.state, 'm-meera');
    expect(meeraBadges.find((b) => b.id === 'first-session')?.unlocked).toBe(true);
  });
});
