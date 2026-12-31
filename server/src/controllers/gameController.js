const mongoose = require("mongoose");
const Game = require("../models/Game");
const {
  slugify,
  normalizeAddOns,
  decorateGame,
  buildExtrasList,
} = require("../utils/catalogHelpers");
const {
  DEFAULT_SALE_ENDS_AT,
  applyEffectivePricing,
  getFlashSaleStatus,
  getFreeScheduleStatus,
  toDate,
} = require("../utils/pricing");
const { syncGameImagesToSeed } = require("../utils/syncSeedFile");

/**
 * Cleans a game payload coming from the admin form.
 *  - strips database-managed fields
 *  - builds a slug from the title when none is given
 *  - works out the discount from the two prices
 *  - marks the game as "waiting for artwork" when it has no image
 */
function normalizeGameBody(input = {}, { isCreate = false } = {}) {
  const body = { ...input };

  ["_id", "id", "__v", "createdAt", "updatedAt"].forEach((key) => {
    delete body[key];
  });

  if (body.title !== undefined && !String(body.slug || "").trim()) {
    body.slug = slugify(body.title);
  } else if (body.slug !== undefined) {
    body.slug = slugify(body.slug);
  }

  const price = Number(body.price);
  const originalPrice = Number(body.originalPrice);

  if (Number.isFinite(price) && Number.isFinite(originalPrice)) {
    body.discount =
      originalPrice > price && originalPrice > 0
        ? Math.round((1 - price / originalPrice) * 100)
        : 0;
  }

  if (isCreate || body.image !== undefined) {
    body.artworkPending = !String(body.image || "").trim();
  }

  // Ensure newly added and updated games surface cleanly in Recently Updated
  if (!body.lastPatchedAt) {
    body.lastPatchedAt = new Date();
  }

  // Newly added paid (non-coming-soon) games automatically appear in New Releases
  if (isCreate && !body.comingSoon && Number.isFinite(price) && price > 0) {
    body.newRelease = true;
    if (!body.releaseDate) {
      body.releaseDate = new Date();
    }
  }

  // Once an admin explicitly saves the editions field (even as an empty array),
  // stop regenerating default Standard/Deluxe/Ultimate editions.
  if (Array.isArray(body.editions)) {
    body.editionsCustomized = true;
  }

  return body;
}

function sendDuplicateSlug(res) {
  return res.status(409).json({
    success: false,
    message: "A game with this slug already exists. Choose another slug.",
  });
}

async function createGame(req, res, next) {
  try {
    const game = await Game.create(
      normalizeGameBody(req.body, { isCreate: true })
    );

    res.status(201).json({
      success: true,
      message: "Game created successfully",
      game,
    });
  } catch (error) {
    if (error.code === 11000) return sendDuplicateSlug(res);

    next(error);
  }
}


/**
 * GET /api/games/discover
 *
 * One request that powers every Epic-style section on the home page:
 * deals, free games, coming soon, top lists, demos, add-ons ...
 */
