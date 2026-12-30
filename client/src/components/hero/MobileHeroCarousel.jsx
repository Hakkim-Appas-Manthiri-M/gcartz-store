import { Bookmark, Check, Gift } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";

import { useStore } from "../../context/useStore";

const HERO_INTERVAL = 8000;

const formatPrice = (value) => `₹${Number(value).toLocaleString("en-IN")}`;

function getEyebrow(game) {
  if (game.comingSoon) return "Coming Soon";
  if (game.freeNow) return "Free Now";
  if (Number(game.price) === 0) return "Free to Play";
  if (game.newRelease) return "Out Now";
  if (game.subtitle?.trim()) return game.subtitle.trim();
  return "";
}

function getCta(game) {
  if (game.comingSoon) return "Pre-Purchase";
  if (Number(game.price) === 0) return "Play Now";
  if (Number(game.discount) > 0) return "Save Now";
  return "Buy Now";
}

/**
 * Epic Games Store Mobile style hero carousel (md:hidden):
 * - Interactive snap-scrolling vertical cards with a peeking next card
 * - Full-bleed portrait artwork with smooth dark bottom scrim (no seam)
 * - Floating top-right bookmark wishlist button + compact bottom CTA row
 * - Animated pill progress dots synced cleanly with swipes & taps
 */
