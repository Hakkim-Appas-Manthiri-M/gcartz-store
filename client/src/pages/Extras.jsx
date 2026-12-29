import { ChevronLeft, ChevronRight, Crown, Gift } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import PageContainer from "../components/common/PageContainer";
import GameGridSkeleton from "../components/common/GameGridSkeleton";
import FaqSection from "../components/store/FaqSection";
import HolidaySaleBanner from "../components/store/HolidaySaleBanner";
import { getExtrasPage } from "../services/gameApi";

const ITEMS_PER_PAGE = 8;

const EXTRAS_FAQS = [
  {
    question: "What is GCARTZ Extras?",
    answer:
      "GCARTZ Extras offers free game goodies and limited-time perks during our annual seasonal events like the Holiday Sale. Snap up free cosmetic packs, XP boosts, in-game currency, and more.",
  },
  {
    question: "How do I claim GCARTZ Extras?",
    answer:
      "Select any giveaway pack above to open its individual add-on page, review what's included, and claim it directly to your account while the Holiday Sale is active.",
  },
  {
    question: "Which games are included in GCARTZ Extras?",
    answer:
      "GCARTZ Extras spans popular free-to-play and blockbuster titles across the store, with free gaming add-ons available for the duration of the Holiday Sale.",
  },
  {
    question: "Do I need to own the base game to claim Extras?",
    answer:
      "Yes — most cosmetic packs, skins, and currency bundles require owning the corresponding base game in your GCARTZ library.",
  },
];

function Extras() {
  const [extras, setExtras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await getExtrasPage();
        if (!cancelled) setExtras(data.extras || []);
      } catch (err) {
        if (!cancelled) setError(err.message || "Failed to load GCARTZ Extras.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  const totalPages = Math.max(1, Math.ceil(extras.length / ITEMS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const visibleExtras = extras.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const changePage = (nextPage) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[#101014] pb-20">
      <PageContainer className="space-y-14 py-8 sm:space-y-16 sm:py-12">
        {/* Header */}
        <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="gz-display text-4xl font-black tracking-tight text-white sm:text-5xl">
              GCARTZ Extras
            </h1>
            <p className="mt-4 max-w-2xl !text-[15px] leading-7 text-slate-400">
              Unlock free cosmetic packs, exclusive perks and more with GCARTZ
              Extras during Holiday Sale, available until January 7, 11am ET.
            </p>
          </div>

          {!loading && extras.length > 0 && (
            <p className="shrink-0 !text-[13px] font-medium tabular-nums text-slate-400">
              Showing {startIndex + 1}–
              {Math.min(startIndex + ITEMS_PER_PAGE, extras.length)} of{" "}
              {extras.length} Extras
            </p>
          )}
        </header>

        {/* Grid */}
        {loading ? (
          <GameGridSkeleton count={8} columns={4} />
        ) : error ? (
          <p className="py-12 text-center !text-[14px] text-slate-400">{error}</p>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
              {visibleExtras.map((item) => (
                <Link
                  key={`${item.parentSlug}-${item.slug}`}
                  to={`/games/${item.parentSlug}/add-ons/${item.slug}`}
                  className="group block min-w-0"
                >
                  <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-gradient-to-b from-[#0b0d38] via-[#2b1478]/80 to-[#1d4ed8] ring-1 ring-white/[0.08] transition duration-300 group-hover:ring-white/30">
                    <img
                      src={item.parentImage || item.image}
                      alt={item.name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-white/0 transition-colors duration-300 group-hover:bg-white/[0.12]"
                    />

                    {/* Subtle Holiday Extras footer trim */}
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#1e3a8a]/95 via-[#312e81]/60 to-transparent" />
                    <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-md bg-white/95 px-2 py-0.5 !text-[10px] font-extrabold uppercase tracking-[0.06em] !text-slate-950 shadow">
                      <Gift className="size-3" />
                      Extra
                    </span>
                  </div>

                  <p className="mt-3 !text-[11px] font-medium text-slate-400">
                    Add-On
                  </p>

                  <h2 className="mt-1 line-clamp-2 !text-[15px] font-bold leading-5 text-white transition-colors group-hover:text-brand-300">
                    {item.name}
                  </h2>

                  {item.firstRun && (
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

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => changePage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  aria-label="Previous page"
                  className="flex size-10 items-center justify-center rounded-lg bg-white/[0.08] text-slate-200 transition hover:bg-white/[0.16] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="size-4" />
                </button>

                {Array.from({ length: totalPages }).map((_, idx) => {
                  const pageNum = idx + 1;
                  const active = pageNum === currentPage;

                  return (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => changePage(pageNum)}
                      aria-current={active ? "page" : undefined}
                      className={[
                        "flex size-10 items-center justify-center rounded-lg !text-[13px] font-bold transition",
                        active
                          ? "bg-[#26bbff] !text-black"
                          : "bg-white/[0.08] text-slate-200 hover:bg-white/[0.16]",
                      ].join(" ")}
                    >
                      {pageNum}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() =>
                    changePage(Math.min(totalPages, currentPage + 1))
                  }
                  disabled={currentPage === totalPages}
                  aria-label="Next page"
                  className="flex size-10 items-center justify-center rounded-lg bg-white/[0.08] text-slate-200 transition hover:bg-white/[0.16] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight className="size-4" />
                </button>
              </div>
            )}
          </>
        )}

        {/* Holiday Sale Banner */}
        <HolidaySaleBanner />

        {/* FAQ */}
        <FaqSection title="GCARTZ Extras FAQ" items={EXTRAS_FAQS} />

        <div className="border-t border-white/[0.08] pt-6">
          <p className="!text-[12px] text-slate-500">
            * The lowest price offered on GCARTZ in the last 30 days before discount
          </p>
        </div>
      </PageContainer>
    </div>
  );
}

export default Extras;
