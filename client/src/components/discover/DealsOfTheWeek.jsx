import toast from "react-hot-toast";
import { Link } from "react-router-dom";

import { useStore } from "../../context/useStore";
import WishlistButton from "../common/WishlistButton";
import PriceLine from "./PriceLine";
import SnapRow from "./SnapRow";
import { getGamePath, getWideImage } from "./discoverUtils";

/**
 * Two "Deals of the Week" cards and a promo tile pointing at all deals.
 */
function DealsOfTheWeek({ games = [] }) {
  const { toggleWishlist, isWishlisted, isGameOwned } = useStore();

  if (games.length === 0) return null;

  const handleWishlist = (event, game) => {
    event.preventDefault();
    event.stopPropagation();

    const id = game._id || game.id;
    const saved = isWishlisted(id);

    toggleWishlist({ ...game, id });

    toast.success(saved ? "Removed from wishlist" : "Added to wishlist", {
      icon: saved ? "♡" : "♥",
    });
  };

  return (
    <section>
      <SnapRow>
        {games.map((game) => {
          const id = game._id || game.id;
          const wishlisted = isWishlisted(id);
          const owned = isGameOwned(id);

          return (
            <div key={id} className="group relative min-w-0">
              <Link to={getGamePath(game)} className="block min-w-0">
                <div className="overflow-hidden rounded-xl bg-black">
                  <div className="relative aspect-video w-full overflow-hidden">
                    <img
                      src={getWideImage(game)}
                      alt={game.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-white/0 transition-colors duration-300 group-hover:bg-white/[0.12]"
                    />
                  </div>

                  <div className="bg-gradient-to-r from-[#2a2de8] to-[#7a17ff] py-2 text-center !text-[13px] font-extrabold tracking-[0.02em] !text-white">
                    Deals of the Week
                  </div>
                </div>

                <h3 className="mt-4 !text-[19px] font-bold text-white">
                  {game.title}
                </h3>

                <div className="mt-3">
                  <PriceLine game={game} large />
                </div>
              </Link>

              {!owned && (
                <WishlistButton
                  wishlisted={wishlisted}
                  onClick={(event) => handleWishlist(event, game)}
                  title={game.title}
                />
              )}
            </div>
          );
        })}

        <div key="promo" className="min-w-0">
          <div className="relative overflow-hidden rounded-xl">
            {/* Invisible height-matcher matching image (aspect-video) + "Deals of the Week" strip */}
            <div aria-hidden="true" className="pointer-events-none select-none opacity-0">
              <div className="aspect-video w-full" />
              <div className="py-2 text-center !text-[13px] font-extrabold tracking-[0.02em]">
                Deals of the Week
              </div>
            </div>

            <Link
              to="/deals"
              className="group absolute inset-0 flex w-full items-center overflow-hidden rounded-xl bg-gradient-to-br from-[#5a2db5] via-[#b0306a] to-[#f06a3c] p-6"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-white/0 transition-colors duration-300 group-hover:bg-white/[0.12]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-30"
                style={{
                  backgroundImage:
                    "linear-gradient(rgba(255,255,255,.35) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.35) 1px, transparent 1px)",
                  backgroundSize: "28px 28px",
                  maskImage:
                    "linear-gradient(to left, #000, transparent 70%)",
                  WebkitMaskImage:
                    "linear-gradient(to left, #000, transparent 70%)",
                }}
              />

              <p className="gz-display relative max-w-[60%] text-[26px] font-bold leading-[1.1] !text-white sm:text-3xl">
                Save more,
                <br />
                Play more
              </p>
            </Link>
          </div>

          <h3 className="mt-4 !text-[19px] font-bold text-white">
            Check out all the deals for this week.
          </h3>

          <Link
            to="/deals"
            className="mt-4 inline-flex h-11 items-center rounded-lg bg-white/[0.1] px-5 !text-[14px] font-bold !text-white transition hover:bg-white/[0.16]"
          >
            Browse
          </Link>
        </div>
      </SnapRow>
    </section>
  );
}

export default DealsOfTheWeek;
