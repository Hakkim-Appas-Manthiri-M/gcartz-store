import { Check, Plus } from "lucide-react";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";

import { useStore } from "../../context/useStore";
import PriceLine from "./PriceLine";
import SnapRow from "./SnapRow";
import { getGamePath, getWideImage } from "./discoverUtils";

const buttonClass =
  "mt-4 inline-flex h-11 items-center gap-2 rounded-lg bg-white/[0.1] px-5 !text-[14px] font-bold !text-white transition hover:bg-white/[0.16]";

/**
 * Three large spotlight cards: artwork, title, short pitch, price and a CTA
 * ("Play For Free", "Buy Now" or "Wishlist Now").
 */
function SpotlightTrio({ games = [] }) {
  const { toggleWishlist, isWishlisted } = useStore();

  if (games.length === 0) return null;

  const handleWishlist = (game) => {
    const id = game._id;
    const wishlisted = isWishlisted(id);

    toggleWishlist({ ...game, id });

    toast.success(wishlisted ? "Removed from wishlist" : "Added to wishlist", {
      icon: wishlisted ? "♡" : "♥",
    });
  };

  return (
    <section>
      <SnapRow>
        {games.map((game) => {
          const free = !game.comingSoon && Number(game.price) === 0;
          const wishlisted = isWishlisted(game._id);

          return (
            <article key={game._id} className="group flex h-full min-w-0 flex-col">
              <Link
                to={getGamePath(game)}
                className="relative block overflow-hidden rounded-xl bg-black"
              >
                <img
                  src={getWideImage(game)}
                  alt={game.title}
                  loading="lazy"
                  className="aspect-video w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-white/0 transition-colors duration-300 group-hover:bg-white/[0.14]"
                />
              </Link>

              <Link
                to={getGamePath(game)}
                className="mt-4 !text-[19px] font-bold text-white hover:underline"
              >
                {game.title}
              </Link>

              <p className="mt-2 line-clamp-2 !text-[14px] leading-6 text-slate-400">
                {game.description}
              </p>

              <div className="mt-4">
                <PriceLine game={game} />
              </div>

              <div className="mt-auto">
                {game.comingSoon ? (
                  <button
                    type="button"
                    onClick={() => handleWishlist(game)}
                    aria-pressed={wishlisted}
                    className={buttonClass}
                  >
                    {wishlisted ? (
                      <>
                        <Check className="size-4" strokeWidth={3} />
                        On Your Wishlist
                      </>
                    ) : (
                      <>
                        <Plus className="size-4" strokeWidth={2.6} />
                        Wishlist Now
                      </>
                    )}
                  </button>
                ) : (
                  <Link to={getGamePath(game)} className={buttonClass}>
                    {free ? "Play For Free" : "Buy Now"}
                  </Link>
                )}
              </div>
            </article>
          );
        })}
      </SnapRow>
    </section>
  );
}

export default SpotlightTrio;