function MobileHeroCarousel({ games, autoplay, onGift }) {
  const { toggleWishlist, isWishlisted, isGameOwned } = useStore();
  const trackRef = useRef(null);
  const resumeTimerRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const count = games.length;

  const scrollToCard = useCallback((index) => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.children[index];
    if (!card) return;
    const targetLeft =
      card.offsetLeft - (track.clientWidth - card.offsetWidth) / 2;
    track.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
  }, []);

  // Track active card cleanly as the user swipes horizontally
  useEffect(() => {
    const track = trackRef.current;
    if (!track || count <= 1) return undefined;

    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const center = track.scrollLeft + track.clientWidth / 2;
        let closestIdx = 0;
        let closestDist = Infinity;

        Array.from(track.children).forEach((child, idx) => {
          const childCenter = child.offsetLeft + child.offsetWidth / 2;
          const dist = Math.abs(childCenter - center);
          if (dist < closestDist) {
            closestDist = dist;
            closestIdx = idx;
          }
        });

        setActiveIndex(closestIdx);
      });
    };

    track.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      track.removeEventListener("scroll", onScroll);
    };
  }, [count]);

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    };
  }, []);

  const pauseTemporarily = () => {
    setIsPaused(true);
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
  };

  const resumeSoon = () => {
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => setIsPaused(false), 1800);
  };

  const handleAdvance = () => {
    if (count <= 1) return;
    // Only auto-advance from the mobile carousel when actually visible (< md)
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(min-width: 768px)").matches
    ) {
      return;
    }
    const next = (activeIndex + 1) % count;
    setActiveIndex(next);
    scrollToCard(next);
  };

  const handleDotClick = (index) => {
    pauseTemporarily();
    setActiveIndex(index);
    scrollToCard(index);
    resumeSoon();
  };

  const handleWishlist = (event, game) => {
    event.preventDefault();
    event.stopPropagation();
    const alreadySaved = isWishlisted(game.id);
    toggleWishlist(game);
    toast.success(
      alreadySaved ? "Removed from wishlist" : "Added to wishlist",
    );
  };

  return (
    <div className="md:hidden">
      {/* Peeking horizontal snap track */}
      <div
        ref={trackRef}
        onTouchStart={pauseTemporarily}
        onTouchEnd={resumeSoon}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {games.map((game, index) => {
          const isActive = index === activeIndex;
          const owned = isGameOwned(game.id);
          const wishlisted = isWishlisted(game.id);
          const price = Number(game.price) || 0;
          const originalPrice = Number(game.originalPrice) || 0;
          const discount = Number(game.discount) || 0;
          const hasDiscount = discount > 0 && originalPrice > price;
          const detailsPath = `/games/${game.slug || game.id}`;
          const eyebrow = getEyebrow(game);
          const ctaLabel = getCta(game);
          const art = game.mobileImage || game.image || game.portraitImage;
          const usingPortraitFallback =
            !game.mobileImage && !game.image && Boolean(game.portraitImage);

          return (
            <article
              key={game.id}
              className={[
                "relative h-[430px] w-[84vw] max-w-[350px] shrink-0 snap-center overflow-hidden rounded-[22px] bg-[#141419] ring-1 transition-all duration-300 sm:h-[465px]",
                isActive
                  ? "scale-100 opacity-100 ring-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.55)]"
                  : "scale-[0.97] opacity-80 ring-white/[0.07]",
              ].join(" ")}
            >
              {/* Full-bleed background art */}
              <Link
                to={detailsPath}
                aria-label={game.title}
                className="absolute inset-0 block"
              >
                <img
                  src={art}
                  alt=""
                  aria-hidden="true"
                  loading={index < 2 ? "eager" : "lazy"}
                  decoding="async"
                  className="h-full w-full object-cover object-top"
                />

                {/* Subtle top edge fade + rich bottom scrim */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/45 to-transparent" />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0c0c11] via-[#0c0c11]/75 via-38% to-transparent" />
              </Link>

              {/* Top-left subtle discount pill OR coming soon badge */}
              {!owned && hasDiscount && (
                <span className="gz-badge-discount pointer-events-none absolute left-3.5 top-3.5 z-10 rounded-full px-2.5 py-1 !text-[11px] font-bold shadow-lg">
                  -{discount}%
                </span>
              )}

              {/* Top-right floating wishlist bookmark button */}
              <button
                type="button"
                onClick={(event) => handleWishlist(event, game)}
                aria-pressed={wishlisted}
                aria-label={
                  wishlisted
                    ? `Remove ${game.title} from wishlist`
                    : `Add ${game.title} to wishlist`
                }
                className="absolute right-3.5 top-3.5 z-10 flex size-10 items-center justify-center rounded-full bg-black/50 text-white ring-1 ring-white/15 backdrop-blur-md transition active:scale-95"
              >
                {wishlisted ? (
                  <Bookmark className="size-[18px] fill-current text-white" />
                ) : (
                  <Bookmark className="size-[18px]" strokeWidth={2} />
                )}
              </button>

              {/* Bottom overlay stack: show title logo over phone/hero art;
                  hide duplicate overlay logo only when falling back to `portraitImage` */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 p-5">
                {usingPortraitFallback ? (
                  <h2 className="sr-only">{game.title}</h2>
                ) : game.logoImage ? (
                  <>
                    <h2 className="sr-only">{game.title}</h2>
                    <img
                      src={game.logoImage}
                      alt=""
                      aria-hidden="true"
                      className="max-h-[68px] w-auto max-w-[215px] object-contain object-left drop-shadow-[0_6px_16px_rgba(0,0,0,0.75)]"
                    />
                  </>
                ) : (
                  <h2 className="gz-display line-clamp-2 text-[24px] font-black uppercase leading-[0.98] tracking-[-0.02em] text-white drop-shadow-[0_4px_14px_rgba(0,0,0,0.7)]">
                    {game.title}
                  </h2>
                )}

                {eyebrow && (
                  <p className="mt-2.5 !text-[10px] font-extrabold uppercase tracking-[0.1em] text-brand-300">
                    {eyebrow}
                  </p>
                )}

                <p className="mt-1 line-clamp-2 !text-[12.5px] leading-[1.45] text-slate-200/90">
                  {game.description}
                </p>

                {/* Price + compact actions */}
                <div className="pointer-events-auto mt-4 flex items-center justify-between gap-2.5">
                  <div className="flex flex-col">
                    {!owned && (
                      <>
                        {hasDiscount && (
                          <span className="!text-[11px] leading-none text-slate-400 line-through">
                            {formatPrice(originalPrice)}
                          </span>
                        )}
                        <span className="mt-0.5 !text-[16px] font-extrabold leading-tight text-white">
                          {price > 0 ? formatPrice(price) : "Free"}
                        </span>
                      </>
                    )}
                    {owned && (
                      <span className="inline-flex items-center gap-1 !text-[12px] font-bold text-brand-300">
                        <Check className="size-3.5" strokeWidth={2.8} />
                        Owned
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {!game.comingSoon && (price > 0 || owned) && (
                      <button
                        type="button"
                        aria-label={`Gift ${game.title}`}
                        onClick={() => onGift(game)}
                        className="flex size-10 items-center justify-center rounded-xl bg-white/[0.14] text-white ring-1 ring-white/10 backdrop-blur-md transition active:scale-95"
                      >
                        <Gift className="size-[17px]" />
                      </button>
                    )}

                    <Link
                      to={owned ? "/library" : detailsPath}
                      className="inline-flex h-10 items-center justify-center rounded-xl bg-white px-5 !text-[13px] font-bold !text-[#101014] shadow-lg transition active:scale-95"
                    >
                      {owned ? "In Library" : ctaLabel}
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Animated pill progress indicators */}
      {count > 1 && (
        <div
          className="mt-3.5 flex items-center justify-center gap-2"
          aria-label="Featured slides"
        >
          {games.map((game, index) => {
            const active = index === activeIndex;
            return (
              <button
                key={game.id}
                type="button"
                aria-label={`Show ${game.title}`}
                aria-current={active}
                onClick={() => handleDotClick(index)}
                className="flex h-5 items-center"
              >
                <span
                  className={[
                    "relative block h-1.5 overflow-hidden rounded-full bg-white/20 transition-all duration-300",
                    active ? "w-8" : "w-1.5",
                  ].join(" ")}
                >
                  {active && (
                    <span
                      key={`mob-dot-${activeIndex}`}
                      className="gz-hero-fill absolute inset-0 bg-white"
                      style={{
                        animationDuration: `${HERO_INTERVAL}ms`,
                        animationPlayState: isPaused ? "paused" : "running",
                        animationName: autoplay ? undefined : "none",
                        transform: autoplay ? undefined : "scaleX(1)",
                      }}
                      onAnimationEnd={handleAdvance}
                    />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default MobileHeroCarousel;
