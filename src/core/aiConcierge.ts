import type {
  CityLocation,
  Member,
  SkillCategory,
  SkillLevel,
  SkillOffer,
  SkillSwapState,
} from '../types/skillswap';
import {
  CATEGORIES,
  LOCATIONS,
  getMemberBalance,
  getOpenFutureSlotsCount,
} from './skillSwapEngine';
import { getBestMentorsByLocation, getPlatformImpactStats } from './analytics';
import { CATEGORY_THUMBNAILS, HERO_CAROUSEL_SLIDES, getMemberAvatarUrl, getOfferThumbnail } from '../utils/media';

export interface AiRecommendationMatch {
  offer: SkillOffer;
  mentor: Member;
  openSlots: number;
  score: number;
  affordable: boolean;
  matchReason: string;
}

export interface AiVoiceAdvisorResult {
  query: string;
  detectedCity: 'All' | CityLocation;
  detectedCategory: 'All' | SkillCategory;
  matches: AiRecommendationMatch[];
  spokenReply: string;
}

export interface PromoVideoScene {
  id: string;
  index: number;
  durationSec: number;
  eyebrow: string;
  headline: string;
  subheadline: string;
  narration: string;
  badgeText: string;
  ctaLabel: string;
  backgroundSrc: string;
  mentor?: Member;
  mentorAvatarSrc?: string;
  featuredOffer?: SkillOffer;
  accentHex: string;
}

export interface PromoVideoDeck {
  targetLocation: 'All' | CityLocation;
  targetCategory: 'All' | SkillCategory;
  scenes: PromoVideoScene[];
  featuredMatches: AiRecommendationMatch[];
  totalDurationSec: number;
}

const CITY_KEYWORDS: Array<{ city: CityLocation; terms: string[] }> = [
  { city: 'Pune', terms: ['pune', 'kothrud', 'hinjewadi', 'baner', 'viman'] },
  { city: 'Chennai', terms: ['chennai', 'adyar', 'anna nagar', 'tnagar', 'velachery', 'madras'] },
  { city: 'Mumbai', terms: ['mumbai', 'bandra', 'andheri', 'powai', 'dadar', 'bombay'] },
  { city: 'Bengaluru', terms: ['bengaluru', 'bangalore', 'indiranagar', 'koramangala', 'blr'] },
  { city: 'Delhi NCR', terms: ['delhi', 'ncr', 'noida', 'gurgaon', 'gurugram'] },
  { city: 'Hyderabad', terms: ['hyderabad', 'hitech', 'gachibowli', 'madhapur', 'hyd'] },
];

const CATEGORY_KEYWORDS: Array<{ category: SkillCategory; terms: string[] }> = [
  {
    category: 'Programming',
    terms: ['program', 'code', 'coding', 'react', 'typescript', 'javascript', 'node', 'java', 'web', 'frontend', 'backend', 'docker', 'api', 'software', 'app', 'git', 'dsa', 'system design', 'css', 'tailwind', 'next'],
  },
  {
    category: 'Design',
    terms: ['design', 'ui', 'ux', 'figma', 'wireframe', 'prototype', 'graphic', 'branding', 'typography', 'motion', 'color', 'product design'],
  },
  {
    category: 'Data & AI',
    terms: ['data', 'ai', 'ml', 'machine learning', 'python', 'pandas', 'sql', 'analytics', 'power bi', 'tableau', 'llm', 'prompt', 'statistics', 'deep learning'],
  },
  {
    category: 'Languages',
    terms: ['language', 'english', 'speak', 'speaking', 'communication', 'interview', 'presentation', 'french', 'german', 'spanish', 'japanese', 'hindi', 'public speaking', 'ielts'],
  },
  {
    category: 'Music',
    terms: ['music', 'guitar', 'piano', 'keyboard', 'vocal', 'singing', 'song', 'audio', 'chord', 'ear training', 'flute', 'production', 'beat'],
  },
  {
    category: 'Academics',
    terms: ['academic', 'math', 'maths', 'calculus', 'physics', 'economics', 'exam', 'aptitude', 'finance', 'accounting', 'study', 'research'],
  },
];

