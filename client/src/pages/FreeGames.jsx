import { ChevronLeft, ChevronRight, Crown, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import PageContainer from "../components/common/PageContainer";
import SlowLoadSpinner from "../components/common/SlowLoadSpinner";
import HolidaySaleBanner from "../components/store/HolidaySaleBanner";
import HorizontalCarousel from "../components/store/HorizontalCarousel";
import {
  formatCountdown,
  formatRolloverDate,
  getGamePath,
  getNextRollover,
  getWideImage,
} from "../components/discover/discoverUtils";
import { getFreeGamesPage } from "../services/gameApi";

const EXTRAS_PAGE_SIZE = 6;

function FreeGamesSkeleton() {
  return (
    <PageContainer className="relative space-y-14 py-8 sm:space-y-16 sm:py-12">
      <div className="animate-pulse space-y-14 sm:space-y-16">
        <div>
          <div className="h-3.5 w-24 rounded bg-white/[0.06]" />
          <div className="mt-2 h-11 w-64 rounded-lg bg-white/[0.08] sm:h-12" />
          <div className="mt-4 h-4 max-w-2xl rounded bg-white/[0.05]" />
          <div className="mt-2 h-4 max-w-lg rounded bg-white/[0.04]" />
        </div>

        {/* Free Now + Mystery Game */}
        <div className="grid gap-6 sm:grid-cols-2">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i}>
              <div className="overflow-hidden rounded-xl bg-black/40">
                <div className="aspect-video w-full bg-white/[0.05]" />
                <div className="h-8 w-full bg-white/[0.08]" />
              </div>
              <div className="mt-4 h-5 w-44 rounded bg-white/[0.07]" />
              <div className="mt-2 h-4 w-56 rounded bg-white/[0.05]" />
            </div>
          ))}
        </div>

        {/* Holiday Sale banner */}
        <div className="h-72 rounded-2xl bg-white/[0.04] sm:h-80" />

        {/* Extras 2x3 */}
        <div className="grid gap-8 lg:grid-cols-[310px_minmax(0,1fr)] lg:items-center">
          <div className="aspect-square rounded-2xl bg-white/[0.05]" />
          <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4 p-2">
                <div className="size-[74px] shrink-0 rounded-xl bg-white/[0.05]" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-3/4 rounded bg-white/[0.07]" />
                  <div className="h-3 w-12 rounded bg-white/[0.05]" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <SlowLoadSpinner />
    </PageContainer>
  );
}

function FreeToPlayCard({ game }) {
  return (
    <Link to={getGamePath(game)} className="group block min-w-0">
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

      <h3 className="mt-1 line-clamp-2 !text-[15px] font-bold leading-5 text-white transition-colors group-hover:text-brand-300">
        {game.title}
      </h3>

      {game.firstRun && (
        <span className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-white/[0.1] px-2 py-0.5 !text-[11px] font-semibold text-slate-200">
          <Crown className="size-3 text-amber-400" />
          First Run
        </span>
      )}

      <p className="mt-2 !text-[14px] font-semibold text-white">Free</p>
    </Link>
  );
}

