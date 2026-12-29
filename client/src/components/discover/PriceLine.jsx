import { formatPrice } from "./discoverUtils";

/**
 * Epic-style price line: "-25%  ₹4,399  ₹3,299", "Free" or "Coming Soon".
 */
function PriceLine({ game, large = false }) {
  const price = Number(game.price) || 0;
  const originalPrice = Number(game.originalPrice) || 0;
  const discount = Number(game.discount) || 0;
  const hasDiscount = discount > 0 && originalPrice > price;

  const text = large ? "!text-[17px]" : "!text-[14px]";

  if (game.comingSoon) {
    return <span className="!text-[13px] text-slate-400">Coming Soon</span>;
  }

  if (price === 0) {
    return <span className={`${text} font-semibold text-white`}>Free</span>;
  }

  return (
    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
      {hasDiscount && (
        <span className="gz-badge-discount inline-flex items-center justify-center rounded-md px-2 py-1 !text-[12px] font-extrabold leading-none">
          -{discount}%
        </span>
      )}

      {hasDiscount && (
        <span className="!text-[13px] text-slate-500 line-through">
          {formatPrice(originalPrice)}
        </span>
      )}

      <span className={`${text} font-semibold text-white`}>
        {formatPrice(price)}
      </span>
    </span>
  );
}

export default PriceLine;
