import SlowLoadSpinner from "./SlowLoadSpinner";

/**
 * Pixel-aligned skeleton matching `GameCard` (aspect-[3/4] cover,
 * content type line, 2-line title slot, and discount/price line).
 */
function GameGridSkeleton({ count = 10, columns = 5 }) {
  const gridClass =
    columns === 4
      ? "grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4"
      : "grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4 xl:grid-cols-5";

  return (
    <div className="relative" aria-label="Loading games">
      <div className={gridClass}>
        {Array.from({ length: count }).map((_, index) => (
          <div key={index} className="min-w-0 animate-pulse">
            <div className="aspect-[3/4] w-full rounded-xl bg-white/[0.05] ring-1 ring-white/[0.04]" />
            <div className="px-0.5 pt-3">
              <div className="h-2.5 w-16 rounded bg-white/[0.05]" />
              <div className="mt-2 h-3.5 w-4/5 rounded bg-white/[0.07]" />
              <div className="mt-1.5 h-3.5 w-1/2 rounded bg-white/[0.05]" />
              <div className="mt-3 flex items-center gap-2">
                <div className="h-5 w-10 rounded-md bg-white/[0.07]" />
                <div className="h-3.5 w-14 rounded bg-white/[0.05]" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <SlowLoadSpinner />
    </div>
  );
}

export default GameGridSkeleton;
