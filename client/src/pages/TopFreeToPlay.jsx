import { Crown } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import PageContainer from "../components/common/PageContainer";
import GameGridSkeleton from "../components/common/GameGridSkeleton";
import { getGamePath } from "../components/discover/discoverUtils";
import { getTopFreeToPlay } from "../services/gameApi";

const SORT_TABS = [
  { value: "played", label: "Most Played" },
  { value: "selling", label: "Top Selling" },
  { value: "popular", label: "Most Popular" },
];

function TopFreeToPlay() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeSort = searchParams.get("sort") || "played";

  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await getTopFreeToPlay(activeSort);
        if (!cancelled) setGames(data.games || []);
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Failed to load free-to-play games.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [activeSort]);

  return (
    <div className="min-h-screen bg-[#101014] pb-20">
      <PageContainer className="py-8 sm:py-12">
        <header className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="gz-display text-3xl font-black tracking-tight text-white sm:text-4xl">
              Top Free To Play
            </h1>
            <p className="mt-2 !text-[14px] text-slate-400">
              Jump into the best free-to-play games on GCARTZ.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {SORT_TABS.map((tab) => {
              const selected = activeSort === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setSearchParams({ sort: tab.value })}
                  aria-pressed={selected}
                  className={[
                    "rounded-lg px-4 py-2 !text-[12px] font-bold transition",
                    selected
                      ? "bg-brand-600 text-white"
                      : "bg-white/[0.06] text-slate-300 hover:bg-white/[0.12] hover:text-white",
                  ].join(" ")}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </header>

        {loading ? (
          <GameGridSkeleton count={8} columns={4} />
        ) : error ? (
          <p className="py-16 text-center !text-[14px] text-slate-400">{error}</p>
        ) : games.length === 0 ? (
          <p className="py-16 text-center !text-[14px] text-slate-400">
            No free-to-play games are listed right now.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
            {games.map((game) => (
              <Link
                key={game._id}
                to={getGamePath(game)}
                className="group block min-w-0"
              >
                <div className="relative overflow-hidden rounded-xl bg-gz-card ring-1 ring-white/[0.06] transition duration-300 group-hover:ring-white/25">
                  <img
                    src={game.portraitImage || game.image}
                    alt={game.title}
                    loading="lazy"
                    className="aspect-[3/4] w-full object-cover object-top"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-white/0 transition-colors duration-300 group-hover:bg-white/[0.12]"
                  />
                </div>

                <p className="mt-3 !text-[11px] font-medium text-slate-400">
                  {game.contentType || "Base Game"}
                </p>

                <h2 className="mt-1 line-clamp-2 !text-[15px] font-bold leading-5 text-white transition-colors group-hover:text-brand-300">
                  {game.title}
                </h2>

                {game.firstRun && (
                  <span className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-white/[0.1] px-2 py-0.5 !text-[11px] font-semibold text-slate-200">
                    <Crown className="size-3 text-amber-400" />
                    First Run
                  </span>
                )}

                <p className="mt-2 !text-[14px] font-semibold text-white">
                  Free
                </p>
              </Link>
            ))}
          </div>
        )}

        <div className="mt-16 border-t border-white/[0.08] pt-6">
          <p className="!text-[12px] text-slate-500">
            * The lowest price offered on GCARTZ in the last 30 days before discount
          </p>
        </div>
      </PageContainer>
    </div>
  );
}

export default TopFreeToPlay;
