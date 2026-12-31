/**
 * Single source of truth for effective game pricing, flash sales,
 * normal sale expiration, and scheduled free giveaways.
 */

const DEFAULT_SALE_ENDS_AT = new Date("2027-01-07T16:00:00.000Z"); // Jan 7, 2027 9:30 PM IST

function toDate(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function getFlashSaleStatus(game, now = new Date()) {
  const fs = game?.flashSale;
  const discount = Number(fs?.discount) || 0;
  const startsAt = toDate(fs?.startsAt);
  const endsAt = toDate(fs?.endsAt);

  if (!fs?.active || discount <= 0 || discount >= 100 || !endsAt) {
    return "inactive";
  }

  if (startsAt && now < startsAt) return "scheduled";
  if (now >= endsAt) return "expired";
  return "live";
}

function getFreeScheduleStatus(game, now = new Date()) {
  if (!game?.freeNow) return "inactive";

  const freeFrom = toDate(game?.freeFrom);
  const freeUntil = toDate(game?.freeUntil);

  if (freeFrom && now < freeFrom) return "scheduled";
  if (freeUntil && now >= freeUntil) return "ended";
  return "live";
}

/**
 * Returns a plain object copy of `raw` with effective `price`, `originalPrice`,
 * `discount`, `freeNow`, and promo metadata applied based on `now`.
 */
function applyEffectivePricing(raw, now = new Date()) {
  if (!raw) return null;

  const game = typeof raw.toObject === "function" ? raw.toObject() : { ...raw };

  const storedPrice = Number(game.price) || 0;
  const storedOriginalPrice = Number(game.originalPrice) || 0;
  const storedDiscount = Number(game.discount) || 0;

  const basePrice =
    storedOriginalPrice > storedPrice ? storedOriginalPrice : storedPrice;

  const freeStatus = getFreeScheduleStatus(game, now);
  const flashStatus = getFlashSaleStatus(game, now);
  const saleEndsAt = toDate(game.saleEndsAt);
  const regularSaleExpired = Boolean(saleEndsAt && now >= saleEndsAt);

  // Scheduled free game (temporary giveaway with paid basePrice)
  if (game.freeNow) {
    if (freeStatus === "live") {
      return {
        ...game,
        freeNow: true,
        freeStatus: "live",
        price: 0,
        originalPrice: basePrice > 0 ? basePrice : storedOriginalPrice,
        discount: basePrice > 0 ? 100 : storedDiscount,
        isFlashSale: false,
      };
    }

    // If a paid giveaway is scheduled for later or has already ended, fall back to paid pricing
    if (basePrice > 0) {
      const normalPrice =
        !regularSaleExpired && storedDiscount > 0 && storedDiscount < 100 && storedPrice > 0
          ? storedPrice
          : basePrice;
      const normalDiscount =
        !regularSaleExpired && storedDiscount > 0 && storedDiscount < 100 && storedPrice > 0
          ? storedDiscount
          : 0;
      const normalOrig = normalDiscount > 0 ? basePrice : 0;

      return {
        ...game,
        freeNow: false,
        freeStatus,
        price: normalPrice,
        originalPrice: normalOrig,
        discount: normalDiscount,
        isFlashSale: false,
      };
    }
  }

  // Exclusive limited-time flash sale overrides normal sale price while active
  if (flashStatus === "live" && basePrice > 0) {
    const fsDiscount = Math.round(Number(game.flashSale.discount));
    const fsPrice = Math.max(0, Math.round(basePrice * (1 - fsDiscount / 100)));

    return {
      ...game,
      price: fsPrice,
      originalPrice: basePrice,
      discount: fsDiscount,
      isFlashSale: true,
      flashSaleStatus: "live",
      flashSaleDiscount: fsDiscount,
      flashSaleStartsAt: toDate(game.flashSale.startsAt),
      flashSaleEndsAt: toDate(game.flashSale.endsAt),
      regularSalePrice: regularSaleExpired ? basePrice : storedPrice,
      regularSaleDiscount: regularSaleExpired ? 0 : storedDiscount,
    };
  }

  // Normal sale discount expired → revert to full normal price
  if (
    regularSaleExpired &&
    storedDiscount > 0 &&
    storedOriginalPrice > storedPrice &&
    storedOriginalPrice > 0
  ) {
    return {
      ...game,
      price: storedOriginalPrice,
      originalPrice: 0,
      discount: 0,
      saleExpired: true,
      isFlashSale: false,
      flashSaleStatus: flashStatus,
    };
  }

  return {
    ...game,
    isFlashSale: false,
    flashSaleStatus: flashStatus,
  };
}

module.exports = {
  DEFAULT_SALE_ENDS_AT,
  toDate,
  getFlashSaleStatus,
  getFreeScheduleStatus,
  applyEffectivePricing,
};
