import { ChevronRight, Crown } from "lucide-react";
import { Link } from "react-router-dom";

import PriceLine from "./PriceLine";
import { formatPrice } from "./discoverUtils";

/**
 * Three side-by-side top lists (Epic style):
 * small portrait thumbnail, bold title and a status/price line.
 *
 * columns = [{ title, to, items: [{ key, to, image, title, game?, price? }] }]
 */
function RankedColumns({ columns }) {
  return (
    <section
      className="
        -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-2
        [scrollbar-width:none] [&::-webkit-scrollbar]:hidden
        md:mx-0 md:grid md:grid-cols-3 md:gap-0 md:divide-x md:divide-white/[0.1]
        md:overflow-visible md:px-0 md:pb-0
      "
    >
      {columns.map((column) => (
        <div
          key={column.title}
          className="
            w-[86vw] max-w-[400px] shrink-0 snap-start
            rounded-2xl bg-gz-card p-4
            md:w-auto md:max-w-none md:shrink md:rounded-none md:bg-transparent md:p-0
            md:px-6 md:first:pl-0 md:last:pr-0
          "
        >
          <Link
            to={column.to || "/games"}
            className="group mb-4 inline-flex items-center gap-1 text-white sm:mb-5"
          >
            <h2 className="gz-display text-[19px] font-bold tracking-tight sm:text-2xl">
              {column.title}
            </h2>
            <ChevronRight className="mt-0.5 size-5 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
          </Link>

          <ul className="space-y-1.5">
            {column.items.map((item) => (
              <li key={item.key}>
                <Link
                  to={item.to}
                  className="group/row flex items-center gap-4 rounded-xl px-2 py-2 transition hover:bg-white/[0.1] -mx-2"
                >
                  <img
                    src={item.image}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    className="aspect-[3/4] h-[88px] w-[66px] shrink-0 rounded-lg bg-gz-card object-cover ring-1 ring-white/[0.08]"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="truncate !text-[15px] font-bold leading-5 text-white">
                      {item.title}
                    </p>

                    {item.game?.firstRun && (
                      <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-md bg-white/[0.1] px-2 py-0.5 !text-[11px] font-semibold text-slate-200">
                        <Crown className="size-3 text-amber-400" />
                        First Run
                      </span>
                    )}

                    <div className="mt-1.5">
                      {item.game ? (
                        <PriceLine game={item.game} />
                      ) : (
                        <span className="!text-[14px] font-semibold text-white">
                          {Number(item.price) > 0
                            ? formatPrice(item.price)
                            : "Free"}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

export default RankedColumns;
