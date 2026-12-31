import {
  ArrowRight,
  Flame,
  Percent,
  ShoppingCart,
  Sparkles,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import GameGrid from "../components/games/GameGrid";
import GameGridSkeleton from "../components/common/GameGridSkeleton";
import { getAllGames } from "../services/gameApi";

function Deals() {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDeals = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getAllGames();

        const normalizedGames = (data.games || [])
          .map((game) => ({
            ...game,
            id: game._id,
          }))
          .filter((game) => {
            const discount = Number(game.discount) || 0;
            const price = Number(game.price) || 0;
            return discount > 0 && discount < 100 && price > 0 && !game.freeNow;
          });

        setGames(normalizedGames);
      } catch (err) {
        setError(err.message || "Failed to load deals.");
      } finally {
        setLoading(false);
      }
    };

    loadDeals();
  }, []);

  const bestDeals = useMemo(() => {
    return [...games].sort(
      (a, b) => Number(b.discount || 0) - Number(a.discount || 0)
    );
  }, [games]);

  const averageDiscount = useMemo(() => {
    if (!games.length) {
      return 0;
    }

    const total = games.reduce(
      (sum, game) => sum + Number(game.discount || 0),
      0
    );

    return Math.round(total / games.length);
  }, [games]);

  const biggestDiscount = bestDeals[0]?.discount || 0;

  return (
    <section className="min-h-screen min-w-0 px-4 py-6 sm:px-6 lg:px-7">
      <div className="mx-auto w-full max-w-[1536px] min-w-0">
        {/* Header */}
        <div className="mb-7">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex size-7 items-center justify-center rounded-lg border border-brand-400/10 bg-brand-500/10 text-brand-400">
                  <Percent className="size-3.5" />
                </span>

                <p className="!text-[9px] font-bold uppercase tracking-[0.2em] text-brand-400">
                  Limited Time Offers
                </p>
              </div>

              <h1 className="gz-display mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Deals
              </h1>

              <p className="mt-1.5 max-w-xl !text-[10px] leading-relaxed text-slate-500 sm:!text-[13px]">
                Upgrade your library for less. Discover the biggest discounts
                currently available across GCARTZ.
              </p>
            </div>

            {/* Stats */}
            {!loading && !error && games.length > 0 && (
              <div className="grid grid-cols-3 gap-2 sm:flex sm:items-center">
                <div className="rounded-xl border border-white/[0.06] bg-[#131317]/70 px-3 py-2.5">
                  <p className="!text-[8px] uppercase tracking-[0.12em] text-slate-600">
                    Deals
                  </p>
                  <p className="mt-0.5 !text-[14px] font-bold text-brand-400">
                    {games.length}
                  </p>
                </div>

                <div className="rounded-xl border border-white/[0.06] bg-[#131317]/70 px-3 py-2.5">
                  <p className="!text-[8px] uppercase tracking-[0.12em] text-slate-600">
                    Average
                  </p>
                  <p className="mt-0.5 !text-[14px] font-bold text-yellow-300">
                    -{averageDiscount}%
                  </p>
                </div>

                <div className="rounded-xl border border-white/[0.06] bg-[#131317]/70 px-3 py-2.5">
                  <p className="!text-[8px] uppercase tracking-[0.12em] text-slate-600">
                    Best
                  </p>
                  <p className="mt-0.5 !text-[14px] font-bold text-green-400">
                    -{biggestDiscount}%
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <>
            <div className="mb-9 min-h-[152px] animate-pulse rounded-2xl border border-white/[0.06] bg-white/[0.03] sm:min-h-[168px]" />

            <GameGridSkeleton count={10} />
          </>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-dashed border-red-500/10 bg-[#131317]/60 px-6 text-center">
            <div className="mb-4 flex size-12 items-center justify-center rounded-xl border border-red-500/10 bg-red-500/[0.05] text-red-400">
              <Flame className="size-5" />
            </div>

            <h2 className="gz-display !text-[15px] font-bold text-slate-300">
              Unable to load deals
            </h2>

            <p className="mt-1.5 max-w-sm !text-[10px] leading-relaxed text-slate-600">
              {error}
            </p>
          </div>
        )}

        {/* Deals */}
        {!loading && !error && games.length > 0 && (
          <>
            {/* Featured deal banner */}
            <div className="relative mb-9 overflow-hidden rounded-2xl border border-brand-400/10 bg-[#131317]">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_30%,rgba(0,116,228,0.16),transparent_45%)]" />

              <div className="relative flex min-h-30 flex-col justify-between gap-5 p-5 sm:min-h-38 sm:p-7 lg:flex-row lg:items-end">
                <div className="max-w-xl">
                  <div className="mb-3 flex items-center gap-2">
                    <span className="flex size-7 items-center justify-center rounded-lg bg-brand-500/15 text-brand-300">
                      <Flame className="size-3.5" />
                    </span>

                    <span className="!text-[8px] font-bold uppercase tracking-[0.18em] text-brand-300">
                      Best Current Offer
                    </span>
                  </div>

                  <h2 className="gz-display text-xl font-bold text-white sm:text-2xl">
                    Save up to {biggestDiscount}%
                  </h2>

                  <p className="mt-1.5 max-w-lg text-[10px] leading-relaxed text-slate-500 sm:text-[12px]">
                    The biggest discounts in the GCARTZ catalog are waiting
                    for you.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    to="/holiday-sale"
                    className="
                      inline-flex h-9 w-fit shrink-0
                      items-center gap-1.5
                      rounded-lg
                      bg-brand-600
                      px-3.5
                      text-[9px]
                      font-bold
                      uppercase
                      tracking-[0.06em]
                      text-white
                      shadow-lg
                      shadow-brand-950/20
                      transition-all
                      hover:bg-brand-500
                    "
                  >
                    Holiday Sale
                    <ArrowRight className="size-3" />
                  </Link>

                  <Link
                    to="/games"
                    className="
                      inline-flex h-9 w-fit shrink-0
                      items-center gap-1.5
                      rounded-lg
                      border border-white/15
                      bg-white/[0.06]
                      px-3.5
                      text-[9px]
                      font-bold
                      uppercase
                      tracking-[0.06em]
                      text-white
                      transition-all
                      hover:bg-white/[0.12]
                    "
                  >
                    Browse Store
                  </Link>
                </div>
              </div>
            </div>

            {/* Best discounts */}
            <div className="mb-10">
              <div className="mb-5 flex items-end justify-between gap-4">
                <div>
                  <p className="mb-1 flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.17em] text-brand-400">
                    <Sparkles className="size-3" />
                    Top Offers
                  </p>

                  <h2 className="gz-display text-xl font-bold text-white sm:text-2xl">
                    Best Discounts
                  </h2>

                  <p className="mt-1 text-[10px] text-slate-600">
                    Highest savings currently available.
                  </p>
                </div>

                <Link
                  to="/games"
                  className="hidden items-center gap-1 text-[9px] font-semibold uppercase tracking-[0.08em] text-slate-600 transition hover:text-brand-300 sm:flex"
                >
                  View Store
                  <ArrowRight className="size-3" />
                </Link>
              </div>

              <GameGrid games={bestDeals} />
            </div>

            {/* Shopping CTA */}
            <div className="mb-6 flex flex-col items-start justify-between gap-4 rounded-xl border border-white/[0.06] bg-[#131317]/70 p-5 sm:flex-row sm:items-center">
              <div>
                <p className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.15em] text-brand-400">
                  <ShoppingCart className="size-3" />
                  Build Your Library
                </p>

                <p className="mt-1 text-[10px] text-slate-600 sm:text-[11px]">
                  Find more games in the full GCARTZ store.
                </p>
              </div>

              <Link
                to="/games"
                className="
                  flex h-8 shrink-0
                  items-center gap-1.5
                  rounded-lg
                  border border-white/[0.07]
                  bg-white/[0.02]
                  px-3
                  text-[9px]
                  font-semibold
                  uppercase
                  tracking-[0.06em]
                  text-slate-400
                  transition
                  hover:border-brand-400/20
                  hover:bg-brand-500/[0.06]
                  hover:text-white
                "
              >
                Explore Games
                <ArrowRight className="size-3" />
              </Link>
            </div>
          </>
        )}

        {/* Empty */}
        {!loading && !error && games.length === 0 && (
          <div className="flex min-h-[320px] flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.07] bg-[#131317]/50 px-6 text-center">
            <div className="mb-4 flex size-12 items-center justify-center rounded-xl border border-white/[0.06] bg-white/[0.02] text-slate-600">
              <Percent className="size-5" />
            </div>

            <h2 className="gz-display text-[15px] font-bold text-slate-300">
              No active deals
            </h2>

            <p className="mt-1.5 max-w-sm text-[10px] leading-relaxed text-slate-600">
              There are currently no discounted games available.
            </p>

            <Link
              to="/games"
              className="mt-5 flex h-8 items-center gap-1.5 rounded-lg bg-brand-600 px-3 text-[9px] font-semibold uppercase tracking-[0.06em] text-white transition hover:bg-brand-500"
            >
              Explore Games
              <ArrowRight className="size-3" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

export default Deals;