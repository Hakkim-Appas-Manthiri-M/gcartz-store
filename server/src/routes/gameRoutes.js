const express = require("express");

const {
  createGame,
  getGames,
  getDiscoverSections,
  getFreeGamesPage,
  getTopFreeToPlay,
  getExtrasPage,
  getHolidaySalePage,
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