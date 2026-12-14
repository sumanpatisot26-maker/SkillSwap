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
  unlocked: boolean;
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

  // Active mentors = distinct members who currently have at least one published skill offer
  const activeMentors = new Set(state.offers.map((o) => o.mentorId)).size;

  // Total credits exchanged across non-cancelled bookings (booked + completed volume)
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

  return [
    {
      id: 'first-session',
      title: 'First Session Completed',
      description: 'Complete your first peer session as a learner or mentor.',
      progressLabel: `${Math.min(totalCompleted, 1)}/1 completed`,
      unlocked: totalCompleted >= 1,
    },
    {
      id: 'knowledge-sharer',
      title: 'Knowledge Sharer',
      description: 'Publish at least 1 skill offer on the Mentor Desk.',
      progressLabel: `${publishedOffersCount} offer${publishedOffersCount === 1 ? '' : 's'} live`,
      unlocked: publishedOffersCount >= 1,
    },
    {
      id: 'top-mentor',
      title: 'Top Mentor',
      description: 'Rank in the Top 3 mentors with at least 1 completed session.',
      progressLabel:
        completedAsMentor >= 1 && topThreeIds.has(memberId)
          ? `${completedAsMentor} taught · Top 3`
          : `${completedAsMentor}/1 taught`,
      unlocked: completedAsMentor >= 1 && topThreeIds.has(memberId),
    },
    {
      id: 'active-learner',
      title: 'Active Learner',
      description: 'Book 2 or more active or completed learning sessions.',
      progressLabel: `${Math.min(learnerEngagedBookings, 2)}/2 sessions`,
      unlocked: learnerEngagedBookings >= 2,
    },
  ];
}
