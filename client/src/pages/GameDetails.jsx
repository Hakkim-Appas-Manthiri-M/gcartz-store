import {
  ArrowLeft,
  Bookmark,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Download,
  Gamepad2,
  Gift,
  HardDrive,
  MemoryStick,
  Monitor,
  Package,
  Pause,
  Play,
  Sparkles,
  Star,
  Trophy,
  MonitorPlay,
  Plus,
  ShoppingCart,
  Info,
  Megaphone,
  Globe,
  Compass,
  Flame,
  Zap,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";

import PageContainer from "../components/common/PageContainer";
import GiftModal from "../components/common/GiftModal";
import SlowLoadSpinner from "../components/common/SlowLoadSpinner";
import AgeRatingCard from "../components/store/AgeRatingCard";
import FollowUsBar from "../components/store/FollowUsBar";
import ShareReportRow from "../components/store/ShareReportRow";

import { getGameById } from "../services/gameApi";
import { sendGameGift } from "../services/giftApi";
import { useStore } from "../context/useStore";

/* ============================================================
   Helpers
============================================================ */

function getYouTubeVideoId(url = "") {
  if (!url) return "";

  try {
    const parsedUrl = new URL(url);

    if (parsedUrl.hostname.includes("youtu.be")) {
      return parsedUrl.pathname.replace("/", "").split("/")[0];
    }

    if (parsedUrl.hostname.includes("youtube.com")) {
      if (parsedUrl.pathname === "/watch") {
        return parsedUrl.searchParams.get("v") || "";
      }

      if (parsedUrl.pathname.startsWith("/embed/")) {
        return parsedUrl.pathname.split("/embed/")[1]?.split("/")[0] || "";
      }

      if (parsedUrl.pathname.startsWith("/shorts/")) {
        return parsedUrl.pathname.split("/shorts/")[1]?.split("/")[0] || "";
      }
    }
  } catch {
    return "";
  }

  return "";
}

const formatPrice = (value) => `₹${Number(value).toLocaleString("en-IN")}`;

function formatDate(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatSize(value) {
  const size = Number(value);

  if (!size || size <= 0) return "";

  return `${size % 1 === 0 ? size : size.toFixed(1)} GB`;
}

// Prevent duplicate requests during React StrictMode and rapid navigation.
const detailsRequestCache = new Map();

function loadGameDetails(gameId) {
  const cachedRequest = detailsRequestCache.get(gameId);

  if (cachedRequest) return cachedRequest;

  const request = getGameById(gameId)
    .then((data) => {
      if (!data?.game) {
        throw new Error("Game not found.");
      }

      return { ...data.game, id: data.game._id };
    })
    .finally(() => {
      setTimeout(() => {
        if (detailsRequestCache.get(gameId) === request) {
          detailsRequestCache.delete(gameId);
        }
      }, 5000);
    });

  detailsRequestCache.set(gameId, request);

  return request;
}

const REQUIREMENT_ROWS = [
  { key: "os", label: "OS" },
  { key: "processor", label: "Processor" },
  { key: "memory", label: "Memory" },
  { key: "graphics", label: "Graphics" },
  { key: "storage", label: "Storage" },
  { key: "directX", label: "DirectX / Audio" },
  { key: "network", label: "Network" },
  { key: "additionalNotes", label: "Additional Notes" },
];

const TIER_STYLES = {
  bronze: { label: "Bronze", icon: "text-amber-600", ring: "bg-amber-600/15" },
  silver: { label: "Silver", icon: "text-slate-300", ring: "bg-slate-300/15" },
  gold: { label: "Gold", icon: "text-yellow-400", ring: "bg-yellow-400/15" },
  platinum: {
    label: "Platinum",
    icon: "text-cyan-300",
    ring: "bg-cyan-300/15",
  },
};

const ACHIEVEMENTS_PREVIEW = 6;

/* ============================================================
   Section building blocks
============================================================ */

function SectionTitle({ title, meta, icon: Icon }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4 border-b border-white/[0.08] pb-3">
      <h2 className="gz-display flex items-center gap-2.5 text-xl font-bold text-white sm:text-2xl">
        {Icon && <Icon className="size-5 text-brand-400" />}
        {title}
      </h2>

      {meta && (
        <p className="shrink-0 !text-[12px] font-medium text-slate-400">
          {meta}
        </p>
      )}
    </div>
  );
}

function RequirementColumn({ title, tier, accent }) {
  const rows = REQUIREMENT_ROWS.filter((row) => tier?.[row.key]);

  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-2">
        <h3
          className={[
            "!text-[12px] font-extrabold uppercase tracking-[0.14em]",
            accent ? "text-brand-400" : "text-slate-300",
          ].join(" ")}
        >
          {title}
        </h3>

        {tier?.performanceTarget && (
          <span className="rounded-md bg-white/[0.08] px-2 py-0.5 !text-[11px] font-semibold text-slate-200">
            {tier.performanceTarget}
          </span>
        )}
      </div>

      {rows.length === 0 ? (
        <p className="mt-4 !text-[13px] text-slate-500">
          Not published by the developer.
        </p>
      ) : (
        <dl className="mt-4 space-y-4">
          {rows.map((row) => (
            <div key={row.key}>
              <dt className="!text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                {row.label}
              </dt>
              <dd className="mt-1 !text-[13px] leading-5 text-slate-200">
                {tier[row.key]}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

function SystemRequirements({ requirements }) {
  const minimum = requirements?.minimum;
  const recommended = requirements?.recommended;
  const hasMinimum = Boolean(minimum && Object.values(minimum).some(Boolean));
  const hasRecommended = Boolean(
    recommended && Object.values(recommended).some(Boolean),
  );

  // Quick-glance chips pulled from the minimum tier
  const highlights = [
    { icon: Cpu, label: "CPU", value: minimum?.processor },
    { icon: MemoryStick, label: "RAM", value: minimum?.memory },
    { icon: MonitorPlay, label: "GPU", value: minimum?.graphics },
    { icon: HardDrive, label: "Storage", value: minimum?.storage },
  ].filter((item) => item.value);

  return (
    <section id="system-requirements" className="scroll-mt-24">
      <SectionTitle
        title="System Requirements"
        icon={Monitor}
        meta="Windows"
      />

      {!hasMinimum ? (
        <div className="rounded-xl bg-gz-card p-6 !text-[14px] text-slate-400">
          System requirements haven&apos;t been published for this game yet.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl bg-gz-card ring-1 ring-white/[0.06]">
          {/* Spec at a glance */}
          <div className="grid gap-px bg-white/[0.06] sm:grid-cols-2 lg:grid-cols-4">
            {highlights.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-start gap-3 bg-gz-card p-4">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-600/15 text-brand-400">
                  <Icon className="size-[18px]" />
                </span>

                <div className="min-w-0">
                  <p className="!text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                    Min. {label}
                  </p>
                  <p className="mt-1 line-clamp-3 !text-[12px] leading-[1.35] text-slate-200">
                    {value}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Full tables */}
          <div
            className={[
              "grid gap-8 p-5 sm:p-6",
              hasRecommended ? "md:grid-cols-2 md:gap-10" : "",
            ].join(" ")}
          >
            <RequirementColumn title="Minimum" tier={minimum} />

            {hasRecommended ? (
              <RequirementColumn title="Recommended" tier={recommended} accent />
            ) : (
              <div className="rounded-lg bg-white/[0.03] p-4 !text-[13px] leading-5 text-slate-400 md:self-start">
                <p className="flex items-center gap-2 font-semibold text-slate-300">
                  <Info className="size-4" />
                  No recommended specification
                </p>
                <p className="mt-1.5">
                  The developer only publishes minimum requirements for this
                  game.
                </p>
              </div>
            )}
          </div>

          <p className="border-t border-white/[0.06] px-5 py-3 !text-[11px] leading-4 text-slate-500 sm:px-6">
            Requirements are provided by the publisher and may change with
            future updates.
          </p>
        </div>
      )}
    </section>
  );
}

function DemoSection({ demo, gameTitle }) {
  if (!demo?.available) return null;

  const buttonClass =
    "inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-white px-7 !text-[14px] font-extrabold uppercase tracking-[0.04em] !text-black transition hover:bg-slate-200";

  return (
    <section id="demo" className="scroll-mt-24">
      <SectionTitle title="Demo Available" icon={Gamepad2} meta="Free" />

      <div className="flex flex-col gap-5 rounded-xl bg-gz-card p-5 ring-1 ring-white/[0.06] sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex min-w-0 items-start gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand-600/15 text-brand-400">
            <Gamepad2 className="size-6" />
          </span>

          <div className="min-w-0">
            <h3 className="!text-[16px] font-bold text-white">
              {demo.name || `${gameTitle} - Demo`}
            </h3>

            <p className="mt-1 !text-[14px] leading-6 text-slate-400">
              {demo.description ||
                "Try a free demo before you decide to buy the full game."}
            </p>
          </div>
        </div>

        {demo.url ? (
          <a
            href={demo.url}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass}
          >
            <Download className="size-4" />
            Get Demo
          </a>
        ) : (
          <Link to="/downloads" className={buttonClass}>
            <Download className="size-4" />
            Get Demo
          </Link>
        )}
      </div>
    </section>
  );
}

function AboutSection({ game }) {
  const [expanded, setExpanded] = useState(false);
  const features = game.features || [];
  const sections = Array.isArray(game.aboutSections)
    ? game.aboutSections.filter((s) => s?.heading || s?.body)
    : [];
  const notice = game.includedNotice;
  const hasLongContent =
    sections.length > 2 ||
    (sections.length === 0 && (game.description || "").length > 280);

  return (
    <section className="scroll-mt-24">
      {features.length > 0 && (
        <div className="mb-8 flex flex-wrap gap-2">
          {features.map((feature) => (
            <span
              key={feature}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gz-card px-3 py-2 !text-[12px] font-semibold text-slate-200 ring-1 ring-white/[0.06]"
            >
              <Check className="size-3.5 text-brand-400" strokeWidth={3} />
              {feature}
            </span>
          ))}
        </div>
      )}

      {/* Highlighted Included Pack / Legacy Version Banner */}
      {notice?.title && (
        <div className="mb-8 rounded-r-xl border border-white/[0.08] border-l-4 border-l-[#26bbff] bg-white/[0.04] px-5 py-4">
          <p className="!text-[14px] font-bold text-white">{notice.title}</p>
          {notice.body && (
            <p className="mt-1.5 !text-[13px] leading-6 text-slate-300">
              {notice.body}
            </p>
          )}
        </div>
      )}

      {/* Expandable description with headings & Show more / Show less */}
      <div className="relative max-w-3xl">
        <div
          className={[
            "overflow-hidden transition-all duration-300",
            !expanded && hasLongContent ? "max-h-[290px]" : "max-h-[4000px]",
          ].join(" ")}
        >
          {sections.length > 0 ? (
            <div className="space-y-6">
              {sections.map((section, idx) => (
                <div key={`${section.heading}-${idx}`}>
                  {section.heading && (
                    <h2 className="gz-display mb-2 text-[19px] font-bold text-white">
                      {section.heading}
                    </h2>
                  )}
                  {section.body && (
                    <p className="!text-[14.5px] leading-7 text-slate-300">
                      {section.body}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <>
              <SectionTitle title="About This Game" />

              {game.subtitle && (
                <p className="mb-3 !text-[12px] font-extrabold uppercase tracking-[0.18em] text-brand-400">
                  {game.subtitle}
                </p>
              )}

              <p className="!text-[15px] leading-7 text-slate-300">
                {game.description ||
                  "Discover a carefully crafted gaming experience built around exploration, action, and immersive worlds."}
              </p>
            </>
          )}
        </div>

        {!expanded && hasLongContent && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#101014] via-[#101014]/80 to-transparent"
          />
        )}
      </div>

      {hasLongContent && (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          className="mt-4 inline-flex items-center gap-1.5 !text-[14px] font-semibold text-[#26bbff] transition hover:text-[#66d1ff]"
        >
          {expanded ? "Show less" : "Show more"}
          <ChevronDown
            className={[
              "size-4 transition-transform duration-200",
              expanded ? "rotate-180" : "",
            ].join(" ")}
          />
        </button>
      )}
    </section>
  );
}

function AchievementsSection({ achievements = [], gameSlug }) {
  const totalPoints = achievements.reduce(
    (sum, item) => sum + (Number(item.points) || 0),
    0,
  );

  const visible = achievements.slice(0, ACHIEVEMENTS_PREVIEW);

  return (
    <section id="achievements" className="scroll-mt-24">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Trophy className="size-5 text-brand-400" />
          <h2 className="gz-display text-xl font-bold tracking-tight text-white sm:text-2xl">
            Available Achievements
          </h2>
          {achievements.length > 0 && (
            <span className="!text-[12px] font-semibold text-slate-400">
              {achievements.length} · {totalPoints} XP
            </span>
          )}
        </div>

        {achievements.length > 0 && gameSlug && (
          <Link
            to={`/games/${gameSlug}/achievements`}
            className="inline-flex items-center gap-1 !text-[13px] font-semibold text-[#26bbff] transition hover:text-[#66d1ff]"
          >
            View all
            <ChevronRight className="size-4" />
          </Link>
        )}
      </div>

      {achievements.length === 0 ? (
        <div className="rounded-xl bg-gz-card p-6 !text-[14px] text-slate-400">
          This game doesn&apos;t have any achievements yet.
        </div>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            {visible.map((item) => {
              const tier = TIER_STYLES[item.tier] || TIER_STYLES.bronze;

              return (
                <article
                  key={item.name}
                  className="flex items-start gap-4 rounded-xl bg-gz-card p-4 ring-1 ring-white/[0.06] transition hover:bg-gz-card-hover"
                >
                  <span
                    className={[
                      "flex size-12 shrink-0 items-center justify-center rounded-xl",
                      tier.ring,
                    ].join(" ")}
                    title={tier.label}
                  >
                    <Trophy className={["size-6", tier.icon].join(" ")} />
                  </span>

                  <div className="min-w-0 flex-1">
                    <h3 className="!text-[14px] font-bold leading-5 text-white">
                      {item.name}
                    </h3>

                    {item.description && (
                      <p className="mt-1 !text-[12px] leading-[1.45] text-slate-400">
                        {item.description}
                      </p>
                    )}

                    <p className="mt-2 !text-[11px] font-medium text-slate-500">
                      {tier.label}
                      {item.unlockRate > 0 &&
                        ` · ${item.unlockRate}% of players`}
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="gz-display !text-[16px] font-bold leading-none text-white">
                      {item.points}
                    </p>
                    <p className="mt-1 !text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                      XP
                    </p>
                  </div>
                </article>
              );
            })}
          </div>

          {achievements.length > ACHIEVEMENTS_PREVIEW && gameSlug && (
            <Link
              to={`/games/${gameSlug}/achievements`}
              className="mt-4 inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 !text-[12px] font-bold !text-slate-200 transition hover:border-white/40 hover:bg-white/[0.05]"
            >
              See all {achievements.length} achievements
              <ChevronRight className="size-4" />
            </Link>
          )}
        </>
      )}
    </section>
  );
}

function toSlug(value = "") {
  return String(value)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function AddOnsSection({ addOns = [], gameSlug }) {
  if (!addOns.length) return null;

  return (
    <section id="add-ons" className="scroll-mt-24">
      <SectionTitle
        title="Add-Ons"
        icon={Package}
        meta={`${addOns.length} available`}
      />

      <div className="grid gap-3 sm:grid-cols-2">
          {addOns.map((item) => {
            const price = Number(item.price) || 0;
            const originalPrice = Number(item.originalPrice) || 0;
            const discounted = originalPrice > price;
            const addOnSlug = item.slug || toSlug(item.name);

            return (
              <Link
                key={addOnSlug}
                to={`/games/${gameSlug}/add-ons/${addOnSlug}`}
                className="group flex gap-4 rounded-xl bg-gz-card p-4 ring-1 ring-white/[0.06] transition hover:bg-gz-card-hover hover:ring-white/25"
              >
                <span className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-brand-500/30 to-brand-900/40 text-brand-300 ring-1 ring-white/[0.08]">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <Package className="size-7" />
                  )}
                </span>

                <div className="flex min-w-0 flex-1 flex-col">
                  <p className="!text-[11px] font-semibold text-slate-400">
                    {item.type || "Add-On"}
                  </p>

                  <h3 className="mt-0.5 !text-[14px] font-bold leading-5 text-white transition-colors group-hover:text-brand-300">
                    {item.name}
                  </h3>

                  {item.description && (
                    <p className="mt-1 line-clamp-2 !text-[12px] leading-[1.45] text-slate-400">
                      {item.description}
                    </p>
                  )}

                  <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                    <p className="!text-[11px] text-slate-500">
                      View DLC details
                    </p>

                    <p className="flex items-baseline gap-2">
                      {discounted && (
                        <span className="!text-[11px] text-slate-500 line-through">
                          {formatPrice(originalPrice)}
                        </span>
                      )}
                      <span className="!text-[14px] font-bold text-white">
                        {price > 0 ? formatPrice(price) : "Free"}
                      </span>
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
    </section>
  );
}

function EditionsSection({
  game,
  editions = [],
  addToCart,
  isInCart,
  toggleWishlist,
  isWishlisted,
  onGift,
}) {
  if (!editions.length) return null;

  return (
    <section id="editions" className="scroll-mt-24">
      <SectionTitle title={`${game.title} Editions`} />

      <div className="space-y-4">
        {editions.map((edition) => {
          const slug = edition.slug || toSlug(edition.name);
          const price = Number(edition.price) || 0;
          const originalPrice = Number(edition.originalPrice) || 0;
          const discount = Number(edition.discount) || 0;
          const hasDiscount = discount > 0 && originalPrice > price;
          const itemId = edition.isBaseGame
            ? game.id
            : `${game.id}:edition:${slug}`;
          const inCart = isInCart(itemId);
          const wishlisted = isWishlisted(itemId);

          const cartItem = {
            id: itemId,
            _id: game.id,
            slug: game.slug,
            title: edition.name,
            genre: game.genre,
            price,
            originalPrice,
            discount,
            image: edition.image || game.image,
            portraitImage: game.portraitImage || game.image,
            contentType: edition.type || "Edition",
          };

          const href = `/games/${game.slug}/editions/${slug}`;

          return (
            <article
              key={slug}
              className="overflow-hidden rounded-2xl bg-gz-card ring-1 ring-white/[0.08] transition hover:ring-white/25"
            >
              <div className="grid gap-5 p-5 sm:grid-cols-[240px_minmax(0,1fr)] sm:p-6">
                <Link to={href} className="overflow-hidden rounded-xl bg-black">
                  <img
                    src={edition.image || game.media?.trailerThumbnail || game.image}
                    alt={edition.name}
                    loading="lazy"
                    className="aspect-video h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                </Link>

                <div className="flex min-w-0 flex-col">
                  <p className="!text-[12px] font-medium text-slate-400">
                    {edition.type || "Edition"}
                  </p>

                  <Link
                    to={href}
                    className="gz-display mt-1 text-lg font-bold text-white transition-colors hover:text-brand-300 sm:text-xl"
                  >
                    {edition.name}
                  </Link>

                  <p className="mt-2 line-clamp-2 !text-[13px] leading-5 text-slate-400">
                    {edition.description}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {hasDiscount && (
                      <span className="gz-badge-discount rounded-md px-1.5 py-0.5 !text-[11px] font-extrabold">
                        -{discount}%
                      </span>
                    )}
                    {hasDiscount && (
                      <span className="!text-[12px] text-slate-500 line-through">
                        {formatPrice(originalPrice)}*
                      </span>
                    )}
                    <span className="!text-[15px] font-bold text-white">
                      {price > 0 ? formatPrice(price) : "Free"}
                    </span>
                  </div>

                  {hasDiscount && game.saleEndsAt && (
                    <p className="mt-1 !text-[11px] text-slate-500">
                      Sale ends{" "}
                      {new Date(game.saleEndsAt).toLocaleString("en-IN", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </p>
                  )}

                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (!inCart) {
                          addToCart(cartItem);
                          toast.success(`${edition.name} added to cart`);
                        }
                      }}
                      disabled={inCart}
                      className="gz-btn-logo flex h-10 flex-1 items-center justify-center rounded-lg px-4 !text-[13px] font-extrabold disabled:opacity-75"
                    >
                      {inCart ? "In Cart" : price > 0 ? "Add to Cart" : "Claim"}
                    </button>

                    <button
                      type="button"
                      onClick={onGift}
                      aria-label={`Gift ${edition.name}`}
                      className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-white/[0.1] text-white transition hover:bg-white/[0.18]"
                    >
                      <Gift className="size-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        toggleWishlist(cartItem);
                        toast.success(
                          wishlisted
                            ? "Removed from wishlist"
                            : "Added to wishlist"
                        );
                      }}
                      aria-label={`Wishlist ${edition.name}`}
                      aria-pressed={wishlisted}
                      className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-white/[0.1] text-white transition hover:bg-white/[0.18]"
                    >
                      <Bookmark
                        className={[
                          "size-4",
                          wishlisted ? "fill-[#26bbff] text-[#26bbff]" : "",
                        ].join(" ")}
                      />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function PlayerRatingsSection({ game }) {
  const rating = Number(game.rating) || 4.6;
  const highlights = [
    { icon: Compass, prefix: "In this game, your choices", title: "Impact the Story" },
    { icon: Flame, prefix: "This game has", title: "Great Gameplay" },
    { icon: Sparkles, prefix: "This game is", title: "Great for Beginners" },
    { icon: Globe, prefix: "This game has", title: "Immersive World" },
    { icon: Megaphone, prefix: "This game is", title: "Highly Recommended" },
  ].slice(0, 3);

  return (
    <section id="reviews" className="scroll-mt-24">
      <h2 className="gz-display text-xl font-bold text-white sm:text-2xl">
        GCARTZ Player Ratings
      </h2>
      <p className="mt-1 !text-[13px] text-slate-400">
        Captured from players across the GCARTZ community.
      </p>

      <div className="my-6 flex items-center justify-center gap-3">
        <span className="gz-display text-4xl font-black text-white">
          {rating.toFixed(1)}
        </span>
        <div className="flex items-center gap-1">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className="size-6 fill-white text-white"
            />
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {highlights.map(({ icon: Icon, prefix, title }) => (
          <div
            key={title}
            className="flex flex-col items-center rounded-xl bg-gz-card p-6 text-center ring-1 ring-white/[0.06]"
          >
            <span className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-brand-600/15 text-brand-400">
              <Icon className="size-6" />
            </span>
            <p className="!text-[12px] text-slate-400">{prefix}</p>
            <p className="mt-1 !text-[15px] font-bold text-white">{title}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function CriticReviewsSection({ game }) {
  const rating = Number(game.rating) || 4.6;
  const score = Math.min(99, Math.max(70, Math.round(rating * 19.5)));
  const recommend = Math.min(99, Math.max(68, Math.round(rating * 19)));
  const tier = score >= 90 ? "Mighty" : score >= 82 ? "Strong" : "Fair";

  const cards = [
    {
      source: "Game Informer",
      author: "Editorial Review",
      score: `${Math.min(10, (rating * 2).toFixed(1))} / 10`,
      quote: `${game.title} delivers an unforgettable ${String(game.genre || "gaming").toLowerCase()} experience packed with atmosphere, craft, and replayability.`,
    },
    {
      source: "GamesRadar+",
      author: "PC Critique",
      score: "★★★★★",
      quote: `A standout showcase in its genre with crisp visual direction, memorable moments, and rock-solid performance on PC.`,
    },
    {
      source: "IGN",
      author: "Critic Verdict",
      score: `${Math.round(rating * 2)} / 10`,
      quote: `${game.title} is a meticulously crafted title that sets a high bar for players looking for their next obsession.`,
    },
  ];

  return (
    <section>
      <h2 className="gz-display mb-6 text-xl font-bold text-white sm:text-2xl">
        {game.title} Ratings &amp; Reviews
      </h2>

      <div className="mb-8 flex flex-wrap items-center gap-8 sm:gap-12">
        {[
          { value: `${recommend}%`, label: "Critics Recommend" },
          { value: `${score}`, label: "Top Critic Average" },
          { value: tier, label: "Critic Rating" },
        ].map((ring) => (
          <div key={ring.label} className="flex flex-col items-center">
            <span className="flex size-20 items-center justify-center rounded-full border-4 border-[#26bbff] text-center gz-display !text-[18px] font-black text-white shadow-[0_0_24px_rgba(38,187,255,0.2)]">
              {ring.value}
            </span>
            <p className="mt-2.5 !text-[12px] font-medium text-slate-300">
              {ring.label}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {cards.map((card) => (
          <article
            key={card.source}
            className="flex flex-col rounded-xl bg-gz-card p-5 ring-1 ring-white/[0.06]"
          >
            <h3 className="!text-[14px] font-bold text-white">{card.source}</h3>
            <p className="mt-0.5 !text-[12px] text-slate-400">{card.author}</p>
            <hr className="my-4 border-white/[0.08]" />
            <p className="!text-[15px] font-bold text-white">{card.score}</p>
            <p className="mt-3 !text-[13px] leading-6 text-slate-300">
              &ldquo;{card.quote}&rdquo;
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}

/**
 * Title logo shown above the buy buttons (Epic-style).
 *
 * Uses `game.logoImage` (transparent PNG/WebP) when the game has one.
 * Otherwise it falls back to a typographic wordmark built from the title.
 */
const DARK_TEXT_LOGOS = new Set([
  "forza-horizon-5",
  "fortnite",
  "genshin-impact",
  "valorant",
]);

function GameLogo({ game }) {
  const [failed, setFailed] = useState(false);

  if (game.logoImage && !failed) {
    const needsLightBg = DARK_TEXT_LOGOS.has(game.slug);

    return (
      <div className="flex min-h-[112px] items-center justify-center py-2">
        <div
          className={
            needsLightBg
              ? "flex w-full items-center justify-center rounded-2xl bg-gradient-to-br from-[#d8dce3] via-[#c7cdd6] to-[#adb5c2] px-6 py-4 shadow-lg ring-1 ring-white/30"
              : "flex items-center justify-center"
          }
        >
          <img
            src={game.logoImage}
            alt={game.title}
            onError={() => setFailed(true)}
            className="max-h-28 w-auto max-w-[260px] object-contain object-center drop-shadow-[0_8px_20px_rgba(0,0,0,0.45)] sm:max-h-32 sm:max-w-[300px]"
          />
        </div>
      </div>
    );
  }

  const title = (game.title || "").toUpperCase();
  const length = title.length;

  const size =
    length > 30
      ? "text-[22px]"
      : length > 18
        ? "text-[28px]"
        : "text-[34px] sm:text-[38px]";

  return (
    <div className="border-l-[3px] border-brand-500 pl-4">
      <p
        className={[
          "gz-display font-black uppercase leading-[0.98] tracking-[-0.01em]",
          "bg-gradient-to-b from-white via-white to-slate-400 bg-clip-text text-transparent",
          "drop-shadow-[0_6px_16px_rgba(0,0,0,0.5)]",
          size,
        ].join(" ")}
      >
        {title}
      </p>

      {game.subtitle && (
        <p className="mt-2 !text-[10px] font-bold uppercase tracking-[0.32em] text-brand-400">
          {game.subtitle}
        </p>
      )}
    </div>
  );
}

function InfoRow({ label, children }) {
  if (!children) return null;

  return (
    <div className="flex items-start justify-between gap-4 border-b border-white/[0.07] py-3 last:border-b-0">
      <dt className="!text-[12px] font-medium text-slate-400">{label}</dt>
      <dd className="text-right !text-[13px] font-semibold text-slate-100">
        {children}
      </dd>
    </div>
  );
}

function DetailsSkeleton() {
  return (
    <PageContainer className="relative py-6 sm:py-8">
      <div className="animate-pulse">
        <div className="h-3.5 w-28 rounded bg-white/[0.06]" />
        <div className="mt-5 h-10 w-2/3 rounded-lg bg-white/[0.08] sm:h-12" />
        <div className="mt-4 flex flex-wrap gap-2">
          <div className="h-7 w-24 rounded-lg bg-white/[0.06]" />
          <div className="h-7 w-20 rounded-lg bg-white/[0.05]" />
          <div className="h-7 w-16 rounded-lg bg-white/[0.05]" />
        </div>

        {/* Sub-nav tabs */}
        <div className="mt-6 flex gap-6 border-b border-white/[0.08] pb-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="h-4 w-20 rounded bg-white/[0.05]" />
          ))}
        </div>

        <div className="mt-8 grid gap-x-10 gap-y-10 xl:grid-cols-[minmax(0,1fr)_370px]">
          {/* Media carousel */}
          <div className="min-w-0">
            <div className="aspect-video w-full rounded-xl bg-white/[0.05] ring-1 ring-white/[0.06]" />
            <div className="mt-5 flex gap-2 overflow-hidden">
              {Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="aspect-video w-[120px] shrink-0 rounded-lg bg-white/[0.045] sm:w-[148px]"
                />
              ))}
            </div>

            <div className="mt-12 space-y-4">
              <div className="h-6 w-48 rounded bg-white/[0.07]" />
              <div className="h-4 w-full max-w-2xl rounded bg-white/[0.05]" />
              <div className="h-4 w-5/6 max-w-xl rounded bg-white/[0.05]" />
            </div>
          </div>

          {/* Purchase sidebar */}
          <div className="space-y-4">
            <div className="mx-auto h-24 w-48 rounded-xl bg-white/[0.05]" />
            <div className="h-16 rounded-xl border border-white/[0.08] bg-white/[0.03]" />
            <div className="h-6 w-20 rounded-md bg-white/[0.06]" />
            <div className="flex items-center gap-2">
              <div className="h-7 w-14 rounded-md bg-white/[0.07]" />
              <div className="h-7 w-24 rounded bg-white/[0.06]" />
            </div>
            <div className="h-12 rounded-lg bg-white/[0.08]" />
            <div className="h-12 rounded-lg bg-white/[0.05]" />
            <div className="h-12 rounded-lg bg-white/[0.04]" />
            <div className="h-52 rounded-xl bg-white/[0.04]" />
          </div>
        </div>
      </div>

      <SlowLoadSpinner />
    </PageContainer>
  );
}

/* ============================================================
   Page
============================================================ */

function GameDetails() {
  const { toggleWishlist, isWishlisted, addToCart, isInCart, isGameOwned } =
    useStore();

  const { gameId } = useParams();
  const navigate = useNavigate();

  const [game, setGame] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [giftModalOpen, setGiftModalOpen] = useState(false);

  const [activeMedia, setActiveMedia] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [youtubeReady, setYoutubeReady] = useState(false);

  const videoRef = useRef(null);
  const youtubeContainerRef = useRef(null);
  const youtubePlayerRef = useRef(null);
  const thumbnailContainerRef = useRef(null);

  const owned = game ? isGameOwned(game.id) : false;
  const wishlisted = game ? isWishlisted(game.id) : false;
  const inCart = game ? isInCart(game.id) : false;

  const mediaData = game?.media;

  const trailer = mediaData?.trailer || "";
  const trailerUrl = typeof trailer === "string" ? trailer : trailer?.url || "";

  const trailerType =
    mediaData?.trailerType ||
    (trailerUrl.includes("youtube.com") || trailerUrl.includes("youtu.be")
      ? "youtube"
      : "mp4");

  const youtubeVideoId =
    trailerType === "youtube" ? getYouTubeVideoId(trailerUrl) : "";

  const hasTrailer = Boolean(trailerUrl);

  const mediaItems = [];
  const seenMediaUrls = new Set();

  const pushUniqueImage = (src) => {
    const clean = typeof src === "string" ? src.trim() : "";
    if (!clean || seenMediaUrls.has(clean)) return;
    seenMediaUrls.add(clean);
    mediaItems.push({
      type: "image",
      src: clean,
      label: "Screenshot",
    });
  };

  if (hasTrailer) {
    mediaItems.push({
      type: "trailer",
      url: trailerUrl,
      thumbnail: mediaData?.trailerThumbnail || game?.image || "",
      label: "Official Trailer",
    });
  } else if (mediaData?.trailerThumbnail) {
    pushUniqueImage(mediaData.trailerThumbnail);
  }

  if (Array.isArray(mediaData?.screenshots)) {
    mediaData.screenshots.forEach(pushUniqueImage);
  }

  if (mediaItems.length === 0 && game?.image) {
    pushUniqueImage(game.image);
  }

  const activeItem = mediaItems[activeMedia] || mediaItems[0] || null;
  const isTrailerActive = activeItem?.type === "trailer";

  /* ---------------------------------------------------------
     Load game
  --------------------------------------------------------- */

  useEffect(() => {
    let cancelled = false;

    const loadDetails = async () => {
      if (!gameId) {
        setGame(null);
        setError("Game not found.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");
      setGame(null);
      setActiveMedia(0);
      setIsPlaying(false);
      setYoutubeReady(false);

      try {
        const data = await loadGameDetails(gameId);

        if (!cancelled) setGame(data);
      } catch (err) {
        if (cancelled) return;

        setGame(null);
        setError(err.message || "Failed to load game.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadDetails();

    return () => {
      cancelled = true;
    };
  }, [gameId]);

  /* ---------------------------------------------------------
     YouTube IFrame Player API
  --------------------------------------------------------- */

  useEffect(() => {
    if (!isTrailerActive || trailerType !== "youtube" || !youtubeVideoId) {
      return undefined;
    }

    let cancelled = false;

    const createPlayer = () => {
      if (
        cancelled ||
        !window.YT ||
        !window.YT.Player ||
        !youtubeContainerRef.current
      ) {
        return;
      }

      if (youtubePlayerRef.current) {
        try {
          youtubePlayerRef.current.destroy();
        } catch {
          // Ignore cleanup errors.
        }

        youtubePlayerRef.current = null;
      }

      youtubeContainerRef.current.innerHTML = "";

      const playerHost = document.createElement("div");
      playerHost.className = "h-full w-full";
      youtubeContainerRef.current.appendChild(playerHost);

      youtubePlayerRef.current = new window.YT.Player(playerHost, {
        videoId: youtubeVideoId,
        width: "100%",
        height: "100%",
        playerVars: {
          autoplay: 0,
          controls: 1,
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
          enablejsapi: 1,
        },
        events: {
          onReady: () => {
            if (!cancelled) {
              setYoutubeReady(true);
              setIsPlaying(false);
            }
          },

          onStateChange: (event) => {
            if (cancelled) return;

            if (event.data === window.YT.PlayerState.PLAYING) {
              setIsPlaying(true);
            }

            if (
              event.data === window.YT.PlayerState.PAUSED ||
              event.data === window.YT.PlayerState.ENDED
            ) {
              setIsPlaying(false);
            }
          },
        },
      });
    };

    const loadYouTubeApi = () => {
      if (window.YT && window.YT.Player) {
        createPlayer();
        return;
      }

      const previousCallback = window.onYouTubeIframeAPIReady;

      window.onYouTubeIframeAPIReady = () => {
        if (typeof previousCallback === "function") previousCallback();

        createPlayer();
      };

      if (document.getElementById("youtube-iframe-api")) return;

      const script = document.createElement("script");
      script.id = "youtube-iframe-api";
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      document.body.appendChild(script);
    };

    loadYouTubeApi();

    return () => {
      cancelled = true;

      setYoutubeReady(false);
      setIsPlaying(false);

      if (youtubePlayerRef.current) {
        try {
          youtubePlayerRef.current.destroy();
        } catch {
          // Ignore cleanup errors.
        }

        youtubePlayerRef.current = null;
      }
    };
  }, [isTrailerActive, trailerType, youtubeVideoId]);

  // Pause the trailer whenever a screenshot is selected
  useEffect(() => {
    if (isTrailerActive) return;

    videoRef.current?.pause();

    if (youtubePlayerRef.current) {
      try {
        youtubePlayerRef.current.pauseVideo();
      } catch {
        // Ignore player state errors.
      }
    }
  }, [isTrailerActive]);

  /* ---------------------------------------------------------
     States
  --------------------------------------------------------- */

  if (loading) return <DetailsSkeleton />;

  if (error || !game) {
    return (
      <PageContainer className="py-12">
        <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
          <p className="!text-[12px] font-bold uppercase tracking-[0.25em] text-brand-400">
            GCARTZ
          </p>

          <h1 className="gz-display mt-3 text-4xl font-black text-white">
            Game Not Found
          </h1>

          <p className="mt-3 max-w-md !text-[14px] leading-6 text-slate-400">
            {error ||
              "The game you're looking for doesn't exist in the GCARTZ store."}
          </p>

          <Link
            to="/games"
            className="mt-7 inline-flex h-11 items-center gap-2 rounded-lg bg-white px-6 !text-[13px] font-extrabold uppercase tracking-[0.04em] !text-black transition hover:bg-slate-200"
          >
            <ArrowLeft className="size-4" />
            Back to Store
          </Link>
        </div>
      </PageContainer>
    );
  }

  /* ---------------------------------------------------------
     Derived values
  --------------------------------------------------------- */

  const price = Number(game.price) || 0;
  const originalPrice = Number(game.originalPrice) || 0;
  const discount = Number(game.discount) || 0;
  const hasDiscount = discount > 0 && originalPrice > price;

  const mediaCount = mediaItems.length;
  const safeActiveIndex =
    mediaCount > 0 ? Math.min(activeMedia, mediaCount - 1) : 0;
  const platforms = game.platforms?.length ? game.platforms : ["PC"];

  const downloadSize = formatSize(game.download?.downloadSize);
  const installSize = formatSize(game.download?.installSize);

  /* ---------------------------------------------------------
     Actions
  --------------------------------------------------------- */

  const toggleVideo = async () => {
    if (trailerType === "youtube") {
      const player = youtubePlayerRef.current;

      if (!player || !youtubeReady) return;

      try {
        if (player.getPlayerState() === window.YT.PlayerState.PLAYING) {
          player.pauseVideo();
        } else {
          player.playVideo();
        }
      } catch {
        // Ignore player interaction errors.
      }

      return;
    }

    const video = videoRef.current;

    if (!video) return;

    if (video.paused) {
      try {
        await video.play();
      } catch {
        setIsPlaying(false);
      }
    } else {
      video.pause();
    }
  };

  const selectPrevious = () => {
    setIsPlaying(false);
    setActiveMedia((current) => (current === 0 ? mediaCount - 1 : current - 1));
  };

  const selectNext = () => {
    setIsPlaying(false);
    setActiveMedia((current) => (current === mediaCount - 1 ? 0 : current + 1));
  };

  const scrollThumbnails = (direction) => {
    thumbnailContainerRef.current?.scrollBy({
      left: direction * 240,
      behavior: "smooth",
    });
  };

  const handleWishlist = () => {
    if (owned) return;

    toggleWishlist(game);

    toast.success(wishlisted ? "Removed from wishlist" : "Added to wishlist");
  };

  const handleAddToCart = () => {
    if (owned || inCart) return;

    addToCart(game);
    toast.success("Added to cart");
  };

  const handleBuyNow = () => {
    if (owned) return;

    if (!inCart) addToCart(game);

    navigate("/cart");
  };

  /* ---------------------------------------------------------
     Purchase panel (right column)
  --------------------------------------------------------- */

  const purchasePanel = (
    <div className="space-y-4">
      {/* Desktop: official game title logo. Mobile: wide cover image (no text logo) */}
      <div className="hidden xl:block">
        <GameLogo key={game.id} game={game} />
      </div>

      <div className="overflow-hidden rounded-xl bg-black ring-1 ring-white/[0.08] xl:hidden">
        <img
          src={mediaData?.trailerThumbnail || game.image}
          alt={game.title}
          className="aspect-video w-full object-cover"
        />
      </div>

      <AgeRatingCard rating={game.ageRating} />

      <div>
        <span className="inline-flex rounded-md bg-white/[0.1] px-2.5 py-1 !text-[12px] font-semibold text-slate-200">
          {game.contentType || "Base Game"}
        </span>
      </div>

      {/* Price */}
      {owned ? (
        <div className="flex items-center gap-2 !text-[15px] font-bold text-emerald-400">
          <Check className="size-5" strokeWidth={3} />
          You own this game
        </div>
      ) : game.comingSoon ? (
        <p className="gz-display text-2xl font-bold text-slate-300">
          Coming Soon
        </p>
      ) : (
        <div className="space-y-1.5">
          {game.isFlashSale && game.flashSaleEndsAt && (
            <div className="inline-flex items-center gap-1.5 rounded-md border border-brand-400/25 bg-brand-500/15 px-2.5 py-1 !text-[11px] font-bold uppercase tracking-[0.08em] text-brand-300">
              <Zap className="size-3.5 fill-current" />
              Flash Sale · Ends{" "}
              {new Date(game.flashSaleEndsAt).toLocaleString("en-IN", {
                month: "short",
                day: "numeric",
                hour: "numeric",
                minute: "2-digit",
              })}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5">
            {hasDiscount && (
              <span className="gz-badge-discount rounded-md px-2 py-1 !text-[13px] font-extrabold">
                -{discount}%
              </span>
            )}

            {hasDiscount && (
              <span className="!text-[15px] text-slate-500 line-through">
                {formatPrice(originalPrice)}
              </span>
            )}

            <span className="gz-display text-2xl font-bold text-white">
              {price > 0 ? formatPrice(price) : "Free"}
            </span>
          </div>

          {!game.isFlashSale && hasDiscount && game.saleEndsAt && (
            <p className="!text-[11px] text-slate-500">
              Sale ends{" "}
              {new Date(game.saleEndsAt).toLocaleString("en-IN", {
                month: "short",
                day: "numeric",
                year: "numeric",
                hour: "numeric",
                minute: "2-digit",
              })}
            </p>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="space-y-2.5">
        {owned ? (
          <>
            <Link
              to="/library"
              className="gz-btn-logo flex h-12 w-full items-center justify-center rounded-lg !text-[14px] font-extrabold uppercase tracking-[0.04em]"
            >
              Open in Library
            </Link>

            <button
              type="button"
              onClick={() => setGiftModalOpen(true)}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-white/[0.1] !text-[14px] font-bold text-white transition hover:bg-white/[0.16]"
            >
              <Gift className="size-4" />
              Gift this game
            </button>
          </>
        ) : game.comingSoon ? (
          <>
            <button
              type="button"
              disabled
              className="flex h-12 w-full cursor-not-allowed items-center justify-center rounded-lg bg-white/[0.08] !text-[14px] font-extrabold uppercase tracking-[0.04em] text-slate-400"
            >
              Coming Soon
            </button>

            <button
              type="button"
              onClick={handleWishlist}
              aria-pressed={wishlisted}
              className="gz-btn-logo flex h-12 w-full items-center justify-center gap-2 rounded-lg !text-[14px] font-bold"
            >
              {wishlisted ? (
                <>
                  <Check className="size-4" strokeWidth={3} />
                  On Your Wishlist
                </>
              ) : (
                <>
                  <Plus className="size-4" strokeWidth={2.6} />
                  Add To Wishlist
                </>
              )}
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={handleBuyNow}
              className="gz-btn-logo flex h-12 w-full items-center justify-center rounded-lg !text-[14px] font-extrabold uppercase tracking-[0.04em]"
            >
              {price > 0 ? "Buy Now" : "Get"}
            </button>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={inCart}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-white/[0.1] !text-[14px] font-bold text-white transition hover:bg-white/[0.16] disabled:cursor-default disabled:hover:bg-white/[0.1]"
            >
              {inCart ? (
                <>
                  <Check className="size-4" strokeWidth={3} />
                  In Cart
                </>
              ) : (
                <>
                  <ShoppingCart className="size-4" />
                  Add To Cart
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleWishlist}
              aria-pressed={wishlisted}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-white/15 !text-[14px] font-bold text-slate-100 transition hover:border-white/40 hover:bg-white/[0.05]"
            >
              {wishlisted ? (
                <>
                  <Check className="size-4 text-brand-400" strokeWidth={3} />
                  On Your Wishlist
                </>
              ) : (
                <>
                  <Plus className="size-4" strokeWidth={2.6} />
                  Add To Wishlist
                </>
              )}
            </button>
          </>
        )}
      </div>

      {/* Info */}
      <dl className="rounded-xl bg-gz-card px-4 py-1 ring-1 ring-white/[0.06]">
        <InfoRow label="GCARTZ Rewards">Earn 5% back</InfoRow>
        <InfoRow label="Refund Type">Self-Refundable</InfoRow>
        <InfoRow label="Developer">{game.developer}</InfoRow>
        <InfoRow label="Publisher">{game.publisher}</InfoRow>
        <InfoRow label="Release Date">{formatDate(game.releaseDate)}</InfoRow>
        <InfoRow label="Genre">{game.genre}</InfoRow>
        <InfoRow label="Platform">
          <span className="inline-flex items-center gap-1.5">
            <Monitor className="size-3.5" />
            {platforms.join(" · ")}
          </span>
        </InfoRow>
        <InfoRow label="Download Size">{downloadSize}</InfoRow>
        <InfoRow label="Install Size">{installSize}</InfoRow>
        <InfoRow label="Version">{game.download?.version}</InfoRow>
      </dl>

      {(game.editions?.length > 0 || game.addOns?.length > 0) && (
        <a
          href={game.editions?.length > 0 ? "#editions" : "#add-ons"}
          className="flex h-10 w-full items-center justify-center rounded-lg border border-white/10 !text-[12px] font-semibold text-[#26bbff] transition hover:border-white/25 hover:bg-white/[0.04]"
        >
          {game.editions?.length > 0 && game.addOns?.length > 0
            ? "See All Editions and Add-Ons ↓"
            : game.editions?.length > 0
              ? "See All Editions ↓"
              : "See All Add-Ons ↓"}
        </a>
      )}

      <ShareReportRow label={game.title} />
    </div>
  );

  /* ---------------------------------------------------------
     Render
  --------------------------------------------------------- */

  return (
    <div className="min-h-screen pb-20">
      {/* Backdrop */}
      <div className="pointer-events-none absolute inset-x-0 top-[70px] -z-0 h-[520px] overflow-hidden">
        <img
          src={game.image}
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover object-top opacity-[0.18] blur-2xl"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#101014]/40 via-[#101014]/80 to-[#101014]" />
      </div>

      <PageContainer className="relative pt-6 sm:pt-8">
        {/* Back */}
        <Link
          to="/games"
          className="inline-flex items-center gap-2 !text-[13px] font-semibold text-slate-400 transition-colors hover:text-white"
        >
          <ArrowLeft className="size-4" />
          Back to Store
        </Link>

        {/* Title */}
        <header className="mt-5">
          <h1 className="gz-display text-3xl font-black leading-[1.05] tracking-tight text-white sm:text-5xl">
            {game.title}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
            <div className="flex items-center gap-2 rounded-lg bg-white/[0.08] px-3 py-1.5">
              <Star className="size-4 fill-current text-amber-400" />
              <span className="!text-[13px] font-bold text-white">
                {game.rating}
              </span>

              {game.reviews && (
                <span className="!text-[12px] text-slate-400">
                  ({game.reviews} reviews)
                </span>
              )}
            </div>

            {game.genre && (
              <span className="rounded-lg bg-white/[0.08] px-3 py-1.5 !text-[12px] font-semibold text-slate-200">
                {game.genre}
              </span>
            )}

            {platforms.map((platform) => (
              <span
                key={platform}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.08] px-3 py-1.5 !text-[12px] font-semibold text-slate-200"
              >
                <Monitor className="size-3.5" />
                {platform}
              </span>
            ))}
          </div>

          <nav className="mt-6 flex flex-wrap gap-6 border-b border-white/[0.08] pb-3 !text-[14px] font-medium">
            <Link
              to={`/games/${game.slug || game.id}`}
              className="-mb-[13px] border-b-2 border-[#26bbff] pb-3 text-white"
            >
              Overview
            </Link>
            <Link
              to={`/games/${game.slug || game.id}/achievements`}
              className="text-slate-400 transition hover:text-white"
            >
              Achievements
            </Link>
          </nav>
        </header>

        <div className="mt-8 grid gap-x-10 gap-y-10 xl:grid-cols-[minmax(0,1fr)_370px]">
          {/* =================================================
              MEDIA CAROUSEL
              Mobile: sits under purchase panel + metadata (Epic style)
              Desktop: top-left column
          ================================================= */}
          <div className="order-2 min-w-0 xl:order-none xl:col-start-1 xl:row-start-1">
            <div className="relative overflow-hidden rounded-xl bg-black ring-1 ring-white/[0.08] shadow-2xl shadow-black/40">
              {isTrailerActive && hasTrailer ? (
                <div className="group/video relative aspect-video w-full bg-black">
                  {trailerType === "youtube" && youtubeVideoId ? (
                    <>
                      <div
                        ref={youtubeContainerRef}
                        className="absolute inset-0 h-full w-full"
                      />

                      <button
                        type="button"
                        onClick={toggleVideo}
                        disabled={!youtubeReady}
                        aria-label={isPlaying ? "Pause trailer" : "Play trailer"}
                        className={[
                          "absolute left-1/2 top-1/2 z-20 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white shadow-2xl shadow-black/30 backdrop-blur-md transition-all duration-200 hover:scale-105 hover:bg-brand-600 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60",
                          isPlaying
                            ? "pointer-events-none opacity-0 group-hover/video:pointer-events-auto group-hover/video:opacity-100"
                            : "opacity-100",
                        ].join(" ")}
                      >
                        {isPlaying ? (
                          <Pause className="size-5 fill-current" />
                        ) : (
                          <Play className="ml-0.5 size-5 fill-current" />
                        )}
                      </button>
                    </>
                  ) : (
                    <>
                      <video
                        ref={videoRef}
                        key={trailerUrl}
                        src={trailerUrl}
                        poster={mediaData?.trailerThumbnail || game.image}
                        playsInline
                        controls
                        onPlay={() => setIsPlaying(true)}
                        onPause={() => setIsPlaying(false)}
                        onEnded={() => setIsPlaying(false)}
                        className="h-full w-full object-cover"
                      />

                      {!isPlaying && (
                        <button
                          type="button"
                          onClick={toggleVideo}
                          aria-label="Play trailer"
                          className="absolute left-1/2 top-1/2 z-20 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white shadow-2xl shadow-black/30 backdrop-blur-md transition-all duration-200 hover:scale-105 hover:bg-brand-600 active:scale-95"
                        >
                          <Play className="ml-0.5 size-5 fill-current" />
                        </button>
                      )}
                    </>
                  )}
                </div>
              ) : (
                <img
                  src={
                    activeItem?.src ||
                    mediaData?.trailerThumbnail ||
                    game.image
                  }
                  alt={`${game.title} screenshot ${safeActiveIndex + 1}`}
                  className="aspect-video w-full object-cover"
                />
              )}

              {/* Label (hidden while trailer is actively playing) */}
              {!(isTrailerActive && hasTrailer && isPlaying) && (
                <div className="pointer-events-none absolute left-3 top-3 z-30 rounded-md bg-black/60 px-2.5 py-1.5 !text-[11px] font-bold uppercase tracking-[0.1em] text-white backdrop-blur-md">
                  {activeItem?.label || "Screenshot"}
                </div>
              )}

              {/* Arrows */}
              {mediaCount > 1 && (
                <>
                  <button
                    type="button"
                    onClick={selectPrevious}
                    aria-label="Previous media"
                    className="absolute left-3 top-1/2 z-40 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-md transition hover:bg-black/85"
                  >
                    <ChevronLeft className="size-5" />
                  </button>

                  <button
                    type="button"
                    onClick={selectNext}
                    aria-label="Next media"
                    className="absolute right-3 top-1/2 z-40 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-md transition hover:bg-black/85"
                  >
                    <ChevronRight className="size-5" />
                  </button>
                </>
              )}

              {/* Counter */}
              <div className="absolute bottom-3 right-3 z-30 rounded-md bg-black/60 px-2 py-1 !text-[11px] font-bold text-slate-200 backdrop-blur-md">
                {safeActiveIndex + 1} / {mediaCount}
              </div>
            </div>

            {/* Thumbnails (arrows sit outside the strip; padding prevents ring clipping) */}
            {mediaCount > 1 && (
              <div className="mt-4 flex items-center gap-2.5 sm:mt-5">
                {mediaCount > 4 && (
                  <button
                    type="button"
                    onClick={() => scrollThumbnails(-1)}
                    aria-label="Scroll thumbnails left"
                    className="hidden size-8 shrink-0 items-center justify-center rounded-full bg-white/[0.08] text-slate-200 transition hover:bg-white/[0.16] hover:text-white lg:flex"
                  >
                    <ChevronLeft className="size-4" />
                  </button>
                )}

                <div
                  ref={thumbnailContainerRef}
                  className="flex min-w-0 flex-1 gap-2.5 overflow-x-auto p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                  {mediaItems.map((item, index) => {
                    const isActive = safeActiveIndex === index;

                    if (item.type === "trailer") {
                      return (
                        <button
                          key={`trailer-${item.url}`}
                          type="button"
                          onClick={() => setActiveMedia(index)}
                          aria-label="Show trailer"
                          className={[
                            "group relative w-[120px] min-w-[120px] shrink-0 overflow-hidden rounded-lg sm:w-[144px] sm:min-w-[144px]",
                            "transition-all duration-200",
                            isActive
                              ? "ring-2 ring-white ring-offset-2 ring-offset-[#101014]"
                              : "opacity-60 ring-1 ring-white/10 hover:opacity-100",
                          ].join(" ")}
                        >
                          <div className="relative aspect-video">
                            <img
                              src={item.thumbnail}
                              alt={`${game.title} trailer preview`}
                              className="h-full w-full object-cover"
                            />

                            <div className="absolute inset-0 flex items-center justify-center bg-black/35">
                              <span className="flex size-8 items-center justify-center rounded-full bg-white/90 text-black">
                                <Play className="ml-0.5 size-3.5 fill-current" />
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    }

                    return (
                      <button
                        key={`${item.src}-${index}`}
                        type="button"
                        onClick={() => setActiveMedia(index)}
                        aria-label={`Show screenshot ${index + 1}`}
                        className={[
                          "group relative w-[120px] min-w-[120px] shrink-0 overflow-hidden rounded-lg sm:w-[144px] sm:min-w-[144px]",
                          "transition-all duration-200",
                          isActive
                            ? "ring-2 ring-white ring-offset-2 ring-offset-[#101014]"
                            : "opacity-60 ring-1 ring-white/10 hover:opacity-100",
                        ].join(" ")}
                      >
                        <img
                          src={item.src}
                          alt={`${game.title} screenshot ${index + 1}`}
                          loading="lazy"
                          className="aspect-video h-full w-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>

                {mediaCount > 4 && (
                  <button
                    type="button"
                    onClick={() => scrollThumbnails(1)}
                    aria-label="Scroll thumbnails right"
                    className="hidden size-8 shrink-0 items-center justify-center rounded-full bg-white/[0.08] text-slate-200 transition hover:bg-white/[0.16] hover:text-white lg:flex"
                  >
                    <ChevronRight className="size-4" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* =================================================
              PURCHASE PANEL
              Mobile: first under Overview/Achievements tabs (no text logo)
              Desktop: sticky right column ONLY through end of description
          ================================================= */}
          <aside className="order-1 min-w-0 xl:order-none xl:col-start-2 xl:row-span-2 xl:row-start-1">
            <div className="xl:sticky xl:top-[88px]">{purchasePanel}</div>
          </aside>

          {/* =================================================
              DESCRIPTION (defines bottom boundary of sticky sidebar)
          ================================================= */}
          <div className="order-3 min-w-0 xl:order-none xl:col-start-1 xl:row-start-2">
            <AboutSection game={game} />
          </div>
        </div>

        {/* =================================================
            SECTIONS BELOW THE STICKY SIDEBAR
        ================================================= */}
        <div className="mt-14 min-w-0 space-y-14">
          <AchievementsSection
            achievements={game.achievements}
            gameSlug={game.slug || game.id}
          />

          <EditionsSection
            game={game}
            editions={game.editions}
            addToCart={addToCart}
            isInCart={isInCart}
            toggleWishlist={toggleWishlist}
            isWishlisted={isWishlisted}
            onGift={() => setGiftModalOpen(true)}
          />

          <AddOnsSection addOns={game.addOns} gameSlug={game.slug} />

          <FollowUsBar />

          <PlayerRatingsSection game={game} />

          <CriticReviewsSection game={game} />

          <SystemRequirements requirements={game.systemRequirements} />

          <DemoSection demo={game.demo} gameTitle={game.title} />
        </div>

        <GiftModal
          open={giftModalOpen}
          game={game}
          onClose={() => setGiftModalOpen(false)}
          onSubmit={async (recipient) => {
            await sendGameGift({ recipient, gameId: game.id });
            setGiftModalOpen(false);
          }}
        />
      </PageContainer>
    </div>
  );
}

export default GameDetails;
