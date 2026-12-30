import { ArrowLeft, EyeOff, Trophy } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";

import PageContainer from "../components/common/PageContainer";
import SlowLoadSpinner from "../components/common/SlowLoadSpinner";
import { getGameById } from "../services/gameApi";

const TIER_STYLES = {
  platinum: { label: "Platinum", trophy: "text-cyan-300", box: "bg-cyan-500/15 ring-cyan-400/30" },
  gold: { label: "Gold", trophy: "text-amber-400", box: "bg-amber-500/15 ring-amber-400/30" },
  silver: { label: "Silver", trophy: "text-slate-300", box: "bg-slate-400/15 ring-slate-300/30" },
  bronze: { label: "Bronze", trophy: "text-orange-400", box: "bg-orange-500/15 ring-orange-400/30" },
};

function GameAchievements() {
  const { gameId } = useParams();
  const [game, setGame] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sortBy, setSortBy] = useState("alphabetical");

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await getGameById(gameId);
        if (!cancelled) setGame(data.game || null);
      } catch (err) {
        if (!cancelled) setError(err.message || "Couldn't load achievements.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [gameId]);

  const sortedAchievements = useMemo(() => {
    const list = [...(game?.achievements || [])];

    switch (sortBy) {
      case "xp-high":
        return list.sort((a, b) => (Number(b.points) || 0) - (Number(a.points) || 0));
      case "unlock-high":
        return list.sort(
          (a, b) => (Number(b.unlockRate) || 0) - (Number(a.unlockRate) || 0)
        );
      case "unlock-low":
        return list.sort(
          (a, b) => (Number(a.unlockRate) || 0) - (Number(b.unlockRate) || 0)
        );
      default:
        return list.sort((a, b) =>
          String(a.name || "").localeCompare(String(b.name || ""))
        );
    }
  }, [game, sortBy]);

  if (loading) {
    return (
      <PageContainer className="relative py-10">
        <div className="animate-pulse space-y-8">
          <div className="h-10 w-80 rounded-lg bg-white/[0.08]" />
          <div className="h-10 w-56 border-b border-white/[0.08]" />
          <div className="grid overflow-hidden rounded-2xl bg-gz-card md:grid-cols-[440px_1fr]">
            <div className="aspect-video bg-white/[0.05]" />
            <div className="h-44 bg-white/[0.03]" />
          </div>
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-20 rounded-xl bg-white/[0.04]" />
            ))}
          </div>
        </div>
        <SlowLoadSpinner />
      </PageContainer>
    );
  }

  if (error || !game) {
    return (
      <PageContainer className="py-20 text-center">
        <p className="!text-[15px] text-slate-300">
          {error || "Game not found."}
        </p>
        <Link
          to="/games"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 !text-[13px] font-bold !text-black"
        >
          <ArrowLeft className="size-4" />
          Back to Store
        </Link>
      </PageContainer>
    );
  }

  const slug = game.slug || game._id || gameId;
  const achievements = game.achievements || [];
  const totalXp = achievements.reduce(
    (sum, item) => sum + (Number(item.points) || 0),
    0
  );
  const banner =
    game.media?.trailerThumbnail || game.media?.screenshots?.[0] || game.image;

  return (
    <div className="min-h-screen bg-[#101014] pb-20">
      <PageContainer className="pt-8 sm:pt-10">
        <header>
          <h1 className="gz-display text-3xl font-black tracking-tight text-white sm:text-5xl">
            {game.title}
          </h1>

          <nav className="mt-6 flex flex-wrap gap-6 border-b border-white/[0.08] pb-3 !text-[14px] font-medium">
            <Link
              to={`/games/${slug}`}
              className="text-slate-400 transition hover:text-white"
            >
              Overview
            </Link>
            <Link
              to={`/games/${slug}/achievements`}
              className="-mb-[13px] border-b-2 border-[#26bbff] pb-3 text-white"
            >
              Achievements
            </Link>
          </nav>
        </header>

        {/* Summary banner (Epic style) */}
        <section className="mt-8 grid overflow-hidden rounded-2xl bg-[#1c1c21] ring-1 ring-white/[0.08] md:grid-cols-[440px_1fr]">
          <div className="relative bg-black">
            <img
              src={banner}
              alt={game.title}
              className="aspect-video h-full w-full object-cover"
            />
          </div>

          <div className="flex flex-wrap items-center gap-10 px-6 py-8 sm:gap-16 sm:px-10">
            <div>
              <p className="!text-[13px] font-medium text-slate-400">
                Available Achievements
              </p>
              <p className="gz-display mt-2 text-2xl font-bold text-white sm:text-3xl">
                {achievements.length}{" "}
                {achievements.length === 1 ? "Achievement" : "Achievements"}
              </p>
            </div>

            <div>
              <p className="!text-[13px] font-medium text-slate-400">
                Available XP
              </p>
              <p className="gz-display mt-2 text-2xl font-bold text-white sm:text-3xl">
                {totalXp.toLocaleString("en-IN")} XP
              </p>
            </div>
          </div>
        </section>

        {/* Achievements list */}
        <section className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
            <div>
              <h2 className="gz-display text-2xl font-bold text-white">
                Achievements ({achievements.length})
              </h2>

              {achievements.length > 0 && (
                <label className="mt-3 inline-flex items-center gap-2 !text-[13px] text-slate-400">
                  <span>Sort</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="rounded-lg border border-white/10 bg-[#1c1c21] px-3 py-1.5 !text-[13px] font-semibold text-white outline-none focus:border-brand-500"
                  >
                    <option value="alphabetical">Alphabetical</option>
                    <option value="xp-high">XP (High to Low)</option>
                    <option value="unlock-high">Unlock % (Highest)</option>
                    <option value="unlock-low">Unlock % (Lowest)</option>
                  </select>
                </label>
              )}
            </div>
          </div>

          {sortedAchievements.length === 0 ? (
            <div className="mt-6 rounded-2xl bg-gz-card p-10 text-center !text-[14px] text-slate-400">
              No achievements have been added for this game yet.
            </div>
          ) : (
            <ul className="divide-y divide-white/[0.08]">
              {sortedAchievements.map((item, idx) => {
                const isHidden = /hidden achievement/i.test(item.name || "");
                const tier = TIER_STYLES[item.tier] || TIER_STYLES.bronze;

                return (
                  <li
                    key={`${item.name}-${idx}`}
                    className="flex items-center gap-5 py-5"
                  >
                    <div
                      className={[
                        "flex size-[72px] shrink-0 items-center justify-center rounded-xl ring-1",
                        isHidden
                          ? "bg-white/[0.05] text-slate-500 ring-white/[0.08]"
                          : tier.box,
                      ].join(" ")}
                    >
                      {isHidden ? (
                        <EyeOff className="size-7" />
                      ) : (
                        <Trophy className={["size-8", tier.trophy].join(" ")} />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="!text-[16px] font-bold text-white">
                        {item.name}
                      </h3>
                      {item.description && !isHidden && (
                        <p className="mt-1 !text-[14px] leading-6 text-slate-400">
                          {item.description}
                        </p>
                      )}
                      <p className="mt-2 flex flex-wrap items-center gap-2 !text-[13px] text-slate-400">
                        <span className="inline-flex items-center gap-1 font-medium text-slate-300">
                          {item.points || 0} XP
                          <Trophy className={["size-3.5", tier.trophy].join(" ")} />
                        </span>
                        {Number(item.unlockRate) > 0 && (
                          <>
                            <span className="text-white/20">|</span>
                            <span>{item.unlockRate}% of players unlock</span>
                          </>
                        )}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </PageContainer>
    </div>
  );
}

export default GameAchievements;
