import { Percent, ShoppingBag, LayoutGrid } from "lucide-react";
import { Link } from "react-router-dom";

import SnapRow from "./SnapRow";

const TILES = [
  {
    title: "Sales & Specials",
    text: "Save big on hit titles and hidden gems. There's always something on sale at GCARTZ!",
    cta: "Browse",
    to: "/deals",
    icon: Percent,
    gradient: "from-[#1c1a6b] via-[#23308f] to-[#2b5fc7]",
  },
  {
    title: "Free Games",
    text: "Explore free and free-to-play games from our collection. Come back every Thursday for a new free game!",
    cta: "Play Now",
    to: "/free-games",
    icon: ShoppingBag,
    gradient: "from-[#221a77] via-[#1f4a8a] to-[#2c8a6a]",
  },
  {
    title: "Browse Genres",
    text: "Action, adventure, racing, survival and more. Find the experience that fits your mood.",
    cta: "Browse",
    to: "/categories",
    icon: LayoutGrid,
    gradient: "from-[#201a72] via-[#43299b] to-[#8a2fb5]",
  },
];

function PromoTiles() {
  return (
    <section>
      <SnapRow>
        {TILES.map(({ title, text, cta, to, icon: Icon, gradient }) => (
          <div key={title} className="flex h-full min-w-0 flex-col">
            <Link
              to={to}
              className={`group relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br ${gradient}`}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-white/0 transition-colors duration-300 group-hover:bg-white/[0.12]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-25"
                style={{
                  backgroundImage:
                    "linear-gradient(rgba(255,255,255,.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.4) 1px, transparent 1px)",
                  backgroundSize: "32px 32px",
                }}
              />

              <Icon
                className="relative size-20 text-white/90 drop-shadow-[0_0_24px_rgba(143,201,255,0.6)] sm:size-24"
                strokeWidth={1.1}
                strokeDasharray="3 3"
              />
            </Link>

            <h3 className="gz-display mt-4 text-[22px] font-bold text-white">
              {title}
            </h3>

            <p className="mt-2 !text-[14px] leading-6 text-slate-400">{text}</p>

            <div className="mt-auto pt-5">
              <Link
                to={to}
                className="inline-flex h-11 items-center rounded-lg bg-white/[0.1] px-5 !text-[14px] font-bold !text-white transition hover:bg-white/[0.16]"
              >
                {cta}
              </Link>
            </div>
          </div>
        ))}
      </SnapRow>
    </section>
  );
}

export default PromoTiles;
