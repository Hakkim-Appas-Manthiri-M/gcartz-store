import { Check, Plus } from "lucide-react";

/**
 * Circular "+" / check wishlist button with an Epic-style dark grey tooltip
 * floating above the button on hover.
 *
 * Place inside a `relative` wrapper that does NOT have `overflow-hidden`
 * so the tooltip can extend cleanly above the card edge.
 */
function WishlistButton({
  wishlisted = false,
  onClick,
  title = "this game",
  className = "",
}) {
  const label = wishlisted ? "Remove from Wishlist" : "Add to Wishlist";

  return (
    <div
      className={[
        "group/wish absolute right-2.5 top-2.5 z-20",
        wishlisted
          ? "opacity-100"
          : "opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100",
        "transition-opacity duration-200",
        className,
      ].join(" ")}
    >
      {/* Floating dark grey tooltip */}
      <div
        role="tooltip"
        className="
          pointer-events-none absolute bottom-full left-1/2 mb-2.5
          -translate-x-1/2 translate-y-1 opacity-0
          whitespace-nowrap rounded-lg
          border border-white/10 bg-[#323238]
          px-3 py-1.5
          !text-[12px] font-semibold leading-none text-white
          shadow-[0_10px_28px_-6px_rgba(0,0,0,0.85)]
          transition-all duration-150
          group-hover/wish:translate-y-0 group-hover/wish:opacity-100
          group-focus-within/wish:translate-y-0 group-focus-within/wish:opacity-100
        "
      >
        {label}
        {/* Tooltip downward pointer */}
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-full size-2 -translate-x-1/2 -translate-y-1/2 rotate-45 border-b border-r border-white/10 bg-[#323238]"
        />
      </div>

      {/* Circular button */}
      <button
        type="button"
        aria-label={
          wishlisted
            ? `Remove ${title} from wishlist`
            : `Add ${title} to wishlist`
        }
        aria-pressed={wishlisted}
        onClick={onClick}
        className="
          flex size-8 items-center justify-center rounded-full
          bg-black/60 text-white backdrop-blur-md
          ring-1 ring-white/15
          transition-all duration-200
          hover:scale-110 hover:bg-black/85 hover:ring-white/35
          active:scale-95
        "
      >
        {wishlisted ? (
          <Check className="size-4 text-brand-300" strokeWidth={3} />
        ) : (
          <Plus className="size-4" strokeWidth={2.6} />
        )}
      </button>
    </div>
  );
}

export default WishlistButton;
