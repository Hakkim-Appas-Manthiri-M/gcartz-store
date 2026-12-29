import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

/**
 * Epic-style horizontal carousel row with title, optional "View More" link,
 * and circular < / > navigation arrows that disable automatically at the ends.
 */
function HorizontalCarousel({ title, subtitle, linkTo, linkLabel, children }) {
  const scrollerRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanScrollLeft(el.scrollLeft > 2);
    setCanScrollRight(maxScroll - el.scrollLeft > 2);
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return undefined;

    const rafId = requestAnimationFrame(updateScrollState);
    el.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);

    let observer;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(updateScrollState);
      observer.observe(el);
    }

    return () => {
      cancelAnimationFrame(rafId);
      el.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
      observer?.disconnect();
    };
  }, [children, updateScrollState]);

  const scroll = (direction) => {
    const el = scrollerRef.current;
    if (!el) return;
    const distance = Math.max(el.clientWidth * 0.85, 320);
    el.scrollBy({ left: direction * distance, behavior: "smooth" });
  };

  return (
    <section className="min-w-0">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <h2 className="gz-display text-xl font-bold tracking-tight text-white sm:text-2xl">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-1 !text-[13px] text-slate-400">{subtitle}</p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {linkTo && (
            <Link
              to={linkTo}
              className="hidden rounded-lg border border-white/15 px-4 py-2 !text-[12px] font-bold text-slate-200 transition hover:border-white/40 hover:bg-white/[0.06] sm:inline-flex"
            >
              {linkLabel || "View More"}
            </Link>
          )}

          <button
            type="button"
            disabled={!canScrollLeft}
            onClick={() => scroll(-1)}
            aria-label={`Scroll ${title} left`}
            className="flex size-8 items-center justify-center rounded-full bg-white/[0.08] text-slate-200 transition hover:bg-white/[0.16] hover:text-white disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-white/[0.08] disabled:hover:text-slate-200"
          >
            <ChevronLeft className="size-4" />
          </button>

          <button
            type="button"
            disabled={!canScrollRight}
            onClick={() => scroll(1)}
            aria-label={`Scroll ${title} right`}
            className="flex size-8 items-center justify-center rounded-full bg-white/[0.08] text-slate-200 transition hover:bg-white/[0.16] hover:text-white disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-white/[0.08] disabled:hover:text-slate-200"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollerRef}
        className="
          -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2
          [scrollbar-width:none] [&::-webkit-scrollbar]:hidden
          sm:mx-0 sm:px-0
        "
      >
        {children}
      </div>
    </section>
  );
}

export default HorizontalCarousel;
