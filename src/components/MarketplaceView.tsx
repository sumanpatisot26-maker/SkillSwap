import { useMemo, useState } from 'react';
import {
  Search,
  SlidersHorizontal,
  Star,
  Clock,
  Coins,
  Calendar,
  Sparkles,
  ArrowUpDown,
  Lock,
  BookOpen,
  Wallet,
  CalendarCheck2,
  GraduationCap,
} from 'lucide-react';
import type { Member, SkillCategory, SkillLevel, SkillOffer, SkillSwapState } from '../types/skillswap';
import {
  CATEGORIES,
  LEVELS,
  MAX_ACTIVE_BOOKINGS,
  getOpenFutureSlotsCount,
  getRecommendedOffers,
} from '../core/skillSwapEngine';
import type { NavTab } from './NavigationTabs';

type SortOption = 'rating-desc' | 'cost-asc' | 'cost-desc';

interface MarketplaceViewProps {
  state: SkillSwapState;
  activeMember: Member;
  activeBalance: number;
  activeBookingsCount: number;
  mentorCompletedCount: number;
  onOpenBooking: (offer: SkillOffer) => void;
  onNavigateTab: (tab: NavTab) => void;
}

const LEVEL_STYLES: Record<SkillLevel, string> = {
  Beginner: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
  Intermediate: 'bg-violet-100 text-violet-800 dark:bg-violet-950/60 dark:text-violet-300',
  Advanced: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
};