const LEVEL_KEYWORDS: Array<{ level: SkillLevel; terms: string[] }> = [
  { level: 'Beginner', terms: ['beginner', 'basic', 'basics', 'starter', 'start', 'newbie', 'scratch'] },
  { level: 'Intermediate', terms: ['intermediate', 'practical', 'project'] },
  { level: 'Advanced', terms: ['advanced', 'expert', 'deep dive', 'senior', 'master'] },
];

export function detectQueryLocation(
  query: string,
  fallbackLocation: 'All' | CityLocation
): 'All' | CityLocation {
  const lower = query.toLowerCase();
  if (lower.includes('all area') || lower.includes('all location') || lower.includes('anywhere')) {
    return 'All';
  }
  for (const entry of CITY_KEYWORDS) {
    if (entry.terms.some((term) => lower.includes(term))) {
      return entry.city;
    }
  }
  return fallbackLocation;
}

export function detectQueryCategory(query: string): 'All' | SkillCategory {
  const lower = query.toLowerCase();
  let best: { category: SkillCategory; hits: number } | null = null;
  for (const entry of CATEGORY_KEYWORDS) {
    const hits = entry.terms.reduce((count, term) => (lower.includes(term) ? count + 1 : count), 0);
    if (hits > 0 && (!best || hits > best.hits)) {
      best = { category: entry.category, hits };
    }
  }
  return best ? best.category : 'All';
}

