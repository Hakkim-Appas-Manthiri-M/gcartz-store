/**
 * GCARTZ — ranking numbers for the Discover page
 *
 * discoverMetrics : sales / players / wishlists / last patch for games in
 * gameSeedData.js. These are DEMO numbers so Top Sellers, Most Played and
 * similar lists have something to sort by. Replace them with real numbers.
 *
 * Game entries themselves (including their image fields) live in
 * gameSeedData.js.
 */

// ------------------------------------------------------------
// Metrics for existing games
// ------------------------------------------------------------
const discoverMetrics = {
  "resident-evil-requiem": {
    salesCount: 98000,
    playerCount: 41000,
    lastPatchedAt: "2026-12-01",
    // A demo belongs to the original game. It is shown on the game page,
    // right after System Requirements.
    demo: {
      available: true,
      name: "Resident Evil Requiem - Demo",
      description:
        "Try the opening of Resident Evil Requiem for free before you decide to buy.",
      url: "",
    },
  },
  "red-dead-redemption-2": { salesCount: 120000, playerCount: 88000, lastPatchedAt: "2026-10-20" },
  "marvels-spider-man-remastered": { salesCount: 76000, playerCount: 52000, lastPatchedAt: "2026-11-05" },
  "007-first-light": { salesCount: 91000, playerCount: 39000, lastPatchedAt: "2026-12-04" },
  "sherlock-holmes-devils-daughter": { salesCount: 21000, playerCount: 6000, lastPatchedAt: "2026-03-02" },
  "winter-survival": { salesCount: 33000, playerCount: 14000, lastPatchedAt: "2026-11-28", firstRun: true },
  "stranded-deep": { salesCount: 47000, playerCount: 26000, lastPatchedAt: "2026-09-15", dealOfTheWeek: true },
  "sherlock-holmes-the-awakened": { salesCount: 29000, playerCount: 9000, lastPatchedAt: "2026-06-01" },
  "gta-v-enhanced": { salesCount: 150000, playerCount: 120000, lastPatchedAt: "2026-12-08" },
  "among-us": { salesCount: 64000, playerCount: 95000, lastPatchedAt: "2026-12-02" },
  "hogwarts-legacy": { salesCount: 110000, playerCount: 61000, lastPatchedAt: "2026-10-30", dealOfTheWeek: true },
  "forza-horizon-5": { salesCount: 88000, playerCount: 70000, lastPatchedAt: "2026-12-06", spotlight: true },
  "crimson-desert": { salesCount: 105000, playerCount: 57000, lastPatchedAt: "2026-12-09" },
  "subnautica-2": { salesCount: 83000, playerCount: 64000, lastPatchedAt: "2026-12-10" },
  "death-stranding-2": { salesCount: 69000, playerCount: 33000, lastPatchedAt: "2026-11-22" },
  breathedge: { salesCount: 24000, playerCount: 8000, lastPatchedAt: "2026-05-12" },
  "resonance-a-plague-tale-legacy": { salesCount: 52000, playerCount: 21000, lastPatchedAt: "2026-11-18" },
  "assassins-creed-black-flag-resynced": { salesCount: 95000, playerCount: 49000, lastPatchedAt: "2026-12-03" },
  dispatch: { salesCount: 73000, playerCount: 45000, lastPatchedAt: "2026-11-12", firstRun: true },
};

// Listings that used to be seeded as separate records. `npm run seed` deletes
// them from the database so they don't linger (demos are now part of the game).
const removedSlugs = [
  "resident-evil-requiem-demo",
  "ember-and-blade-demo",
];

module.exports = { discoverMetrics, removedSlugs };
