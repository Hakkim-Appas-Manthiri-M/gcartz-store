import {
  Bookmark,
  CircleUserRound,
  Download,
  Home,
  Library,
  Settings,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";

import { getActiveFlashSale } from "../../services/gameApi";

const navigationItems = [
  {
    label: "Home",
    to: "/",
    icon: Home,
  },
  {
    label: "Store",
    to: "/games",
    icon: ShoppingBag,
  },
  {
    label: "Library",
    to: "/library",
    icon: Library,
  },
  {
    label: "Wishlist",
    to: "/wishlist",
    icon: Bookmark,
  },
  {
    label: "Profile",
    to: "/profile",
    icon: CircleUserRound,
  },
  {
    label: "Downloads",
    to: "/downloads",
    icon: Download,
  },
  {
    label: "Settings",
    to: "/settings",
    icon: Settings,
  },
];

function formatCountdown(remainingMs) {
  if (remainingMs <= 0) return "00 : 00 : 00";

  const totalSeconds = Math.floor(remainingMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n) => String(n).padStart(2, "0");

  if (days > 0) {
    return `${days}d ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }

  return `${pad(hours)} : ${pad(minutes)} : ${pad(seconds)}`;
}

function Sidebar() {
  const [flashSale, setFlashSale] = useState(null);
  const [remainingMs, setRemainingMs] = useState(0);

  const loadFlashSale = useCallback(async () => {
    try {
      const data = await getActiveFlashSale();
      const item = data?.flashSale || null;
      setFlashSale(item);

      if (item?.flashSaleEndsAt) {
        const end = new Date(item.flashSaleEndsAt).getTime();
        const serverNow = data?.serverTime ? new Date(data.serverTime).getTime() : Date.now();
        setRemainingMs(Math.max(0, end - serverNow));
      } else {
        setRemainingMs(0);
      }
    } catch {
      setFlashSale(null);
      setRemainingMs(0);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const fetchInitial = async () => {
      try {
        const data = await getActiveFlashSale();
        if (cancelled) return;
        const item = data?.flashSale || null;
        setFlashSale(item);

        if (item?.flashSaleEndsAt) {
          const end = new Date(item.flashSaleEndsAt).getTime();
          const serverNow = data?.serverTime ? new Date(data.serverTime).getTime() : end;
          setRemainingMs(Math.max(0, end - serverNow));
        } else {
          setRemainingMs(0);
        }
      } catch {
        if (!cancelled) {
          setFlashSale(null);
          setRemainingMs(0);
        }
      }
    };

    fetchInitial();

    const handleRefresh = () => {
      loadFlashSale();
    };

    window.addEventListener("gcartz:flash-sale-updated", handleRefresh);
    return () => {
      cancelled = true;
      window.removeEventListener("gcartz:flash-sale-updated", handleRefresh);
    };
  }, [loadFlashSale]);

  useEffect(() => {
    if (!flashSale?.flashSaleEndsAt) return undefined;

    const endMs = new Date(flashSale.flashSaleEndsAt).getTime();

    const tick = () => {
      const next = Math.max(0, endMs - Date.now());
      setRemainingMs(next);

      if (next === 0) {
        loadFlashSale();
      }
    };

    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [flashSale?.flashSaleEndsAt, loadFlashSale]);

  const flashDiscount = Number(flashSale?.flashSaleDiscount || flashSale?.discount || 0);
  const flashLink = flashSale ? `/games/${flashSale.slug || flashSale._id}` : "/deals";

  return (
    <aside className="fixed bottom-0 left-0 top-16 z-40 hidden w-[152px] border-r border-white/[0.07] bg-[#131317] lg:block">
      <div className="flex h-full flex-col px-2.5 py-5">
        <nav className="space-y-1">
          {navigationItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  [
                    "group relative flex h-10 items-center gap-3 rounded-lg px-3 text-[9px] font-semibold uppercase tracking-[0.04em] transition-all duration-200",
                    isActive
                      ? "bg-brand-500/[0.10] text-white"
                      : "text-slate-500 hover:bg-white/[0.035] hover:text-slate-200",
                  ].join(" ")
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute left-0 top-2.5 h-5 w-0.5 rounded-full bg-brand-400 shadow-[0_0_10px_rgba(0,116,228,0.8)]" />
                    )}

                    <Icon
                      className={[
                        "size-[16px] shrink-0 transition-colors",
                        isActive
                          ? "text-brand-300"
                          : "text-slate-600 group-hover:text-slate-300",
                      ].join(" ")}
                    />

                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Live Flash Sale */}
        {flashSale && remainingMs > 0 && (
          <div className="mt-auto">
            <Link
              to={flashLink}
              className="group block overflow-hidden rounded-xl border border-brand-400/15 bg-gradient-to-b from-brand-500/[0.10] to-transparent p-2 transition-all duration-300 hover:border-brand-400/30 hover:bg-brand-500/[0.07] hover:shadow-[0_0_24px_rgba(0,116,228,0.08)]"
            >
              {/* Flash Sale Header */}
              <div className="mb-2 flex items-center gap-1.5">
                <Sparkles className="size-3 text-brand-300 transition-transform duration-300 group-hover:rotate-12 group-hover:text-brand-200" />

                <span className="text-[8px] font-bold uppercase tracking-[0.08em] text-brand-300">
                  Flash Sale
                </span>
              </div>

              {/* Game Artwork */}
              <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-[#1c1c21]">
                <img
                  src={flashSale.portraitImage || flashSale.image}
                  alt={flashSale.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />

                {/* Shimmer Sweep */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 skew-x-[-18deg] bg-gradient-to-r from-transparent via-brand-400/20 via-brand-400/35 to-transparent blur-[1px]"
                  style={{
                    animation: "gz-sidebar-shimmer 3.2s ease-in-out infinite",
                  }}
                />

                {/* Artwork Glow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-950/20 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                />

                {/* Bottom Gradient */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

                {/* Game Information */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 p-2">
                  <p className="line-clamp-2 text-[8px] font-bold uppercase leading-tight text-white">
                    {flashSale.title}
                  </p>

                  <p className="mt-0.5 text-[7px] text-slate-300">
                    {flashSale.contentType || "Base Game"}
                  </p>
                </div>
              </div>

              {/* Discount */}
              <p className="mt-2 text-center text-[8px] font-bold text-brand-300 transition-colors duration-200 group-hover:text-brand-200">
                -{flashDiscount}% OFF
              </p>

              {/* Live Countdown */}
              <p className="mt-1 text-center font-mono text-[9px] tabular-nums text-slate-300">
                {formatCountdown(remainingMs)}
              </p>
            </Link>
          </div>
        )}
      </div>

      {/* Flash Sale Shimmer Animation */}
      <style>
        {`
          @keyframes gz-sidebar-shimmer {
            0% {
              transform: translateX(-180%) skewX(-18deg);
              opacity: 0;
            }

            12% {
              opacity: 1;
            }

            48% {
              opacity: 1;
            }

            65% {
              opacity: 0;
            }

            100% {
              transform: translateX(420%) skewX(-18deg);
              opacity: 0;
            }
          }
        `}
      </style>
    </aside>
  );
}

export default Sidebar;
