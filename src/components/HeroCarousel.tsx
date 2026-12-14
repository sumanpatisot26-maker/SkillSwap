import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { HERO_CAROUSEL_SLIDES } from '../utils/media';
import { SmartImage } from './SmartImage';

export function HeroCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const total = HERO_CAROUSEL_SLIDES.length;

  useEffect(() => {
    if (isPaused || total <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [isPaused, total]);

  const prevSlide = () => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const nextSlide = () => {
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const current = HERO_CAROUSEL_SLIDES[activeIndex];

  return (
    <div
      className="relative rounded-3xl p-1.5 bg-gradient-to-br from-[#FFBF45]/65 via-[#EC4899]/40 to-[#7138F5]/60 dark:from-[#7138F5]/45 dark:via-[#9333EA]/30 dark:to-[#22D3EE]/40 shadow-[0_24px_60px_-15px_rgba(36,18,66,0.6)] dark:shadow-[0_24px_60px_-15px_rgba(113,56,245,0.45)]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[20px] bg-[#100D27]">
        {/* Active Slide Image */}
        <SmartImage
          key={current.src}
          src={current.src}
          alt={current.alt}
          eager
          className="h-full w-full"
          fallback={
            <div className="h-full w-full bg-gradient-to-br from-[#241044] to-[#7138F5] flex items-center justify-center">
              <Sparkles className="h-10 w-10 text-[#22D3EE]" />
            </div>
          }
        />

        {/* Subtle bottom scrim for caption + controls */}
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#100D27]/90 via-[#100D27]/45 to-transparent pointer-events-none" />

        {/* Top-Right Slide Counter Pill */}
        <div className="absolute top-3 right-3 rounded-full bg-[#1B0D36]/85 dark:bg-[#100D27]/80 border border-[#FFBF45]/45 dark:border-white/15 px-2.5 py-1 font-mono text-[10px] font-bold text-[#FFBF45] dark:text-[#22D3EE]">
          {activeIndex + 1} / {total}
        </div>

        {/* Prev / Next Arrow Buttons */}
        <button
          type="button"
          onClick={prevSlide}
          aria-label="Previous carousel photo"
          className="absolute left-2.5 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-[#100D27]/75 hover:bg-[#7138F5] border border-white/20 text-white flex items-center justify-center shadow-md transition-colors cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next carousel photo"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-[#100D27]/75 hover:bg-[#7138F5] border border-white/20 text-white flex items-center justify-center shadow-md transition-colors cursor-pointer"
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        {/* Bottom Caption + Dot Indicators */}
        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-3">
          <div className="min-w-0 sm:max-w-[54%] pr-12 sm:pr-4">
            <span className="inline-block rounded-md bg-[#FFBF45] text-[#1B0D36] dark:bg-[#7138F5]/85 dark:text-white px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider mb-1">
              {current.tag}
            </span>
            <p className="text-xs font-semibold text-white truncate drop-shadow">
              {current.caption}
            </p>
          </div>
        </div>

        {/* Centered Top-Bottom Dot Bar */}
        <div
          className="absolute bottom-3.5 left-1/2 -translate-x-1/2 hidden sm:flex items-center gap-1.5 z-10"
          role="tablist"
          aria-label="Hero gallery slides"
        >
          {HERO_CAROUSEL_SLIDES.map((slide, idx) => (
            <button
              key={slide.src}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              aria-label={`Show slide ${idx + 1}: ${slide.tag}`}
              onClick={() => setActiveIndex(idx)}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                idx === activeIndex
                  ? 'w-5 bg-[#22D3EE]'
                  : 'w-1.5 bg-white/45 hover:bg-white/80'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
