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
  Code2,
  Palette,
  Languages,
  Music,
  BookOpen,
  BrainCircuit,
  Store,
  MapPin,
  Mic,
} from 'lucide-react';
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
  LEVELS,
  LOCATIONS,
  getOpenFutureSlotsCount,
  getRecommendedOffers,
} from '../core/skillSwapEngine';
import { getOfferThumbnail } from '../utils/media';
import { SmartImage } from './SmartImage';
import { MentorAvatar } from './MentorAvatar';

type SortOption = 'rating-desc' | 'cost-asc' | 'cost-desc';

interface MarketplaceViewProps {
  state: SkillSwapState;
  activeMember: Member;
  activeBalance: number;
  selectedLocation: 'All' | CityLocation;
  onSelectLocation: (location: 'All' | CityLocation) => void;
  onOpenBooking: (offer: SkillOffer) => void;
  onOpenAiVoice?: (prompt?: string) => void;
}

const CATEGORY_META: Record<
  SkillCategory,
  { bar: string; pill: string; iconBg: string; icon: typeof Code2 }
> = {
  Programming: {
    bar: 'from-[#7138F5] to-indigo-500',
    pill: 'bg-violet-50 text-[#7138F5] border-violet-200/80 dark:bg-[#7138F5]/20 dark:text-[#C4B5FD] dark:border-[#7138F5]/35',
    iconBg: 'bg-violet-100 text-[#7138F5] dark:bg-[#7138F5]/25 dark:text-[#22D3EE]',
    icon: Code2,
  },
  Design: {
    bar: 'from-[#9333EA] to-pink-500',
    pill: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200/80 dark:bg-fuchsia-500/15 dark:text-fuchsia-300 dark:border-fuchsia-500/30',
    iconBg: 'bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-500/20 dark:text-fuchsia-300',
    icon: Palette,
  },
  Languages: {
    bar: 'from-[#22D3EE] to-sky-500',
    pill: 'bg-cyan-50 text-cyan-800 border-cyan-200/80 dark:bg-[#22D3EE]/15 dark:text-[#22D3EE] dark:border-[#22D3EE]/30',
    iconBg: 'bg-cyan-100 text-cyan-700 dark:bg-[#22D3EE]/20 dark:text-[#22D3EE]',
    icon: Languages,
  },
  Music: {
    bar: 'from-violet-600 to-[#9333EA]',
    pill: 'bg-purple-50 text-purple-700 border-purple-200/80 dark:bg-purple-500/15 dark:text-purple-300 dark:border-purple-500/30',
    iconBg: 'bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300',
    icon: Music,
  },
  Academics: {
    bar: 'from-amber-500 to-orange-500',
    pill: 'bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
    iconBg: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
    icon: BookOpen,
  },
  'Data & AI': {
    bar: 'from-[#22D3EE] to-emerald-500',
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
    iconBg: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
    icon: BrainCircuit,
  },
};

const LEVEL_STYLES: Record<SkillLevel, string> = {
  Beginner: 'bg-white/15 text-[#E9DDFD] dark:bg-[#241044] dark:text-[#C4B5FD]',
  Intermediate: 'bg-[#FFBF45]/20 text-[#FFBF45] dark:bg-[#7138F5]/20 dark:text-[#C4B5FD]',
  Advanced: 'bg-pink-500/20 text-pink-200 dark:bg-amber-500/15 dark:text-amber-300',
};

