const gameSeedData = require("./gameSeedData");

const requiredFields = [
  "slug",
  "title",
  "genre",
  "description",
  "price",
  "rating",
  "image",
];

const errors = [];

// Check required fields
gameSeedData.forEach((game, index) => {
  requiredFields.forEach((field) => {
    // Listings waiting for real artwork are allowed to have an empty image
    if (field === "image" && game.artworkPending) return;

    if (
      game[field] === undefined ||
      game[field] === null ||
      game[field] === ""
    ) {
      errors.push(
        `Game ${index + 1} (${game.slug || "unknown"}): missing ${field}`
      );
    }
  });

  // Validate price
  if (typeof game.price !== "number" || game.price < 0) {
    errors.push(`Game ${game.slug}: invalid price`);
  }

  // Validate rating
  if (
    typeof game.rating !== "number" ||
    game.rating < 0 ||
    game.rating > 5
  ) {
    errors.push(`Game ${game.slug}: invalid rating`);
  }

  // Validate flags
  ["featured", "trending", "newRelease"].forEach((flag) => {
    if (typeof game[flag] !== "boolean") {
      errors.push(`Game ${game.slug}: ${flag} must be boolean`);
    }
  });

  // Coming soon and free games can be listed before their full details exist
  if (game.comingSoon || Number(game.price) === 0) return;

  // System requirements: minimum tier is mandatory and complete
  const minimum = game.systemRequirements?.minimum;

  if (!minimum) {
    errors.push(`Game ${game.slug}: missing systemRequirements.minimum`);
  } else {
    ["os", "processor", "memory", "graphics", "storage"].forEach((field) => {
      if (!minimum[field]) {
        errors.push(
          `Game ${game.slug}: systemRequirements.minimum.${field} is empty`
        );
      }
    });
  }

  // Store page content
  if (!game.developer || !game.publisher || !game.releaseDate) {
    errors.push(`Game ${game.slug}: missing developer, publisher or releaseDate`);
  }

  if (!Array.isArray(game.achievements) || game.achievements.length === 0) {
    errors.push(`Game ${game.slug}: needs at least one achievement`);
  }

  if (!Array.isArray(game.addOns)) {
    errors.push(`Game ${game.slug}: addOns must be an array`);
  }
});

// Check duplicate slugs
const slugs = gameSeedData.map((game) => game.slug);
const duplicateSlugs = slugs.filter(
  (slug, index) => slugs.indexOf(slug) !== index
);

duplicateSlugs.forEach((slug) => {
  errors.push(`Duplicate slug: ${slug}`);
});

// Final result
if (errors.length > 0) {
  console.error("\nGCARTZ game seed validation failed:\n");

  errors.forEach((error) => {
    console.error(`- ${error}`);
  });

  process.exit(1);
}

console.log("\nGCARTZ game seed validation passed.");
console.log(`Unique games: ${gameSeedData.length}`);

const featuredCount = gameSeedData.filter(
  (game) => game.featured
).length;

const trendingCount = gameSeedData.filter(
  (game) => game.trending
).length;

const newReleaseCount = gameSeedData.filter(
  (game) => game.newRelease
).length;

console.log(`Featured: ${featuredCount}`);
console.log(`Trending: ${trendingCount}`);
console.log(`New Releases: ${newReleaseCount}`);

console.log(
  `With recommended requirements: ${
    gameSeedData.filter((game) => game.systemRequirements?.recommended).length
  }`
);
console.log(
  `Achievements: ${gameSeedData.reduce(
    (total, game) => total + (game.achievements?.length || 0),
    0
  )}`
);
console.log(
  `Add-ons: ${gameSeedData.reduce(
    (total, game) => total + (game.addOns?.length || 0),
    0
  )}`
);