import { useMemo, useState } from 'react';
import {
  Search,
  SlidersHorizontal,
  Star,
  Clock,
  ArrowUpDown,
  ArrowRight,
  BadgeCheck,
  Sparkles,
  Lock,
  BookOpen,
  CalendarClock,
  Wallet,
  Compass,
} from 'lucide-react';
import type {
  Member,
  SkillCategory,
  SkillLevel,
  SkillOffer,
  SkillSwapState,
} from '../types/skillswap';
import {
  CATEGORIES,
  LEVELS,
  getOpenFutureSlotsCount,
  getRecommendedOffers,
} from '../core/skillSwapEngine';
import type { NavTab } from './NavigationTabs';
import { ImpactSection } from './ImpactSection';

type SortOption = 'rating-desc' | 'cost-asc' | 'cost-desc';

interface MarketplaceViewProps {
  state: SkillSwapState;
  activeMember: Member;
  activeBalance: number;
  onOpenBooking: (offer: SkillOffer) => void;
  onNavigateTab: (tab: NavTab) => void;
  onStartDemo: () => void;
}

const CATEGORY_THEME: Record<
  SkillCategory,
  { bar: string; pill: string }
> = {
  Programming: {
    bar: 'bg-indigo-500',
    pill: 'bg-indigo-50 text-indigo-700 border-indigo-200/80 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/20',
  },
  Design: {
    bar: 'bg-pink-500',
    pill: 'bg-pink-50 text-pink-700 border-pink-200/80 dark:bg-pink-500/15 dark:text-pink-300 dark:border-pink-500/20',
  },
  Languages: {
    bar: 'bg-sky-500',
    pill: 'bg-sky-50 text-sky-700 border-sky-200/80 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/20',
  },
  Music: {
    bar: 'bg-violet-500',
    pill: 'bg-violet-50 text-violet-700 border-violet-200/80 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/20',
  },
  Academics: {
    bar: 'bg-amber-500',
    pill: 'bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/20',
  },
  'Data & AI': {
    bar: 'bg-emerald-500',
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/20',
  },
};

const LEVEL_STYLES: Record<SkillLevel, string> = {
  Beginner: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  Intermediate: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
  Advanced: 'bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300',
};

