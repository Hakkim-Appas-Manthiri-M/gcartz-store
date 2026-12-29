import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Gift,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";

import { useStore } from "../../context/useStore";
import { getGames } from "../../services/gameApi";
import { sendGameGift } from "../../services/giftApi";
import GiftModal from "../common/GiftModal";
import SlowLoadSpinner from "../common/SlowLoadSpinner";

const HERO_INTERVAL = 8000;

const formatPrice = (value) => `₹${Number(value).toLocaleString("en-IN")}`;

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}

function getHeroEyebrow(game) {
  if (game.comingSoon) return "Coming Soon";
  if (game.freeNow) return "Free Now";
  if (Number(game.price) === 0) return "Free to Play";
  if (game.newRelease) return "Out Now";
  if (game.subtitle?.trim()) return game.subtitle.trim();
  return "";
}

function getHeroCta(game) {
  if (game.comingSoon) return "Pre-Purchase";
  if (Number(game.price) === 0) return "Play Now";
  if (Number(game.discount) > 0) return "Save Now";
  return "Buy Now";
}

/**
 * Epic Games Store style hero spotlight:
 * - True cross-fade banner layers (previous slide fades out behind incoming slide)
 * - Original game title logo slides in smoothly right-to-left
 * - Clean left-bottom stack (no "Featured | Genre" badge, no star/platform clutter)
 * - Crisp white sentence-case primary button + bookmark wishlist icon button with tooltip
 * - Compact vertical rail on the right with smooth left-to-right progress fill
 */
