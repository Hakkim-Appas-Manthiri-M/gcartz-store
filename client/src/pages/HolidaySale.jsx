import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Dices,
  Globe,
  Joystick,
  ShoppingCart,
  Sparkles,
  Swords,
  Car,
} from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";

import PageContainer from "../components/common/PageContainer";
import GameGridSkeleton from "../components/common/GameGridSkeleton";
import SlowLoadSpinner from "../components/common/SlowLoadSpinner";
import WishlistButton from "../components/common/WishlistButton";
import FaqSection from "../components/store/FaqSection";
import HorizontalCarousel from "../components/store/HorizontalCarousel";
import {
  formatPrice,
  getGamePath,
  getWideImage,
} from "../components/discover/discoverUtils";
import { useStore } from "../context/useStore";
import { getHolidaySalePage } from "../services/gameApi";

const GENRE_TILES = [
  {
    name: "Adventure",
    gradient: "from-[#1e3a8a] via-[#1d4ed8] to-[#0f172a]",
    icon: Compass,
  },
  {
    name: "Action",
    gradient: "from-[#7f1d1d] via-[#b91c1c] to-[#1f0a0a]",
    icon: Swords,
  },
  {
    name: "RPG",
    gradient: "from-[#78350f] via-[#b45309] to-[#2e1605]",
    icon: Dices,
  },
  {
    name: "Open World",
    genreParam: "Action",
    gradient: "from-[#581c87] via-[#7e22ce] to-[#1e0a3c]",
    icon: Globe,
  },
  {
    name: "Simulation",
    gradient: "from-[#14532d] via-[#15803d] to-[#071f10]",
    icon: Joystick,
  },
  {
    name: "Racing",
    gradient: "from-[#0c4a6e] via-[#0284c7] to-[#082032]",
    icon: Car,
  },
];

const HOLIDAY_FAQS = [
  {
    question: "Do the deals change throughout the event or stay fixed?",
    answer:
      "The Holiday Sale at GCARTZ features great game deals on select titles that stick around for the duration of the sale. Plus, new free weekly game giveaways roll out every Thursday, so be sure to check back regularly.",
  },
  {
    question: "When is the Holiday Sale Campaign this year?",
    answer:
      "End the year in a blaze of great games, stocking up on deals during our annual end-of-year sale campaign. This year, the campaign runs from 11:00 AM ET on December 10 to 11:00 AM ET January 7.",
  },
  {
    question: "Which games are included in the Holiday Sale Campaign?",
    answer:
      "The GCARTZ Holiday Sale features a wide range of discounted PC games — including AAA blockbusters, AA hits, and indie gems. Keep an eye out for free mystery games and exclusive GCARTZ Extras available throughout the event.",
  },
  {
    question: "Will free games still be offered during the Holiday Sale?",
    answer:
      "Yes! As part of the GCARTZ Holiday Sale, select paid games are given away for free for a limited time alongside weekly free-to-play highlights.",
  },
  {
    question: "Can I stack discounts with the Holiday Sale Campaign?",
    answer:
      "Generally, discounts cannot be combined unless otherwise noted for specific offers. The store automatically honors the higher discounted price on eligible games and editions.",
  },
];