export function recommendBestOffers(
  state: SkillSwapState,
  activeMemberId: string,
  rawQuery: string,
  fallbackLocation: 'All' | CityLocation = 'All',
  now: number = Date.now()
): AiVoiceAdvisorResult {
  const query = rawQuery.trim();
  const lower = query.toLowerCase();
  const detectedCity = detectQueryLocation(query, fallbackLocation);
  const detectedCategory = detectQueryCategory(query);
  const detectedLevel = LEVEL_KEYWORDS.find((entry) =>
    entry.terms.some((term) => lower.includes(term))
  )?.level;
  const wantsAffordable =
    lower.includes('cheap') ||
    lower.includes('affordable') ||
    lower.includes('budget') ||
    lower.includes('low credit') ||
    lower.includes('within balance');

  const activeBalance = getMemberBalance(state, activeMemberId);
  const memberMap = new Map<string, Member>(state.members.map((m) => [m.id, m]));
  const tokens = lower
    .replace(/[^a-z0-9\s&]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !['find', 'best', 'good', 'mentor', 'mentors', 'near', 'for', 'the', 'and', 'with', 'want', 'learn', 'show', 'give', 'tell', 'top', 'in', 'from', 'under', 'credits'].includes(w));

  const scored: AiRecommendationMatch[] = [];

  for (const offer of state.offers) {
    // Exclude active user's own offers since learners cannot book their own offer
    if (offer.mentorId === activeMemberId) continue;

    const mentor = memberMap.get(offer.mentorId);
    if (!mentor) continue;

    const openSlots = getOpenFutureSlotsCount(offer, state.bookings, now);
    if (openSlots <= 0) continue;

    const affordable = offer.creditCost <= activeBalance;
    let score = 0;
    const reasons: string[] = [];

    if (detectedCity !== 'All') {
      if (mentor.location === detectedCity) {
        score += 45;
        reasons.push(`Local to ${detectedCity}`);
      } else {
        // Still allow fallback matches if city filter yields fewer than 3, just heavily penalized
        score -= 18;
      }
    }

    if (detectedCategory !== 'All') {
      if (offer.category === detectedCategory) {
        score += 36;
        reasons.push(`${detectedCategory} specialist`);
      } else {
        score -= 10;
      }
    }

    if (detectedLevel && offer.level === detectedLevel) {
      score += 14;
      reasons.push(`${detectedLevel} track`);
    }

    const haystack = `${offer.title} ${offer.description} ${offer.category} ${mentor.name} ${mentor.role} ${mentor.location}`.toLowerCase();
    let keywordHits = 0;
    for (const token of tokens) {
      if (haystack.includes(token)) {
        keywordHits += 1;
      }
    }
    if (keywordHits > 0) {
      score += keywordHits * 15;
    }

    // Quality, availability & affordability weighting
    score += offer.averageRating * 6;
    score += Math.min(openSlots, 5) * 2;
    if (affordable) {
      score += 12;
      if (wantsAffordable) {
        score += (6 - offer.creditCost) * 4;
      }
    } else {
      score -= 8;
    }

    if (offer.averageRating >= 4.7) {
      reasons.push(`${offer.averageRating.toFixed(1)}★ top rated`);
    } else {
      reasons.push(`${openSlots} open slot${openSlots === 1 ? '' : 's'}`);
    }

    if (affordable) {
      reasons.push(`${offer.creditCost} cr (fits wallet)`);
    } else {
      reasons.push(`${offer.creditCost} cr`);
    }

    scored.push({
      offer,
      mentor,
      openSlots,
      score,
      affordable,
      matchReason: reasons.slice(0, 3).join(' · '),
    });
  }

  scored.sort(
    (a, b) =>
      b.score - a.score ||
      b.offer.averageRating - a.offer.averageRating ||
      b.openSlots - a.openSlots ||
      a.offer.creditCost - b.offer.creditCost
  );

  // If a specific city was requested and has matches, prioritize city matches first
  const cityFiltered =
    detectedCity === 'All'
      ? scored
      : scored.filter((item) => item.mentor.location === detectedCity);

  const matches =
    cityFiltered.length > 0 ? cityFiltered.slice(0, 3) : scored.slice(0, 3);

  let spokenReply = '';
  if (matches.length === 0) {
    spokenReply =
      'I could not find an open session matching that request right now. Try switching location to All Areas or exploring the Marketplace.';
  } else {
    const top = matches[0];
    const cityPhrase =
      detectedCity !== 'All' && top.mentor.location === detectedCity
        ? ` in ${detectedCity}`
        : ` from ${top.mentor.location}`;
    const secondClause =
      matches.length > 1
        ? ` You can also check ${matches[1].mentor.name} for ${matches[1].offer.title}.`
        : '';
    const affordClause = top.affordable
      ? `It costs ${top.offer.creditCost} credits, which fits your ${activeBalance}-credit wallet.`
      : `It costs ${top.offer.creditCost} credits.`;
    spokenReply = `Best match${cityPhrase} is ${top.mentor.name}, rated ${top.offer.averageRating.toFixed(
      1
    )} stars for ${top.offer.title}, with ${top.openSlots} open slots available. ${affordClause}${secondClause}`;
  }

  return {
    query: query || 'Best available mentors',
    detectedCity,
    detectedCategory,
    matches,
    spokenReply,
  };
}

/**
 * Generates dynamic 4-scene AI Advertisement Video storyboards from real localStorage state.
 */