export function MarketplaceView({
  state,
  activeMember,
  activeBalance,
  activeBookingsCount,
  mentorCompletedCount,
  onOpenBooking,
  onNavigateTab,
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

  const { offers: recommendedOffers, basedOnCategories } = useMemo(
    () => getRecommendedOffers(state, activeMember.id, now),
    [state, activeMember.id]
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
    <div className="space-y-6">
      {/* Welcome & Dashboard Overview Hero */}
      <section className="relative overflow-hidden rounded-2xl nexus-hero-bg p-5 sm:p-7 text-white shadow-lg">

        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-semibold text-[#22D3EE]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Peer Skill Exchange &amp; Time-Credit Platform</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {activeMember.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-200/90 leading-relaxed">
              {activeMember.bio} Teach one hour, earn time credits, and learn any skill from peers across campus.
            </p>
          </div>

          {/* Overview KPIs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateTab('wallet')}
              className="rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 p-3 text-left transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-300">
                <Wallet className="h-3.5 w-3.5 text-[#22D3EE]" />
                <span>Balance</span>
              </div>
              <p className="mt-1 font-display text-xl font-extrabold">{activeBalance} cr</p>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('sessions')}
              className="rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 p-3 text-left transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-300">
                <CalendarCheck2 className="h-3.5 w-3.5 text-[#22D3EE]" />
                <span>Active</span>
              </div>
              <p className="mt-1 font-display text-xl font-extrabold">
                {activeBookingsCount}/{MAX_ACTIVE_BOOKINGS}
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('mentor')}
              className="rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 p-3 text-left transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-300">
                <GraduationCap className="h-3.5 w-3.5 text-[#22D3EE]" />
                <span>Taught</span>
              </div>
              <p className="mt-1 font-display text-xl font-extrabold">{mentorCompletedCount}</p>
            </button>

            <div className="rounded-xl bg-white/10 border border-white/15 p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-300">
                <BookOpen className="h-3.5 w-3.5 text-[#22D3EE]" />
                <span>Offers</span>
              </div>
              <p className="mt-1 font-display text-xl font-extrabold">{state.offers.length}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Recommended for You Strip */}
      {recommendedOffers.length > 0 && (
        <section className="rounded-2xl border border-violet-200/80 dark:border-slate-800 bg-white/85 dark:bg-[#161936]/90 p-4 sm:p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#8B5CF6]" />
              <h2 className="font-display text-sm sm:text-base font-bold text-[#111329] dark:text-white">
                Recommended for You
              </h2>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {basedOnCategories.length > 0
                ? `Based on your bookings in ${basedOnCategories.slice(0, 2).join(' & ')}`
                : 'Top-rated open sessions to get started'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {recommendedOffers.map((offer) => {
              const mentor = mentorMap.get(offer.mentorId);
              const openSlots = getOpenFutureSlotsCount(offer, state.bookings, now);
              return (
                <div
                  key={offer.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-violet-100 dark:border-slate-700/80 bg-[#F5F3FF]/70 dark:bg-slate-900/70 p-3 hover:border-[#8B5CF6]/60 transition-colors"
                >
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#8B5CF6] dark:text-[#22D3EE]">
                      {offer.category} · {offer.creditCost} cr
                    </span>
                    <p className="text-xs sm:text-sm font-bold text-[#111329] dark:text-white truncate">
                      {offer.title}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {mentor?.name} · {openSlots} open slot{openSlots === 1 ? '' : 's'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenBooking(offer)}
                    className="shrink-0 rounded-lg bg-[#8B5CF6] hover:bg-violet-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors cursor-pointer"
                  >
                    Book
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Search, Filters & Sort Controls */}
      <section className="rounded-2xl border border-violet-200/80 dark:border-slate-800 bg-white dark:bg-[#161936] p-4 sm:p-5 shadow-sm space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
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
              placeholder="Search by skill title or mentor name..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F5F3FF]/60 dark:bg-slate-900 pl-10 pr-4 py-2.5 text-sm text-[#111329] dark:text-white placeholder:text-slate-400 focus:border-[#8B5CF6] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/20"
            />
          </div>

          {/* Category Filter */}
          <div className="md:col-span-3">
            <label htmlFor="category-filter" className="sr-only">
              Filter by category
            </label>
            <div className="relative">
              <SlidersHorizontal className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                id="category-filter"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value as 'All' | SkillCategory)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F5F3FF]/60 dark:bg-slate-900 pl-9 pr-3 py-2.5 text-sm font-medium text-[#111329] dark:text-white focus:border-[#8B5CF6] focus:outline-none cursor-pointer"
              >
                <option value="All">All Categories</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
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
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F5F3FF]/60 dark:bg-slate-900 px-3 py-2.5 text-sm font-medium text-[#111329] dark:text-white focus:border-[#8B5CF6] focus:outline-none cursor-pointer"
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
          <div className="md:col-span-2">
            <label htmlFor="sort-offers" className="sr-only">
              Sort offers
            </label>
            <div className="relative">
              <ArrowUpDown className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                id="sort-offers"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F5F3FF]/60 dark:bg-slate-900 pl-9 pr-3 py-2.5 text-sm font-medium text-[#111329] dark:text-white focus:border-[#8B5CF6] focus:outline-none cursor-pointer"
              >
                <option value="rating-desc">Rating: High → Low</option>
                <option value="cost-asc">Cost: Low → High</option>
                <option value="cost-desc">Cost: High → Low</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>
            Showing <strong className="text-[#111329] dark:text-white">{filteredOffers.length}</strong> of{' '}
            {state.offers.length} skill offers
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="font-semibold text-[#8B5CF6] hover:underline cursor-pointer"
            >
              Clear search &amp; filters
            </button>
          )}
        </div>
      </section>

      {/* Offers Grid */}
      {filteredOffers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-violet-300 dark:border-slate-700 bg-white dark:bg-[#161936] p-12 text-center space-y-3">
          <Search className="h-10 w-10 text-violet-400 mx-auto" />
          <h3 className="font-display text-lg font-bold text-[#111329] dark:text-white">
            No matching skill offers found
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Try clearing your search or switching category and difficulty filters to explore all available peer sessions.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="rounded-xl bg-[#8B5CF6] hover:bg-violet-700 px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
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

            return (
              <article
                key={offer.id}
                className={`group flex flex-col justify-between rounded-2xl border bg-white dark:bg-[#161936] p-5 shadow-sm transition-shadow duration-150 hover:shadow-md ${
                  isFullyBooked
                    ? 'border-slate-200 dark:border-slate-800 opacity-90'
                    : 'border-violet-200/80 dark:border-slate-800 hover:border-[#8B5CF6]/60'
                }`}
              >
                <div>
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-lg bg-violet-100 dark:bg-violet-950/70 px-2.5 py-1 text-[11px] font-bold text-[#28245C] dark:text-violet-300">
                        {offer.category}
                      </span>
                      <span
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${LEVEL_STYLES[offer.level]}`}
                      >
                        {offer.level}
                      </span>
                    </div>

                    <span className="inline-flex items-center gap-1 rounded-xl bg-[#111329] dark:bg-slate-900 px-2.5 py-1 text-xs font-extrabold text-[#22D3EE] shrink-0">
                      <Coins className="h-3.5 w-3.5" />
                      {offer.creditCost} cr
                    </span>
                  </div>

                  {/* Title & Description */}
                  <h3 className="font-display text-base sm:text-lg font-bold text-[#111329] dark:text-white leading-snug group-hover:text-[#8B5CF6] transition-colors">
                    {offer.title}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                    {offer.description}
                  </p>

                  {/* Mentor Row */}
                  <div className="mt-4 flex items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`h-8 w-8 shrink-0 rounded-lg bg-gradient-to-br ${mentor?.avatarColor ?? 'from-slate-500 to-slate-700'} flex items-center justify-center text-xs font-bold text-white`}
                        aria-hidden="true"
                      >
                        {mentor?.initials ?? 'M'}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#111329] dark:text-white truncate">
                          {mentor?.name ?? 'Unknown Mentor'}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {isOwnOffer ? (
                            <span className="font-semibold text-[#8B5CF6] dark:text-[#22D3EE]">
                              Your Offer
                            </span>
                          ) : (
                            'Peer Mentor'
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Rating */}
                    <div className="flex items-center gap-1 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200/70 dark:border-amber-800/50 px-2 py-1 shrink-0">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      <span className="text-xs font-bold text-amber-900 dark:text-amber-300">
                        {offer.ratingCount > 0 ? offer.averageRating.toFixed(1) : 'New'}
                      </span>
                      <span className="text-[11px] text-amber-700/80 dark:text-amber-400/80">
                        ({offer.ratingCount})
                      </span>
                    </div>
                  </div>
                </div>

                {/* Footer Metadata & Action */}
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <Clock className="h-3.5 w-3.5 text-[#8B5CF6]" />
                      {offer.duration} min
                    </span>

                    {isFullyBooked ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 dark:bg-rose-950/60 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 dark:text-rose-300">
                        <Lock className="h-3 w-3" />
                        Fully Booked
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                        <Calendar className="h-3 w-3" />
                        {openSlots} open slot{openSlots === 1 ? '' : 's'}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={isFullyBooked}
                    onClick={() => onOpenBooking(offer)}
                    className={`w-full rounded-xl py-2.5 px-4 text-xs sm:text-sm font-bold transition-all ${
                      isFullyBooked
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                        : isOwnOffer
                          ? 'border border-violet-300 dark:border-violet-700 bg-violet-50 dark:bg-violet-950/30 text-[#28245C] dark:text-violet-200 hover:bg-violet-100 dark:hover:bg-violet-900/40 cursor-pointer'
                          : 'bg-gradient-to-r from-[#8B5CF6] to-indigo-600 hover:from-violet-600 hover:to-indigo-700 text-white shadow-sm shadow-violet-500/20 cursor-pointer'
                    }`}
                  >
                    {isFullyBooked
                      ? 'Fully Booked'
                      : isOwnOffer
                        ? 'Book Session (Your Offer)'
                        : 'Book Session'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
