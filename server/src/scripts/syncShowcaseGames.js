/**
 * Non-destructive sync script: inserts Alien: Isolation and all Free-to-Play
 * showcase games into MongoDB so they appear in the Admin Panel (/admin) for
 * editing artwork, logos, trailers, prices, and descriptions.
 *
 * Existing games in MongoDB are NEVER overwritten.
 */
require("dotenv").config();

const connectDB = require("../config/db");
const Game = require("../models/Game");
const {
  RECENT_FREE_GAME,
  EXTRA_FREE_TO_PLAY_GAMES,
  DEFAULT_GAME_LOGOS,
} = require("../utils/catalogHelpers");

function toDocument(raw) {
  const doc = { ...raw };
  delete doc._id;

  return {
    ...doc,
    logoImage: doc.logoImage || DEFAULT_GAME_LOGOS[doc.slug] || "",
    artworkPending: !String(doc.image || "").trim(),
  };
}

async function syncShowcaseGames() {
  try {
    await connectDB();

    const showcaseGames = [RECENT_FREE_GAME, ...EXTRA_FREE_TO_PLAY_GAMES];
    let created = 0;
    let skipped = 0;

    for (const raw of showcaseGames) {
      const exists = await Game.exists({ slug: raw.slug });

      if (exists) {
        skipped += 1;
        continue;
      }

      await Game.create(toDocument(raw));
      created += 1;
    }

    const total = await Game.countDocuments();
    console.log(
      `✅ Sync complete. Created: ${created}, Already existed (untouched): ${skipped}, Total games in DB: ${total}`
    );

    process.exit(0);
  } catch (error) {
    console.error("❌ Sync failed:");
    console.error(error.message);
    process.exit(1);
  }
}

syncShowcaseGames();
