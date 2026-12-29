import { ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import HomeHero from "../components/hero/HomeHero";
import DiscoverSections from "../components/discover/DiscoverSections";
import GameCollection from "../components/games/GameCollection";
import GameGridSkeleton from "../components/common/GameGridSkeleton";
import PageContainer from "../components/common/PageContainer";
import SectionHeader from "../components/common/SectionHeader";
import gameCategories from "../constants/categoryData";
import { getNewReleaseGames, getTrendingGames } from "../services/gameApi";

function Home() {
  const [trendingGames, setTrendingGames] = useState([]);
  const [newReleases, setNewReleases] = useState([]);
  const [loadingGames, setLoadingGames] = useState(true);
  const [gamesError, setGamesError] = useState("");

  useEffect(() => {
    const loadHomeGames = async () => {
      try {
        setLoadingGames(true);
        setGamesError("");

        const [trendingData, newReleaseData] = await Promise.all([
          getTrendingGames(),
          getNewReleaseGames(),
        ]);

        setTrendingGames(
          (trendingData.games || []).map((game) => ({
            ...game,
            id: game._id,
          })),
        );

        setNewReleases(
          (newReleaseData.games || []).map((game) => ({
            ...game,
            id: game._id,
          })),
        );
      } catch (error) {
        setGamesError(error.message || "Failed to load home games.");
      } finally {
        setLoadingGames(false);
      }
    };

    loadHomeGames();
  }, []);

  return (
    <div className="min-h-screen bg-[#101014]">
      {/* Hero */}
      <HomeHero />

      <PageContainer className="py-8 sm:py-10 lg:py-12">
        {/* =====================================================
            TRENDING
            ===================================================== */}

        <section>
          <SectionHeader
            eyebrow="Discover"
            title="Trending Now"
            description="The games GCARTZ players are playing right now."
            link={{
              label: "View All",
              to: "/trending",
            }}
          />

          {loadingGames ? (
            <GameGridSkeleton count={5} />
          ) : gamesError ? (
            <p className="py-8 text-center !text-[10px] text-slate-600">
              {gamesError}
            </p>
          ) : (
            <GameCollection games={trendingGames} />
          )}
        </section>

        {/* =====================================================
            CATEGORIES
            ===================================================== */}

        <section className="mt-10 sm:mt-12 lg:mt-14">
          <SectionHeader
            eyebrow="Explore"
            title="Browse by Genre"
            description="Find the experience that fits your mood."
            link={{
              label: "View All",
              to: "/categories",
            }}
          />

          <div
            className="
              -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-2
              [scrollbar-width:none] [&::-webkit-scrollbar]:hidden
              sm:mx-0 sm:grid sm:grid-cols-4 sm:gap-2 sm:overflow-visible sm:px-0 sm:pb-0
              lg:grid-cols-8
            "
          >
            {gameCategories.map((category) => {
              const Icon = category.icon;

              return (
                <Link
                  key={category.name}
                  to={`/categories?genre=${encodeURIComponent(category.name)}`}
                  className="
                    group
                    relative
                    min-h-[112px] w-[44vw] max-w-[190px] shrink-0 snap-start
                    sm:min-h-[94px] sm:w-auto sm:max-w-none sm:shrink
                    overflow-hidden
                    rounded-xl
                    border
                    border-white/[0.07]
                    bg-[#1c1c21]
                    p-3
                    transition-all
                    duration-200

                    hover:-translate-y-0.5
                    hover:border-brand-400/25
                    hover:bg-brand-500/[0.045]
                  "
                >
                  {/* Icon */}
                  <div
                    className="
                      flex
                      size-8
                      items-center
                      justify-center
                      rounded-lg
                      border
                      border-brand-400/10
                      bg-brand-500/10
                      text-brand-300
                      transition-all
                      duration-200

                      group-hover:border-brand-400/20
                      group-hover:bg-brand-500/15
                      group-hover:text-brand-200
                    "
                  >
                    <Icon className="size-3.5" strokeWidth={1.8} />
                  </div>

                  {/* Content */}
                  <div className="mt-3 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <h3
                        className="
                          gz-display
                          truncate
                          !text-[13px] sm:!text-[11px]
                          font-bold
                          uppercase
                          tracking-[0.06em]
                          text-slate-200
                        "
                      >
                        {category.name}
                      </h3>

                      <ChevronRight
                        className="
                          size-3
                          shrink-0
                          text-slate-700
                          transition-all
                          duration-200

                          group-hover:translate-x-0.5
                          group-hover:text-brand-300
                        "
                      />
                    </div>

                    <p
                      className="
                        mt-1
                        !text-[11px] sm:!text-[9px]
                        leading-4 sm:leading-3
                        text-slate-500
                      "
                    >
                      {category.description}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* =====================================================
            NEW RELEASES
            ===================================================== */}

        <section className="mt-10 sm:mt-12 lg:mt-14">
          <SectionHeader
            eyebrow="Just Landed"
            title="New Releases"
            description="Discover the latest additions to GCARTZ."
            link={{
              label: "All Releases",
              to: "/new-releases",
            }}
          />

          {loadingGames ? (
            <GameGridSkeleton count={5} />
          ) : gamesError ? (
            <p className="py-8 text-center !text-[10px] text-slate-600">
              {gamesError}
            </p>
          ) : (
            <GameCollection games={newReleases} />
          )}
        </section>

        {/* =====================================================
            DEALS
            ===================================================== */}

        <section className="mt-10 sm:mt-12 lg:mt-14">
          <div className="relative overflow-hidden rounded-2xl border border-brand-400/15 bg-brand-500/[0.045] p-5 sm:p-7">
            <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-brand-500/10 blur-3xl" />

            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="!text-[7px] font-bold uppercase tracking-[0.25em] text-brand-400 sm:!text-[8px]">
                  Limited Time
                </p>

                <h2 className="gz-display mt-2 text-xl font-bold tracking-tight text-white sm:text-3xl">
                  GCARTZ Deals
                </h2>

                <p className="mt-2 max-w-lg !text-[9px] leading-4 text-slate-500 sm:!text-[10px] sm:leading-5">
                  Premium titles, exceptional worlds, and limited-time prices.
                </p>
              </div>

              <Link
                to="/deals"
                className="
                  inline-flex
                  min-h-9
                  items-center
                  justify-center
                  rounded-lg
                  bg-brand-600
                  px-4
                  !text-[8px]
                  font-bold
                  uppercase
                  tracking-[0.08em]
                  text-white
                  transition
                  hover:bg-brand-500

                  sm:min-h-10
                  sm:px-5
                  sm:!text-[9px]
                "
              >
                Explore Deals
              </Link>
            </div>
          </div>
        </section>

        {/* =====================================================
            MORE TO DISCOVER (Epic-style sections)
            ===================================================== */}

        <DiscoverSections />
      </PageContainer>
    </div>
  );
}

export default Home;