export function buildPromoVideoDeck(
  state: SkillSwapState,
  targetLocation: 'All' | CityLocation = 'All',
  targetCategory: 'All' | SkillCategory = 'All',
  activeMemberId?: string,
  now: number = Date.now()
): PromoVideoDeck {
  const impact = getPlatformImpactStats(state);
  const regionalRankings = getBestMentorsByLocation(state, targetLocation, now);
  const memberMap = new Map<string, Member>(state.members.map((m) => [m.id, m]));

  // Find candidate offers matching city + category with open slots
  const matchingOffers = state.offers
    .map((offer) => {
      const mentor = memberMap.get(offer.mentorId);
      const openSlots = getOpenFutureSlotsCount(offer, state.bookings, now);
      return mentor ? { offer, mentor, openSlots } : null;
    })
    .filter((row): row is { offer: SkillOffer; mentor: Member; openSlots: number } => Boolean(row))
    .filter((row) => row.openSlots > 0)
    .filter((row) => targetLocation === 'All' || row.mentor.location === targetLocation)
    .filter((row) => targetCategory === 'All' || row.offer.category === targetCategory)
    .sort(
      (a, b) =>
        b.offer.averageRating - a.offer.averageRating ||
        b.offer.ratingCount - a.offer.ratingCount ||
        b.openSlots - a.openSlots
    );

  const fallbackRankMatches = regionalRankings.slice(0, 2).map((r) => ({
    offer: r.topOffer,
    mentor: r.member,
    openSlots: r.openSlots,
  }));

  const heroMatch = matchingOffers[0] ?? fallbackRankMatches[0];
  const secondMatch =
    matchingOffers.find((m) => m.mentor.id !== heroMatch?.mentor.id) ??
    matchingOffers[1] ??
    fallbackRankMatches[1] ??
    heroMatch;

  const activeBalance = activeMemberId
    ? getMemberBalance(state, activeMemberId)
    : 10;

  const featuredMatches: AiRecommendationMatch[] = [];
  if (heroMatch) {
    featuredMatches.push({
      offer: heroMatch.offer,
      mentor: heroMatch.mentor,
      openSlots: heroMatch.openSlots,
      score: 100,
      affordable: heroMatch.offer.creditCost <= activeBalance,
      matchReason: `${heroMatch.offer.averageRating.toFixed(1)}★ · ${heroMatch.mentor.location} · ${heroMatch.openSlots} slots`,
    });
  }
  if (secondMatch && secondMatch.offer.id !== heroMatch?.offer.id) {
    featuredMatches.push({
      offer: secondMatch.offer,
      mentor: secondMatch.mentor,
      openSlots: secondMatch.openSlots,
      score: 95,
      affordable: secondMatch.offer.creditCost <= activeBalance,
      matchReason: `${secondMatch.offer.averageRating.toFixed(1)}★ · ${secondMatch.mentor.location} · ${secondMatch.openSlots} slots`,
    });
  }

  const areaLabel = targetLocation === 'All' ? 'Across 6 Top Cities' : `Live in ${targetLocation}`;
  const catLabel = targetCategory === 'All' ? 'Peer Skill Exchange' : `${targetCategory} Spotlight`;
  const totalOpenSlots = state.offers.reduce(
    (sum, o) => sum + getOpenFutureSlotsCount(o, state.bookings, now),
    0
  );

  const scenes: PromoVideoScene[] = [
    {
      id: 'scene-hook',
      index: 0,
      durationSec: 6,
      eyebrow: `SKILLSWAP AI SPOTLIGHT · ${areaLabel.toUpperCase()}`,
      headline: 'Trade 1 Hour. Unlock New Mastery.',
      subheadline: `${impact.activeMentors} verified peer mentors · ${totalOpenSlots} live slots open this week`,
      narration:
        targetLocation === 'All'
          ? `Welcome to SkillSwap! Trade skills one-on-one using fair time credits across ${LOCATIONS.length} cities, with ${totalOpenSlots} live mentor slots open right now.`
          : `Welcome to SkillSwap ${targetLocation}! Connect one-on-one with top local peer mentors using fair time credits — zero coaching fees.`,
      badgeText: catLabel,
      ctaLabel: 'Watch Top Mentors',
      backgroundSrc: HERO_CAROUSEL_SLIDES[0].src,
      accentHex: '#7138F5',
    },
    {
      id: 'scene-mentor-1',
      index: 1,
      durationSec: 6,
      eyebrow:
        targetLocation === 'All'
          ? '#1 TOP RATED MENTOR SPOTLIGHT'
          : `#1 BEST MENTOR IN ${targetLocation.toUpperCase()}`,
      headline: heroMatch ? heroMatch.offer.title : '1-on-1 Live Mentoring',
      subheadline: heroMatch
        ? `${heroMatch.mentor.name} · ${heroMatch.mentor.role} · ${heroMatch.mentor.location}`
        : 'Verified campus mentors ready to teach',
      narration: heroMatch
        ? `Featured mentor in ${heroMatch.mentor.location}: ${heroMatch.mentor.name}, rated ${heroMatch.offer.averageRating.toFixed(
            1
          )} stars for ${heroMatch.offer.title}. Book a ${heroMatch.offer.duration}-minute session for just ${heroMatch.offer.creditCost} credits.`
        : 'Browse top-rated peer mentors and book your preferred time slot instantly.',
      badgeText: heroMatch
        ? `★ ${heroMatch.offer.averageRating.toFixed(1)} · ${heroMatch.offer.creditCost} cr · ${heroMatch.openSlots} slots`
        : 'Verified Mentor',
      ctaLabel: heroMatch ? `Book ${heroMatch.mentor.name}` : 'Book Session',
      backgroundSrc: heroMatch
        ? getOfferThumbnail(heroMatch.offer).src
        : CATEGORY_THUMBNAILS.Programming.src,
      mentor: heroMatch?.mentor,
      mentorAvatarSrc: heroMatch ? getMemberAvatarUrl(heroMatch.mentor.id) : undefined,
      featuredOffer: heroMatch?.offer,
      accentHex: '#22D3EE',
    },
    {
      id: 'scene-mentor-2',
      index: 2,
      durationSec: 6,
      eyebrow:
        targetCategory === 'All'
          ? 'TRENDING SKILL TRACK'
          : `TOP ${targetCategory.toUpperCase()} MENTOR`,
      headline: secondMatch ? secondMatch.offer.title : 'Hands-on Skill Workshops',
      subheadline: secondMatch
        ? `${secondMatch.mentor.name} · ${secondMatch.offer.level} · ${secondMatch.offer.duration} min live`
        : 'Learn Design, Data AI, Languages, Music & Code',
      narration: secondMatch
        ? `Also trending: ${secondMatch.mentor.name} in ${secondMatch.mentor.location} teaching ${secondMatch.offer.title} at ${secondMatch.offer.creditCost} credits, backed by real student ratings.`
        : 'Explore 6 high-demand skill categories taught by your campus peers.',
      badgeText: secondMatch
        ? `★ ${secondMatch.offer.averageRating.toFixed(1)} · ${secondMatch.offer.level} · ${secondMatch.mentor.location}`
        : `${CATEGORIES.length} Categories`,
      ctaLabel: secondMatch ? `Explore ${secondMatch.offer.category}` : 'Explore Skills',
      backgroundSrc: secondMatch
        ? getOfferThumbnail(secondMatch.offer).src
        : CATEGORY_THUMBNAILS.Design.src,
      mentor: secondMatch?.mentor,
      mentorAvatarSrc: secondMatch ? getMemberAvatarUrl(secondMatch.mentor.id) : undefined,
      featuredOffer: secondMatch?.offer,
      accentHex: '#9333EA',
    },
    {
      id: 'scene-cta',
      index: 3,
      durationSec: 6,
      eyebrow: 'START WITH 10 FREE CREDITS',
      headline: 'Fair Time Credits. Verified Outcomes.',
      subheadline: 'Teach peers to earn credits · Book safely with 100% >2h cancellation refund',
      narration:
        'Start learning today with 10 credits, transparent wallet ledger tracking, and instant booking confirmation. Tap Book Featured Mentor to reserve your slot now!',
      badgeText: 'Roll No: 2601040093 · Ready Now',
      ctaLabel: 'Book Featured Mentor Now',
      backgroundSrc: HERO_CAROUSEL_SLIDES[1].src,
      mentor: heroMatch?.mentor,
      mentorAvatarSrc: heroMatch ? getMemberAvatarUrl(heroMatch.mentor.id) : undefined,
      featuredOffer: heroMatch?.offer,
      accentHex: '#10B981',
    },
  ];

  return {
    targetLocation,
    targetCategory,
    scenes,
    featuredMatches,
    totalDurationSec: scenes.reduce((sum, s) => sum + s.durationSec, 0),
  };
}
