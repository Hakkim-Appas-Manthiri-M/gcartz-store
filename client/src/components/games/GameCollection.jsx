import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";

import GameCard from "./GameCard";

function GameCollection({ games }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(2);

  /*
   * Responsive number of visible cards
   *
   * Mobile  : 2
   * Tablet  : 3
   * Laptop  : 4
   * Desktop : 4
   */
  useEffect(() => {
    const updateVisibleCount = () => {
      const width = window.innerWidth;

      if (width >= 1280) {
        setVisibleCount(5);
      } else if (width >= 1024) {
        setVisibleCount(4);
      } else if (width >= 640) {
        setVisibleCount(3);
      } else {
        setVisibleCount(2);
      }
    };

    updateVisibleCount();

    window.addEventListener("resize", updateVisibleCount);

    return () => {
      window.removeEventListener("resize", updateVisibleCount);
    };
  }, []);

  if (!games.length) {
    return null;
  }

  /*
   * Phones: Epic-style swipe row (about 2.3 cards visible so the next
   * card peeks in). Larger screens keep the arrow-driven grid below.
   */
  if (visibleCount <= 2) {
    return (
      <div className="-mx-4 min-w-0">
        <div className="flex snap-x snap-mandatory scroll-px-4 gap-3.5 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {games.map((game) => (
            <div
              key={game.id}
              className="w-[54vw] max-w-[240px] shrink-0 snap-start"
            >
              <GameCard game={game} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const safeIndex = Math.min(currentIndex, Math.max(games.length - 1, 0));
  const maxIndex = Math.max(games.length - visibleCount, 0);

  const safeCurrentIndex = Math.min(safeIndex, maxIndex);

  const canGoPrevious = safeCurrentIndex > 0;
  const canGoNext = safeCurrentIndex < maxIndex;

  const visibleGames = games.slice(
    safeCurrentIndex,
    safeCurrentIndex + visibleCount,
  );

  const goPrevious = () => {
    setCurrentIndex((current) => Math.max(current - 1, 0));
  };

  const goNext = () => {
    setCurrentIndex(Math.min(safeCurrentIndex + 1, maxIndex));
  };

  return (
    <div className="w-full min-w-0">
      {/* =====================================================
          GAME CARDS

          No horizontal scrolling.
          No swipe.
          No snap.
          Cards change only with arrow buttons.
          ===================================================== */}

      <div
        className="
          grid
          w-full
          min-w-0
          grid-cols-2
          gap-x-3 gap-y-6
          sm:grid-cols-3
          lg:grid-cols-4
          xl:grid-cols-5
          xl:gap-x-4
        "
      >
        {visibleGames.map((game) => (
          <GameCard key={game.id} game={game} />
        ))}
      </div>

      {/* =====================================================
          CAROUSEL CONTROLS

          Always at bottom-right.
          Works on mobile / tablet / laptop / desktop.
          ===================================================== */}

      <div
        className="
          mt-3
          flex
          h-8
          items-center
          justify-end
          gap-1.5
        "
      >
        {/* Previous */}
        <button
          type="button"
          aria-label="Previous games"
          onClick={goPrevious}
          disabled={!canGoPrevious}
          className="
            flex
            size-8
            shrink-0
            items-center
            justify-center
            rounded-lg
            border
            border-white/[0.08]
            bg-[#1c1c21]
            text-slate-400
            shadow-sm
            shadow-black/20
            transition-all
            duration-200

            hover:border-brand-400/30
            hover:bg-brand-500/10
            hover:text-brand-300

            disabled:cursor-not-allowed
            disabled:opacity-25

            active:scale-95
          "
        >
          <ChevronLeft className="size-4" />
        </button>

        {/* Page indicator */}
        <div
          className="
            flex
            h-8
            items-center
            rounded-lg
            border
            border-white/[0.06]
            bg-[#1c1c21]
            px-2.5
          "
        >
          <span
            className="
              !text-[7px]
              font-bold
              uppercase
              tracking-[0.1em]
              text-slate-500
            "
          >
            {safeCurrentIndex + 1} / {maxIndex + 1}
          </span>
        </div>

        {/* Next */}
        <button
          type="button"
          aria-label="Next games"
          onClick={goNext}
          disabled={!canGoNext}
          className="
            flex
            size-8
            shrink-0
            items-center
            justify-center
            rounded-lg
            border
            border-white/[0.08]
            bg-[#1c1c21]
            text-slate-400
            shadow-sm
            shadow-black/20
            transition-all
            duration-200

            hover:border-brand-400/30
            hover:bg-brand-500/10
            hover:text-brand-300

            disabled:cursor-not-allowed
            disabled:opacity-25

            active:scale-95
          "
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
    </div>
  );
}

/*
 * GCARTZ umbrella genres.
 *
 * These are presentation-level categories.
 * Individual MongoDB genres can belong to more than one
 * umbrella category.
 *
 * Examples:
 *
 * Fantasy Action RPG
 * → Action + RPG
 *
 * Survival Horror
 * → Survival + Horror
 *
 * Open World Action RPG
 * → Action + RPG
 *
 * Ocean Survival
 * → Survival
 */

export default GameCollection;
