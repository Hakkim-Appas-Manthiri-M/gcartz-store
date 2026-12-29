import { useEffect, useState } from "react";

import GameCollection from "../games/GameCollection";
import SectionHeader from "../common/SectionHeader";
import SlowLoadSpinner from "../common/SlowLoadSpinner";
import { getDiscoverSections } from "../../services/gameApi";

import DealsOfTheWeek from "./DealsOfTheWeek";
import FreeGamesPanel from "./FreeGamesPanel";
import PromoTiles from "./PromoTiles";
import RankedColumns from "./RankedColumns";
import SpotlightTrio from "./SpotlightTrio";
import { toGameItems } from "./discoverUtils";

const withId = (games = []) => games.map((game) => ({ ...game, id: game._id }));

function DiscoverSkeleton() {
  return (
    <div className="relative space-y-12 sm:space-y-16" aria-label="Loading more games">
      {/* Free Games panel skeleton */}
      <div className="animate-pulse rounded-2xl bg-gz-card p-4 sm:p-7">
        <div className="mb-5 flex items-center justify-between gap-4 sm:mb-6">
          <div className="h-7 w-40 rounded-lg bg-white/[0.07]" />
          <div className="h-9 w-24 rounded-lg bg-white/[0.06]" />
        </div>

        <div className="grid gap-5 sm:grid-cols-2 sm:gap-6">
          {Array.from({ length: 2 }).map((_, index) => (
            <div key={index}>
              <div className="overflow-hidden rounded-xl bg-black/40">
                <div className="aspect-video w-full bg-white/[0.05]" />
                <div className="h-8 w-full bg-white/[0.08]" />
              </div>
              <div className="mt-4 h-4 w-1/2 rounded bg-white/[0.07]" />
              <div className="mt-2 h-3.5 w-2/3 rounded bg-white/[0.05]" />
            </div>
          ))}
        </div>
      </div>

      {/* Deals of the Week 3-column skeleton */}
      <div className="grid animate-pulse gap-6 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index}>
            <div className="overflow-hidden rounded-xl bg-black/40">
              <div className="aspect-video w-full bg-white/[0.05]" />
              <div className="h-9 w-full bg-white/[0.07]" />
            </div>
            <div className="mt-4 h-5 w-3/4 rounded bg-white/[0.07]" />
            <div className="mt-3 flex items-center gap-2">
              <div className="h-6 w-12 rounded-md bg-white/[0.07]" />
              <div className="h-4 w-16 rounded bg-white/[0.05]" />
            </div>
          </div>
        ))}
      </div>

      {/* Ranked columns 3-up skeleton */}
      <div className="grid animate-pulse gap-6 md:grid-cols-3 md:gap-0 md:divide-x md:divide-white/[0.08]">
        {Array.from({ length: 3 }).map((_, col) => (
          <div key={col} className="space-y-4 md:px-6 md:first:pl-0 md:last:pr-0">
            <div className="h-6 w-44 rounded bg-white/[0.07]" />
            {Array.from({ length: 5 }).map((__, row) => (
              <div key={row} className="flex items-center gap-4">
                <div className="h-[88px] w-[66px] shrink-0 rounded-lg bg-white/[0.05]" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-3/4 rounded bg-white/[0.07]" />
                  <div className="h-3.5 w-1/3 rounded bg-white/[0.05]" />
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

      <SlowLoadSpinner />
    </div>
  );
}

/**
 * Epic-style discovery sections that follow the main home content.
 * Everything comes from one request: GET /api/games/discover
 */
function DiscoverSections() {
  const [sections, setSections] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const data = await getDiscoverSections();

        if (!cancelled) setSections(data.sections || null);
      } catch {
        // The main home content still works without these sections.
        if (!cancelled) setSections(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="mt-12 sm:mt-16">
        <DiscoverSkeleton />
      </div>
    );
  }

  if (!sections) return null;

  const addOnItems = (sections.topAddOns || []).map((addOn) => ({
    key: `${addOn.parentId}-${addOn.slug || addOn.name}`,
    to: `/games/${addOn.parentSlug || addOn.parentId}/add-ons/${
      addOn.slug ||
      String(addOn.name || "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
    }`,
    image: addOn.parentImage,
    title: addOn.name,
    price: addOn.price,
  }));

  const hasItems = (list) => Array.isArray(list) && list.length > 0;

  return (
    <div className="mt-12 space-y-12 sm:mt-16 sm:space-y-16">
      {/* Free games */}
      <FreeGamesPanel game={sections.freeNow} />

      {/* Deals of the week */}
      <DealsOfTheWeek games={sections.dealsOfTheWeek} />

      {/* Coming soon / wishlisted / new releases */}
      <RankedColumns
        columns={[
          {
            title: "Coming Soon",
            to: "/games",
            items: toGameItems(sections.comingSoon),
          },
          {
            title: "Top Upcoming Wishlisted",
            to: "/games",
            items: toGameItems(sections.topUpcomingWishlisted),
          },
          {
            title: "Top New Releases",
            to: "/new-releases",
            items: toGameItems(sections.topNewReleases),
          },
        ]}
      />

      {/* Spotlight */}
      <SpotlightTrio games={sections.spotlight} />

      {/* Top sellers / rated / free to play */}
      <RankedColumns
        columns={[
          {
            title: "Top Sellers",
            to: "/most-popular",
            items: toGameItems(sections.topSellers),
          },
          {
            title: "Top Player Rated",
            to: "/games",
            items: toGameItems(sections.topPlayerRated),
          },
          {
            title: "Top Free to Play",
            to: "/top-free-to-play",
            items: toGameItems(sections.topFreeToPlay),
          },
        ]}
      />

      {/* First run */}
      {hasItems(sections.firstRun) && (
        <section>
          <SectionHeader
            title="Featured from GCARTZ First Run"
            link={{ to: "/games", label: "View All" }}
          />
          <GameCollection games={withId(sections.firstRun)} />
        </section>
      )}

      {/* Add-ons / most played / demos */}
      <RankedColumns
        columns={[
          { title: "Top Add-Ons", to: "/extras", items: addOnItems },
          {
            title: "Most Played",
            to: "/games",
            items: toGameItems(sections.mostPlayed),
          },
          hasItems(sections.topDemos) && sections.topDemos.length >= 3
            ? {
                title: "Top Demos",
                to: "/free-games",
                items: toGameItems(sections.topDemos),
              }
            : {
                title: "Biggest Discounts",
                to: "/holiday-sale",
                items: toGameItems(sections.biggestDiscounts),
              },
        ]}
      />

      {/* Most popular */}
      {hasItems(sections.mostPopular) && (
        <section>
          <SectionHeader
            title="Most Popular"
            link={{ to: "/most-popular", label: "View All" }}
          />
          <GameCollection games={withId(sections.mostPopular)} />
        </section>
      )}

      {/* Recently updated */}
      {hasItems(sections.recentlyUpdated) && (
        <section>
          <SectionHeader title="Recently Updated" />
          <GameCollection games={withId(sections.recentlyUpdated)} />
        </section>
      )}

      {/* Promo tiles */}
      <PromoTiles />
    </div>
  );
}

export default DiscoverSections;
