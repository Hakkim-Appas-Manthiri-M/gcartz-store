import { useState } from "react";
import toast from "react-hot-toast";
import { Check, Crown, Gift, Plus, ShoppingCart } from "lucide-react";
import { Link } from "react-router-dom";

import { useStore } from "../../context/useStore";
import GiftModal from "../common/GiftModal";
import WishlistButton from "../common/WishlistButton";
import { sendGameGift } from "../../services/giftApi";

const formatPrice = (value) => `₹${Number(value).toLocaleString("en-IN")}`;

/**
 * Epic-Games-Store style card.
 *
 * - Portrait cover with no heavy chrome
 * - Wishlist button appears on hover (always visible on touch)
 * - Quick "Add to cart" bar slides up on hover
 * - Label, title and price block sit underneath the cover
 */
function GameCard({ game }) {
  const [giftModalOpen, setGiftModalOpen] = useState(false);

  const { toggleWishlist, isWishlisted, addToCart, isInCart, isGameOwned } =
    useStore();

  const wishlisted = isWishlisted(game.id);
  const inCart = isInCart(game.id);
  const owned = isGameOwned(game.id);

  const price = Number(game.price) || 0;
  const originalPrice = Number(game.originalPrice) || 0;
  const discount = Number(game.discount) || 0;
  const hasDiscount = discount > 0 && originalPrice > price;
  const comingSoon = Boolean(game.comingSoon);

  const href = `/games/${game.slug || game.id}`;

  const handleWishlist = (event) => {
    event.preventDefault();
    event.stopPropagation();

    toggleWishlist(game);

    toast.success(wishlisted ? "Removed from wishlist" : "Added to wishlist", {
      icon: wishlisted ? "♡" : "♥",
    });
  };

  const handleCart = (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (inCart) return;

    addToCart(game);
    toast.success("Added to cart");
  };

  const handleGift = (event) => {
    event.preventDefault();
    event.stopPropagation();

    setGiftModalOpen(true);
  };

  return (
    <article className="group relative w-full">
      {/* Cover */}
      <div className="relative">
        <Link
          to={href}
          className="
            relative block aspect-[3/4] overflow-hidden rounded-xl
            bg-gz-card
            ring-1 ring-white/[0.06]
            transition-all duration-300
            group-hover:ring-white/25
            group-hover:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.8)]
          "
        >
          <img
            src={game.portraitImage || game.image}
            alt={game.title}
            loading="lazy"
            className={[
              "h-full w-full object-cover object-[center_30%] motion-reduce:transition-none",
              price === 0 && !comingSoon
                ? ""
                : "transition-transform duration-500 ease-out group-hover:scale-[1.06]",
            ].join(" ")}
          />

          {/* Subtle fade overlay for free games (replaces zoom) */}
          {price === 0 && !comingSoon && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-white/0 transition-colors duration-300 group-hover:bg-white/[0.12]"
            />
          )}

          {/* Readability gradient */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/60 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

          {/* Status badges */}
          {game.newRelease && !owned && (
            <span className="absolute left-2.5 top-2.5 rounded-md bg-white px-2 py-1 !text-[10px] font-extrabold uppercase tracking-[0.08em] text-black">
              New
            </span>
          )}

          {/* Quick action bar */}
          <div
            className="
              absolute inset-x-2.5 bottom-2.5
              translate-y-3 opacity-0
              transition-all duration-300
              group-hover:translate-y-0 group-hover:opacity-100
              max-sm:hidden
            "
          >
            {comingSoon ? (
              <button
                type="button"
                onClick={handleWishlist}
                className="flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-white/15 !text-[12px] font-bold text-white backdrop-blur-md transition hover:bg-white/25"
              >
                {wishlisted ? (
                  <>
                    <Check className="size-3.5" strokeWidth={3} />
                    On wishlist
                  </>
                ) : (
                  <>
                    <Plus className="size-3.5" strokeWidth={2.6} />
                    Wishlist
                  </>
                )}
              </button>
            ) : owned ? (
              <button
                type="button"
                onClick={handleGift}
                className="flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-white/15 !text-[12px] font-bold text-white backdrop-blur-md transition hover:bg-white/25"
              >
                <Gift className="size-3.5" />
                Gift this game
              </button>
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
        </Link>

        {/* Wishlist button + floating tooltip (kept outside overflow-hidden) */}
        {!owned && (
          <WishlistButton
            wishlisted={wishlisted}
            onClick={handleWishlist}
            title={game.title}
          />
        )}
      </div>

      {/* Details */}
      <div className="px-0.5 pt-3">
        <p className="!text-[11px] font-medium text-slate-400">
          {owned ? "In your library" : game.contentType || "Base Game"}
        </p>

        <Link
          to={href}
          className="
            mt-1 line-clamp-2 min-h-[2.5rem]
            !text-[14px] font-bold leading-5 text-white
            transition-colors hover:!text-brand-300
          "
        >
          {game.title}
        </Link>

        {game.firstRun && (
          <span className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-white/[0.1] px-2 py-1 !text-[11px] font-semibold text-slate-200">
            <Crown className="size-3 text-amber-400" />
            First Run
          </span>
        )}

        <div className="mt-2 flex min-h-6 flex-wrap items-center gap-x-2 gap-y-1">
          {comingSoon ? (
            <span className="!text-[13px] font-medium text-slate-400">
              Coming Soon
            </span>
          ) : owned ? (
            <span className="inline-flex items-center gap-1 !text-[12px] font-bold text-emerald-400">
              <Check className="size-3.5" strokeWidth={3} />
              Owned
            </span>
          ) : (
            <>
              {hasDiscount && (
                <span className="gz-badge-discount inline-flex items-center justify-center rounded-md px-2 py-1 !text-[11px] font-extrabold leading-none">
                  -{discount}%
                </span>
              )}

              {hasDiscount && (
                <span className="!text-[12px] text-slate-500 line-through">
                  {formatPrice(originalPrice)}
                </span>
              )}

              <span className="!text-[14px] font-bold text-white">
                {price > 0 ? formatPrice(price) : "Free"}
              </span>
            </>
          )}
        </div>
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
    </article>
  );
}

export default GameCard;