function HomeHero() {
  const { toggleWishlist, isWishlisted, isGameOwned } = useStore();

  const [featuredGames, setFeaturedGames] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [transition, setTransition] = useState({
    prevGame: null,
    direction: "next",
    tick: 0,
  });
  const [isPaused, setIsPaused] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [giftModalOpen, setGiftModalOpen] = useState(false);
  const [autoplay] = useState(() => !prefersReducedMotion());

  const touchStartX = useRef(null);
  const prevTimerRef = useRef(null);

  const count = featuredGames.length;
  const activeGame = featuredGames[activeIndex];

  const owned = activeGame ? isGameOwned(activeGame.id) : false;
  const wishlisted = activeGame ? isWishlisted(activeGame.id) : false;

  useEffect(() => {
    let cancelled = false;

    const loadFeaturedGames = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getGames({ featured: true, limit: 6 });

        if (cancelled) return;

        setFeaturedGames(
          (data.games || []).map((game) => ({ ...game, id: game._id })),
        );
        setActiveIndex(0);
        setTransition({ prevGame: null, direction: "next", tick: 0 });
      } catch (err) {
        if (cancelled) return;

        setError(err.message || "Failed to load featured games.");
        setFeaturedGames([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadFeaturedGames();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (prevTimerRef.current) clearTimeout(prevTimerRef.current);
    };
  }, []);

  // Preload all featured slide artworks & logos so transitions stay butter-smooth
  useEffect(() => {
    if (count <= 1) return;

    const next = featuredGames[(activeIndex + 1) % count];

    [next?.image, next?.logoImage].filter(Boolean).forEach((src) => {
      const image = new Image();
      image.decoding = "async";
      image.src = src;
    });
  }, [activeIndex, count, featuredGames]);

  const goToIndex = (nextIndex, explicitDirection) => {
    if (count <= 1 || nextIndex === activeIndex) return;

    const direction =
      explicitDirection || (nextIndex > activeIndex ? "next" : "prev");

    setTransition((current) => ({
      prevGame: featuredGames[activeIndex],
      direction,
      tick: current.tick + 1,
    }));
    setActiveIndex(nextIndex);

    if (prevTimerRef.current) clearTimeout(prevTimerRef.current);
    prevTimerRef.current = setTimeout(() => {
      setTransition((current) => ({ ...current, prevGame: null }));
    }, 640);
  };

  const goNext = () => {
    if (count > 1) goToIndex((activeIndex + 1) % count, "next");
  };

  const goPrevious = () => {
    if (count > 1) goToIndex((activeIndex - 1 + count) % count, "prev");
  };

  const handleWishlist = () => {
    if (!activeGame) return;

    toggleWishlist(activeGame);

    toast.success(wishlisted ? "Removed from wishlist" : "Added to wishlist", {
      icon: wishlisted ? "♡" : "♥",
    });
  };

  const handleTouchEnd = (event) => {
    if (touchStartX.current === null) return;

    const delta = event.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;

    if (Math.abs(delta) < 50) return;

    if (delta < 0) goNext();
    else goPrevious();
  };

  /* ---------------------------------------------------------
     Loading / empty
  --------------------------------------------------------- */

  if (loading) {
    return (
      <section className="pt-4">
        <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-8 xl:px-10">
          <div className="relative grid gap-3 xl:grid-cols-[minmax(0,1fr)_224px] xl:gap-5">
            <div className="h-[460px] animate-pulse rounded-2xl bg-white/[0.05] lg:h-[520px] xl:h-[560px]" />
            <div className="hidden flex-col gap-2.5 xl:flex">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="flex flex-1 animate-pulse items-center gap-3 rounded-xl bg-white/[0.04] p-2"
                >
                  <div className="h-full w-11 shrink-0 rounded-md bg-white/[0.05]" />
                  <div className="h-3.5 w-3/4 rounded bg-white/[0.06]" />
                </div>
              ))}
            </div>
            <SlowLoadSpinner />
          </div>
        </div>
      </section>
    );
  }

  if (error || !activeGame) {
    return (
      <section className="pt-4">
        <div className="mx-auto flex h-[320px] w-full max-w-[1600px] items-center justify-center px-4 sm:px-6 lg:px-8 xl:px-10">
          <p className="!text-[13px] font-semibold text-slate-500">
            {error || "No featured games available."}
          </p>
        </div>
      </section>
    );
  }

  const price = Number(activeGame.price) || 0;
  const originalPrice = Number(activeGame.originalPrice) || 0;
  const discount = Number(activeGame.discount) || 0;
  const hasDiscount = discount > 0 && originalPrice > price;
  const detailsPath = `/games/${activeGame.slug || activeGame.id}`;
  const eyebrow = getHeroEyebrow(activeGame);
  const ctaLabel = getHeroCta(activeGame);

  return (
    <section className="pt-4">
      <div
        className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-8 xl:px-10"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocusCapture={() => setIsPaused(true)}
        onBlurCapture={() => setIsPaused(false)}
      >
        <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_224px] xl:gap-5">
          {/* =================================================
              MAIN SPOTLIGHT
          ================================================= */}
          <div
            className="relative overflow-hidden rounded-2xl bg-[#101014] md:h-[440px] lg:h-[500px] xl:h-[560px]"
            onTouchStart={(event) => {
              touchStartX.current = event.touches[0].clientX;
            }}
            onTouchEnd={handleTouchEnd}
          >
            {/* Artwork sliding track: outgoing slide exits left (or right),
                incoming slide glides in smoothly from the opposite side. */}
            <div className="relative h-[380px] overflow-hidden sm:h-[420px] md:absolute md:inset-0 md:h-auto">
              {transition.prevGame && (
                <div
                  key={`out-${transition.prevGame.id}-${transition.tick}`}
                  aria-hidden="true"
                  className={[
                    "pointer-events-none absolute inset-0 z-0",
                    transition.direction === "next"
                      ? "gz-hero-slide-out-next"
                      : "gz-hero-slide-out-prev",
                  ].join(" ")}
                >
                  <picture>
                    {transition.prevGame.mobileImage && (
                      <source
                        media="(max-width: 767px)"
                        srcSet={transition.prevGame.mobileImage}
                      />
                    )}
                    <img
                      src={transition.prevGame.image}
                      alt=""
                      decoding="async"
                      className="h-full w-full object-cover object-[50%_28%] md:object-[62%_20%]"
                    />
                  </picture>

                  <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-[#101014]/88 via-[#101014]/38 via-40% to-transparent md:block" />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-gz-card via-gz-card/75 to-transparent md:h-1/2 md:from-[#101014]/85 md:via-[#101014]/25 md:to-transparent" />
                </div>
              )}

              <div
                key={`in-${activeGame.id}-${transition.tick}`}
                className={[
                  "absolute inset-0 z-[1]",
                  transition.prevGame
                    ? transition.direction === "next"
                      ? "gz-hero-slide-in-next"
                      : "gz-hero-slide-in-prev"
                    : "",
                ].join(" ")}
              >
                <picture>
                  {activeGame.mobileImage && (
                    <source
                      media="(max-width: 767px)"
                      srcSet={activeGame.mobileImage}
                    />
                  )}

                  <img
                    src={activeGame.image}
                    alt=""
                    aria-hidden="true"
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                    className="h-full w-full object-cover object-[50%_28%] md:object-[62%_20%]"
                  />
                </picture>

                {/* Seamless Epic-style scrim: rich left/bottom legibility, bright hero subject */}
                <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-[#101014]/88 via-[#101014]/38 via-40% to-transparent md:block" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-gz-card via-gz-card/75 to-transparent md:h-1/2 md:from-[#101014]/85 md:via-[#101014]/25 md:to-transparent" />
              </div>
            </div>

            {/* Content (clean Epic stack: logo -> status -> short description -> price -> buttons) */}
            <div
              key={`content-${activeGame.id}-${transition.tick}`}
              className="relative z-10 -mt-20 px-5 pb-12 sm:px-8 md:absolute md:inset-x-0 md:bottom-0 md:mt-0 md:max-w-[500px] md:p-9 md:pb-11 xl:max-w-[540px] xl:p-12 xl:pb-12"
            >
              {/* Original title logo — stays hidden for 0.3s, then slides smoothly right-to-left */}
              <div className="flex min-h-[88px] items-end sm:min-h-[108px] md:min-h-[140px] xl:min-h-[168px]">
                <div
                  className="gz-hero-logo-in"
                  style={
                    autoplay
                      ? undefined
                      : { animationDelay: "0ms", opacity: 1, transform: "none" }
                  }
                >
                  {activeGame.logoImage ? (
                    <>
                      <h1 className="sr-only">{activeGame.title}</h1>
                      <img
                        src={activeGame.logoImage}
                        alt=""
                        aria-hidden="true"
                        className="max-h-[88px] w-auto max-w-[290px] object-contain object-left drop-shadow-[0_10px_24px_rgba(0,0,0,0.65)] sm:max-h-[108px] sm:max-w-[330px] md:max-h-[140px] md:max-w-[360px] xl:max-h-[168px] xl:max-w-[400px]"
                      />
                    </>
                  ) : (
                    <h1 className="gz-display text-[30px] font-black uppercase leading-[0.96] tracking-[-0.02em] text-white drop-shadow-[0_6px_18px_rgba(0,0,0,0.55)] sm:text-4xl xl:text-[48px]">
                      {activeGame.title}
                    </h1>
                  )}
                </div>
              </div>

              {/* Eyebrow status & description (no "Featured" label) */}
              <div className="gz-hero-copy-in mt-4 md:mt-5">
                {eyebrow && (
                  <p className="!text-[12px] font-bold uppercase tracking-[0.06em] text-white">
                    {eyebrow}
                  </p>
                )}

                <p className="mt-2 line-clamp-3 max-w-[400px] !text-[14px] font-normal leading-[1.55] text-slate-100/90 md:!text-[15px]">
                  {activeGame.description}
                </p>
              </div>

              {/* Price & Actions */}
              <div className="gz-hero-actions-in mt-5 md:mt-6">
                {!owned && (
                  <div className="mb-3.5 flex items-center gap-2.5">
                    {hasDiscount && (
                      <span className="gz-badge-discount rounded-md px-2 py-0.5 !text-[11px] font-bold">
                        -{discount}%
                      </span>
                    )}

                    {hasDiscount && (
                      <span className="!text-[14px] font-medium text-slate-300/80 line-through">
                        {formatPrice(originalPrice)}
                      </span>
                    )}

                    <span className="!text-[15px] font-semibold text-white">
                      {price > 0 ? formatPrice(price) : "Free"}
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-2.5">
                  {owned ? (
                    <>
                      <Link
                        to="/library"
                        className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-white px-6 !text-[14px] font-semibold !text-[#101014] transition hover:bg-slate-200 sm:flex-none"
                      >
                        <Check className="size-4" strokeWidth={2.5} />
                        In Library
                      </Link>

                      <button
                        type="button"
                        aria-label={`Gift ${activeGame.title}`}
                        onClick={() => setGiftModalOpen(true)}
                        className="group/tip relative flex size-11 items-center justify-center rounded-lg bg-white/[0.14] text-white backdrop-blur-md transition hover:bg-white/[0.24]"
                      >
                        <Gift className="size-[18px]" />
                        <span className="pointer-events-none absolute bottom-full left-1/2 mb-2.5 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-[#323238] px-3 py-1.5 !text-[12px] font-medium text-white shadow-xl group-hover/tip:block">
                          Send as Gift
                        </span>
                      </button>

                      <Link
                        to={detailsPath}
                        className="hidden h-11 items-center rounded-lg bg-white/[0.14] px-5 !text-[14px] font-semibold !text-white backdrop-blur-md transition hover:bg-white/[0.24] sm:inline-flex"
                      >
                        View Game
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link
                        to={detailsPath}
                        className="inline-flex h-11 flex-1 items-center justify-center rounded-lg bg-white px-7 !text-[14px] font-semibold !text-[#101014] transition hover:bg-slate-200 sm:flex-none"
                      >
                        {ctaLabel}
                      </Link>

                      {!activeGame.comingSoon && price > 0 && (
                        <button
                          type="button"
                          aria-label={`Gift ${activeGame.title}`}
                          onClick={() => setGiftModalOpen(true)}
                          className="group/tip relative inline-flex size-11 shrink-0 items-center justify-center rounded-lg bg-white/[0.14] text-white backdrop-blur-md transition hover:bg-white/[0.24]"
                        >
                          <Gift className="size-[18px]" />
                          <span className="pointer-events-none absolute bottom-full left-1/2 mb-2.5 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-[#323238] px-3 py-1.5 !text-[12px] font-medium text-white shadow-xl group-hover/tip:block">
                            Send as Gift
                          </span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={handleWishlist}
                        aria-pressed={wishlisted}
                        aria-label={
                          wishlisted ? "Remove from Wishlist" : "Add to Wishlist"
                        }
                        className="group/tip relative inline-flex size-11 shrink-0 items-center justify-center rounded-lg bg-white/[0.14] text-white backdrop-blur-md transition hover:bg-white/[0.24]"
                      >
                        {wishlisted ? (
                          <Bookmark className="size-[18px] fill-current text-white" />
                        ) : (
                          <Bookmark className="size-[18px]" strokeWidth={2} />
                        )}
                        <span className="pointer-events-none absolute bottom-full left-1/2 mb-2.5 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-[#323238] px-3 py-1.5 !text-[12px] font-medium text-white shadow-xl group-hover/tip:block">
                          {wishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
                        </span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Small screen prev / next arrows */}
            {count > 1 && (
              <div className="absolute bottom-4 right-4 z-20 hidden items-center gap-2 sm:flex md:hidden">
                <button
                  type="button"
                  aria-label="Previous game"
                  onClick={goPrevious}
                  className="flex size-9 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-md transition hover:bg-black/80"
                >
                  <ChevronLeft className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next game"
                  onClick={goNext}
                  className="flex size-9 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-md transition hover:bg-black/80"
                >
                  <ChevronRight className="size-4" />
                </button>
              </div>
            )}

            {/* Mobile progress dots */}
            {count > 1 && (
              <div className="absolute inset-x-0 bottom-4 z-20 flex items-center justify-center gap-2 md:hidden">
                {featuredGames.map((game, index) => {
                  const active = index === activeIndex;

                  return (
                    <button
                      key={game.id}
                      type="button"
                      aria-label={`Show ${game.title}`}
                      onClick={() => goToIndex(index)}
                      className="flex h-5 items-center"
                    >
                      <span
                        className={[
                          "relative block h-1 overflow-hidden rounded-full bg-white/25 transition-all duration-300",
                          active ? "w-9" : "w-2",
                        ].join(" ")}
                      >
                        {active && (
                          <span
                            key={`dot-${activeIndex}`}
                            className="gz-hero-fill absolute inset-0 bg-white"
                            style={{
                              animationDuration: `${HERO_INTERVAL}ms`,
                              animationPlayState: isPaused ? "paused" : "running",
                              animationName: autoplay ? undefined : "none",
                              transform: autoplay ? undefined : "scaleX(1)",
                            }}
                            onAnimationEnd={goNext}
                          />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* =================================================
              RIGHT RAIL (compact Epic Games Store list)
              xl+      : vertical list beside the spotlight
              md → xl  : horizontal strip under the spotlight
              phones   : dots inside the spotlight
          ================================================= */}
          {[
            {
              id: "rail-vertical",
              wrapper: "hidden flex-col justify-between gap-1.5 xl:flex",
              item: "flex min-h-0 flex-1 items-center gap-3 px-3 py-2",
              thumb: "h-[60px]",
            },
            {
              id: "rail-horizontal",
              wrapper:
                "hidden gap-2 md:grid md:grid-flow-col md:auto-cols-fr xl:hidden",
              item: "items-center gap-2.5 px-2.5 py-2",
              thumb: "h-[50px]",
            },
          ].map((layout) => (
            <aside
              key={layout.id}
              className={layout.wrapper}
              aria-label="Spotlight games"
            >
              {featuredGames.map((game, index) => {
                const active = index === activeIndex;

                return (
                  <button
                    key={game.id}
                    type="button"
                    onClick={() => goToIndex(index)}
                    aria-current={active}
                    className={[
                      "group relative flex min-w-0 overflow-hidden rounded-xl text-left transition-colors duration-300",
                      layout.item,
                      active
                        ? "bg-[#26262b]"
                        : "bg-transparent hover:bg-white/[0.06]",
                    ].join(" ")}
                  >
                    {/* Smooth left-to-right progress fill */}
                    {active && (
                      <span
                        key={`${layout.id}-${activeIndex}`}
                        className="gz-hero-fill pointer-events-none absolute inset-0 bg-white/[0.08]"
                        style={{
                          animationDuration: `${HERO_INTERVAL}ms`,
                          animationPlayState: isPaused ? "paused" : "running",
                          animationName: autoplay ? undefined : "none",
                          transform: autoplay ? undefined : "scaleX(1)",
                        }}
                        onAnimationEnd={goNext}
                      />
                    )}

                    <img
                      src={game.portraitImage || game.image}
                      alt=""
                      aria-hidden="true"
                      loading={index < 3 ? "eager" : "lazy"}
                      decoding="async"
                      className={[
                        "relative aspect-[3/4] shrink-0 rounded-md object-cover transition-transform duration-300",
                        layout.thumb,
                        active ? "scale-[1.04]" : "group-hover:scale-[1.03]",
                      ].join(" ")}
                    />

                    <span
                      className={[
                        "relative line-clamp-2 !text-[13px] font-medium leading-[1.3] transition-colors",
                        active
                          ? "text-white"
                          : "text-slate-200/80 group-hover:text-white",
                      ].join(" ")}
                    >
                      {game.title}
                    </span>
                  </button>
                );
              })}
            </aside>
          ))}
        </div>

        <GiftModal
          open={giftModalOpen}
          game={activeGame}
          onClose={() => setGiftModalOpen(false)}
          onSubmit={async (recipient) => {
            await sendGameGift({ recipient, gameId: activeGame.id });
            setGiftModalOpen(false);
          }}
        />
      </div>
    </section>
  );
}

export default HomeHero;
