require("dotenv").config();

const connectDB = require("./config/db");
const Game = require("./models/Game");
const gameSeedData = require("./data/gameSeedData");
const { removedSlugs } = require("./data/gameDiscoverData");
const {
  RECENT_FREE_GAME,
  EXTRA_FREE_TO_PLAY_GAMES,
  SHOWCASE_DEMOS,
  DEFAULT_GAME_LOGOS,
} = require("./utils/catalogHelpers");

function toShowcaseDocument(raw) {
  const doc = { ...raw };
  delete doc._id;

  return {
    ...doc,
    logoImage: doc.logoImage || DEFAULT_GAME_LOGOS[doc.slug] || "",
    artworkPending: !String(doc.image || "").trim(),
  };
}

const seedGames = async () => {
  try {
    await connectDB();

    console.log("Updating game seed data...");

    let created = 0;
    let updated = 0;

    for (const gameData of gameSeedData) {
      const payload = {
        ...gameData,
        logoImage: gameData.logoImage || DEFAULT_GAME_LOGOS[gameData.slug] || "",
      };

      const existingGame = await Game.findOne({
        slug: payload.slug,
      });

      if (existingGame) {
        await Game.findByIdAndUpdate(
          existingGame._id,
          payload,
          {
            returnDocument: "after",
            runValidators: true,
          },
        );

        updated++;
      } else {
        await Game.create(payload);
        created++;
      }
    }

    // Ensure showcase, free-to-play & demo games exist without overwriting existing records
    const showcaseGames = [
      RECENT_FREE_GAME,
      ...EXTRA_FREE_TO_PLAY_GAMES,
      ...SHOWCASE_DEMOS,
    ];
    let showcaseCreated = 0;
    let showcaseSkipped = 0;

    for (const raw of showcaseGames) {
      const exists = await Game.exists({ slug: raw.slug });

      if (exists) {
        showcaseSkipped += 1;
        continue;
      }

      await Game.create(toShowcaseDocument(raw));
      showcaseCreated += 1;
    }

    // Remove records that were seeded before and no longer exist (old demos)
    const removed = await Game.deleteMany({ slug: { $in: removedSlugs } });
    const total = await Game.countDocuments();

    console.log(
      `✅ Game seed completed. Core updated: ${updated}, Core created: ${created}, Showcase created: ${showcaseCreated}, Showcase existed: ${showcaseSkipped}, Removed: ${removed.deletedCount}, Total in DB: ${total}`,
    );

    process.exit(0);
  } catch (error) {
    console.error("❌ Game seeding failed:");
    console.error(error);
    process.exit(1);
  }
};

seedGames();