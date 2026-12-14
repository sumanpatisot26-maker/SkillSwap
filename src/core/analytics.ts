import type { SkillSwapState } from '../types/skillswap';
import { getTopMentorsLeaderboard } from './skillSwapEngine';

export interface PlatformImpactStats {
  completedExchanges: number;
  completedSessions: number;
  activeMentors: number;
  totalCreditsExchanged: number;
  settledMentorCredits: number;
  activeBookingsCount: number;
  uniqueCompletedSkills: number;
  totalCompletedMinutes: number;
}

export interface AchievementBadge {
  id: 'first-session' | 'knowledge-sharer' | 'top-mentor' | 'active-learner';
  title: string;
  description: string;
  progressLabel: string;
  progressPercent: number;
  unlocked: boolean;
}

export interface LearningActivitySummary {
  recentCompletedCount: number;
  recentBookingsCount: number;
  creditsEarnedTotal: number;
  creditsSpentTotal: number;
  items: Array<{
    id: string;
    kind: 'Completed' | 'Booked' | 'Cancelled' | 'Earning' | 'Refund';
    title: string;
    subtitle: string;
    actorName: string;
    bookingId: string;
    credits: number;
    timestamp: number;
  }>;
}

/**
 * Computes real-time platform analytics strictly from SkillSwapState (persisted in localStorage).
 * Never returns hardcoded or synthetic counts.
 */
export function getPlatformImpactStats(state: SkillSwapState): PlatformImpactStats {
  const completedBookings = state.bookings.filter((b) => b.status === 'Completed');
  const activeBookings = state.bookings.filter((b) => b.status === 'Booked');

  const uniqueCompletedSkills = new Set(completedBookings.map((b) => b.offerId)).size;
  const totalCompletedMinutes = completedBookings.reduce((sum, b) => sum + b.duration, 0);

  const activeMentors = new Set(state.offers.map((o) => o.mentorId)).size;

  const totalCreditsExchanged = state.bookings
    .filter((b) => b.status !== 'Cancelled')
    .reduce((sum, b) => sum + b.creditCost, 0);

  const settledMentorCredits = state.ledger
    .filter((e) => e.type === 'Earning')
    .reduce((sum, e) => sum + e.amount, 0);

  return {
    completedExchanges: completedBookings.length,
    completedSessions: completedBookings.length,
    activeMentors,
    totalCreditsExchanged,
    settledMentorCredits,
    activeBookingsCount: activeBookings.length,
    uniqueCompletedSkills,
    totalCompletedMinutes,
  };
}

/**
 * Computes activity-driven achievement badges for the active member from real bookings & offers.
 */
export function getMemberAchievements(
  state: SkillSwapState,
  memberId: string
): AchievementBadge[] {
  const completedAsLearner = state.bookings.filter(
    (b) => b.learnerId === memberId && b.status === 'Completed'
  ).length;
  const completedAsMentor = state.bookings.filter(
    (b) => b.mentorId === memberId && b.status === 'Completed'
  ).length;
  const totalCompleted = completedAsLearner + completedAsMentor;

  const publishedOffersCount = state.offers.filter((o) => o.mentorId === memberId).length;
  const learnerEngagedBookings = state.bookings.filter(
    (b) => b.learnerId === memberId && b.status !== 'Cancelled'
  ).length;

  const topThreeIds = new Set(
    getTopMentorsLeaderboard(state)
      .filter((entry) => entry.completedCount >= 1)
      .slice(0, 3)
      .map((entry) => entry.member.id)
  );

  const topMentorUnlocked = completedAsMentor >= 1 && topThreeIds.has(memberId);

  return [
    {
      id: 'first-session',
      title: 'First Session Completed',
      description: 'Complete your first peer session as a learner or mentor.',
      progressLabel: `${Math.min(totalCompleted, 1)}/1 completed`,
      progressPercent: totalCompleted >= 1 ? 100 : 0,
      unlocked: totalCompleted >= 1,
    },
    {
      id: 'knowledge-sharer',
      title: 'Knowledge Sharer',
      description: 'Publish at least 1 skill offer on the Mentor Desk.',
      progressLabel: `${publishedOffersCount} offer${publishedOffersCount === 1 ? '' : 's'} live`,
      progressPercent: publishedOffersCount >= 1 ? 100 : 0,
      unlocked: publishedOffersCount >= 1,
    },
    {
      id: 'top-mentor',
      title: 'Top Mentor',
      description: 'Rank in the Top 3 mentors with at least 1 completed session.',
      progressLabel: topMentorUnlocked
        ? `${completedAsMentor} taught · Top 3`
        : `${completedAsMentor}/1 taught`,
      progressPercent: topMentorUnlocked ? 100 : 0,
      unlocked: topMentorUnlocked,
    },
    {
      id: 'active-learner',
      title: 'Active Learner',
      description: 'Book 2 or more active or completed learning sessions.',
      progressLabel: `${Math.min(learnerEngagedBookings, 2)}/2 sessions`,
      progressPercent: Math.min(100, Math.round((learnerEngagedBookings / 2) * 100)),
      unlocked: learnerEngagedBookings >= 2,
    },
  ];
}

