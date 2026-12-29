import { Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

/**
 * Full-width Holiday Sale promo banner inspired by the Epic Holiday Sale card:
 * retro starry indigo sky, moon glow, snow horizon, bold title and "Save Now" CTA.
 */
function HolidaySaleBanner({
  to = "/holiday-sale",
  title = "GCARTZ Holiday Sale Is Here!",
  description = "Save up to 90% on select games, DLC, and add-ons, plus free weekly games and exclusive Holiday Extras. Ends Jan 7, 11am ET.",
  ctaLabel = "Save Now",
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-indigo-400/20 bg-gradient-to-b from-[#0b0d38] via-[#2b1478] to-[#5620a8] px-6 py-12 text-center shadow-[0_24px_60px_-20px_rgba(67,20,165,0.55)] sm:px-10 sm:py-16">
      {/* Pixel/grid sky texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            "radial-gradient(circle at 12% 20%, #ffffff 1px, transparent 1.5px), radial-gradient(circle at 28% 45%, #c4b5fd 1px, transparent 1.5px), radial-gradient(circle at 72% 18%, #ffffff 1.2px, transparent 1.8px), radial-gradient(circle at 86% 42%, #fde68a 1px, transparent 1.6px), radial-gradient(circle at 52% 14%, #93c5fd 1px, transparent 1.6px)",
          backgroundSize: "120px 120px, 160px 160px, 140px 140px, 180px 180px, 200px 200px",
        }}
      />

      {/* Horizontal retro stripe texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(to bottom, transparent, transparent 3px, rgba(0,0,0,0.6) 3px, rgba(0,0,0,0.6) 6px)",
        }}
      />

      {/* Moon glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[16%] top-6 size-16 rounded-full bg-gradient-to-br from-amber-200 via-amber-400 to-orange-500 shadow-[0_0_50px_rgba(251,191,36,0.65)] sm:size-20"
      />

      {/* Soft clouds */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[8%] top-12 h-8 w-28 rounded-full bg-white/85 blur-[1px] sm:w-36"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[12%] top-9 h-7 w-16 rounded-full bg-white/90 blur-[1px] sm:w-20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[20%] top-14 h-7 w-24 rounded-full bg-white/80 blur-[1px]"
      />

      {/* Snow ground */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#1d4ed8] via-[#60a5fa] to-[#dbeafe]/95 opacity-95"
        style={{
          clipPath:
            "polygon(0 38%, 12% 28%, 26% 36%, 40% 24%, 56% 38%, 74% 26%, 88% 36%, 100% 28%, 100% 100%, 0 100%)",
        }}
      />

      {/* Content */}
      <div className="relative z-10 mx-auto max-w-2xl">
        <div className="inline-flex flex-col items-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-black/30 px-3 py-1 !text-[10px] font-bold uppercase tracking-[0.22em] text-amber-200 backdrop-blur-sm">
            <Sparkles className="size-3" />
            Seasonal Event
          </span>

          <p className="gz-display mt-3 text-4xl font-black uppercase leading-[0.9] tracking-[-0.02em] text-white drop-shadow-[0_4px_0_rgba(30,27,75,0.95)] sm:text-6xl">
            <span className="bg-gradient-to-b from-amber-200 via-amber-400 to-orange-500 bg-clip-text text-transparent">
              Holiday
            </span>
            <br />
            <span className="bg-gradient-to-b from-amber-200 via-orange-300 to-orange-500 bg-clip-text text-transparent">
              Sale
            </span>
          </p>
        </div>

        <h2 className="gz-display mt-6 text-xl font-bold text-white drop-shadow sm:text-2xl">
          {title}
        </h2>

        <p className="mx-auto mt-2 max-w-lg !text-[13px] leading-5 text-indigo-100/90 sm:!text-[14px]">
          {description}
        </p>

        <Link
          to={to}
          className="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-white px-7 !text-[14px] font-bold !text-slate-950 shadow-xl shadow-black/30 transition hover:scale-[1.02] hover:bg-slate-100 active:scale-[0.99]"
        >
          {ctaLabel}
        </Link>
      </div>
    </div>
  );
}

export default HolidaySaleBanner;
