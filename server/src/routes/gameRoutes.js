const express = require("express");

const {
  createGame,
  getGames,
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
  getGameById,
  updateGame,
  deleteGame,
} = require("../controllers/gameController");

const { protect, adminOnly } = require("../middleware/authMiddleware");
const gameValidation = require("../middleware/gameValidation");
const validateRequest = require("../middleware/validationMiddleware");

const router = express.Router();

router.get("/", getGames);

// Must be declared before "/:id"
router.get("/discover", getDiscoverSections);
router.get("/free-games", getFreeGamesPage);
router.get("/top-free-to-play", getTopFreeToPlay);
router.get("/extras", getExtrasPage);
router.get("/holiday-sale", getHolidaySalePage);
router.get("/flash-sale", getActiveFlashSale);

router.get("/admin/promotions", protect, adminOnly, getAdminPromotions);
router.put("/admin/sale-expiry", protect, adminOnly, updateGlobalSaleExpiry);

router.put("/:id/flash-sale", protect, adminOnly, updateFlashSaleSchedule);
router.put("/:id/free-schedule", protect, adminOnly, updateFreeSchedule);

router.get("/:id/add-ons/:addOnSlug", getAddOnBySlug);
router.get("/:id/editions/:editionSlug", getEditionBySlug);

router.get("/:id", getGameById);

// Everything below changes the catalog, so it is admin-only
router.post(
  "/",
  protect,
  adminOnly,
  gameValidation,
  validateRequest,
  createGame
);

router.put("/:id", protect, adminOnly, updateGame);

router.delete("/:id", protect, adminOnly, deleteGame);

module.exports = router;