function SalePortraitCard({ game, label, to }) {
  const { addToCart, isInCart, toggleWishlist, isWishlisted, isGameOwned } =
    useStore();

  const itemId = game.id || game._id;
  const price = Number(game.price) || 0;
  const originalPrice = Number(game.originalPrice) || 0;
  const discount = Number(game.discount) || 0;
  const hasDiscount = discount > 0 && originalPrice > price;
  const isFree = price === 0;
  const inCart = isInCart(itemId);
  const wishlisted = isWishlisted(itemId);
  const owned = isGameOwned(game._id || itemId);

  const storeItem = {
    ...game,
    id: itemId,
  };

  const handleCart = (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (inCart || owned) return;
    addToCart(storeItem);
    toast.success("Added to cart");
  };

  const handleWishlist = (event) => {
    event.preventDefault();
    event.stopPropagation();

    toggleWishlist(storeItem);
    toast.success(wishlisted ? "Removed from wishlist" : "Added to wishlist", {
      icon: wishlisted ? "♡" : "♥",
    });
  };

  return (
    <article className="group relative min-w-0">
      <div className="relative">
        <Link to={to || getGamePath(game)} className="block min-w-0">
          <div className="relative overflow-hidden rounded-xl bg-gz-card ring-1 ring-white/[0.06] transition duration-300 group-hover:ring-white/25">
            <img
              src={game.portraitImage || game.image}
              alt={game.title}
              loading="lazy"
              className={[
                "aspect-[3/4] w-full object-cover object-top",
                isFree
                  ? ""
                  : "transition-transform duration-500 group-hover:scale-[1.05]",
              ].join(" ")}
            />

            {isFree && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-white/0 transition-colors duration-300 group-hover:bg-white/[0.12]"
              />
            )}

            {/* Hover Add to Cart bar */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/60 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            <div className="absolute inset-x-2.5 bottom-2.5 translate-y-3 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 max-sm:hidden">
              {owned ? (
                <div className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-white/15 !text-[12px] font-bold text-emerald-300 backdrop-blur-md">
                  <Check className="size-3.5" strokeWidth={3} />
                  Owned
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleCart}
                  className={[
                    "flex h-9 w-full items-center justify-center gap-2 rounded-lg !text-[12px] font-bold backdrop-blur-md",
                    inCart
                      ? "cursor-default border border-white/15 bg-white/15 text-white"
                      : "gz-btn-logo",
                  ].join(" ")}
                >
                  {inCart ? (
                    <>
                      <Check className="size-3.5" strokeWidth={3} />
                      In cart
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="size-3.5" />
                      Add to cart
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </Link>

        {!owned && (
          <WishlistButton
            wishlisted={wishlisted}
            onClick={handleWishlist}
            title={game.title}
          />
        )}
      </div>

      <Link to={to || getGamePath(game)} className="block min-w-0">
        <p className="mt-3 !text-[11px] font-medium text-slate-400">
          {label || game.contentType || "Base Game"}
        </p>

        <h3 className="mt-1 line-clamp-2 min-h-[2.5rem] !text-[15px] font-bold leading-5 text-white transition-colors group-hover:text-brand-300">
          {game.title}
        </h3>

        <div className="mt-2 flex flex-wrap items-center gap-2">
          {hasDiscount && (
            <span className="gz-badge-discount inline-flex items-center justify-center rounded-md px-2 py-1 !text-[11px] font-extrabold leading-none">
              -{discount}%
            </span>
          )}
          {hasDiscount && (
            <span className="!text-[12px] text-slate-500 line-through">
              {formatPrice(originalPrice)}*
            </span>
          )}
          <span className="!text-[14px] font-semibold text-white">
            {price > 0 ? formatPrice(price) : "Free"}
          </span>
        </div>
      </Link>
    </article>
  );
}

function HolidaySaleSkeleton() {
  return (
    <PageContainer className="relative space-y-14 py-8 sm:space-y-16 sm:py-12">
      <div className="animate-pulse space-y-12">
        <div>
          <div className="h-11 w-64 rounded-lg bg-white/[0.08] sm:h-12" />
          <div className="mt-4 h-4 max-w-2xl rounded bg-white/[0.05]" />
          <div className="mt-2 h-4 max-w-md rounded bg-white/[0.04]" />
        </div>

        {/* Split featured hero carousel + peeking next card */}
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_220px]">
          <div className="h-80 rounded-2xl bg-white/[0.05]" />
          <div className="hidden h-80 rounded-2xl bg-white/[0.04] lg:block" />
        </div>
      </div>

      <GameGridSkeleton count={8} columns={4} />
      <SlowLoadSpinner />
    </PageContainer>
  );
}

function HolidaySale() {
  const { toggleWishlist, isWishlisted } = useStore();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [slide, setSlide] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        setLoading(true);
        setError("");
        const result = await getHolidaySalePage();
        if (!cancelled) setData(result);
      } catch (err) {
        if (!cancelled) setError(err.message || "Failed to load Holiday Sale.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  const featuredCount = data?.featured?.length || 0;

  // Auto-slide the Holiday Sale hero carousel every 5 seconds
  useEffect(() => {
    if (featuredCount <= 1 || carouselPaused) return undefined;

    const timer = window.setInterval(() => {
      setSlide((current) => (current + 1) % featuredCount);
    }, 5000);

    return () => window.clearInterval(timer);
  }, [featuredCount, carouselPaused]);

  if (loading) return <HolidaySaleSkeleton />;

  if (error || !data) {
    return (
      <PageContainer className="py-20 text-center">
        <p className="!text-[14px] text-slate-400">
          {error || "Unable to load Holiday Sale right now."}
        </p>
      </PageContainer>
    );
  }

  const {
    maxDiscount = 90,
    featured = [],
    games = [],
    newReleasesOnSale = [],
    bestWithFriends = [],
    bundles = [],
  } = data;

  const activeFeatured = featured[slide % Math.max(1, featured.length)];
  const nextFeatured =
    featured.length > 1 ? featured[(slide + 1) % featured.length] : null;

  const handleWishlist = (game) => {
    const id = game._id || game.id;
    const saved = isWishlisted(id);
    toggleWishlist({ ...game, id });
    toast.success(saved ? "Removed from wishlist" : "Added to wishlist", {
      icon: saved ? "♡" : "♥",
    });
  };

  return (
    <div className="min-h-screen bg-[#101014] pb-20">
      <PageContainer className="space-y-14 py-8 sm:space-y-16 sm:py-12">
        {/* =====================================================
            HEADER
        ===================================================== */}
        <header>
          <h1 className="gz-display text-4xl font-black tracking-tight text-white sm:text-5xl">
            Holiday Sale
          </h1>
          <p className="mt-4 max-w-2xl !text-[15px] leading-7 text-slate-400">
            The GCARTZ Holiday Sale is here! Save up to {maxDiscount}% on select
            PC games, plus claim free weekly games and Holiday Extras. Sale ends
            January 7, 2027 at 11am ET.
          </p>
        </header>

        {/* =====================================================
            FEATURED SPLIT CAROUSEL (AUTO-SLIDING)
        ===================================================== */}
        {activeFeatured && (
          <section
            onMouseEnter={() => setCarouselPaused(true)}
            onMouseLeave={() => setCarouselPaused(false)}
          >
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_220px]">
              {/* Main slide */}
              <div
                key={activeFeatured._id || slide}
                className="grid overflow-hidden rounded-2xl bg-gz-card ring-1 ring-white/[0.08] md:grid-cols-[minmax(0,360px)_minmax(0,1fr)]"
              >
                <div className="gz-hero-content flex flex-col justify-center p-6 sm:p-8">
                  <h2 className="gz-display text-2xl font-bold text-white sm:text-[26px]">
                    {activeFeatured.title}
                  </h2>

                  <p className="mt-3 line-clamp-3 !text-[14px] leading-6 text-slate-300">
                    {activeFeatured.description}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center gap-2">
                    {activeFeatured.discount > 0 && (
                      <span className="gz-badge-discount rounded-md px-1.5 py-0.5 !text-[12px] font-extrabold">
                        -{activeFeatured.discount}%
                      </span>
                    )}
                    {activeFeatured.originalPrice > activeFeatured.price && (
                      <span className="!text-[13px] text-slate-500 line-through">
                        {formatPrice(activeFeatured.originalPrice)}*
                      </span>
                    )}
                    <span className="!text-[15px] font-bold text-white">
                      {formatPrice(activeFeatured.price)}
                    </span>
                  </div>

                  <div className="mt-6 flex items-center gap-2.5">
                    <Link
                      to={getGamePath(activeFeatured)}
                      className="gz-btn-logo inline-flex h-10 items-center justify-center rounded-lg px-5 !text-[13px] font-extrabold"
                    >
                      Learn More
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleWishlist(activeFeatured)}
                      aria-label={
                        isWishlisted(activeFeatured._id)
                          ? "Remove from wishlist"
                          : "Add to wishlist"
                      }
                      aria-pressed={isWishlisted(activeFeatured._id)}
                      className="flex size-10 items-center justify-center rounded-lg bg-white/[0.1] text-white transition hover:bg-white/[0.18]"
                    >
                      {isWishlisted(activeFeatured._id) ? (
                        <Check className="size-4 text-[#26bbff]" strokeWidth={3} />
                      ) : (
                        <Bookmark className="size-4" />
                      )}
                    </button>
                  </div>
                </div>

                <Link
                  to={getGamePath(activeFeatured)}
                  className="group block overflow-hidden bg-black"
                >
                  <img
                    src={getWideImage(activeFeatured)}
                    alt={activeFeatured.title}
                    className="h-full min-h-[240px] w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                </Link>
              </div>

              {/* Peeking next slide preview (desktop) */}
              {nextFeatured && (
                <button
                  type="button"
                  onClick={() => setSlide((current) => (current + 1) % featured.length)}
                  className="group relative hidden overflow-hidden rounded-2xl bg-black ring-1 ring-white/[0.08] lg:block"
                  aria-label={`Next: ${nextFeatured.title}`}
                >
                  <img
                    src={getWideImage(nextFeatured)}
                    alt=""
                    aria-hidden="true"
                    className="h-full w-full object-cover opacity-75 transition duration-500 group-hover:scale-105 group-hover:opacity-95"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#101014]/20 to-[#101014]/70" />
                </button>
              )}
            </div>

            {featured.length > 1 && (
              <div className="mt-5 flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() =>
                    setSlide(
                      (current) => (current - 1 + featured.length) % featured.length
                    )
                  }
                  aria-label="Previous featured sale"
                  className="flex size-8 items-center justify-center rounded-full bg-white/[0.08] text-slate-200 transition hover:bg-white/[0.16]"
                >
                  <ChevronLeft className="size-4" />
                </button>

                <div className="flex items-center gap-2">
                  {featured.map((item, index) => (
                    <button
                      key={item._id}
                      type="button"
                      onClick={() => setSlide(index)}
                      aria-label={`Show slide ${index + 1}`}
                      className={[
                        "size-2 rounded-full transition",
                        index === slide % featured.length
                          ? "scale-125 bg-white"
                          : "bg-white/25 hover:bg-white/50",
                      ].join(" ")}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setSlide((current) => (current + 1) % featured.length)
                  }
                  aria-label="Next featured sale"
                  className="flex size-8 items-center justify-center rounded-full bg-white/[0.08] text-slate-200 transition hover:bg-white/[0.16]"
                >
                  <ChevronRight className="size-4" />
                </button>
              </div>
            )}
          </section>
        )}

        {/* =====================================================
            FEATURED 4-COLUMN SALE GRID
        ===================================================== */}
        <section className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
          {games.map((game) => (
            <SalePortraitCard key={game._id} game={game} />
          ))}
        </section>

        {/* =====================================================
            NEW RELEASES ON SALE CAROUSEL
        ===================================================== */}
        {newReleasesOnSale.length > 0 && (
          <HorizontalCarousel title="New Releases on Sale">
            {newReleasesOnSale.map((game) => (
              <div
                key={game._id}
                className="w-[46vw] max-w-[240px] shrink-0 snap-start sm:w-[210px] md:w-[calc((100%-64px)/5)] md:max-w-none"
              >
                <SalePortraitCard game={game} />
              </div>
            ))}
          </HorizontalCarousel>
        )}

        {/* =====================================================
            BROWSE BY GENRE (SINGLE-ROW SLIDER ON MOBILE, 3x2 GRID ON SM+)
        ===================================================== */}
        <section>
          <h2 className="gz-display mb-5 text-xl font-bold tracking-tight text-white sm:mb-6 sm:text-2xl">
            Browse by Genre
          </h2>

          <div
            className="
              -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-2
              [scrollbar-width:none] [&::-webkit-scrollbar]:hidden
              sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0
              lg:grid-cols-3
            "
          >
            {GENRE_TILES.map(({ name, genreParam, gradient, icon: Icon }) => (
              <Link
                key={name}
                to={`/categories?genre=${encodeURIComponent(genreParam || name)}`}
                className={`group relative flex h-32 w-[68vw] max-w-[260px] shrink-0 snap-start items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br ${gradient} ring-1 ring-white/[0.08] transition duration-300 hover:scale-[1.015] hover:ring-white/25 sm:h-44 sm:w-auto sm:max-w-none sm:shrink`}
              >
                <Icon
                  className="pointer-events-none absolute size-24 text-white/[0.12] transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6 sm:size-36"
                  strokeWidth={1.2}
                />
                <span className="gz-display relative text-xl font-black tracking-tight text-white drop-shadow-lg sm:text-3xl">
                  {name}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* =====================================================
            BEST PLAYED WITH FRIENDS
        ===================================================== */}
        {bestWithFriends.length > 0 && (
          <HorizontalCarousel title="Best Played with Friends">
            {bestWithFriends.map((game) => (
              <div
                key={game._id}
                className="w-[46vw] max-w-[240px] shrink-0 snap-start sm:w-[210px] md:w-[calc((100%-64px)/5)] md:max-w-none"
              >
                <SalePortraitCard game={game} />
              </div>
            ))}
          </HorizontalCarousel>
        )}

        {/* =====================================================
            COMPLETE YOUR COLLECTION FOR LESS (EDITIONS)
        ===================================================== */}
        {bundles.length > 0 && (
          <HorizontalCarousel title="Complete Your Collection for Less">
            {bundles.map((game) => {
              const edition = game.bundleEdition;
              const target = edition
                ? `/games/${game.slug}/editions/${edition.slug}`
                : getGamePath(game);

              return (
                <div
                  key={game._id}
                  className="w-[46vw] max-w-[240px] shrink-0 snap-start sm:w-[210px] md:w-[calc((100%-64px)/5)] md:max-w-none"
                >
                  <SalePortraitCard
                    game={{
                      ...game,
                      title: edition?.name || game.title,
                      price: edition?.price ?? game.price,
                      originalPrice: edition?.originalPrice ?? game.originalPrice,
                      discount: edition?.discount ?? game.discount,
                    }}
                    label="Edition"
                    to={target}
                  />
                </div>
              );
            })}
          </HorizontalCarousel>
        )}

        {/* =====================================================
            TWO SIDE-BY-SIDE PROMO CARDS
        ===================================================== */}
        <section className="grid gap-8 md:grid-cols-2">
          <div className="flex flex-col">
            <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#0b0d38] via-[#2b1478] to-[#1e3a8a] p-6 text-center ring-1 ring-white/[0.08]">
              <Sparkles className="pointer-events-none absolute right-8 top-6 size-12 text-amber-300/60" />
              <p className="gz-display text-4xl font-black uppercase leading-[0.9] text-white sm:text-5xl">
                <span className="bg-gradient-to-b from-amber-200 to-orange-500 bg-clip-text text-transparent">
                  Buyer&apos;s
                </span>
                <br />
                <span className="bg-gradient-to-b from-amber-200 to-orange-500 bg-clip-text text-transparent">
                  Guide
                </span>
              </p>
            </div>

            <h3 className="gz-display mt-5 text-xl font-bold text-white">
              Best Holiday Sale Deals Guide
            </h3>
            <p className="mt-2 !text-[14px] text-slate-400">
              Discover Holiday Sale picks: games worth playing and deals worth grabbing.
            </p>
            <div className="mt-auto pt-4">
              <Link
                to="/deals"
                className="inline-flex h-10 items-center justify-center rounded-lg bg-white/[0.12] px-5 !text-[13px] font-bold !text-white transition hover:bg-white/[0.2]"
              >
                Read More
              </Link>
            </div>
          </div>

          <div className="flex flex-col">
            <div className="relative flex aspect-video flex-col items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#170f49] via-[#4c1d95] to-[#1d4ed8] p-6 text-center ring-1 ring-white/[0.08]">
              <p className="gz-display text-4xl font-black uppercase leading-[0.9] text-white sm:text-5xl">
                <span className="bg-gradient-to-b from-amber-200 to-orange-500 bg-clip-text text-transparent">
                  Holiday
                </span>
                <br />
                <span className="bg-gradient-to-b from-amber-200 to-orange-500 bg-clip-text text-transparent">
                  Sale
                </span>
              </p>
              <span className="mt-3 rounded-full bg-black/40 px-4 py-1 !text-[12px] font-bold text-indigo-100">
                Dec 10 – Jan 7
              </span>
            </div>

            <h3 className="gz-display mt-5 text-xl font-bold text-white">
              Full Holiday Sale Catalog
            </h3>
            <p className="mt-2 !text-[14px] text-slate-400">
              Browse the full Holiday Sale discount catalog and grow your library with must-play games.
            </p>
            <div className="mt-auto pt-4">
              <Link
                to="/deals"
                className="inline-flex h-10 items-center justify-center rounded-lg bg-white/[0.12] px-5 !text-[13px] font-bold !text-white transition hover:bg-white/[0.2]"
              >
                Browse
              </Link>
            </div>
          </div>
        </section>

        {/* =====================================================
            HOLIDAY SALE FAQS
        ===================================================== */}
        <FaqSection title="Holiday Sale FAQs" items={HOLIDAY_FAQS} />

        <div className="border-t border-white/[0.08] pt-6">
          <p className="!text-[12px] text-slate-500">
            * The lowest price offered on GCARTZ in the last 30 days before discount
          </p>
        </div>
      </PageContainer>
    </div>
  );
}

export default HolidaySale;