export function MarketplaceView({
  state,
  activeMember,
  activeBalance,
  selectedLocation,
  onSelectLocation,
  onOpenBooking,
  onOpenAiVoice,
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
      const mentor = mentorMap.get(offer.mentorId);
      const mentorName = mentor?.name.toLowerCase() ?? '';
      const matchesQuery =
        query.length === 0 ||
        offer.title.toLowerCase().includes(query) ||
        mentorName.includes(query);
      const matchesCategory =
        selectedCategory === 'All' || offer.category === selectedCategory;
      const matchesLevel = selectedLevel === 'All' || offer.level === selectedLevel;
      const matchesLocation =
        selectedLocation === 'All' || mentor?.location === selectedLocation;
      return matchesQuery && matchesCategory && matchesLevel && matchesLocation;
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
  }, [state.offers, mentorMap, searchQuery, selectedCategory, selectedLevel, selectedLocation, sortBy]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedCategory !== 'All' ||
    selectedLevel !== 'All' ||
    selectedLocation !== 'All';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedLevel('All');
    onSelectLocation('All');
    setSortBy('rating-desc');
  };

  return (
    <div className="space-y-5 animate-section-in">
      {/* Marketplace Banner */}
      <section className="rounded-2xl border border-[#FFBF45]/45 dark:border-[#7138F5]/30 bg-gradient-to-r from-[#1B0D36] via-[#2C1654] to-[#4A2585] dark:from-[#100D27] dark:via-[#241044] dark:to-[#7138F5] px-5 py-5 sm:px-6 text-white shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/12 border border-[#FFBF45]/50 dark:border-white/15 px-3 py-0.5 text-[11px] font-bold text-[#FFBF45] dark:text-[#22D3EE]">
              <Store className="h-3.5 w-3.5" />
              <span>Skill Marketplace</span>
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-white">
              Discover Peer Mentors &amp; Book Live Slots
            </h1>
            <p className="text-xs sm:text-sm text-[#E5DAFF] dark:text-[#C4B5FD]">
              {state.offers.length} peer offers · {totalOpenSlots} open slots · Your balance:{' '}
              <strong className="font-mono text-[#FFBF45] dark:text-[#22D3EE]">{activeBalance} cr</strong>
            </p>
          </div>
        </div>
      </section>

      {/* Recommended for You Quick-Picks */}
      {recommendedOffers.length > 0 && (
        <section className="rounded-2xl border border-[#FFBF45]/40 dark:border-[#7138F5]/30 bg-[#28154C]/92 dark:bg-[#191236]/90 backdrop-blur-md px-4 py-3.5 sm:px-5 shadow-md text-white">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#FFBF45] dark:text-[#22D3EE]" />
              <h2 className="font-display text-xs sm:text-sm font-bold text-white">
                Recommended for You
              </h2>
            </div>
            <span className="text-[11px] text-[#E5DAFF]/80 dark:text-[#C4B5FD]/75">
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
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#C4B5FD]/30 dark:border-[#241044] bg-[#361E63]/85 dark:bg-[#100D27]/70 px-3.5 py-2.5 hover:border-[#FFBF45] dark:hover:border-[#7138F5]/50 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <MentorAvatar
                      member={mentor}
                      sizeClass="h-9 w-9"
                      ringClass="ring-1 ring-[#FFBF45]/60 dark:ring-[#7138F5]/40"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#FFBF45] dark:text-[#22D3EE]">
                        <span>{offer.category}</span>
                        <span>·</span>
                        <span className="font-mono">{offer.creditCost} cr</span>
                      </div>
                      <p className="text-xs sm:text-sm font-bold text-white truncate">
                        {offer.title}
                      </p>
                      <p className="text-[11px] text-[#E5DAFF]/80 dark:text-[#C4B5FD]/75 truncate">
                        {mentor?.name} · {openSlots} open
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenBooking(offer)}
                    className="shrink-0 rounded-lg bg-gradient-to-r from-[#FFBF45] to-[#F59E0B] text-[#1B0D36] hover:brightness-105 dark:from-[#7138F5] dark:to-[#9333EA] dark:hover:from-[#5f2ce0] dark:hover:to-[#7e22ce] px-3 py-1.5 text-xs font-extrabold dark:text-white transition-colors cursor-pointer"
                  >
                    Book Now
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Search, Location, Category, Difficulty & Sort Toolbar */}
      <section className="rounded-2xl border border-[#C4B5FD] dark:border-[#7138F5]/30 bg-[#EDE5FC]/95 dark:bg-[#191236]/90 p-3.5 sm:p-4 shadow-md space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5">
          <div className="sm:col-span-2 lg:col-span-4 relative min-w-0">
            <label htmlFor="marketplace-search" className="sr-only">
              Search by skill title or mentor name
            </label>
            <Search className="h-4 w-4 text-[#5A4288] dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="marketplace-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search skills or mentors..."
              className="w-full rounded-xl border border-[#C4B5FD] dark:border-[#241044] bg-white/85 dark:bg-[#100D27] pl-10 pr-4 py-2 text-sm text-[#1F0F3D] dark:text-white placeholder:text-[#5A4288]/70 dark:placeholder:text-slate-400 focus:border-[#7138F5] focus:bg-white dark:focus:bg-[#100D27] focus:outline-none focus:ring-2 focus:ring-[#7138F5]/20 transition-colors"
            />
          </div>

          <div className="lg:col-span-2 relative min-w-0">
            <label htmlFor="location-filter" className="sr-only">
              Filter by location
            </label>
            <MapPin className="h-4 w-4 text-[#7138F5] dark:text-[#22D3EE] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              id="location-filter"
              value={selectedLocation}
              onChange={(e) => onSelectLocation(e.target.value as 'All' | CityLocation)}
              className="w-full rounded-xl border border-[#C4B5FD] dark:border-[#241044] bg-white/85 dark:bg-[#100D27] pl-9 pr-3 py-2 text-sm font-semibold text-[#1F0F3D] dark:text-white focus:border-[#7138F5] focus:outline-none focus:ring-2 focus:ring-[#7138F5]/20 cursor-pointer"
            >
              <option value="All">All Locations</option>
              {LOCATIONS.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2 relative min-w-0">
            <label htmlFor="category-filter" className="sr-only">
              Filter by category
            </label>
            <SlidersHorizontal className="h-4 w-4 text-[#5A4288] dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              id="category-filter"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as 'All' | SkillCategory)}
              className="w-full rounded-xl border border-[#C4B5FD] dark:border-[#241044] bg-white/85 dark:bg-[#100D27] pl-9 pr-3 py-2 text-sm font-semibold text-[#1F0F3D] dark:text-white focus:border-[#7138F5] focus:outline-none focus:ring-2 focus:ring-[#7138F5]/20 cursor-pointer"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2 min-w-0">
            <label htmlFor="level-filter" className="sr-only">
              Filter by difficulty level
            </label>
            <select
              id="level-filter"
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value as 'All' | SkillLevel)}
              className="w-full rounded-xl border border-[#C4B5FD] dark:border-[#241044] bg-white/85 dark:bg-[#100D27] px-3 py-2 text-sm font-semibold text-[#1F0F3D] dark:text-white focus:border-[#7138F5] focus:outline-none focus:ring-2 focus:ring-[#7138F5]/20 cursor-pointer"
            >
              <option value="All">All Levels</option>
              {LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2 relative min-w-0">
            <label htmlFor="sort-offers" className="sr-only">
              Sort offers
            </label>
            <ArrowUpDown className="h-4 w-4 text-[#5A4288] dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              id="sort-offers"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full rounded-xl border border-[#C4B5FD] dark:border-[#241044] bg-white/85 dark:bg-[#100D27] pl-9 pr-3 py-2 text-sm font-semibold text-[#1F0F3D] dark:text-white focus:border-[#7138F5] focus:outline-none focus:ring-2 focus:ring-[#7138F5]/20 cursor-pointer"
            >
              <option value="rating-desc">Rating: High → Low</option>
              <option value="cost-asc">Cost: Low → High</option>
              <option value="cost-desc">Cost: High → Low</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4B3278] dark:text-[#C4B5FD]/75 px-0.5">
          <span>
            Showing{' '}
            <strong className="font-mono text-[#1F0F3D] dark:text-white">
              {filteredOffers.length}
            </strong>{' '}
            of <span className="font-mono">{state.offers.length}</span> skill offers
          </span>
          <div className="flex flex-wrap items-center gap-3">
            {onOpenAiVoice && (
              <button
                type="button"
                onClick={() => onOpenAiVoice(searchQuery || undefined)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#28154C] dark:bg-gradient-to-r dark:from-[#7138F5] dark:to-[#22D3EE] px-2.5 py-1 text-[11px] font-bold text-[#FFBF45] dark:text-white shadow-xs hover:opacity-95 cursor-pointer"
              >
                <Mic className="h-3 w-3" />
                <span>Ask AI Voice to Pick Best</span>
              </button>
            )}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="font-semibold text-[#7138F5] dark:text-[#22D3EE] hover:underline cursor-pointer"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Redesigned Skill Offer Cards */}
      {filteredOffers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#FFBF45]/60 dark:border-[#7138F5]/40 bg-[#271549]/92 dark:bg-[#191236] p-12 text-center space-y-3 text-white">
          <Search className="h-9 w-9 text-[#FFBF45] dark:text-[#7138F5] mx-auto" />
          <h3 className="font-display text-base font-bold text-white">
            No matching skill offers found
          </h3>
          <p className="text-xs sm:text-sm text-[#E5DAFF] dark:text-[#C4B5FD]/80 max-w-md mx-auto">
            Adjust your search query or clear your category and difficulty filters to see all peer sessions.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="rounded-xl bg-gradient-to-r from-[#FFBF45] to-[#F59E0B] text-[#1B0D36] dark:from-[#7138F5] dark:to-[#7138F5] dark:hover:bg-[#5f2ce0] px-4 py-2 text-xs font-extrabold dark:text-white transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredOffers.map((offer, index) => {
            const mentor = mentorMap.get(offer.mentorId);
            const openSlots = getOpenFutureSlotsCount(offer, state.bookings, now);
            const isFullyBooked = openSlots === 0;
            const isOwnOffer = offer.mentorId === activeMember.id;
            const meta = CATEGORY_META[offer.category];
            const CategoryIcon = meta.icon;
            const thumb = getOfferThumbnail(offer);

            return (
              <article
                key={offer.id}
                className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border bg-[#271549]/94 dark:bg-[#191236]/90 backdrop-blur-md shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl ${
                  isFullyBooked
                    ? 'border-[#C4B5FD]/25 dark:border-[#241044] opacity-90'
                    : 'border-[#C4B5FD]/40 dark:border-[#7138F5]/30 hover:border-[#FFBF45] dark:hover:border-[#7138F5]'
                }`}
              >
                {/* Realistic Category Thumbnail Header */}
                <div className="relative aspect-video w-full overflow-hidden bg-[#241044]">
                  <SmartImage
                    src={thumb.src}
                    alt={`${offer.title} — ${thumb.alt}`}
                    eager={index < 6}
                    className="h-full w-full"
                    imgClassName="transition-transform duration-300 group-hover:scale-105"
                    fallback={
                      <div
                        className={`h-full w-full bg-gradient-to-br ${meta.bar} flex items-center justify-center`}
                      >
                        <CategoryIcon className="h-10 w-10 text-white" />
                      </div>
                    }
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#100D27]/85 via-[#100D27]/20 to-transparent" />

                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#1A0D33]/85 border border-white/20 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-xs">
                      <CategoryIcon className="h-3.5 w-3.5 text-[#FFBF45] dark:text-[#22D3EE]" />
                      {offer.category}
                    </span>

                    <div className="inline-flex items-center gap-1 rounded-lg bg-[#1A0D33]/90 border border-[#FFBF45]/50 dark:border-amber-400/35 px-2 py-1 shrink-0">
                      <Star className="h-3.5 w-3.5 fill-[#FFBF45] text-[#FFBF45]" />
                      <span className="font-mono text-xs font-bold tabular-nums text-[#FFBF45]">
                        {offer.ratingCount > 0 ? offer.averageRating.toFixed(1) : 'New'}
                      </span>
                      <span className="font-mono text-[11px] text-amber-200/80">
                        ({offer.ratingCount})
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  {/* Mentor Avatar Row */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <MentorAvatar
                        member={mentor}
                        sizeClass="h-9 w-9"
                        ringClass="ring-2 ring-[#FFBF45]/50 dark:ring-[#241044]"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1">
                          <p className="text-xs font-bold text-white truncate">
                            {mentor?.name ?? 'Unknown Mentor'}
                          </p>
                          <BadgeCheck
                            className="h-3.5 w-3.5 text-[#FFBF45] dark:text-[#22D3EE] shrink-0"
                            aria-label="Verified peer mentor"
                          />
                        </div>
                        <p className="text-[11px] text-[#E5DAFF]/80 dark:text-[#C4B5FD]/75 truncate">
                          {isOwnOffer ? (
                            <span className="font-semibold text-[#FFBF45] dark:text-[#22D3EE]">
                              Your Offer
                            </span>
                          ) : (
                            mentor?.role ?? 'Peer Mentor'
                          )}
                        </p>
                      </div>
                    </div>

                    {mentor?.location && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#1A0D33] dark:bg-[#241044] border border-[#FFBF45]/35 dark:border-[#7138F5]/30 px-2 py-0.5 text-[10px] font-bold text-[#FFBF45] dark:text-[#22D3EE] shrink-0">
                        <MapPin className="h-3 w-3" />
                        {mentor.location}
                      </span>
                    )}
                  </div>

                  <h3 className="font-display text-base font-extrabold text-white leading-snug group-hover:text-[#FFBF45] dark:group-hover:text-[#22D3EE] transition-colors">
                    {offer.title}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm text-[#E5DAFF]/85 dark:text-[#C4B5FD]/80 line-clamp-2 leading-relaxed">
                    {offer.description}
                  </p>

                  {/* Difficulty, Duration, Available Slots */}
                  <div className="mt-auto pt-4 flex flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${LEVEL_STYLES[offer.level]}`}
                    >
                      {offer.level}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-white/10 dark:bg-[#241044] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#E5DAFF] dark:text-[#C4B5FD]">
                      <Clock className="h-3 w-3" />
                      {offer.duration}m
                    </span>

                    {isFullyBooked ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-rose-500/20 dark:bg-rose-500/15 border border-rose-400/40 dark:border-rose-500/30 px-2 py-0.5 text-[11px] font-bold text-rose-200 dark:text-rose-300 ml-auto">
                        <Lock className="h-3 w-3" />
                        Fully Booked
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500/20 dark:bg-emerald-500/15 border border-emerald-400/35 dark:border-emerald-500/25 px-2 py-0.5 text-[11px] font-bold text-emerald-200 dark:text-emerald-300 ml-auto">
                        <span className="h-2 w-2 rounded-full bg-emerald-400" />
                        {openSlots} open slot{openSlots === 1 ? '' : 's'}
                      </span>
                    )}
                  </div>
                </div>

                {/* Card Footer */}
                <div className="border-t border-white/15 dark:border-[#241044] bg-[#1E0F3B]/85 dark:bg-[#100D27]/60 px-5 py-3.5 flex items-center justify-between gap-3">
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#E5DAFF]/70 dark:text-[#C4B5FD]/60">
                      Credit Cost
                    </span>
                    <span className="font-mono text-sm font-extrabold tabular-nums text-[#FFBF45] dark:text-[#22D3EE]">
                      {offer.creditCost} credit{offer.creditCost === 1 ? '' : 's'}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={isFullyBooked}
                    onClick={() => onOpenBooking(offer)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition-all ${
                      isFullyBooked
                        ? 'bg-white/10 dark:bg-[#241044] text-white/40 dark:text-[#C4B5FD]/40 cursor-not-allowed'
                        : isOwnOffer
                          ? 'border border-[#FFBF45]/60 dark:border-[#7138F5]/50 bg-[#1A0D33] dark:bg-[#241044] text-[#FFBF45] dark:text-[#C4B5FD] hover:border-[#FFBF45] dark:hover:border-[#7138F5] cursor-pointer'
                          : 'bg-gradient-to-r from-[#FFBF45] to-[#F59E0B] text-[#1B0D36] hover:brightness-105 dark:from-[#7138F5] dark:to-[#9333EA] dark:hover:from-[#5f2ce0] dark:hover:to-[#7e22ce] dark:text-white shadow-sm shadow-[#FFBF45]/25 dark:shadow-[#7138F5]/25 cursor-pointer'
                    }`}
                  >
                    <span>
                      {isFullyBooked
                        ? 'Fully Booked'
                        : isOwnOffer
                          ? 'Book Now (Yours)'
                          : 'Book Now'}
                    </span>
                    {!isFullyBooked && <ArrowRight className="h-3.5 w-3.5" />}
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