export function MarketplaceView({
  state,
  activeMember,
  activeBalance,
  onOpenBooking,
  onNavigateTab,
  onStartDemo,
}: MarketplaceViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | SkillCategory>('All');
  const [selectedLevel, setSelectedLevel] = useState<'All' | SkillLevel>('All');
  const [sortBy, setSortBy] = useState<SortOption>('rating-desc');

  const now = Date.now();

  const mentorMap = useMemo(() => {
    const map = new Map<string, Member>();
    for (const m of state.members) map.set(m.id, m);
    return map;
  }, [state.members]);

  const totalOpenSlots = useMemo(
    () =>
      state.offers.reduce(
        (sum, offer) => sum + getOpenFutureSlotsCount(offer, state.bookings, now),
        0
      ),
    [state.offers, state.bookings, now]
  );

  const { offers: recommendedOffers, basedOnCategories } = useMemo(
    () => getRecommendedOffers(state, activeMember.id, now),
    [state, activeMember.id, now]
  );

  const filteredOffers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const matches = state.offers.filter((offer) => {
      const mentorName = mentorMap.get(offer.mentorId)?.name.toLowerCase() ?? '';
      const matchesQuery =
        query.length === 0 ||
        offer.title.toLowerCase().includes(query) ||
        mentorName.includes(query);
      const matchesCategory =
        selectedCategory === 'All' || offer.category === selectedCategory;
      const matchesLevel = selectedLevel === 'All' || offer.level === selectedLevel;
      return matchesQuery && matchesCategory && matchesLevel;
    });

    return matches.sort((a, b) => {
      if (sortBy === 'cost-asc') {
        return a.creditCost - b.creditCost || b.averageRating - a.averageRating;
      }
      if (sortBy === 'cost-desc') {
        return b.creditCost - a.creditCost || b.averageRating - a.averageRating;
      }
      return b.averageRating - a.averageRating || b.ratingCount - a.ratingCount;
    });
  }, [state.offers, mentorMap, searchQuery, selectedCategory, selectedLevel, sortBy]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedCategory !== 'All' ||
    selectedLevel !== 'All';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedLevel('All');
    setSortBy('rating-desc');
  };

  return (
    <div className="space-y-5">
      {/* Compact Hero / Overview Strip */}
      <section className="rounded-2xl border border-violet-200/80 dark:border-slate-800 bg-gradient-to-r from-white via-violet-50/40 to-cyan-50/40 dark:from-[#111827] dark:via-[#141736] dark:to-[#0F172A] px-5 py-4 sm:px-6 sm:py-5 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 dark:bg-violet-500/15 border border-violet-200/80 dark:border-violet-400/25 px-2.5 py-0.5 text-[11px] font-semibold text-violet-700 dark:text-cyan-300">
                <Sparkles className="h-3 w-3" />
                Teach an hour. Learn an hour.
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {activeMember.role}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Welcome back, {activeMember.name}
              </h1>
              <button
                type="button"
                onClick={onStartDemo}
                className="inline-flex items-center gap-1.5 rounded-lg border border-violet-200 dark:border-violet-500/30 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs font-bold text-violet-700 dark:text-cyan-300 hover:border-violet-400 hover:bg-violet-50 dark:hover:bg-violet-950/40 transition-colors cursor-pointer"
              >
                <Compass className="h-3.5 w-3.5" />
                <span>Explore Demo</span>
              </button>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              {activeMember.bio}
            </p>
          </div>

          {/* 3-Stat Live Strip */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 shrink-0">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/70 px-3.5 py-2.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <BookOpen className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                <span className="truncate">Available Offers</span>
              </div>
              <p className="mt-0.5 font-mono text-lg sm:text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                {state.offers.length}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/70 px-3.5 py-2.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <CalendarClock className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="truncate">Open Slots</span>
              </div>
              <p className="mt-0.5 font-mono text-lg sm:text-xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                {totalOpenSlots}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigateTab('wallet')}
              className="rounded-xl border border-indigo-200/80 dark:border-indigo-500/25 bg-indigo-50/60 dark:bg-indigo-500/10 px-3.5 py-2.5 text-left hover:bg-indigo-50 dark:hover:bg-indigo-500/15 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-indigo-700 dark:text-indigo-300">
                <Wallet className="h-3.5 w-3.5" />
                <span className="truncate">Wallet Balance</span>
              </div>
              <p className="mt-0.5 font-mono text-lg sm:text-xl font-bold tabular-nums text-indigo-700 dark:text-indigo-300">
                {activeBalance} cr
              </p>
            </button>
          </div>
        </div>
      </section>

      {/* Recommended for You Quick-Picks Strip */}
      {recommendedOffers.length > 0 && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] px-4 py-3.5 sm:px-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              <h2 className="font-display text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                Recommended for You
              </h2>
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              {basedOnCategories.length > 0
                ? `Matched from your bookings in ${basedOnCategories.slice(0, 2).join(' & ')}`
                : 'Top-rated open sessions'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {recommendedOffers.map((offer) => {
              const mentor = mentorMap.get(offer.mentorId);
              const openSlots = getOpenFutureSlotsCount(offer, state.bookings, now);
              return (
                <div
                  key={offer.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 px-3.5 py-2.5 hover:border-indigo-300 dark:hover:border-indigo-500/40 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                      <span>{offer.category}</span>
                      <span>·</span>
                      <span className="font-mono">{offer.creditCost} cr</span>
                    </div>
                    <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                      {offer.title}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {mentor?.name} · {openSlots} open
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenBooking(offer)}
                    className="shrink-0 rounded-lg bg-slate-900 dark:bg-indigo-600 hover:bg-indigo-600 dark:hover:bg-indigo-500 px-3 py-1.5 text-xs font-semibold text-white transition-colors cursor-pointer"
                  >
                    Book
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Unified Floating Toolbar Card: Search, Filters & Sort */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-3.5 sm:p-4 shadow-sm space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
          {/* Search */}
          <div className="md:col-span-5 relative">
            <label htmlFor="marketplace-search" className="sr-only">
              Search by skill title or mentor name
            </label>
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="marketplace-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search skills or mentors..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-900 pl-10 pr-4 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/15 transition-colors"
            />
          </div>

          {/* Category Filter */}
          <div className="md:col-span-3 relative">
            <label htmlFor="category-filter" className="sr-only">
              Filter by category
            </label>
            <SlidersHorizontal className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              id="category-filter"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as 'All' | SkillCategory)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-900 pl-9 pr-3 py-2 text-sm font-medium text-slate-800 dark:text-slate-100 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15 cursor-pointer"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Level Filter */}
          <div className="md:col-span-2">
            <label htmlFor="level-filter" className="sr-only">
              Filter by difficulty level
            </label>
            <select
              id="level-filter"
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value as 'All' | SkillLevel)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-900 px-3 py-2 text-sm font-medium text-slate-800 dark:text-slate-100 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15 cursor-pointer"
            >
              <option value="All">All Levels</option>
              {LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div className="md:col-span-2 relative">
            <label htmlFor="sort-offers" className="sr-only">
              Sort offers
            </label>
            <ArrowUpDown className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              id="sort-offers"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-900 pl-9 pr-3 py-2 text-sm font-medium text-slate-800 dark:text-slate-100 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15 cursor-pointer"
            >
              <option value="rating-desc">Rating: High → Low</option>
              <option value="cost-asc">Cost: Low → High</option>
              <option value="cost-desc">Cost: High → Low</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 px-0.5">
          <span>
            Showing{' '}
            <strong className="font-mono text-slate-900 dark:text-white">
              {filteredOffers.length}
            </strong>{' '}
            of <span className="font-mono">{state.offers.length}</span> skill offers
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>
      </section>

      {/* Skill Offers Grid */}
      {filteredOffers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] p-12 text-center space-y-3">
          <Search className="h-9 w-9 text-slate-400 mx-auto" />
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            No matching skill offers found
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Adjust your search query or clear your category and difficulty filters to see all peer sessions.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="rounded-xl bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredOffers.map((offer) => {
            const mentor = mentorMap.get(offer.mentorId);
            const openSlots = getOpenFutureSlotsCount(offer, state.bookings, now);
            const isFullyBooked = openSlots === 0;
            const isOwnOffer = offer.mentorId === activeMember.id;
            const theme = CATEGORY_THEME[offer.category];

            return (
              <article
                key={offer.id}
                className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border bg-white dark:bg-[#111827] shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                  isFullyBooked
                    ? 'border-slate-200 dark:border-slate-800 opacity-90'
                    : 'border-slate-200 dark:border-slate-800 hover:border-indigo-300/80 dark:hover:border-indigo-500/40'
                }`}
              >
                {/* Thin Category Top Accent Bar */}
                <div className={`h-1 w-full ${theme.bar}`} />

                <div className="p-5 flex-1 flex flex-col">
                  {/* Mentor Header + Star Rating */}
                  <div className="flex items-center justify-between gap-2 mb-3.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`h-9 w-9 shrink-0 rounded-full bg-gradient-to-br ${mentor?.avatarColor ?? 'from-slate-600 to-slate-800'} flex items-center justify-center text-xs font-bold text-white ring-2 ring-slate-100 dark:ring-slate-800`}
                        aria-hidden="true"
                      >
                        {mentor?.initials ?? 'M'}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1">
                          <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {mentor?.name ?? 'Unknown Mentor'}
                          </p>
                          <BadgeCheck
                            className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400 shrink-0"
                            aria-label="Verified peer mentor"
                          />
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {isOwnOffer ? (
                            <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                              Your Offer
                            </span>
                          ) : (
                            mentor?.role ?? 'Peer Mentor'
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="inline-flex items-center gap-1 rounded-lg bg-amber-50 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-500/20 px-2 py-1 shrink-0">
                      <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                      <span className="font-mono text-xs font-bold tabular-nums text-amber-900 dark:text-amber-300">
                        {offer.ratingCount > 0 ? offer.averageRating.toFixed(1) : 'New'}
                      </span>
                      <span className="font-mono text-[11px] text-amber-700/80 dark:text-amber-400/75">
                        ({offer.ratingCount})
                      </span>
                    </div>
                  </div>

                  {/* Category + Title + Description */}
                  <div className="mb-3">
                    <span
                      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold mb-2 ${theme.pill}`}
                    >
                      {offer.category}
                    </span>
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {offer.title}
                    </h3>
                    <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {offer.description}
                    </p>
                  </div>

                  {/* Metadata Pills: Level, Duration, Live Slot Status */}
                  <div className="mt-auto pt-3 flex flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${LEVEL_STYLES[offer.level]}`}
                    >
                      {offer.level}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                      <Clock className="h-3 w-3 text-slate-500" />
                      {offer.duration}m
                    </span>

                    {isFullyBooked ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:text-slate-400 ml-auto">
                        <Lock className="h-3 w-3" />
                        Fully Booked
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200/80 dark:border-emerald-500/20 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 ml-auto">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                        </span>
                        {openSlots} open slot{openSlots === 1 ? '' : 's'}
                      </span>
                    )}
                  </div>
                </div>

                {/* Clean Card Footer */}
                <div className="border-t border-slate-100 dark:border-slate-800/90 bg-slate-50/70 dark:bg-slate-900/40 px-5 py-3.5 flex items-center justify-between gap-3">
                  <div>
                    <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Session Fee
                    </span>
                    <span className="font-mono text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                      {offer.creditCost} credit{offer.creditCost === 1 ? '' : 's'}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={isFullyBooked}
                    onClick={() => onOpenBooking(offer)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                      isFullyBooked
                        ? 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-500 cursor-not-allowed'
                        : isOwnOffer
                          ? 'border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-indigo-400 hover:text-indigo-600 cursor-pointer'
                          : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs cursor-pointer'
                    }`}
                  >
                    <span>
                      {isFullyBooked
                        ? 'Fully Booked'
                        : isOwnOffer
                          ? 'Your Offer'
                          : 'Book Session'}
                    </span>
                    {!isFullyBooked && <ArrowRight className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Impact Analytics, Top 3 Leaderboard, Achievements, How It Works & Evaluation Info */}
      <ImpactSection
        state={state}
        activeMember={activeMember}
        onStartDemo={onStartDemo}
      />
    </div>
  );
}