async function getDiscoverSections(req, res, next) {
  try {
    // Heavy, details-only fields are not needed for store cards
    const select = "-systemRequirements -achievements";

    const released = {
      contentType: { $nin: ["Demo", "Add-On"] },
      comingSoon: { $ne: true },
    };

    const find = (filter, sort, limit) =>
      Game.find(filter).select(select).sort(sort).limit(limit).lean();

    const [
      dealsFlagged,
      dealsByDiscount,
      freeNow,
      spotlight,
      upcoming,
      newReleases,
      topSellers,
      topPlayerRated,
      topFreeToPlay,
      firstRun,
      addOnSources,
      mostPlayed,
      topDemos,
      biggestDiscounts,
      mostPopular,
      recentlyUpdated,
    ] = await Promise.all([
      find({ ...released, dealOfTheWeek: true }, { discount: -1 }, 2),
      find({ ...released, price: { $gt: 0 } }, { discount: -1 }, 2),
      Game.findOne({ freeNow: true }).select(select).sort({ playerCount: -1 }).lean(),
      find({ spotlight: true }, { wishlistCount: -1, salesCount: -1 }, 3),
      find({ comingSoon: true }, { wishlistCount: -1 }, 10),
      find(released, { newRelease: -1, releaseDate: -1, createdAt: -1 }, 5),
      find({ ...released, price: { $gt: 0 } }, { salesCount: -1 }, 5),
      find({ ...released, rating: { $gt: 0 } }, { rating: -1, salesCount: -1 }, 5),
      find({ ...released, price: 0, freeNow: { $ne: true } }, { playerCount: -1 }, 5),
      find({ firstRun: true }, { wishlistCount: -1, salesCount: -1 }, 10),
      find({ ...released, "addOns.0": { $exists: true } }, { salesCount: -1 }, 6),
      find({ ...released, freeNow: { $ne: true } }, { playerCount: -1 }, 5),
      find({ comingSoon: { $ne: true }, "demo.available": true }, { playerCount: -1 }, 5),
      find({ ...released, price: { $gt: 0 } }, { discount: -1, salesCount: -1 }, 5),
      find({ ...released, price: { $gt: 0 } }, { salesCount: -1 }, 10),
      find(released, { lastPatchedAt: -1, createdAt: -1 }, 10),
    ]);

    const mapPricing = (list = []) => list.map((game) => applyEffectivePricing(game));

    // Deals of the week: flagged games first, then biggest discounts
    const dealIds = new Set(dealsFlagged.map((game) => String(game._id)));
    const dealsOfTheWeek = [
      ...dealsFlagged,
      ...dealsByDiscount.filter((game) => !dealIds.has(String(game._id))),
    ].slice(0, 2);

    // Coming soon: top 5 by wishlists are "Top Upcoming Wishlisted",
    // the remainder are the plain "Coming Soon" list.
    const topUpcomingWishlisted = upcoming.slice(0, 5);
    const comingSoon = upcoming.slice(5, 10);

    // Top add-ons: flatten the best-selling games' add-ons
    const topAddOns = addOnSources
      .flatMap((game) =>
        normalizeAddOns(game).map((addOn) => ({
          ...addOn,
          parentId: game._id,
          parentSlug: game.slug,
          parentTitle: game.title,
          parentImage: game.portraitImage || game.image,
        }))
      )
      .slice(0, 5);

    const activeFreeNow = freeNow ? applyEffectivePricing(freeNow) : null;

    res.status(200).json({
      success: true,
      sections: {
        dealsOfTheWeek: mapPricing(dealsOfTheWeek),
        freeNow: activeFreeNow && activeFreeNow.freeNow ? activeFreeNow : null,
        spotlight: mapPricing(spotlight),
        comingSoon: mapPricing(comingSoon),
        topUpcomingWishlisted: mapPricing(topUpcomingWishlisted),
        topNewReleases: mapPricing(newReleases),
        topSellers: mapPricing(topSellers),
        topPlayerRated: mapPricing(topPlayerRated),
        topFreeToPlay: mapPricing(topFreeToPlay),
        firstRun: mapPricing(firstRun),
        topAddOns,
        mostPlayed: mapPricing(mostPlayed),
        topDemos: mapPricing(topDemos),
        biggestDiscounts: mapPricing(biggestDiscounts),
        mostPopular: mapPricing(mostPopular),
        recentlyUpdated: mapPricing(recentlyUpdated),
      },
    });
  } catch (error) {
    next(error);
  }
}

