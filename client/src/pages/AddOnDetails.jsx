import {
  ArrowLeft,
  Check,
  Gift,
  Heart,
  Monitor,
  Package,
  Plus,
  ShoppingCart,
} from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate, useParams } from "react-router-dom";

import GiftModal from "../components/common/GiftModal";
import PageContainer from "../components/common/PageContainer";
import SlowLoadSpinner from "../components/common/SlowLoadSpinner";
import AgeRatingCard from "../components/store/AgeRatingCard";
import FaqSection from "../components/store/FaqSection";
import FollowUsBar from "../components/store/FollowUsBar";
import ShareReportRow from "../components/store/ShareReportRow";
import { formatPrice, getGamePath, getWideImage } from "../components/discover/discoverUtils";
import { useStore } from "../context/useStore";
import { getAddOnDetails } from "../services/gameApi";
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

function AddOnDetails() {
  const { gameId, addOnSlug } = useParams();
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
        const data = await getAddOnDetails(gameId, addOnSlug);
        if (!cancelled) setPayload(data);
      } catch (err) {
        if (!cancelled) setError(err.message || "Add-on not found.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [gameId, addOnSlug]);

  if (loading) {
    return (
      <PageContainer className="relative py-6 sm:py-10">
        <div className="animate-pulse">
          <div className="h-3.5 w-36 rounded bg-white/[0.06]" />
          <div className="mt-4 h-11 w-2/3 rounded-lg bg-white/[0.08] sm:h-12" />
          <div className="mt-5 flex gap-6 border-b border-white/[0.08] pb-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-4 w-20 rounded bg-white/[0.05]" />
            ))}
          </div>
          <div className="mt-8 grid gap-x-10 gap-y-10 xl:grid-cols-[minmax(0,1fr)_350px]">
            <div className="space-y-8">
              <div className="aspect-video rounded-2xl bg-white/[0.05]" />
              <div className="h-24 rounded-xl bg-white/[0.04]" />
            </div>
            <div className="space-y-4">
              <div className="aspect-video rounded-xl bg-white/[0.05]" />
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

  if (error || !payload?.game || !payload?.addOn) {
    return (
      <PageContainer className="py-20 text-center">
        <h1 className="gz-display text-3xl font-black text-white">
          Add-On Not Found
        </h1>
        <p className="mt-3 !text-[14px] text-slate-400">
          {error || "This DLC or extra could not be found."}
        </p>
        <Link
          to="/extras"
          className="mt-6 inline-flex h-11 items-center gap-2 rounded-lg bg-white px-6 !text-[13px] font-bold !text-black"
        >
          <ArrowLeft className="size-4" />
          Browse Extras
        </Link>
      </PageContainer>
    );
  }

  const { game, addOn, relatedAddOns = [] } = payload;
  const price = Number(addOn.price) || 0;
  const originalPrice = Number(addOn.originalPrice) || 0;
  const discount = Number(addOn.discount) || 0;
  const hasDiscount = discount > 0 && originalPrice > price;
  const heroImage = addOn.image || getWideImage(game);

  const itemId = `${game._id}:addon:${addOn.slug}`;
  const inCart = isInCart(itemId);
  const wishlisted = isWishlisted(itemId);

  const cartItem = {
    id: itemId,
    _id: game._id,
    slug: game.slug,
    title: `${addOn.name} (${game.title})`,
    genre: game.genre,
    price,
    originalPrice,
    discount,
    image: heroImage,
    portraitImage: game.portraitImage || game.image,
    contentType: addOn.type || "Add-On",
  };

  const handleBuyNow = () => {
    if (!inCart) addToCart(cartItem);
    if (price === 0) {
      toast.success(`${addOn.name} claimed and added to your cart!`);
    }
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

  const dlcFaqs = [
    {
      question: `Do I need ${game.title} to use ${addOn.name}?`,
      answer: `Yes. ${addOn.name} is an add-on for ${game.title}. You must own the base game on GCARTZ to access and redeem this content.`,
    },
    {
      question: "Is this add-on refundable?",
      answer:
        price === 0
          ? "Free promotional extras are permanently added to your library once claimed."
          : "Consumable packs, currency bundles, and cosmetic add-ons are typically non-refundable once redeemed in-game.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#101014] pb-20">
      <PageContainer className="py-6 sm:py-10">
        {/* Back link */}
        <Link
          to={getGamePath(game)}
          className="inline-flex items-center gap-2 !text-[13px] font-semibold text-slate-400 transition hover:text-white"
        >
          <ArrowLeft className="size-4" />
          Back to {game.title}
        </Link>

        {/* Title */}
        <header className="mt-4">
          <h1 className="gz-display text-3xl font-black tracking-tight text-white sm:text-5xl">
            {addOn.name}
          </h1>

          {/* Sub-navigation tabs */}
          <nav className="mt-5 flex flex-wrap gap-6 border-b border-white/[0.08] pb-3 !text-[14px] font-medium">
            <a
              href="#overview"
              className="border-b-2 border-[#26bbff] pb-3 -mb-[13px] text-white"
            >
              Overview
            </a>
            <a
              href="#included"
              className="text-slate-400 transition hover:text-white"
            >
              Included
            </a>
            <a
              href="#requirements"
              className="text-slate-400 transition hover:text-white"
            >
              System Requirements
            </a>
            <a
              href="#faq"
              className="text-slate-400 transition hover:text-white"
            >
              FAQ
            </a>
          </nav>
        </header>

        {/* Main layout */}
        <div className="mt-8 grid gap-x-10 gap-y-10 xl:grid-cols-[minmax(0,1fr)_350px]">
          {/* Left column */}
          <div id="overview" className="min-w-0 space-y-12 scroll-mt-24">
            {/* Hero image */}
            <div className="overflow-hidden rounded-2xl bg-black ring-1 ring-white/[0.08] shadow-2xl">
              <img
                src={heroImage}
                alt={addOn.name}
                className="aspect-video w-full object-cover"
              />
            </div>

            {/* Intro description */}
            <p className="max-w-3xl !text-[16px] leading-7 text-slate-200">
              {addOn.description ||
                `Enhance ${game.title} with ${addOn.name}.`}
            </p>

            {/* Blue-left-bordered Parent Game Callout Card */}
            <div className="flex flex-col gap-4 rounded-xl border-l-4 border-[#26bbff] bg-gz-card p-5 ring-1 ring-white/[0.06] sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="min-w-0">
                <h2 className="!text-[16px] font-bold text-white">
                  {game.title}
                </h2>
                <p className="mt-1 line-clamp-2 !text-[14px] text-slate-400">
                  Stay up to date with everything happening in {game.title},
                  including updates, events, and add-ons.
                </p>
              </div>

              <Link
                to={getGamePath(game)}
                className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg bg-white/[0.1] px-5 !text-[13px] font-bold !text-white transition hover:bg-white/[0.18]"
              >
                Discover Now
              </Link>
            </div>

            {/* What's included */}
            <section id="included" className="scroll-mt-24">
              <h2 className="gz-display mb-4 text-xl font-bold text-white">
                What&apos;s Included
              </h2>
              <p className="mb-4 !text-[15px] leading-7 text-slate-300">
                {addOn.description || `${addOn.name} includes:`}
              </p>

              <ul className="space-y-2.5 rounded-xl bg-gz-card p-6 ring-1 ring-white/[0.06]">
                {(addOn.highlights || []).map((line) => (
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

            {/* Related Add-Ons */}
            {relatedAddOns.length > 0 && (
              <section>
                <h2 className="gz-display mb-5 text-xl font-bold text-white">
                  More Add-Ons for {game.title}
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {relatedAddOns.map((item) => (
                    <Link
                      key={item.slug}
                      to={`/games/${game.slug}/add-ons/${item.slug}`}
                      className="group flex items-center gap-4 rounded-xl bg-gz-card p-4 ring-1 ring-white/[0.06] transition hover:bg-gz-card-hover hover:ring-white/20"
                    >
                      <span className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500/25 to-brand-900/40 text-brand-300 ring-1 ring-white/[0.08]">
                        <Package className="size-7" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="!text-[11px] font-medium text-slate-400">
                          {item.type || "Add-On"}
                        </p>
                        <h3 className="truncate !text-[14px] font-bold text-white group-hover:text-brand-300">
                          {item.name}
                        </h3>
                        <p className="mt-1 !text-[13px] font-semibold text-slate-200">
                          {Number(item.price) > 0
                            ? formatPrice(item.price)
                            : "Free"}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            <FollowUsBar />

            {/* System Requirements */}
            <section id="requirements" className="scroll-mt-24">
              <h2 className="gz-display mb-5 text-xl font-bold text-white">
                {addOn.name} System Requirements
              </h2>

              <div className="rounded-2xl bg-gz-card p-6 ring-1 ring-white/[0.06] sm:p-8">
                <div className="mb-6 flex gap-6 border-b border-white/[0.08] pb-3 !text-[13px] font-semibold">
                  <span className="border-b-2 border-[#26bbff] pb-3 -mb-[13px] text-white">
                    Windows
                  </span>
                </div>

                {!hasMinimum ? (
                  <p className="!text-[14px] text-slate-400">
                    Uses the same system requirements as {game.title}.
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

            <div id="faq" className="scroll-mt-24">
              <FaqSection title="Add-On FAQ" items={dlcFaqs} />
            </div>
          </div>

          {/* Right sticky purchase sidebar */}
          <aside className="min-w-0">
            <div className="space-y-4 xl:sticky xl:top-[88px]">
              <div className="overflow-hidden rounded-xl bg-black ring-1 ring-white/[0.08]">
                <img
                  src={heroImage}
                  alt={addOn.name}
                  className="aspect-video w-full object-cover"
                />
              </div>

              <AgeRatingCard rating={game.ageRating} />

              <div>
                <span className="inline-flex rounded-md bg-white/[0.1] px-2.5 py-1 !text-[12px] font-semibold text-slate-200">
                  {addOn.type || "Add-On"}
                </span>
              </div>

              {/* Price */}
              <div className="flex flex-wrap items-center gap-2.5">
                {hasDiscount && (
                  <span className="gz-badge-discount rounded-md px-2 py-0.5 !text-[12px] font-extrabold">
                    -{discount}%
                  </span>
                )}
                {hasDiscount && (
                  <span className="!text-[14px] text-slate-500 line-through">
                    {formatPrice(originalPrice)}
                  </span>
                )}
                <span className="gz-display text-2xl font-bold text-white">
                  {price > 0 ? formatPrice(price) : "Free"}
                </span>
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
                  <dd className="font-semibold text-white">
                    {price > 0 ? "Non-Refundable" : "Free Claim"}
                  </dd>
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
                      {formatDate(addOn.releaseDate || game.releaseDate)}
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

              <ShareReportRow label={addOn.name} />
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

export default AddOnDetails;