function RankedF2PColumn({ title, sort, games = [] }) {
  return (
    <div className="min-w-0 md:px-6 md:first:pl-0 md:last:pr-0">
      <Link
        to={`/top-free-to-play?sort=${sort}`}
        className="group mb-5 inline-flex items-center gap-1 text-white"
      >
        <h2 className="gz-display text-[19px] font-bold tracking-tight sm:text-[21px]">
          {title}
        </h2>
        <ChevronRight className="mt-0.5 size-5 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
      </Link>

      <ul className="space-y-1.5">
        {games.map((game) => (
          <li key={game._id}>
            <Link
              to={getGamePath(game)}
              className="-mx-2 flex items-center gap-4 rounded-xl px-2 py-2 transition hover:bg-white/[0.08]"
            >
              <img
                src={game.portraitImage || game.image}
                alt=""
                aria-hidden="true"
                loading="lazy"
                className="aspect-[3/4] h-[84px] w-[63px] shrink-0 rounded-lg bg-gz-card object-cover ring-1 ring-white/[0.08]"
              />

              <div className="min-w-0 flex-1">
                <p className="truncate !text-[15px] font-bold text-white">
                  {game.title}
                </p>
                <p className="mt-1 !text-[13px] font-medium text-slate-300">
                  Free
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function FreeGames() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [now, setNow] = useState(() => Date.now());
  const [extrasPage, setExtrasPage] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        setLoading(true);
        setError("");
        const result = await getFreeGamesPage();
        if (!cancelled) setData(result);
      } catch (err) {
        if (!cancelled) setError(err.message || "Failed to load free games.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <FreeGamesSkeleton />;

  if (error || !data) {
    return (
      <PageContainer className="py-20 text-center">
        <p className="!text-[14px] text-slate-400">
          {error || "Unable to load free games right now."}
        </p>
      </PageContainer>
    );
  }

  const {
    freeNow,
    spotlight = [],
    topFreeToPlay = [],
    extras = [],
    topDemos = [],
    topSellingF2P = [],
    mostPopularF2P = [],
    mostPlayedF2P = [],
  } = data;

  const rollover = getNextRollover(now);
  const claimUntil = freeNow?.freeUntil ? new Date(freeNow.freeUntil).getTime() : 0;
  const endsAt = claimUntil > now ? claimUntil : rollover;

  const totalExtraPages = Math.max(1, Math.ceil(extras.length / EXTRAS_PAGE_SIZE));
  const clampedExtrasPage = Math.min(Math.max(0, extrasPage), totalExtraPages - 1);
  const isFirstExtrasPage = clampedExtrasPage === 0;
  const isLastExtrasPage = clampedExtrasPage >= totalExtraPages - 1;
  const visibleExtras = extras.slice(
    clampedExtrasPage * EXTRAS_PAGE_SIZE,
    clampedExtrasPage * EXTRAS_PAGE_SIZE + EXTRAS_PAGE_SIZE
  );

  return (
    <div className="min-h-screen bg-[#101014] pb-20">
      <PageContainer className="space-y-14 py-8 sm:space-y-16 sm:py-12">
        {/* =====================================================
            HEADER
        ===================================================== */}
        <header>
          <p className="!text-[13px] font-bold text-slate-200">Play More</p>
          <h1 className="gz-display mt-1 text-4xl font-black tracking-tight text-white sm:text-5xl">
            Free Games
          </h1>
          <p className="mt-4 max-w-2xl !text-[15px] leading-7 text-slate-400">
            GCARTZ gives you a free game every week. Come back often for the
            exclusive offers. Download a free game to play or join a
            free-to-play game community today.
          </p>
        </header>

        {/* =====================================================
            WEEKLY FREE NOW + MYSTERY GAME
        ===================================================== */}
        <section className="grid gap-6 sm:grid-cols-2">
          {freeNow && (
            <Link to={getGamePath(freeNow)} className="group block min-w-0">
              <div className="overflow-hidden rounded-xl bg-black ring-1 ring-white/[0.08]">
                <div className="relative aspect-video w-full overflow-hidden">
                  <img
                    src={getWideImage(freeNow)}
                    alt={freeNow.title}
                    className="h-full w-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-white/0 transition-colors duration-300 group-hover:bg-white/[0.14]"
                  />
                </div>
                <div className="bg-[#26bbff] py-2 text-center !text-[12px] font-extrabold uppercase tracking-[0.06em] !text-black">
                  Free Now
                </div>
              </div>

              <h2 className="mt-4 !text-[18px] font-bold text-white">
                {freeNow.title}
              </h2>
              <p className="mt-1 !text-[14px] text-slate-400">
                Free Now - {formatRolloverDate(endsAt)}
              </p>
            </Link>
          )}

          <div className="min-w-0">
            <div className="group overflow-hidden rounded-xl bg-black ring-1 ring-white/[0.08]">
              <div className="relative aspect-video w-full overflow-hidden bg-[#0a0b24]">
                <img
                  src="/images/mystery-game-cover.jpg"
                  alt="Mystery Game"
                  className="h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-white/0 transition-colors duration-300 group-hover:bg-white/[0.14]"
                />
              </div>

              <div className="bg-black py-2 text-center !text-[12px] font-extrabold uppercase tracking-[0.06em] text-white">
                Mystery Game
              </div>
            </div>

            <p className="mt-4 text-center !text-[16px] font-medium tabular-nums text-slate-300 sm:mt-6">
              Unlocking in {formatCountdown(rollover - now)}
            </p>
          </div>
        </section>

        {/* =====================================================
            HOLIDAY SALE BANNER
        ===================================================== */}
        <HolidaySaleBanner />

        {/* =====================================================
            GCARTZ EXTRAS (EPIC EXTRAS STYLE)
        ===================================================== */}
        {extras.length > 0 && (
          <section>
            <div className="mb-4 flex items-center justify-end gap-3">
              <span className="!text-[12px] font-medium tabular-nums text-slate-400">
                Page {clampedExtrasPage + 1} / {totalExtraPages}
              </span>
              <button
                type="button"
                disabled={isFirstExtrasPage}
                onClick={() => setExtrasPage((current) => Math.max(0, current - 1))}
                aria-label="Previous extras"
                className="flex size-8 items-center justify-center rounded-full bg-white/[0.08] text-slate-200 transition hover:bg-white/[0.16] hover:text-white disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-white/[0.08] disabled:hover:text-slate-200"
              >
                <ChevronLeft className="size-4" />
              </button>
              <button
                type="button"
                disabled={isLastExtrasPage}
                onClick={() =>
                  setExtrasPage((current) =>
                    Math.min(totalExtraPages - 1, current + 1)
                  )
                }
                aria-label="Next extras"
                className="flex size-8 items-center justify-center rounded-full bg-white/[0.08] text-slate-200 transition hover:bg-white/[0.16] hover:text-white disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-white/[0.08] disabled:hover:text-slate-200"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>

            <div className="grid gap-8 lg:grid-cols-[310px_minmax(0,1fr)] lg:items-center">
              {/* Featured Extras card */}
              <div className="relative flex aspect-square flex-col items-center justify-center overflow-hidden rounded-2xl border border-indigo-400/20 bg-gradient-to-b from-[#0b0d38] via-[#2b1478] to-[#1e3a8a] p-6 text-center shadow-2xl">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-35"
                  style={{
                    backgroundImage:
                      "radial-gradient(circle at 22% 24%, #fff 1px, transparent 1.5px), radial-gradient(circle at 75% 18%, #fde68a 1.4px, transparent 2px), radial-gradient(circle at 50% 60%, #93c5fd 1px, transparent 1.6px)",
                    backgroundSize: "70px 70px, 90px 90px, 60px 60px",
                  }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#2563eb] via-[#60a5fa] to-[#dbeafe]/90 opacity-90"
                  style={{
                    clipPath:
                      "polygon(0 45%, 22% 30%, 50% 42%, 78% 28%, 100% 40%, 100% 100%, 0 100%)",
                  }}
                />

                <div className="relative z-10 flex flex-col items-center">
                  <Sparkles className="mb-2 size-7 text-amber-300" />
                  <h2 className="gz-display text-4xl font-black uppercase leading-[0.95] text-white drop-shadow-[0_4px_0_rgba(30,27,75,0.95)]">
                    <span className="bg-gradient-to-b from-amber-200 to-orange-400 bg-clip-text text-transparent">
                      GCARTZ
                    </span>
                    <br />
                    <span className="bg-gradient-to-b from-amber-200 to-orange-500 bg-clip-text text-transparent">
                      Extras
                    </span>
                  </h2>

                  <Link
                    to="/extras"
                    className="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-white px-7 !text-[14px] font-bold !text-slate-950 shadow-lg transition hover:bg-slate-100"
                  >
                    Claim Now
                  </Link>
                </div>
              </div>

              {/* 2x3 Extras list */}
              <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                {visibleExtras.map((item) => (
                  <Link
                    key={`${item.parentSlug}-${item.slug}`}
                    to={`/games/${item.parentSlug}/add-ons/${item.slug}`}
                    className="group flex items-center gap-4 rounded-xl p-2 transition hover:bg-white/[0.06]"
                  >
                    <img
                      src={item.parentImage || item.image}
                      alt={item.name}
                      loading="lazy"
                      className="size-[74px] shrink-0 rounded-xl bg-gz-card object-cover ring-1 ring-white/[0.08] transition group-hover:ring-white/25"
                    />

                    <div className="min-w-0 flex-1">
                      <h3 className="truncate !text-[15px] font-bold text-white transition-colors group-hover:text-brand-300">
                        {item.name}
                      </h3>

                      {item.firstRun && (
                        <span className="mt-1 inline-flex items-center gap-1 rounded bg-white/[0.1] px-1.5 py-0.5 !text-[10px] font-semibold text-slate-200">
                          <Crown className="size-3 text-amber-400" />
                          First Run
                        </span>
                      )}

                      <p className="mt-1 !text-[13px] text-slate-300">Free</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* =====================================================
            TWO FEATURED FREE-TO-PLAY SPOTLIGHTS
        ===================================================== */}
        {spotlight.length > 0 && (
          <section className="grid gap-8 md:grid-cols-2">
            {spotlight.map((game) => (
              <article key={game._id} className="group flex flex-col">
                <Link
                  to={getGamePath(game)}
                  className="relative overflow-hidden rounded-xl bg-black ring-1 ring-white/[0.08]"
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

                <h2 className="gz-display mt-5 text-[22px] font-bold text-white">
                  {game.title}
                </h2>
                <p className="mt-2 line-clamp-2 !text-[14px] leading-6 text-slate-400">
                  {game.description}
                </p>

                <div className="mt-auto pt-5">
                  <Link
                    to={getGamePath(game)}
                    className="inline-flex h-10 items-center justify-center rounded-lg bg-white/[0.12] px-5 !text-[13px] font-bold !text-white transition hover:bg-white/[0.2]"
                  >
                    Play Now
                  </Link>
                </div>
              </article>
            ))}
          </section>
        )}

        {/* =====================================================
            TOP FREE TO PLAY
        ===================================================== */}
        {topFreeToPlay.length > 0 && (
          <section>
            <div className="mb-6 flex items-center justify-between gap-4">
              <h2 className="gz-display text-xl font-bold tracking-tight text-white sm:text-2xl">
                Top Free to Play
              </h2>

              <Link
                to="/top-free-to-play"
                className="shrink-0 rounded-lg border border-white/15 px-4 py-2 !text-[12px] font-bold text-slate-200 transition hover:border-white/40 hover:bg-white/[0.06]"
              >
                View More
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
              {topFreeToPlay.slice(0, 24).map((game) => (
                <FreeToPlayCard key={game._id} game={game} />
              ))}
            </div>
          </section>
        )}

        {/* =====================================================
            TOP DEMOS CAROUSEL
        ===================================================== */}
        {topDemos.length > 0 && (
          <HorizontalCarousel title="Top Demos">
            {topDemos.map((game) => (
              <Link
                key={game._id}
                to={`${getGamePath(game)}#demo`}
                className="group w-[46vw] max-w-[240px] shrink-0 snap-start sm:w-[210px] md:w-[calc((100%-64px)/5)] md:max-w-none"
              >
                <div className="relative overflow-hidden rounded-xl bg-gz-card ring-1 ring-white/[0.06] transition group-hover:ring-white/25">
                  <img
                    src={game.portraitImage || game.image}
                    alt={game.demo?.name || `${game.title} Demo`}
                    loading="lazy"
                    className="aspect-[3/4] w-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-white/0 transition-colors duration-300 group-hover:bg-white/[0.12]"
                  />
                  <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 rounded bg-black/75 px-2.5 py-0.5 !text-[10px] font-extrabold uppercase tracking-[0.14em] text-white backdrop-blur-sm">
                    Demo
                  </span>
                </div>

                <p className="mt-3 !text-[11px] font-medium text-slate-400">
                  Demo
                </p>
                <h3 className="mt-1 line-clamp-2 !text-[14px] font-bold leading-5 text-white group-hover:text-brand-300">
                  {game.demo?.name || `${game.title} - Demo`}
                </h3>
              </Link>
            ))}
          </HorizontalCarousel>
        )}

        {/* =====================================================
            3-COLUMN RANKED FREE-TO-PLAY LISTS
        ===================================================== */}
        {(topSellingF2P.length > 0 ||
          mostPopularF2P.length > 0 ||
          mostPlayedF2P.length > 0) && (
          <section className="grid gap-10 md:grid-cols-3 md:gap-0 md:divide-x md:divide-white/[0.1]">
            <RankedF2PColumn
              title="Top Selling Free-to-Play"
              sort="selling"
              games={topSellingF2P}
            />
            <RankedF2PColumn
              title="Most Popular Free-to-Play"
              sort="popular"
              games={mostPopularF2P}
            />
            <RankedF2PColumn
              title="Most Played Free-to-Play"
              sort="played"
              games={mostPlayedF2P}
            />
          </section>
        )}

        <div className="border-t border-white/[0.08] pt-6">
          <p className="!text-[12px] text-slate-500">
            * The lowest price offered on GCARTZ in the last 30 days before discount
          </p>
        </div>
      </PageContainer>
    </div>
  );
}

export default FreeGames;
