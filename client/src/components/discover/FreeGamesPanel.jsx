import { Gift } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  formatCountdown,
  formatRolloverDate,
  getGamePath,
  getNextRollover,
  getWideImage,
} from "./discoverUtils";

/**
 * "Free Games" panel: this week's free game + a mystery tile that
 * counts down to the next weekly rollover.
 */
function FreeGamesPanel({ game }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);

    return () => window.clearInterval(timer);
  }, []);

  const rollover = getNextRollover(now);
  const claimUntil = game?.freeUntil ? new Date(game.freeUntil).getTime() : 0;

  // Show the real end date while it is still in the future, otherwise roll forward
  const endsAt = claimUntil > now ? claimUntil : rollover;

  return (
    <section>
      <div className="overflow-hidden rounded-2xl bg-gz-card p-4 sm:p-7">
        <div className="mb-5 flex items-center justify-between gap-4 sm:mb-6">
          <h2 className="gz-display flex items-center gap-3 text-[19px] font-bold text-white sm:text-2xl">
            <Gift className="size-5 sm:size-6" />
            Free Games
          </h2>

          <Link
            to="/free-games"
            className="shrink-0 rounded-lg border border-white/15 px-4 py-2 !text-[12px] font-bold text-slate-200 transition hover:border-white/40 hover:bg-white/[0.06]"
          >
            View More
          </Link>
        </div>

        <div className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0">
          {/* Free now */}
          {game && (
            <Link
              to={getGamePath(game)}
              className="group block w-[82vw] max-w-[340px] shrink-0 snap-start sm:w-auto sm:max-w-none sm:min-w-0"
            >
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
                    className="pointer-events-none absolute inset-0 bg-white/0 transition-colors duration-300 group-hover:bg-white/[0.14]"
                  />
                </div>

                <div className="bg-[#26bbff] py-2 text-center !text-[12px] font-extrabold uppercase tracking-[0.04em] !text-black">
                  Free Now
                </div>
              </div>

              <h3 className="mt-4 !text-[17px] font-bold text-white">
                {game.title}
              </h3>

              <p className="mt-1 !text-[14px] text-slate-400">
                Free Now - {formatRolloverDate(endsAt)}
              </p>
            </Link>
          )}

          {/* Mystery game */}
          <div className="w-[82vw] max-w-[340px] shrink-0 snap-start sm:w-auto sm:max-w-none sm:min-w-0">
            <Link
              to="/free-games"
              className="group block overflow-hidden rounded-xl bg-black ring-1 ring-white/[0.08]"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-[#0a0b24]">
                <img
                  src="/images/mystery-game-cover.jpg"
                  alt="Mystery Game"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-white/0 transition-colors duration-300 group-hover:bg-white/[0.14]"
                />
              </div>

              <div className="bg-black py-2 text-center !text-[12px] font-extrabold uppercase tracking-[0.04em] text-white">
                Mystery Game
              </div>
            </Link>

            <p className="mt-4 text-center !text-[16px] tabular-nums text-slate-300 sm:mt-7">
              Unlocking in {formatCountdown(rollover - now)}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default FreeGamesPanel;
