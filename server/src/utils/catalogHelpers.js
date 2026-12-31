/**
 * Shared helpers for normalizing slugs, DLC add-ons, game editions,
 * age ratings, recent free games, expanded Free-to-Play catalog,
 * Top Demos, and all 15 Holiday Extras giveaways matching the screenshots.
 */

function slugify(text = "") {
  return String(text)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getWideImage(game) {
  return (
    game?.media?.trailerThumbnail ||
    game?.media?.screenshots?.[0] ||
    game?.image ||
    ""
  );
}

function getDefaultAgeRating(game = {}) {
  if (game.ageRating?.code) return game.ageRating;

  const slug = String(game.slug || "").toLowerCase();
  if (slug === "gta-v-enhanced" || slug === "red-dead-redemption-2") {
    return {
      code: "18+",
      label: "PEGI 18",
      descriptors: "Online, Bad Language, Violence",
    };
  }

  const genre = String(game.genre || "").toLowerCase();

  if (genre.includes("horror") || genre.includes("survival horror")) {
    return {
      code: "18+",
      label: "PEGI 18",
      descriptors: "Intense Violence, Blood and Gore, Strong Language",
    };
  }

  if (
    genre.includes("action") ||
    genre.includes("battle royale") ||
    genre.includes("rpg") ||
    genre.includes("shooter")
  ) {
    return {
      code: "16+",
      label: "PEGI 16",
      descriptors: "Violence, In-Game Purchases, Online Interaction",
    };
  }

  if (
    genre.includes("racing") ||
    genre.includes("sports") ||
    genre.includes("puzzle") ||
    genre.includes("party")
  ) {
    return {
      code: "7+",
      label: "PEGI 7",
      descriptors: "Mild Fantasy Elements, Online Features",
    };
  }

  return {
    code: "12+",
    label: "PEGI 12",
    descriptors: "Moderate Violence, In-Game Purchases",
  };
}

/**
 * Recent featured weekly free game (matches the Epic Games Free Games screenshot).
 */
const RECENT_FREE_GAME = {
  _id: "virtual-alien-isolation",
  slug: "alien-isolation",
  title: "Alien: Isolation",
  subtitle: "How will you survive?",
  genre: "Survival Horror",
  description:
    "Discover the true meaning of fear in Alien: Isolation, a survival horror set in an atmosphere of constant dread and mortal danger. Fifteen years after the events of Alien, Ellen Ripley's daughter Amanda enters a desperate battle for survival on a mission to unravel the truth behind her mother's disappearance.",
  contentType: "Base Game",
  price: 0,
  originalPrice: 3325,
  discount: 100,
  rating: 4.8,
  reviews: "42K+",
  developer: "Creative Assembly",
  publisher: "SEGA",
  releaseDate: "2014-10-07",
  platforms: ["PC"],
  features: ["Single Player", "Controller Support", "Achievements", "Cloud Saves"],
  freeNow: true,
  freeUntil: "2026-12-29T16:00:00.000Z",
  salesCount: 95000,
  playerCount: 165000,
  wishlistCount: 120000,
  image:
    "https://cdn1.epicgames.com/df37f065c3f14eadbf011177396e2966/offer/EGS_AlienIsolation_CreativeAssembly_S5-1920x1080-1cf3b9a86adcefeebf903451b1b3fb49.jpg",
  portraitImage:
    "https://cdn1.epicgames.com/df37f065c3f14eadbf011177396e2966/offer/EGS_AlienIsolation_CreativeAssembly_S5-1920x1080-1cf3b9a86adcefeebf903451b1b3fb49.jpg",
  media: {
    trailerType: "mp4",
    trailer: "",
    trailerThumbnail:
      "https://cdn1.epicgames.com/df37f065c3f14eadbf011177396e2966/offer/EGS_AlienIsolation_CreativeAssembly_S5-1920x1080-1cf3b9a86adcefeebf903451b1b3fb49.jpg",
    screenshots: [
      "https://cdn1.epicgames.com/df37f065c3f14eadbf011177396e2966/offer/EGS_AlienIsolation_CreativeAssembly_S5-1920x1080-1cf3b9a86adcefeebf903451b1b3fb49.jpg",
    ],
  },
  systemRequirements: {
    minimum: {
      os: "Windows 7 (32-bit)",
      processor: "3.16 GHz Intel Core 2 Duo E8500",
      memory: "4 GB RAM",
      graphics: "1 GB (AMD Radeon HD 5550 or Nvidia GeForce GT 430)",
      storage: "35 GB available space",
      directX: "Version 11",
    },
    recommended: {
      os: "Windows 7 (64-bit) / Windows 10",
      processor: "AMD Phenom II X4 955 / Intel Core 2 Quad Q9650",
      memory: "8 GB RAM",
      graphics: "2 GB (AMD Radeon R9 200 Series or Nvidia GeForce GTX 660)",
      storage: "35 GB available space",
      directX: "Version 11",
    },
  },
  addOns: [
    {
      slug: "last-survivor",
      name: "Last Survivor",
      type: "DLC",
      description: "Relive Ellen Ripley's final escape aboard the Nostromo.",
      price: 299,
      originalPrice: 0,
    },
    {
      slug: "crew-expendable",
      name: "Crew Expendable",
      type: "DLC",
      description: "Play as Dallas, Parker, or Ripley to seal the alien away.",
      price: 249,
      originalPrice: 0,
    },
  ],
};

/**
 * Expanded Free-to-Play catalog so the Free Games and Top Free To Play pages
 * include every game from the user's screenshots with working detail pages.
 */
const makeF2P = ({
  slug,
  title,
  genre,
  description,
  developer = "GCARTZ Partner Studio",
  publisher = "GCARTZ Partner",
  playerCount = 100000,
  salesCount = 80000,
  wishlistCount = 60000,
  rating = 4.6,
  contentType = "Base Game",
  firstRun = false,
  image = "",
}) => ({
  _id: `virtual-f2p-${slug}`,
  slug,
  title,
  genre,
  description,
  developer,
  publisher,
  contentType,
  price: 0,
  originalPrice: 0,
  discount: 0,
  rating,
  reviews: "10K+",
  platforms: ["PC"],
  features: ["Online Multiplayer", "Cross-Progression", "Free to Play"],
  comingSoon: false,
  freeNow: false,
  firstRun,
  playerCount,
  salesCount,
  wishlistCount,
  image,
  portraitImage: image,
  media: {
    trailerType: "mp4",
    trailer: "",
    trailerThumbnail: image,
    screenshots: image ? [image] : [],
  },
});

const EXTRA_FREE_TO_PLAY_GAMES = [
  makeF2P({
    slug: "silver-palace",
    title: "Silver Palace",
    genre: "Action RPG",
    description:
      "Claim up to 146 draws in launch rewards, including a free 5-star character and a 5-star Motive through login rewards!",
    developer: "Elementa",
    publisher: "Elementa",
    playerCount: 410000,
    salesCount: 340000,
    wishlistCount: 320000,
    rating: 4.8,
  }),
  makeF2P({
    slug: "fall-guys",
    title: "Fall Guys",
    genre: "Multiplayer",
    description:
      "Stumble toward greatness in chaotic multiplayer obstacle courses with up to 32 beans competing for the Crown.",
    developer: "Mediatonic",
    publisher: "Epic Games",
    playerCount: 380000,
    salesCount: 310000,
    rating: 4.7,
  }),
  makeF2P({
    slug: "valorant",
    title: "VALORANT",
    genre: "Action",
    description:
      "Blend your style and experience on a global, competitive stage in Riot's 5v5 character-based tactical shooter.",
    developer: "Riot Games",
    publisher: "Riot Games",
    playerCount: 470000,
    salesCount: 390000,
    rating: 4.8,
  }),
  makeF2P({
    slug: "marvel-rivals",
    title: "Marvel Rivals",
    genre: "Action",
    description:
      "Assemble an all-star Marvel squad, devise countless strategies by combining powers to form unique Team-Up skills.",
    developer: "NetEase Games",
    publisher: "NetEase Games",
    playerCount: 395000,
    salesCount: 350000,
    rating: 4.8,
    image:
      "https://cdn1.epicgames.com/spt-assets/eb15454c010f4a748498cd3a62096a52/marvel-rivals-1ywtf.png?resize=1&w=854&h=480&quality=medium",
  }),
  makeF2P({
    slug: "the-sims-4",
    title: "The Sims 4",
    genre: "Simulation",
    description:
      "Unleash your imagination and create a unique world of Sims that is an expression of you.",
    developer: "Maxis",
    publisher: "Electronic Arts",
    playerCount: 340000,
    salesCount: 280000,
    rating: 4.6,
    image:
      "https://cdn1.epicgames.com/offer/2a14cf8a83b149919a2399504e5686a6/EGS_TheSims4_ElectronicArts_S1_2560x1440-330b00849edfdacc61578d1486f47b31",
  }),
  makeF2P({
    slug: "smite-2",
    title: "SMITE 2",
    genre: "Action",
    description:
      "Become a god and wage war in the Unreal Engine 5 sequel to the legendary third-person action MOBA.",
    developer: "Titan Forge Games",
    publisher: "Hi-Rez Studios",
    playerCount: 210000,
    salesCount: 175000,
    rating: 4.5,
    image:
      "https://cdn1.epicgames.com/offer/16ed9f15b1b449ccb59cb610b13df5b8/SMITE2-LandscapeImage-F2P-2560x1440_2560x1440-fcfcbb2a6ea7088b16f5020c3eababfa",
  }),
  makeF2P({
    slug: "pubg-battlegrounds",
    title: "PUBG: BATTLEGROUNDS",
    genre: "Battle Royale",
    description:
      "Land on strategic locations, loot weapons and supplies, and survive to become the last team standing.",
    developer: "KRAFTON",
    publisher: "KRAFTON",
    playerCount: 365000,
    salesCount: 315000,
    rating: 4.5,
  }),
  makeF2P({
    slug: "apex-legends",
    title: "Apex Legends",
    genre: "Battle Royale",
    description:
      "Master an ever-growing roster of legendary characters with powerful abilities in strategic squad play.",
    developer: "Respawn Entertainment",
    publisher: "Electronic Arts",
    playerCount: 330000,
    salesCount: 290000,
    rating: 4.7,
  }),
  makeF2P({
    slug: "destiny-2",
    title: "Destiny 2",
    genre: "Action RPG",
    description:
      "Dive into the world of Destiny 2 to explore the mysteries of the solar system and experience responsive FPS combat.",
    developer: "Bungie",
    publisher: "Bungie",
    playerCount: 290000,
    salesCount: 255000,
    rating: 4.6,
  }),
  makeF2P({
    slug: "warframe",
    title: "Warframe",
    genre: "Action RPG",
    description:
      "Awaken as an unstoppable warrior and battle alongside friends in this story-driven free-to-play online action game.",
    developer: "Digital Extremes",
    publisher: "Digital Extremes",
    playerCount: 270000,
    salesCount: 245000,
    rating: 4.8,
  }),
  makeF2P({
    slug: "league-of-legends",
    title: "League of Legends",
    genre: "Strategy",
    description:
      "Team up in the world's most popular 5v5 competitive MOBA with over 160 champions to master.",
    developer: "Riot Games",
    publisher: "Riot Games",
    playerCount: 440000,
    salesCount: 380000,
    rating: 4.7,
  }),
  makeF2P({
    slug: "infinity-nikki",
    title: "Infinity Nikki",
    genre: "Adventure",
    description:
      "Embark on a cozy open-world adventure filled with whimsical outfits, platforming puzzles, and breathtaking vistas.",
    developer: "Infold Games",
    publisher: "Infold Games",
    playerCount: 240000,
    salesCount: 195000,
    rating: 4.7,
  }),
  makeF2P({
    slug: "arknights-endfield",
    title: "Arknights: Endfield",
    genre: "Action RPG",
    description:
      "Lead an expedition across the untamed frontier of Talos-II with tactical real-time squad combat and base building.",
    developer: "Hypergryph",
    publisher: "Gryphline",
    playerCount: 255000,
    salesCount: 210000,
    rating: 4.7,
  }),
  makeF2P({
    slug: "world-of-warships",
    title: "World of Warships",
    genre: "Strategy",
    description:
      "Command iconic historical warships in massive tactical naval battles across the high seas.",
    developer: "Wargaming",
    publisher: "Wargaming",
    playerCount: 180000,
    salesCount: 150000,
    rating: 4.5,
  }),
  makeF2P({
    slug: "metalstorm",
    title: "Metalstorm",
    genre: "Action",
    description:
      "Take to the skies in fast-paced 5v5 jet combat featuring legendary aircraft and aerial dogfights.",
    developer: "Starform",
    publisher: "Starform",
    playerCount: 160000,
    salesCount: 135000,
    rating: 4.6,
    firstRun: true,
  }),
  makeF2P({
    slug: "vampir",
    title: "VAMPIR",
    genre: "RPG",
    description:
      "Enter a dark vampire MMORPG packed with blood-soaked combat, gothic castles, and guild warfare.",
    developer: "Netmarble",
    publisher: "Netmarble",
    playerCount: 175000,
    salesCount: 145000,
    rating: 4.5,
    firstRun: true,
  }),
  makeF2P({
    slug: "neverness-to-everness",
    title: "NTE: Neverness to Everness",
    genre: "Action RPG",
    description:
      "Explore a supernatural open-world metropolis teeming with anomalies, stylish cars, and urban legends.",
    developer: "Hotta Studio",
    publisher: "Perfect World",
    playerCount: 230000,
    salesCount: 190000,
    rating: 4.7,
  }),
  makeF2P({
    slug: "rainbow-six-siege-free",
    title: "Tom Clancy's Rainbow Six Siege - Free Access",
    genre: "Action",
    description:
      "High-stakes 5v5 tactical destruction where strategy, teamwork, and precision win the round.",
    developer: "Ubisoft",
    publisher: "Ubisoft",
    playerCount: 260000,
    salesCount: 235000,
    rating: 4.6,
  }),
  makeF2P({
    slug: "where-winds-meet",
    title: "Where Winds Meet",
    genre: "Action RPG",
    description:
      "Forge your own martial arts legend across a breathtaking open-world ancient China.",
    developer: "Everstone Studio",
    publisher: "NetEase Games",
    playerCount: 215000,
    salesCount: 185000,
    rating: 4.6,
  }),
  makeF2P({
    slug: "asphalt-legends",
    title: "Asphalt Legends",
    genre: "Racing",
    description:
      "Race hypercars across gravity-defying tracks in intense arcade multiplayer competitions.",
    developer: "Gameloft",
    publisher: "Gameloft",
    playerCount: 190000,
    salesCount: 160000,
    rating: 4.5,
  }),
  makeF2P({
    slug: "raven2",
    title: "RAVEN2",
    genre: "RPG",
    description:
      "A dark fantasy MMORPG forged with cinematic combat and colossal boss raids.",
    developer: "Netmarble",
    publisher: "Netmarble",
    playerCount: 145000,
    salesCount: 120000,
    rating: 4.4,
  }),
  makeF2P({
    slug: "firestone-idle-rpg",
    title: "Firestone – Idle Clicker Online RPG",
    genre: "RPG",
    description:
      "Collect heroes, unleash spells, and battle waves of monsters in this fantasy idle RPG.",
    developer: "Holyday Studios",
    publisher: "Holyday Studios",
    playerCount: 125000,
    salesCount: 100000,
    rating: 4.4,
  }),
  makeF2P({
    slug: "idle-champions",
    title: "Idle Champions of the Forgotten Realms",
    genre: "Strategy",
    description:
      "An official Dungeons & Dragons strategy management game uniting iconic heroes.",
    developer: "Codename Entertainment",
    publisher: "Codename Entertainment",
    playerCount: 115000,
    salesCount: 95000,
    rating: 4.5,
  }),
  makeF2P({
    slug: "brawlhalla",
    title: "Brawlhalla",
    genre: "Multiplayer",
    description:
      "An epic free-to-play platform fighter for up to 8 players online or locally.",
    developer: "Blue Mammoth Games",
    publisher: "Ubisoft",
    playerCount: 205000,
    salesCount: 170000,
    rating: 4.6,
  }),
  makeF2P({
    slug: "magic-the-gathering-arena",
    title: "Magic: The Gathering Arena",
    genre: "Strategy",
    description:
      "Discover strategy, planeswalkers, and epic card battles in the digital home of Magic.",
    developer: "Wizards of the Coast",
    publisher: "Wizards of the Coast",
    playerCount: 155000,
    salesCount: 130000,
    rating: 4.6,
  }),
  makeF2P({
    slug: "neverwinter",
    title: "Neverwinter",
    genre: "RPG",
    description:
      "An action MMORPG set in the iconic Dungeons & Dragons Forgotten Realms universe.",
    developer: "Cryptic Studios",
    publisher: "DECA Games",
    playerCount: 110000,
    salesCount: 88000,
    rating: 4.4,
  }),
  makeF2P({
    slug: "star-trek-online",
    title: "Star Trek Online",
    genre: "RPG",
    description:
      "Command your own starship and crew across the final frontier in this free-to-play MMO.",
    developer: "Cryptic Studios",
    publisher: "DECA Games",
    playerCount: 108000,
    salesCount: 85000,
    rating: 4.4,
  }),
  makeF2P({
    slug: "rf-online-next",
    title: "RF ONLINE NEXT",
    genre: "RPG",
    description:
      "Massive sci-fi faction warfare featuring mechs, biosuits, and planetary conquests.",
    developer: "Netmarble",
    publisher: "Netmarble",
    playerCount: 120000,
    salesCount: 98000,
    rating: 4.3,
  }),
  makeF2P({
    slug: "discord",
    title: "Discord",
    genre: "Multiplayer",
    contentType: "App",
    description:
      "Group chat that's all fun & games. Voice, video, and text hangout built for communities.",
    developer: "Discord Inc.",
    publisher: "Discord Inc.",
    playerCount: 480000,
    salesCount: 300000,
    rating: 4.8,
  }),
];

/**
 * Showcase free demos seeded as editable MongoDB documents (so Top Demos on
 * Home and /free-games stays populated and manageable from /admin).
 */
const SHOWCASE_DEMOS = [
  {
    slug: "ea-sports-fc-27-lite",
    title: "EA SPORTS FC 27 Lite",
    subtitle: "Free Trial Demo",
    genre: "Sports",
    description:
      "Experience the pitch for free in EA SPORTS FC 27 Lite with kick-off matches, select clubs, and online play.",
    contentType: "Demo",
    price: 0,
    originalPrice: 0,
    discount: 0,
    rating: 4.4,
    reviews: "12K+",
    developer: "EA Sports",
    publisher: "Electronic Arts",
    platforms: ["PC"],
    features: ["Single Player", "Online Multiplayer", "Controller Support"],
    demo: {
      available: true,
      name: "EA SPORTS FC 27 Lite",
      description: "Play select clubs and kick-off modes free in EA SPORTS FC 27 Lite.",
      url: "",
    },
    playerCount: 58000,
    salesCount: 0,
    wishlistCount: 24000,
    artworkPending: true,
    image: "",
    portraitImage: "",
  },
  {
    slug: "exodus-demo",
    title: "EXODUS Demo",
    subtitle: "Playable Demo",
    genre: "Action RPG",
    description:
      "Get an early taste of the sci-fi action RPG EXODUS in this free playable demo.",
    contentType: "Demo",
    price: 0,
    originalPrice: 0,
    discount: 0,
    rating: 4.6,
    reviews: "8K+",
    developer: "Archetype Entertainment",
    publisher: "Wizards of the Coast",
    platforms: ["PC"],
    features: ["Single Player", "Story Rich", "Controller Support"],
    demo: {
      available: true,
      name: "EXODUS Demo",
      description: "Explore the opening mission of EXODUS for free.",
      url: "",
    },
    playerCount: 44000,
    salesCount: 0,
    wishlistCount: 31000,
    artworkPending: true,
    image: "",
    portraitImage: "",
  },
  {
    slug: "backrooms-lost-signal-demo",
    title: "Backrooms: Lost Signal Demo",
    subtitle: "Playable Demo",
    genre: "Horror",
    description:
      "Descend into the liminal corridors of Backrooms: Lost Signal in this free survival horror demo.",
    contentType: "Demo",
    price: 0,
    originalPrice: 0,
    discount: 0,
    rating: 4.3,
    reviews: "6K+",
    developer: "Lost Signal Studio",
    publisher: "Lost Signal Studio",
    platforms: ["PC"],
    features: ["Single Player", "Co-op", "Atmospheric Horror"],
    demo: {
      available: true,
      name: "Backrooms: Lost Signal Demo",
      description: "Survive the first level of Backrooms: Lost Signal for free.",
      url: "",
    },
    playerCount: 36000,
    salesCount: 0,
    wishlistCount: 19000,
    artworkPending: true,
    image: "",
    portraitImage: "",
  },
  {
    slug: "football-manager-27-demo",
    title: "Football Manager 27 Demo",
    subtitle: "Playable Demo",
    genre: "Simulation",
    description:
      "Take charge of your club for half a season in the free Football Manager 27 Demo.",
    contentType: "Demo",
    price: 0,
    originalPrice: 0,
    discount: 0,
    rating: 4.5,
    reviews: "10K+",
    developer: "Sports Interactive",
    publisher: "SEGA",
    platforms: ["PC"],
    features: ["Single Player", "Management", "Cloud Saves"],
    demo: {
      available: true,
      name: "Football Manager 27 Demo",
      description: "Manage your club through the opening half of the season for free.",
      url: "",
    },
    playerCount: 51000,
    salesCount: 0,
    wishlistCount: 22000,
    artworkPending: true,
    image: "",
    portraitImage: "",
  },
];

/**
 * ALL 15 Holiday Extras giveaways matching every single screenshot uploaded by the user.
 */
const CURATED_EXTRA_TEMPLATES = [
  {
    matchSlug: "arknights-endfield",
    slug: "epic-special-bundle",
    name: "Arknights: Endfield - Epic Special Bundle",
    type: "Add-On",
    description:
      "Kickstart your expedition on Talos-II with bonus currency, operator pulls, and tactical resource crates.",
    firstRun: false,
    highlights: [
      "10x Headhunting Permit vouchers",
      "10x Resource Supply Crates",
      "10,000 T-Creds starting bonus",
      "Free during the Holiday Sale",
    ],
  },
  {
    matchSlug: "discord",
    slug: "discord-nitro",
    name: "Discord Nitro",
    type: "Add-On",
    description:
      "Claim a complimentary trial of Discord Nitro with custom emoji, HD streaming, bigger uploads, and profile themes.",
    firstRun: false,
    highlights: [
      "HD video streaming & screen share",
      "Custom emoji & stickers anywhere",
      "2 free Server Boosts included",
      "Eligible for new Nitro subscribers",
    ],
  },
  {
    matchSlug: "fall-guys",
    slug: "snug-sundae",
    name: "Fall Guys - Snug Sundae",
    type: "Add-On",
    description:
      "Bundle up your bean in the limited-time Snug Sundae winter outfit — completely free during the Holiday Sale!",
    firstRun: false,
    highlights: [
      "Snug Sundae Upper Costume",
      "Snug Sundae Lower Costume",
      "Festive Frosting Color Pattern",
      "Instant unlock upon claim",
    ],
  },
  {
    matchSlug: "vampir",
    slug: "2026-holiday-special-package",
    name: "2026 Holiday Special Package",
    type: "Add-On",
    description:
      "Celebrate the season in VAMPIR with a gothic holiday treasure chest brimming with gear and summoning tokens.",
    firstRun: true,
    highlights: [
      "Holiday Gothic Treasure Chest",
      "Exclusive Crimson Ornament",
      "Enhancement Stone Supply Pack",
      "First Run exclusive free giveaway",
    ],
  },
  {
    matchSlug: "firestone-idle-rpg",
    slug: "firestone-holiday-giveaway",
    name: "Firestone Holiday Giveaway",
    type: "Add-On",
    description:
      "Power up your idle roster with festive hero skins, bonus gems, and rare chests.",
    firstRun: false,
    highlights: [
      "2x Exclusive Holiday Hero Skins",
      "500 Bonus Gems",
      "3x Rare Treasure Chests",
      "Free limited-time Holiday perk",
    ],
  },
  {
    matchSlug: "idle-champions",
    slug: "snow-day-diana",
    name: "Idle Champions - Snow Day Diana",
    type: "Add-On",
    description:
      "Unlock Snow Day Diana and gear her up with Silver and Gold Champion Chests.",
    firstRun: false,
    highlights: [
      "Unlock Diana (if not already owned)",
      "Snow Day Diana festive outfit",
      "16 Gold Diana Chests",
      "Exclusive Winter Feat",
    ],
  },
  {
    matchSlug: "infinity-nikki",
    slug: "extras-bundle",
    name: "Infinity Nikki - Extras Bundle",
    type: "Add-On",
    description:
      "Claim Bling, Resonite Crystals, and vital energy rewards for your next adventure in Miraland.",
    firstRun: false,
    highlights: [
      "60,000 Bling currency",
      "100 Shiny Bubbles & Threads",
      "2x Energy Crystal refills",
      "Free Holiday Sale giveaway",
    ],
  },
  {
    matchSlug: "neverwinter",
    slug: "twilight-adventurer-pack",
    name: "Twilight Adventurer Pack",
    type: "Add-On",
    description:
      "Ride into the Forgotten Realms atop a twilight steed with companion apparel and utility potions.",
    firstRun: false,
    highlights: [
      "Twilight Courser Mount",
      "Matching Twilight Armor set",
      "Adventurer's Utility Supply Pack",
      "Free to claim with Neverwinter",
    ],
  },
  {
    matchSlug: "neverness-to-everness",
    slug: "nte-bonus-stake-bundle",
    name: "NTE Bonus Stake Bundle",
    type: "Add-On",
    description:
      "Jump into New City with bonus funds, upgrade materials, and limited-edition collectibles.",
    firstRun: false,
    highlights: [
      "50,000 Bonus Credits",
      "5x Anomaly Research Permits",
      "5x Tactical Upgrade Modules",
      "3x Recovery Espresso items",
    ],
  },
  {
    matchSlug: "raven2",
    slug: "winter-holiday-pack",
    name: "RAVEN2 Winter Holiday Pack",
    type: "Add-On",
    description:
      "Unwrap seasonal rewards including a festive companion charm and rare enhancement scrolls.",
    firstRun: false,
    highlights: [
      "Festive Gingerbread Familiar Charm",
      "Rare Summoning Contract Pack",
      "Holiday Buff Food Bundle",
      "Limited-time free giveaway",
    ],
  },
  {
    matchSlug: "rf-online-next",
    slug: "rf-winter-holiday-pack",
    name: "RF Winter Holiday Pack",
    type: "Add-On",
    description:
      "Equip your pilot for winter warfare with exclusive holiday weapon caches and boosters.",
    firstRun: false,
    highlights: [
      "Holiday Gift Weapon Cache",
      "2x Combat XP Boosters",
      "Cyber-Frost Emote Pack",
      "Free during the Holiday Sale",
    ],
  },
  {
    matchSlug: "rocket-league",
    slug: "yuletide-frost-boost",
    name: "Rocket League® - Yuletide Frost Boost",
    type: "Add-On",
    description:
      "Leave an icy trail across the pitch with the exclusive Yuletide Frost Rocket Boost and matching decal.",
    firstRun: false,
    highlights: [
      "Yuletide Frost animated Rocket Boost",
      "Holiday Snowflake universal decal",
      "Frostbite Player Banner",
      "Free during the GCARTZ Holiday Sale",
    ],
  },
  {
    matchSlug: "star-trek-online",
    slug: "epic-starter-pack-bundle",
    name: "Epic Starter Pack Bundle",
    type: "Add-On",
    description:
      "Beam aboard with a Tier 6 ship token, bridge officer uniforms, and essential captain supplies.",
    firstRun: false,
    highlights: [
      "Tier 6 Starship Requisition",
      "Elite Officer Uniform Set",
      "12 Inventory & Bank Slots",
      "Exclusive Companion Pet",
    ],
  },
  {
    matchSlug: "metalstorm",
    slug: "holiday-offer-2026",
    name: "Metalstorm - Holiday Offer 2026",
    type: "Add-On",
    description:
      "Soar into winter dogfights with a sleek festive jet livery and bonus hangar credits.",
    firstRun: true,
    highlights: [
      "Limited-edition 2026 Winter Jet Livery",
      "Bonus Silver & Blueprint Crates",
      "Holiday Pilot Callsign Badge",
      "First Run exclusive giveaway",
    ],
  },
  {
    matchSlug: "world-of-warships",
    slug: "epic-smith-pack",
    name: "World of Warships — Epic Smith Pack",
    type: "Add-On",
    description:
      "Command the agile Tier II destroyer Smith complete with a festive port slot and bonus signals.",
    firstRun: false,
    highlights: [
      "Tier II Premium Destroyer Smith",
      "Commander & Port Slot included",
      "Winter Camouflage Pack",
      "Free during Holiday Sale",
    ],
  },
];

function normalizeAddOns(game = {}) {
  return (game.addOns || []).map((raw) => {
    const addOn = typeof raw?.toObject === "function" ? raw.toObject() : { ...raw };
    const slug = addOn.slug || slugify(addOn.name);
    const price = Number(addOn.price) || 0;
    const originalPrice = Number(addOn.originalPrice) || 0;
    const discount =
      originalPrice > price && originalPrice > 0
        ? Math.round((1 - price / originalPrice) * 100)
        : 0;

    return {
      ...addOn,
      slug,
      price,
      originalPrice,
      discount,
      image: addOn.image || getWideImage(game),
      highlights:
        Array.isArray(addOn.highlights) && addOn.highlights.length > 0
          ? addOn.highlights
          : buildDefaultAddOnHighlights(addOn, game),
    };
  });
}

function buildDefaultAddOnHighlights(addOn, game) {
  const type = String(addOn.type || "DLC");

  if (type.toLowerCase().includes("soundtrack")) {
    return [
      `Complete original score from ${game.title}`,
      "High-quality lossless FLAC and MP3 audio files",
      "Curated bonus tracks and alternate arrangements",
      "Requires the base game on GCARTZ",
    ];
  }

  if (type.toLowerCase().includes("artbook")) {
    return [
      `Digital concept art book spanning ${game.title}`,
      "Character turnarounds, environments, and key art",
      "Developer commentary and production notes",
      "Accessible directly from your GCARTZ library",
    ];
  }

  return [
    `Official ${type} content for ${game.title}`,
    addOn.description || "Unlock exclusive in-game items, cosmetics, and bonus perks.",
    "Instant activation across supported platforms",
    "Requires base game ownership to redeem",
  ];
}

function buildDefaultEditions(game = {}) {
  if (Array.isArray(game.editions) && game.editions.length > 0) {
    return game.editions.map((raw) => {
      const edition = typeof raw?.toObject === "function" ? raw.toObject() : { ...raw };
      const price = Number(edition.price) || 0;
      const originalPrice = Number(edition.originalPrice) || 0;
      const discount =
        edition.discount ||
        (originalPrice > price && originalPrice > 0
          ? Math.round((1 - price / originalPrice) * 100)
          : 0);

      return {
        ...edition,
        slug: edition.slug || slugify(edition.name),
        price,
        originalPrice,
        discount,
        image: edition.image || getWideImage(game),
      };
    });
  }

  // Respect explicit admin deletion of all editions
  if (game.editionsCustomized) {
    return [];
  }

  const basePrice = Number(game.price) || 0;
  const baseOriginal = Number(game.originalPrice) || basePrice;
  const baseDiscount = Number(game.discount) || 0;
  const wide = getWideImage(game);
  const screenshot2 = game?.media?.screenshots?.[1] || wide;
  const screenshot3 = game?.media?.screenshots?.[2] || wide;

  if (basePrice === 0 && !game.comingSoon) {
    return [
      {
        slug: "standard-edition",
        name: `${game.title}`,
        type: "Base Game",
        description:
          game.description ||
          `Play ${game.title} completely free with full access to core modes and seasonal updates.`,
        highlights: [
          `Full free-to-play access to ${game.title}`,
          "Regular seasonal content updates and live events",
          "Cross-progression & cloud saves enabled",
        ],
        price: 0,
        originalPrice: 0,
        discount: 0,
        image: wide,
        isBaseGame: true,
      },
      {
        slug: "starter-pack",
        name: `${game.title}: Starter Pack`,
        type: "Edition",
        description: `Kickstart your journey in ${game.title} with bonus currency, exclusive starter cosmetics, and progression boosts.`,
        highlights: [
          "Includes base game access",
          "Exclusive Starter cosmetic bundle",
          "In-game currency bonus & XP boost",
        ],
        price: 499,
        originalPrice: 799,
        discount: 38,
        image: screenshot2,
        isBaseGame: false,
      },
    ];
  }

  if (game.comingSoon) {
    return [
      {
        slug: "standard-edition",
        name: `${game.title} — Standard Edition`,
        type: "Base Game",
        description:
          game.description ||
          `Wishlist ${game.title} to be notified the moment pre-orders and release details go live.`,
        highlights: [
          `Full base game upon launch`,
          "Pre-order bonus cosmetics (TBA)",
          "Cloud saves & achievements",
        ],
        price: 0,
        originalPrice: 0,
        discount: 0,
        image: wide,
        isBaseGame: true,
      },
    ];
  }

  const deluxeOrig = Math.round((baseOriginal * 1.25) / 10) * 10;
  const deluxeDiscount = baseDiscount > 0 ? Math.min(baseDiscount + 5, 90) : 0;
  const deluxePrice =
    deluxeDiscount > 0
      ? Math.round(deluxeOrig * (1 - deluxeDiscount / 100))
      : deluxeOrig;

  const ultimateOrig = Math.round((baseOriginal * 1.55) / 10) * 10;
  const ultimateDiscount = baseDiscount > 0 ? Math.min(baseDiscount + 10, 90) : 0;
  const ultimatePrice =
    ultimateDiscount > 0
      ? Math.round(ultimateOrig * (1 - ultimateDiscount / 100))
      : ultimateOrig;

  const addOnNames = (game.addOns || []).map((a) => a.name).filter(Boolean);

  return [
    {
      slug: "standard-edition",
      name: game.title,
      type: "Base Game",
      description:
        game.description ||
        `Experience the complete core adventure of ${game.title}.`,
      highlights: [
        `Complete ${game.title} base game`,
        ...(game.features || []).slice(0, 3),
      ],
      price: basePrice,
      originalPrice: baseOriginal > basePrice ? baseOriginal : 0,
      discount: baseDiscount,
      image: wide,
      isBaseGame: true,
    },
    {
      slug: "deluxe-edition",
      name: `${game.title}: Deluxe Edition`,
      type: "Edition",
      description: `Upgrade your ${game.title} experience with curated bonus packs, cosmetic gear, and early-unlock extras.`,
      highlights: [
        `Everything in ${game.title} Standard Edition`,
        addOnNames[0] ? `Includes ${addOnNames[0]}` : "Deluxe cosmetic outfit & gear pack",
        "Bonus digital soundtrack & concept art highlights",
        "Exclusive player profile badges",
      ],
      price: deluxePrice,
      originalPrice: deluxeDiscount > 0 ? deluxeOrig : 0,
      discount: deluxeDiscount,
      image: screenshot2,
      isBaseGame: false,
    },
    {
      slug: "ultimate-edition",
      name: `${game.title}: Ultimate Edition`,
      type: "Edition",
      description: `The definitive ${game.title} collection delivering the full base game plus all major bonus content, expansions, and digital collectibles.`,
      highlights: [
        `Everything in the Deluxe Edition`,
        ...(addOnNames.length > 0
          ? addOnNames.slice(0, 3).map((name) => `Includes ${name}`)
          : ["All seasonal expansion packs & bonus missions", "Ultimate weapon & character skins"]),
        "Exclusive in-game progression boosts",
        "Digital Collector's Artbook & full OST",
      ],
      price: ultimatePrice,
      originalPrice: ultimateDiscount > 0 ? ultimateOrig : 0,
      discount: ultimateDiscount,
      image: screenshot3,
      isBaseGame: false,
    },
  ];
}

/**
 * Official transparent PNG/SVG game logo artwork mapped by slug.
 * Applied automatically by `decorateGame` whenever a game has no `logoImage` set
 * in MongoDB. (GameDetails gracefully falls back to the wordmark on load error.)
 */
const steamLogo = (appId) =>
  `https://cdn.cloudflare.steamstatic.com/steam/apps/${appId}/logo.png`;

const DEFAULT_GAME_LOGOS = {
  // Core store & featured games
  "hogwarts-legacy": steamLogo(990080),
  "red-dead-redemption-2": steamLogo(1174180),
  "forza-horizon-5": steamLogo(1551360),
  "gta-v-enhanced": steamLogo(3240220),
  "marvels-spider-man-remastered":
    "https://cdn2.unrealengine.com/egs-marvelsspidermanremastered-insomniacgamesnixxessoftware-ic1-400x400-783ee335e810.png",
  "among-us": steamLogo(945360),
  "alien-isolation": steamLogo(214490),
  "resident-evil-requiem": steamLogo(3764200),
  "stranded-deep": steamLogo(313120),
  "winter-survival": steamLogo(1394960),
  "sherlock-holmes-the-awakened": steamLogo(1949030),
  "sherlock-holmes-devils-daughter": steamLogo(350640),
  breathedge: steamLogo(738520),
  dispatch: steamLogo(2592160),
  "crimson-desert": steamLogo(3321460),
  "subnautica-2": steamLogo(1962700),
  "death-stranding-2": steamLogo(3280350),
  "007-first-light": steamLogo(3768760),
  "resonance-a-plague-tale-legacy": steamLogo(2713000),
  "assassins-creed-black-flag-resynced": steamLogo(242050),
  "strange-antiquities": steamLogo(2885870),

  // Coming soon
  "bendy-lone-wolf": steamLogo(3232610),
  "winter-resort-simulator-3": steamLogo(1089790),
  "tides-of-annihilation": steamLogo(3292470),
  "jurassic-park-survival": steamLogo(2208810),
  "lords-of-the-fallen-ii": steamLogo(4767480),
  "path-of-exile-2": steamLogo(2694490),

  // Free to play
  "marvel-rivals": steamLogo(2767030),
  "the-sims-4": steamLogo(1222670),
  "apex-legends": steamLogo(1172470),
  "destiny-2": steamLogo(1085660),
  warframe: steamLogo(230410),
  "pubg-battlegrounds": steamLogo(578080),
  "smite-2": steamLogo(2437170),
  brawlhalla: steamLogo(291550),
  "rocket-league": steamLogo(252950),
  "fall-guys": steamLogo(1097150),
  "infinity-nikki": steamLogo(3164330),
  "world-of-warships": steamLogo(552990),
  metalstorm: steamLogo(2453200),
  "rainbow-six-siege-free": steamLogo(359550),
  "where-winds-meet": steamLogo(3564740),
  "asphalt-legends": steamLogo(1815780),
  "firestone-idle-rpg": steamLogo(1013320),
  "idle-champions": steamLogo(627690),
  "magic-the-gathering-arena": steamLogo(2141910),
  neverwinter: steamLogo(109600),
  "star-trek-online": steamLogo(9900),
  "arknights-endfield": steamLogo(4732690),
  "neverness-to-everness": steamLogo(4508340),

  // Wikimedia Commons verified vector logos (non-Steam titles)
  fortnite:
    "https://upload.wikimedia.org/wikipedia/commons/0/0e/FortniteLogo.svg",
  valorant:
    "https://upload.wikimedia.org/wikipedia/commons/4/44/Valorant_logo.svg",
  "league-of-legends":
    "https://upload.wikimedia.org/wikipedia/commons/d/d8/League_of_Legends_2019_vector.svg",
  "genshin-impact":
    "https://upload.wikimedia.org/wikipedia/en/5/5d/Genshin_Impact_logo.svg",
  discord:
    "https://upload.wikimedia.org/wikipedia/commons/e/ee/Discord_Icon_%282021%29.svg",
};

const DEFAULT_INCLUDED_NOTICES = {
  "gta-v-enhanced": {
    title: "Grand Theft Auto V Enhanced (also includes Grand Theft Auto V Legacy)",
    body: "This purchase includes both GTAV Enhanced and GTAV Legacy for PC (included for hardware that does not meet the minimum system requirements needed for the upgrades in GTAV Enhanced).",
  },
};

const DEFAULT_ABOUT_SECTIONS = {
  "gta-v-enhanced": [
    {
      heading: "Welcome to Los Santos",
      body: "When a young street hustler, a retired bank robber, and an unpredictable outlaw find themselves entangled with dangerous elements of the underworld, the government, and the entertainment industry, they must pull off a series of daring heists to survive in a ruthless city. Existing PC players can migrate Story Mode progress and Online characters with a one-time transfer.",
    },
    {
      heading: "Stunning Visuals",
      body: "Enhanced levels of fidelity and performance with ray tracing features including ambient occlusion, global illumination, ray-traced shadows and reflections, plus support for AMD FSR1, FSR3, and NVIDIA DLSS 3.",
    },
    {
      heading: "Faster Loading",
      body: "Quicker access to the action as the world of Los Santos and Blaine County loads faster than ever by taking advantage of SSD and DirectStorage on supported PC hardware.",
    },
    {
      heading: "Immersive Controls",
      body: "Dynamic resistance via Adaptive Triggers on supported wireless controllers brings directional damage, weather effects, rough road surfaces, and explosions to life.",
    },
    {
      heading: "3D Audio",
      body: "Enhanced audio with support for Dolby Atmos and improved fidelity for speech, cinematics, and music so every supercar throttle and distant helicopter reads clearly.",
    },
    {
      heading: "Grand Theft Auto Online",
      body: "Experience an ever-evolving online universe for up to 30 players. Start with the Career Builder, run co-op Heists, race in Stunt events, or manage nightclubs, arcades, and businesses solo or with friends.",
    },
  ],
};

const { applyEffectivePricing } = require("./pricing");

function decorateGame(raw) {
  if (!raw) return null;

  const game = applyEffectivePricing(raw);
  const includedNotice = game.includedNotice?.title
    ? game.includedNotice
    : DEFAULT_INCLUDED_NOTICES[game.slug] || undefined;
  const aboutSections =
    Array.isArray(game.aboutSections) && game.aboutSections.length > 0
      ? game.aboutSections
      : DEFAULT_ABOUT_SECTIONS[game.slug] || [];

  return {
    ...game,
    logoImage: game.logoImage || DEFAULT_GAME_LOGOS[game.slug] || "",
    ageRating: getDefaultAgeRating(game),
    includedNotice,
    aboutSections,
    addOns: normalizeAddOns(game),
    editions: buildDefaultEditions(game),
  };
}

function buildExtrasList(games = []) {
  // Use ONLY real games currently stored in MongoDB so deleted games
  // (e.g. removed via Admin Panel) never reappear as ghost Extras.
  const bySlug = new Map();
  for (const game of games) bySlug.set(game.slug, game);

  const extras = [];
  const seenKeys = new Set();

  // 1. Real free / isExtra add-ons from MongoDB
  for (const game of games) {
    for (const addOn of normalizeAddOns(game)) {
      if (addOn.isExtra || addOn.price === 0) {
        const key = `${game.slug}::${addOn.slug}`;
        if (!seenKeys.has(key)) {
          seenKeys.add(key);
          extras.push({
            ...addOn,
            price: 0,
            isExtra: true,
            parentId: game._id,
            parentSlug: game.slug,
            parentTitle: game.title,
            parentImage: game.portraitImage || game.image,
            parentWideImage: getWideImage(game),
          });
        }
      }
    }
  }

  // 2. Holiday Sale Extras ONLY for parent games that still exist in MongoDB
  for (const tpl of CURATED_EXTRA_TEMPLATES) {
    const parent = bySlug.get(tpl.matchSlug);
    if (!parent) continue;

    const key = `${parent.slug}::${tpl.slug}`;
    if (seenKeys.has(key)) continue;

    seenKeys.add(key);
    extras.push({
      slug: tpl.slug,
      name: tpl.name,
      type: tpl.type,
      description: tpl.description,
      highlights: tpl.highlights,
      price: 0,
      originalPrice: 0,
      discount: 0,
      isExtra: true,
      firstRun: tpl.firstRun,
      image: getWideImage(parent),
      parentId: parent._id,
      parentSlug: parent.slug,
      parentTitle: parent.title,
      parentImage: parent.portraitImage || parent.image,
      parentWideImage: getWideImage(parent),
    });
  }

  return extras;
}

module.exports = {
  slugify,
  RECENT_FREE_GAME,
  EXTRA_FREE_TO_PLAY_GAMES,
  SHOWCASE_DEMOS,
  DEFAULT_GAME_LOGOS,
  normalizeAddOns,
  decorateGame,
  buildExtrasList,
};
