import {
  ArrowLeft,
  Check,
  Gift,
  Heart,
  Monitor,
  Plus,
  ShoppingCart,
  Star,
} from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate, useParams } from "react-router-dom";

import GiftModal from "../components/common/GiftModal";
import PageContainer from "../components/common/PageContainer";
import SlowLoadSpinner from "../components/common/SlowLoadSpinner";
import AgeRatingCard from "../components/store/AgeRatingCard";
import FollowUsBar from "../components/store/FollowUsBar";
import ShareReportRow from "../components/store/ShareReportRow";
import { formatPrice, getGamePath, getWideImage } from "../components/discover/discoverUtils";
import { useStore } from "../context/useStore";
import { getEditionDetails } from "../services/gameApi";
import { sendGameGift } from "../services/giftApi";

const REQUIREMENT_ROWS = [
  { key: "os", label: "OS version" },
  { key: "processor", label: "CPU" },
  { key: "memory", label: "Memory" },
  { key: "graphics", label: "GPU" },
  { key: "storage", label: "Storage" },
  { key: "directX", label: "DirectX" },
];

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
  });
}

function EditionDetails() {
  const { gameId, editionSlug } = useParams();
  const navigate = useNavigate();
  const { addToCart, isInCart, toggleWishlist, isWishlisted } = useStore();

  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [giftModalOpen, setGiftModalOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await getEditionDetails(gameId, editionSlug);
        if (!cancelled) setPayload(data);
      } catch (err) {
        if (!cancelled) setError(err.message || "Edition not found.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [gameId, editionSlug]);

  if (loading) {
    return (
      <PageContainer className="relative py-6 sm:py-10">
        <div className="animate-pulse">
          <div className="h-3.5 w-36 rounded bg-white/[0.06]" />
          <div className="mt-4 h-11 w-2/3 rounded-lg bg-white/[0.08] sm:h-12" />
          <div className="mt-3 h-4 w-56 rounded bg-white/[0.05]" />
          <div className="mt-5 flex gap-6 border-b border-white/[0.08] pb-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-4 w-24 rounded bg-white/[0.05]" />
            ))}
          </div>
          <div className="mt-8 grid gap-x-10 gap-y-10 xl:grid-cols-[minmax(0,1fr)_350px]">
            <div className="space-y-8">
              <div className="aspect-video rounded-2xl bg-white/[0.05]" />
              <div className="h-36 rounded-xl bg-white/[0.04]" />
            </div>
            <div className="space-y-4">
              <div className="mx-auto h-24 w-48 rounded-xl bg-white/[0.05]" />
              <div className="h-16 rounded-xl bg-white/[0.04]" />
              <div className="h-12 rounded-lg bg-white/[0.07]" />
              <div className="h-48 rounded-xl bg-white/[0.04]" />
            </div>
          </div>
        </div>
        <SlowLoadSpinner />
      </PageContainer>
    );
  }

  if (error || !payload?.game || !payload?.edition) {
    return (
      <PageContainer className="py-20 text-center">
        <h1 className="gz-display text-3xl font-black text-white">
          Edition Not Found
        </h1>
        <p className="mt-3 !text-[14px] text-slate-400">
          {error || "This edition could not be found."}
        </p>
        <Link
          to="/games"
          className="mt-6 inline-flex h-11 items-center gap-2 rounded-lg bg-white px-6 !text-[13px] font-bold !text-black"
        >
          <ArrowLeft className="size-4" />
          Back to Store
        </Link>
      </PageContainer>
    );
  }

  const { game, edition, otherEditions = [] } = payload;
  const price = Number(edition.price) || 0;
  const originalPrice = Number(edition.originalPrice) || 0;
  const discount = Number(edition.discount) || 0;
  const hasDiscount = discount > 0 && originalPrice > price;
  const heroImage = edition.image || getWideImage(game);

  const itemId = edition.isBaseGame
    ? game._id
    : `${game._id}:edition:${edition.slug}`;

  const inCart = isInCart(itemId);
  const wishlisted = isWishlisted(itemId);

  const cartItem = {
    id: itemId,
    _id: game._id,
    slug: game.slug,
    title: edition.name,
    genre: game.genre,
    price,
    originalPrice,
    discount,
    image: heroImage,
    portraitImage: game.portraitImage || game.image,
    contentType: edition.type || "Edition",
  };

  const handleBuyNow = () => {
    if (!inCart) addToCart(cartItem);
    navigate("/cart");
  };

  const handleAddToCart = () => {
    if (inCart) return;
    addToCart(cartItem);
    toast.success("Added to cart");
  };

  const handleWishlist = () => {
    toggleWishlist(cartItem);
    toast.success(wishlisted ? "Removed from wishlist" : "Added to wishlist", {
      icon: wishlisted ? "♡" : "♥",
    });
  };

  const minimum = game.systemRequirements?.minimum;
  const recommended = game.systemRequirements?.recommended;
  const hasMinimum = Boolean(minimum && Object.values(minimum).some(Boolean));

  return (
    <div className="min-h-screen bg-[#101014] pb-20">
      <PageContainer className="py-6 sm:py-10">
        <Link
          to={getGamePath(game)}
          className="inline-flex items-center gap-2 !text-[13px] font-semibold text-slate-400 transition hover:text-white"
        >
          <ArrowLeft className="size-4" />
          Back to {game.title}
        </Link>

        {/* Title & rating */}
        <header className="mt-4">
          <h1 className="gz-display text-3xl font-black tracking-tight text-white sm:text-5xl">
            {edition.name}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-4 !text-[14px] text-slate-200">
            {game.rating > 0 && (
              <span className="inline-flex items-center gap-1.5 font-bold">
                <Star className="size-4 fill-amber-400 text-amber-400" />
                {game.rating}
              </span>
            )}
            <span className="text-slate-400">Impact the Story</span>
            <span className="text-slate-400">Great for Players</span>
          </div>

          <nav className="mt-5 flex flex-wrap gap-6 border-b border-white/[0.08] pb-3 !text-[14px] font-medium">
            <a
              href="#overview"
              className="border-b-2 border-[#26bbff] pb-3 -mb-[13px] text-white"
            >
              Overview
            </a>
            <a
              href="#editions"
              className="text-slate-400 transition hover:text-white"
            >
              Compare Editions
            </a>
            <a
              href="#requirements"
              className="text-slate-400 transition hover:text-white"
            >
              System Requirements
            </a>
          </nav>
        </header>

        <div className="mt-8 grid gap-x-10 gap-y-10 xl:grid-cols-[minmax(0,1fr)_350px]">
          {/* Left column */}
          <div id="overview" className="min-w-0 space-y-12 scroll-mt-24">
            <div className="overflow-hidden rounded-2xl bg-black ring-1 ring-white/[0.08] shadow-2xl">
              <img
                src={heroImage}
                alt={edition.name}
                className="aspect-video w-full object-cover"
              />
            </div>

            <div>
              <p className="max-w-3xl !text-[16px] leading-7 text-slate-200">
                {edition.description}
              </p>

              {/* Genres & Features */}
              <div className="mt-6 grid gap-6 sm:grid-cols-2">
                <div>
                  <p className="mb-2 !text-[12px] font-semibold text-slate-400">
                    Genres
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-md bg-white/[0.08] px-3 py-1.5 !text-[12px] font-semibold text-slate-100">
                      {game.genre}
                    </span>
                  </div>
                </div>

                {game.features?.length > 0 && (
                  <div>
                    <p className="mb-2 !text-[12px] font-semibold text-slate-400">
                      Features
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {game.features.slice(0, 4).map((feature) => (
                        <span
                          key={feature}
                          className="rounded-md bg-white/[0.08] px-3 py-1.5 !text-[12px] font-semibold text-slate-100"
                        >
                          {feature}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Included */}
            {edition.highlights?.length > 0 && (
              <section>
                <h2 className="gz-display mb-4 text-xl font-bold text-white">
                  What&apos;s Included in {edition.name}
                </h2>
                <ul className="space-y-2.5 rounded-xl bg-gz-card p-6 ring-1 ring-white/[0.06]">
                  {edition.highlights.map((line) => (
                    <li
                      key={line}
                      className="flex items-start gap-3 !text-[14px] leading-6 text-slate-200"
                    >
                      <Check
                        className="mt-1 size-4 shrink-0 text-[#26bbff]"
                        strokeWidth={3}
                      />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Other Editions */}
            {otherEditions.length > 0 && (
              <section id="editions" className="scroll-mt-24">
                <h2 className="gz-display mb-5 text-xl font-bold text-white sm:text-2xl">
                  Other {game.title} Editions
                </h2>

                <div className="space-y-4">
                  {otherEditions.map((other) => {
                    const otherHasDiscount =
                      other.discount > 0 && other.originalPrice > other.price;

                    return (
                      <article
                        key={other.slug}
                        className="overflow-hidden rounded-2xl bg-gz-card ring-1 ring-white/[0.08] transition hover:ring-white/25"
                      >
                        <div className="grid gap-5 p-5 sm:grid-cols-[240px_minmax(0,1fr)] sm:p-6">
                          <Link
                            to={`/games/${game.slug}/editions/${other.slug}`}
                            className="overflow-hidden rounded-xl bg-black"
                          >
                            <img
                              src={other.image || getWideImage(game)}
                              alt={other.name}
                              className="aspect-video h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                            />
                          </Link>

                          <div className="flex min-w-0 flex-col">
                            <p className="!text-[12px] font-medium text-slate-400">
                              {other.type || "Edition"}
                            </p>
                            <Link
                              to={`/games/${game.slug}/editions/${other.slug}`}
                              className="gz-display mt-1 text-lg font-bold text-white hover:text-brand-300"
                            >
                              {other.name}
                            </Link>
                            <p className="mt-2 line-clamp-2 !text-[13px] leading-5 text-slate-400">
                              {other.description}
                            </p>

                            <div className="mt-4 flex flex-wrap items-center gap-2">
                              {otherHasDiscount && (
                                <span className="gz-badge-discount rounded-md px-1.5 py-0.5 !text-[11px] font-extrabold">
                                  -{other.discount}%
                                </span>
                              )}
                              {otherHasDiscount && (
                                <span className="!text-[12px] text-slate-500 line-through">
                                  {formatPrice(other.originalPrice)}
                                </span>
                              )}
                              <span className="!text-[15px] font-bold text-white">
                                {Number(other.price) > 0
                                  ? formatPrice(other.price)
                                  : "Free"}
                              </span>
                            </div>

                            <div className="mt-4 flex flex-wrap gap-2">
                              <Link
                                to={`/games/${game.slug}/editions/${other.slug}`}
                                className="inline-flex h-10 flex-1 items-center justify-center rounded-lg bg-[#26bbff] px-5 !text-[13px] font-extrabold !text-black transition hover:bg-[#4dcaff] sm:flex-none"
                              >
                                View Edition
                              </Link>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            )}

            <FollowUsBar />

            {/* System Requirements */}
            <section id="requirements" className="scroll-mt-24">
              <h2 className="gz-display mb-5 text-xl font-bold text-white">
                {game.title} System Requirements
              </h2>

              <div className="rounded-2xl bg-gz-card p-6 ring-1 ring-white/[0.06] sm:p-8">
                <div className="mb-6 flex gap-6 border-b border-white/[0.08] pb-3 !text-[13px] font-semibold">
                  <span className="border-b-2 border-[#26bbff] pb-3 -mb-[13px] text-white">
                    Windows
                  </span>
                </div>

                {!hasMinimum ? (
                  <p className="!text-[14px] text-slate-400">
                    System requirements haven&apos;t been published yet.
                  </p>
                ) : (
                  <div className="grid gap-8 md:grid-cols-2">
                    <div>
                      <h3 className="mb-4 !text-[13px] font-bold text-slate-200">
                        Minimum
                      </h3>
                      <dl className="space-y-4">
                        {REQUIREMENT_ROWS.filter((row) => minimum?.[row.key]).map(
                          (row) => (
                            <div key={row.key}>
                              <dt className="!text-[12px] text-slate-500">
                                {row.label}
                              </dt>
                              <dd className="mt-0.5 !text-[13px] text-slate-100">
                                {minimum[row.key]}
                              </dd>
                            </div>
                          )
                        )}
                      </dl>
                    </div>

                    {recommended && Object.values(recommended).some(Boolean) && (
                      <div>
                        <h3 className="mb-4 !text-[13px] font-bold text-slate-200">
                          Recommended
                        </h3>
                        <dl className="space-y-4">
                          {REQUIREMENT_ROWS.filter(
                            (row) => recommended?.[row.key]
                          ).map((row) => (
                            <div key={row.key}>
                              <dt className="!text-[12px] text-slate-500">
                                {row.label}
                              </dt>
                              <dd className="mt-0.5 !text-[13px] text-slate-100">
                                {recommended[row.key]}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Right sticky purchase sidebar */}
          <aside className="min-w-0">
            <div className="space-y-4 xl:sticky xl:top-[88px]">
              {game.logoImage ? (
                <div className="flex min-h-[104px] items-center justify-center py-2">
                  <div
                    className={
                      ["forza-horizon-5", "fortnite", "genshin-impact", "valorant"].includes(game.slug)
                        ? "flex w-full items-center justify-center rounded-2xl bg-gradient-to-br from-[#d8dce3] via-[#c7cdd6] to-[#adb5c2] px-6 py-4 shadow-lg ring-1 ring-white/30"
                        : "flex items-center justify-center"
                    }
                  >
                    <img
                      src={game.logoImage}
                      alt={edition.name}
                      className="max-h-28 w-auto max-w-[260px] object-contain object-center drop-shadow-[0_8px_20px_rgba(0,0,0,0.45)]"
                    />
                  </div>
                </div>
              ) : (
                <p className="gz-display border-l-4 border-[#26bbff] pl-4 text-2xl font-black uppercase leading-tight text-white">
                  {edition.name}
                </p>
              )}

              <AgeRatingCard rating={game.ageRating} />

              <div>
                <span className="inline-flex rounded-md bg-white/[0.1] px-2.5 py-1 !text-[12px] font-semibold text-slate-200">
                  {edition.type || "Edition"}
                </span>
              </div>

              {/* Price */}
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  {hasDiscount && (
                    <span className="gz-badge-discount rounded-md px-2 py-0.5 !text-[12px] font-extrabold">
                      -{discount}%
                    </span>
                  )}
                  {hasDiscount && (
                    <span className="!text-[14px] text-slate-500 line-through">
                      {formatPrice(originalPrice)}*
                    </span>
                  )}
                  <span className="gz-display text-2xl font-bold text-white">
                    {price > 0 ? formatPrice(price) : "Free"}
                  </span>
                </div>
                {hasDiscount && (
                  <p className="mt-1.5 !text-[12px] text-slate-400">
                    Sale ends Jan 7, 2027 at 9:30 PM
                  </p>
                )}
              </div>

              {/* Actions */}
              <div className="space-y-2.5">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleBuyNow}
                    className="gz-btn-logo flex h-12 flex-1 items-center justify-center rounded-lg !text-[14px] font-extrabold"
                  >
                    {price > 0 ? "Buy Now" : "Get"}
                  </button>

                  <button
                    type="button"
                    onClick={handleAddToCart}
                    disabled={inCart}
                    aria-label={inCart ? "In Cart" : "Add to Cart"}
                    className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-white/[0.1] text-white transition hover:bg-white/[0.18] disabled:opacity-70"
                  >
                    {inCart ? (
                      <Check className="size-4 text-[#26bbff]" strokeWidth={3} />
                    ) : (
                      <ShoppingCart className="size-4" />
                    )}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setGiftModalOpen(true)}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-white/[0.1] !text-[14px] font-semibold text-white transition hover:bg-white/[0.16]"
                >
                  <Gift className="size-4" />
                  Gift
                </button>

                <button
                  type="button"
                  onClick={handleWishlist}
                  aria-pressed={wishlisted}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-white/[0.1] !text-[14px] font-semibold text-white transition hover:bg-white/[0.16]"
                >
                  {wishlisted ? (
                    <>
                      <Heart className="size-4 fill-[#26bbff] text-[#26bbff]" />
                      In Wishlist
                    </>
                  ) : (
                    <>
                      <Plus className="size-4" strokeWidth={2.5} />
                      Wishlist
                    </>
                  )}
                </button>
              </div>

              {/* Metadata */}
              <dl className="divide-y divide-white/[0.08] rounded-xl bg-gz-card px-4 ring-1 ring-white/[0.06] !text-[13px]">
                <div className="flex items-center justify-between py-3">
                  <dt className="text-slate-400">GCARTZ Rewards</dt>
                  <dd className="font-semibold text-white">Earn 5% back</dd>
                </div>
                <div className="flex items-center justify-between py-3">
                  <dt className="text-slate-400">Refund Type</dt>
                  <dd className="font-semibold text-white">Self-Refundable</dd>
                </div>
                {game.developer && (
                  <div className="flex items-center justify-between py-3">
                    <dt className="text-slate-400">Developer</dt>
                    <dd className="font-semibold text-white">
                      {game.developer}
                    </dd>
                  </div>
                )}
                {game.publisher && (
                  <div className="flex items-center justify-between py-3">
                    <dt className="text-slate-400">Publisher</dt>
                    <dd className="font-semibold text-white">
                      {game.publisher}
                    </dd>
                  </div>
                )}
                {game.releaseDate && (
                  <div className="flex items-center justify-between py-3">
                    <dt className="text-slate-400">Release Date</dt>
                    <dd className="font-semibold text-white">
                      {formatDate(game.releaseDate)}
                    </dd>
                  </div>
                )}
                <div className="flex items-center justify-between py-3">
                  <dt className="text-slate-400">Platform</dt>
                  <dd className="inline-flex items-center gap-1.5 font-semibold text-white">
                    <Monitor className="size-3.5" />
                    {(game.platforms || ["PC"]).join(" · ")}
                  </dd>
                </div>
              </dl>

              <Link
                to={getGamePath(game)}
                className="flex h-10 w-full items-center justify-center rounded-lg border border-white/15 !text-[13px] font-semibold text-slate-200 transition hover:border-white/35 hover:text-white"
              >
                View Base Game Page
              </Link>

              <ShareReportRow label={edition.name} />
            </div>
          </aside>
        </div>

        <GiftModal
          open={giftModalOpen}
          game={game}
          onClose={() => setGiftModalOpen(false)}
          onSubmit={async (recipient) => {
            await sendGameGift({ recipient, gameId: game._id });
            setGiftModalOpen(false);
          }}
        />
      </PageContainer>
    </div>
  );
}

export default EditionDetails;