/**
 * Builds a real-time Learning & Mentor Activity summary from actual bookings and ledger entries.
 */
export function getRecentLearningActivity(state: SkillSwapState): LearningActivitySummary {
  const memberName = (id: string) =>
    state.members.find((m) => m.id === id)?.name ?? 'Member';

  const recentCompletedCount = state.bookings.filter((b) => b.status === 'Completed').length;
  const recentBookingsCount = state.bookings.filter((b) => b.status === 'Booked').length;
  const creditsEarnedTotal = state.ledger
    .filter((e) => e.type === 'Earning')
    .reduce((sum, e) => sum + e.amount, 0);
  const creditsSpentTotal = state.ledger
    .filter((e) => e.type === 'Booking')
    .reduce((sum, e) => sum + Math.abs(e.amount), 0);

  const items: LearningActivitySummary['items'] = [];

  for (const b of state.bookings) {
    if (b.status === 'Completed' && b.completedAt) {
      items.push({
        id: `act-comp-${b.id}`,
        kind: 'Completed',
        title: b.skillTitle,
        subtitle: `${memberName(b.mentorId)} mentored ${memberName(b.learnerId)}`,
        actorName: memberName(b.mentorId),
        bookingId: b.id,
        credits: b.creditCost,
        timestamp: b.completedAt,
      });
    } else if (b.status === 'Cancelled' && b.cancelledAt) {
      items.push({
        id: `act-canc-${b.id}`,
        kind: 'Cancelled',
        title: b.skillTitle,
        subtitle: `${memberName(b.learnerId)} cancelled · +${b.refundAmount ?? 0} cr refunded`,
        actorName: memberName(b.learnerId),
        bookingId: b.id,
        credits: b.refundAmount ?? 0,
        timestamp: b.cancelledAt,
      });
    } else {
      items.push({
        id: `act-book-${b.id}`,
        kind: 'Booked',
        title: b.skillTitle,
        subtitle: `${memberName(b.learnerId)} booked with ${memberName(b.mentorId)}`,
        actorName: memberName(b.learnerId),
        bookingId: b.id,
        credits: -b.creditCost,
        timestamp: b.createdAt,
      });
    }
  }

  for (const e of state.ledger) {
    if (e.type === 'Earning') {
      items.push({
        id: `act-earn-${e.id}`,
        kind: 'Earning',
        title: e.sessionTitle,
        subtitle: `${memberName(e.memberId)} earned mentor credits`,
        actorName: memberName(e.memberId),
        bookingId: e.bookingId,
        credits: e.amount,
        timestamp: e.createdAt,
      });
    }
  }

  items.sort((a, b) => b.timestamp - a.timestamp);

  return {
    recentCompletedCount,
    recentBookingsCount,
    creditsEarnedTotal,
    creditsSpentTotal,
    items: items.slice(0, 8),
  };
}