async function getGames(req, res, next) {
  try {
    const {
      search,
      genre,
      featured,
      trending,
      newRelease,
      sort = "newest",
    } = req.query;

    const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(Number.parseInt(req.query.limit, 10) || 20, 1),
      50
    );

    const skip = (page - 1) * limit;

    const filter = {};

    if (search?.trim()) {
      const searchTerm = search.trim();

      filter.$or = [
        {
          title: {
            $regex: searchTerm,
            $options: "i",
          },
        },
        {
          genre: {
            $regex: searchTerm,
            $options: "i",
          },
        },
        {
          developer: {
            $regex: searchTerm,
            $options: "i",
          },
        },
        {
          publisher: {
            $regex: searchTerm,
            $options: "i",
          },
        },
      ];
    }

    if (genre?.trim()) {
      filter.genre = {
        $regex: `^${genre.trim()}$`,
        $options: "i",
      };
    }

    if (featured === "true") {
      filter.featured = true;
    }

    if (trending === "true") {
      filter.trending = true;
    }

    if (newRelease === "true") {
      filter.newRelease = true;
    }

    let sortOption = { createdAt: -1, _id: -1 };

    switch (sort) {
      case "oldest":
        sortOption = { createdAt: 1, _id: 1 };
        break;

      case "price-low":
        sortOption = { price: 1, _id: 1 };
        break;

      case "price-high":
        sortOption = { price: -1, _id: -1 };
        break;

      case "rating":
        sortOption = { rating: -1, _id: -1 };
        break;

      default:
        sortOption = { createdAt: -1, _id: -1 };
    }

    const [games, totalGames] = await Promise.all([
      Game.find(filter)
        .sort(sortOption)
        .skip(skip)
        .limit(limit),

      Game.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalGames / limit);
    const pricedGames = games.map((game) => applyEffectivePricing(game));

    res.status(200).json({
      success: true,
      count: pricedGames.length,
      pagination: {
        page,
        limit,
        totalGames,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
      games: pricedGames,
    });
  } catch (error) {
    next(error);
  }
}

async function getGameById(req, res, next) {
  try {
    const { id } = req.params;

    let game = null;

    // First try MongoDB ObjectId
    if (mongoose.isValidObjectId(id)) {
      game = await Game.findById(id);
    }

    // If not found, try the game slug
    if (!game) {
      game = await Game.findOne({ slug: id });
    }

    if (!game) {
      return res.status(404).json({
        success: false,
        message: "Game not found",
      });
    }

    const isRaw = req.query.raw === "1" || req.query.raw === "true";

    res.status(200).json({
      success: true,
      game: isRaw ? game : decorateGame(game),
    });
  } catch (error) {
    next(error);
  }
}

/* ============================================================
   DEDICATED STORE COLLECTION & DETAIL ENDPOINTS
   ============================================================ */

/**
 * GET /api/games/free-games
 * Powers the Epic-style /free-games page.
 */
async function getFreeGamesPage(req, res, next) {
  try {
    const select = "-systemRequirements -achievements";
    const allGames = (await Game.find({}).select(select).lean()).map((game) =>
      applyEffectivePricing(game)
    );

    // All data comes purely from MongoDB (no static/virtual fallback records)
    const freeNow =
      allGames
        .filter((game) => game.freeNow && game.freeStatus === "live")
        .sort((a, b) => (b.playerCount || 0) - (a.playerCount || 0))[0] || null;
    const f2p = allGames.filter(
      (game) =>
        !game.comingSoon &&
        !game.freeNow &&
        Number(game.price) === 0 &&
        !["Demo", "Add-On"].includes(game.contentType)
    );

    const spotlight = ["genshin-impact", "silver-palace"]
      .map((slug) => f2p.find((g) => g.slug === slug))
      .filter(Boolean);

    const topFreeToPlay = [...f2p].sort(
      (a, b) => (b.playerCount || 0) - (a.playerCount || 0)
    );

    const topSellingF2P = [...f2p]
      .sort((a, b) => (b.salesCount || 0) - (a.salesCount || 0))
      .slice(0, 6);

    const mostPopularF2P = [...f2p]
      .sort(
        (a, b) =>
          (b.rating || 0) * 10000 +
          (b.wishlistCount || 0) -
          ((a.rating || 0) * 10000 + (a.wishlistCount || 0))
      )
      .slice(0, 6);

    const mostPlayedF2P = [...f2p]
      .sort((a, b) => (b.playerCount || 0) - (a.playerCount || 0))
      .slice(0, 6);

    const topDemos = allGames
      .filter((game) => game.demo?.available)
      .sort((a, b) => (b.playerCount || 0) - (a.playerCount || 0));

    const extras = buildExtrasList(allGames);

    res.status(200).json({
      success: true,
      freeNow,
      spotlight: spotlight.length > 0 ? spotlight : topFreeToPlay.slice(0, 2),
      topFreeToPlay,
      extras,
      topDemos,
      topSellingF2P,
      mostPopularF2P,
      mostPlayedF2P,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/games/top-free-to-play?sort=popular|selling|played
 */
async function getTopFreeToPlay(req, res, next) {
  try {
    const { sort = "played" } = req.query;
    const select = "-systemRequirements -achievements";

    let sortOption = { playerCount: -1, rating: -1 };
    if (sort === "selling") sortOption = { salesCount: -1, playerCount: -1 };
    if (sort === "popular") {
      sortOption = { rating: -1, wishlistCount: -1, playerCount: -1 };
    }

    const games = await Game.find({
      comingSoon: { $ne: true },
      freeNow: { $ne: true },
      price: 0,
      contentType: { $nin: ["Demo", "Add-On"] },
    })
      .select(select)
      .sort(sortOption)
      .lean();

    res.status(200).json({
      success: true,
      sort,
      games,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/games/extras
 * Returns free Holiday Sale add-ons / perks across the catalog.
 */
async function getExtrasPage(req, res, next) {
  try {
    const select = "-systemRequirements -achievements";
    const allGames = await Game.find({}).select(select).lean();
    const extras = buildExtrasList(allGames);

    res.status(200).json({
      success: true,
      extras,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/games/holiday-sale
 * Powers the Epic-style /holiday-sale landing page.
 */
async function getHolidaySalePage(req, res, next) {
  try {
    const select = "-systemRequirements -achievements";
    const discountedRaw = await Game.find({
      comingSoon: { $ne: true },
      price: { $gt: 0 },
      discount: { $gt: 0 },
    })
      .select(select)
      .sort({ discount: -1, salesCount: -1 })
      .lean();

    const discounted = discountedRaw
      .map((game) => applyEffectivePricing(game))
      .filter((game) => Number(game.discount) > 0 && Number(game.discount) < 100 && Number(game.price) > 0)
      .sort((a, b) => (b.discount || 0) - (a.discount || 0) || (b.salesCount || 0) - (a.salesCount || 0));

    const featured = [...discounted]
      .sort((a, b) => (b.salesCount || 0) - (a.salesCount || 0))
      .slice(0, 4);

    const newReleasesOnSale = discounted
      .filter((game) => game.newRelease)
      .concat(
        [...discounted]
          .sort(
            (a, b) =>
              new Date(b.releaseDate || 0).getTime() -
              new Date(a.releaseDate || 0).getTime()
          )
      )
      .filter(
        (game, index, list) =>
          list.findIndex((item) => String(item._id) === String(game._id)) === index
      )
      .slice(0, 10);

    const friendKeywords = ["multiplayer", "co-op", "online", "social", "party"];
    const bestWithFriends = discounted
      .filter((game) => {
        const text = [game.genre, ...(game.features || [])]
          .join(" ")
          .toLowerCase();
        return friendKeywords.some((kw) => text.includes(kw));
      })
      .concat(discounted)
      .filter(
        (game, index, list) =>
          list.findIndex((item) => String(item._id) === String(game._id)) === index
      )
      .slice(0, 10);

    const bundles = discounted.map((game) => {
      const decorated = decorateGame(game);
      const ultimate = decorated.editions?.[decorated.editions.length - 1];
      return {
        ...game,
        bundleEdition: ultimate || null,
      };
    });

    const maxDiscount = discounted.reduce(
      (max, game) => Math.max(max, Number(game.discount) || 0),
      0
    );

    res.status(200).json({
      success: true,
      maxDiscount,
      featured,
      games: discounted,
      newReleasesOnSale,
      bestWithFriends,
      bundles,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/games/:id/add-ons/:addOnSlug
 * Individual DLC / Add-On / Extra detail page.
 */
async function getAddOnBySlug(req, res, next) {
  try {
    const { id, addOnSlug } = req.params;
    let rawGame = null;

    if (mongoose.isValidObjectId(id)) {
      rawGame = await Game.findById(id).lean();
    }
    if (!rawGame) {
      rawGame = await Game.findOne({ slug: id }).lean();
    }

    if (!rawGame) {
      return res.status(404).json({
        success: false,
        message: "Parent game not found",
      });
    }

    const game = decorateGame(rawGame);
    const targetSlug = slugify(addOnSlug);

    let addOn = game.addOns.find((item) => item.slug === targetSlug);

    if (!addOn) {
      const extras = buildExtrasList([rawGame]);
      addOn = extras.find((item) => item.slug === targetSlug);
    }

    if (!addOn) {
      return res.status(404).json({
        success: false,
        message: "Add-on not found",
      });
    }

    const relatedAddOns = game.addOns.filter((item) => item.slug !== addOn.slug);

    res.status(200).json({
      success: true,
      game,
      addOn,
      relatedAddOns,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/games/:id/editions/:editionSlug
 * Individual Game Edition detail page.
 */
async function getEditionBySlug(req, res, next) {
  try {
    const { id, editionSlug } = req.params;
    let rawGame = null;

    if (mongoose.isValidObjectId(id)) {
      rawGame = await Game.findById(id).lean();
    }
    if (!rawGame) {
      rawGame = await Game.findOne({ slug: id }).lean();
    }

    if (!rawGame) {
      return res.status(404).json({
        success: false,
        message: "Game not found",
      });
    }

    const game = decorateGame(rawGame);
    const targetSlug = slugify(editionSlug);
    const edition = game.editions.find((item) => item.slug === targetSlug);

    if (!edition) {
      return res.status(404).json({
        success: false,
        message: "Edition not found",
      });
    }

    const otherEditions = game.editions.filter((item) => item.slug !== edition.slug);

    res.status(200).json({
      success: true,
      game,
      edition,
      otherEditions,
    });
  } catch (error) {
    next(error);
  }
}

async function updateGame(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid game ID",
      });
    }

    const existingGame = await Game.findById(id).lean();
    if (!existingGame) {
      return res.status(404).json({
        success: false,
        message: "Game not found",
      });
    }

    const game = await Game.findByIdAndUpdate(
      id,
      normalizeGameBody(req.body),
      {
        new: true,
        runValidators: true,
      }
    );

    if (!game) {
      return res.status(404).json({
        success: false,
        message: "Game not found",
      });
    }

    // Mirror updated image URLs into server/src/data/gameSeedData.js
    const seedSync = syncGameImagesToSeed(existingGame.slug, req.body);

    res.status(200).json({
      success: true,
      message: "Game updated successfully",
      seedFileUpdated: seedSync.updated,
      game,
    });
  } catch (error) {
    if (error.code === 11000) return sendDuplicateSlug(res);

    next(error);
  }
}

async function deleteGame(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid game ID",
      });
    }

    const game = await Game.findByIdAndDelete(id);

    if (!game) {
      return res.status(404).json({
        success: false,
        message: "Game not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Game deleted successfully",
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/games/flash-sale
 * Returns the currently active exclusive flash sale game (for the sidebar & timers).
 */
async function getActiveFlashSale(req, res, next) {
  try {
    const now = new Date();
    const candidates = await Game.find({
      "flashSale.active": true,
      "flashSale.endsAt": { $gt: now },
      comingSoon: { $ne: true },
    })
      .select("slug title genre contentType image portraitImage price originalPrice discount saleEndsAt flashSale freeNow")
      .lean();

    const live = candidates
      .map((game) => applyEffectivePricing(game, now))
      .filter((game) => game.isFlashSale)
      .sort(
        (a, b) =>
          new Date(a.flashSaleEndsAt).getTime() - new Date(b.flashSaleEndsAt).getTime() ||
          (b.flashSaleDiscount || 0) - (a.flashSaleDiscount || 0)
      );

    res.status(200).json({
      success: true,
      serverTime: now.toISOString(),
      flashSale: live[0] || null,
      upcomingCount: candidates.filter((g) => getFlashSaleStatus(g, now) === "scheduled").length,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/games/admin/promotions
 * Returns all games with raw pricing + live statuses for Admin Flash Sales & Free Games pages.
 */
async function getAdminPromotions(req, res, next) {
  try {
    const now = new Date();
    const games = await Game.find({})
      .select("slug title genre contentType image portraitImage price originalPrice discount comingSoon freeNow freeFrom freeUntil saleEndsAt flashSale")
      .sort({ title: 1 })
      .lean();

    const items = games.map((game) => ({
      ...game,
      flashSaleStatus: getFlashSaleStatus(game, now),
      freeStatus: getFreeScheduleStatus(game, now),
    }));

    const saleExpiryDates = items
      .filter((g) => Number(g.price) > 0 && Number(g.discount) > 0 && Number(g.discount) < 100 && !g.freeNow && g.saleEndsAt)
      .map((g) => new Date(g.saleEndsAt).toISOString())
      .sort();

    res.status(200).json({
      success: true,
      serverTime: now.toISOString(),
      defaultSaleEndsAt: saleExpiryDates[0] || DEFAULT_SALE_ENDS_AT.toISOString(),
      games: items,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/games/:id/flash-sale
 * Schedules, updates, or clears an exclusive flash sale without altering normal sale pricing.
 */
async function updateFlashSaleSchedule(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid game ID" });
    }

    const game = await Game.findById(id);
    if (!game) {
      return res.status(404).json({ success: false, message: "Game not found" });
    }

    const active = Boolean(req.body.active);
    if (!active) {
      game.flashSale = { active: false, discount: 0, startsAt: null, endsAt: null };
      await game.save();
      return res.status(200).json({
        success: true,
        message: `Removed ${game.title} from flash sales.`,
        game,
      });
    }

    const basePrice = Math.max(Number(game.originalPrice) || 0, Number(game.price) || 0);
    if (basePrice <= 0) {
      return res.status(400).json({
        success: false,
        message: "Only paid games can be scheduled for a flash sale.",
      });
    }

    const discount = Math.round(Number(req.body.discount));
    if (!Number.isFinite(discount) || discount < 1 || discount > 99) {
      return res.status(400).json({
        success: false,
        message: "Flash sale discount must be between 1% and 99%.",
      });
    }

    const startsAt = toDate(req.body.startsAt) || new Date();
    const endsAt = toDate(req.body.endsAt);

    if (!endsAt) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid flash sale end date and time.",
      });
    }

    if (endsAt <= startsAt) {
      return res.status(400).json({
        success: false,
        message: "End time must be after the start time.",
      });
    }

    game.flashSale = { active: true, discount, startsAt, endsAt };
    await game.save();

    return res.status(200).json({
      success: true,
      message: `${game.title} flash sale scheduled at -${discount}% off.`,
      game,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/games/:id/free-schedule
 * Schedules, updates, or clears a game's temporary free giveaway window.
 */
async function updateFreeSchedule(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid game ID" });
    }

    const game = await Game.findById(id);
    if (!game) {
      return res.status(404).json({ success: false, message: "Game not found" });
    }

    const freeNow = Boolean(req.body.freeNow);
    if (!freeNow) {
      const basePrice = Math.max(Number(game.originalPrice) || 0, Number(game.price) || 0);
      game.freeNow = false;
      game.freeFrom = null;
      game.freeUntil = null;
      if (basePrice > 0 && Number(game.price) === 0) {
        game.price = basePrice;
        game.originalPrice = 0;
        game.discount = 0;
      }
      await game.save();
      return res.status(200).json({
        success: true,
        message: `${game.title} removed from free games schedule.`,
        game,
      });
    }

    const freeFrom = toDate(req.body.freeFrom) || new Date();
    const freeUntil = toDate(req.body.freeUntil);

    if (!freeUntil) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid end date and time for the free giveaway.",
      });
    }

    if (freeUntil <= freeFrom) {
      return res.status(400).json({
        success: false,
        message: "End time must be after the start time.",
      });
    }

    const basePrice = Math.max(Number(game.originalPrice) || 0, Number(game.price) || 0);
    if (basePrice > 0) {
      game.originalPrice = basePrice;
    }

    game.freeNow = true;
    game.freeFrom = freeFrom;
    game.freeUntil = freeUntil;
    await game.save();

    return res.status(200).json({
      success: true,
      message: `${game.title} scheduled in Free Games.`,
      game,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/games/admin/sale-expiry
 * Bulk-sets `saleEndsAt` across all currently discounted paid games.
 */
async function updateGlobalSaleExpiry(req, res, next) {
  try {
    const saleEndsAt = req.body.saleEndsAt ? toDate(req.body.saleEndsAt) : null;
    if (req.body.saleEndsAt && !saleEndsAt) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid sale expiration date.",
      });
    }

    const result = await Game.updateMany(
      {
        price: { $gt: 0 },
        discount: { $gt: 0, $lt: 100 },
        freeNow: { $ne: true },
      },
      { $set: { saleEndsAt } }
    );

    res.status(200).json({
      success: true,
      message: saleEndsAt
        ? `Updated sale expiration for ${result.modifiedCount} discounted games.`
        : `Cleared sale expiration for ${result.modifiedCount} discounted games.`,
      modifiedCount: result.modifiedCount,
      saleEndsAt: saleEndsAt ? saleEndsAt.toISOString() : null,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getDiscoverSections,
  getFreeGamesPage,
  getTopFreeToPlay,
  getExtrasPage,
  getHolidaySalePage,
  getActiveFlashSale,
  getAdminPromotions,
  updateFlashSaleSchedule,
  updateFreeSchedule,
  updateGlobalSaleExpiry,
  getAddOnBySlug,
  getEditionBySlug,
  createGame,
  getGames,
  getGameById,
  updateGame,
  deleteGame,
};