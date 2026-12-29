/**
 * GCARTZ — extra store-page data, keyed by game slug.
 *
 * It is merged into gameSeedData.js, so `npm run seed` writes it to MongoDB.
 *
 *  - developer / publisher / releaseDate / systemRequirements
 *      Taken from the publishers' official store and support listings
 *      (Steam, Epic, Rockstar, PlayStation, Capcom, Ubisoft ...).
 *      Publishers revise these over time (especially for Early Access
 *      games), so re-check before launch.
 *
 *  - achievements, addOns, features
 *      Store-page content for the demo. Replace the achievement lists
 *      with each game's real achievement set when you have it.
 *      Add-on prices are demo prices in INR.
 */

// ------------------------------------------------------------
// helpers
// ------------------------------------------------------------
const TIER_POINTS = { bronze: 10, silver: 25, gold: 50, platinum: 100 };

const ach = (name, description, tier, unlockRate) => ({
  name,
  description,
  tier,
  points: TIER_POINTS[tier],
  unlockRate,
});

const addOn = (name, type, description, price, originalPrice = 0) => ({
  name,
  type,
  description,
  price,
  originalPrice,
});

const req = (fields) => ({
  os: "",
  processor: "",
  memory: "",
  graphics: "",
  storage: "",
  directX: "",
  network: "",
  additionalNotes: "",
  performanceTarget: "",
  ...fields,
});

const SINGLE = "Single Player";
const CONTROLLER = "Controller Support";
const ACHIEVEMENTS = "Achievements";
const CLOUD = "Cloud Saves";

// ------------------------------------------------------------
// data
// ------------------------------------------------------------
const gameExtraData = {
  // ==========================================================
  "resident-evil-requiem": {
    developer: "Capcom",
    publisher: "Capcom",
    releaseDate: "2026-02-27",
    features: [SINGLE, CONTROLLER, ACHIEVEMENTS, "Ray Tracing", "DLSS 4"],
    systemRequirements: {
      minimum: req({
        os: "Windows 11 (64-bit)",
        processor: "Intel Core i5-8500 / AMD Ryzen 5 3500",
        memory: "16 GB RAM",
        graphics:
          "NVIDIA GeForce GTX 1660 (6 GB) / AMD Radeon RX 5500 XT (8 GB)",
        storage: "Approx. 73 GB available space",
        directX: "Version 12",
        additionalNotes: "64-bit processor and operating system required.",
      }),
      recommended: req({
        os: "Windows 11 (64-bit)",
        processor: "Intel Core i7-8700 / AMD Ryzen 5 5500",
        memory: "16 GB RAM",
        graphics:
          "NVIDIA GeForce RTX 2060 Super (8 GB) / AMD Radeon RX 6600 (8 GB)",
        storage: "Approx. 73 GB available space",
        directX: "Version 12",
        additionalNotes: "64-bit processor and operating system required.",
      }),
    },
    achievements: [
      ach("First Contact", "Survive your first encounter.", "bronze", 91.4),
      ach("Waste Not", "Craft a healing item from scavenged parts.", "bronze", 78.2),
      ach("Dead Silent", "Slip past a threat without being detected.", "silver", 41.7),
      ach("Sharp Shooter", "Land 50 headshots across the campaign.", "silver", 33.5),
      ach("Cold Case", "Uncover every hidden file in the city.", "gold", 11.8),
      ach("Requiem", "Finish the campaign on the hardest difficulty.", "platinum", 2.9),
    ],
    addOns: [
      addOn(
        "Deluxe Edition Upgrade",
        "Edition Upgrade",
        "Five costumes, two filters, four weapon skins, two charms, an audio pack and Files: Letters from 1998.",
        899,
      ),
      addOn(
        "Apocalypse Costume",
        "Cosmetic",
        "An exclusive alternate outfit for the protagonist.",
        249,
      ),
    ],
  },

  // ==========================================================
  "red-dead-redemption-2": {
    developer: "Rockstar Games",
    publisher: "Rockstar Games",
    releaseDate: "2019-11-05",
    features: [SINGLE, "Online Multiplayer", CONTROLLER, ACHIEVEMENTS],
    systemRequirements: {
      minimum: req({
        os: "Windows 7 SP1 (64-bit)",
        processor: "Intel Core i5-2500K / AMD FX-6300",
        memory: "8 GB RAM",
        graphics: "NVIDIA GeForce GTX 770 (2 GB) / AMD Radeon R9 280 (3 GB)",
        storage: "150 GB available space",
        directX: "DirectX compatible sound card",
        additionalNotes:
          "Rockstar Games account required for activation and online play.",
      }),
      recommended: req({
        os: "Windows 10 (64-bit)",
        processor: "Intel Core i7-4770K / AMD Ryzen 5 1500X",
        memory: "12 GB RAM",
        graphics: "NVIDIA GeForce GTX 1060 (6 GB) / AMD Radeon RX 480 (4 GB)",
        storage: "150 GB available space",
        directX: "DirectX compatible sound card",
        additionalNotes:
          "Rockstar Games account required for activation and online play.",
      }),
    },
    achievements: [
      ach("Fresh Off The Trail", "Complete the opening chapter.", "bronze", 88.6),
      ach("Dead Eye", "Use Dead Eye to take down three enemies in one go.", "bronze", 72.1),
      ach("Honest Work", "Earn your first bounty reward.", "silver", 54.3),
      ach("Wild West Legend", "Discover 40 locations across the map.", "gold", 18.9),
      ach("Gold Rush", "Collect a full set of rare treasures.", "gold", 9.4),
      ach("Outlaw For Life", "Reach 100% completion.", "platinum", 1.7),
    ],
    addOns: [
      addOn(
        "Online Welcome Pack",
        "Bundle",
        "A starter bundle of cosmetics and supplies for online play.",
        399,
      ),
      addOn(
        "Outlaw Pass",
        "Pass",
        "Seasonal cosmetics and rewards for online play.",
        549,
      ),
    ],
  },

  // ==========================================================
  "marvels-spider-man-remastered": {
    developer: "Insomniac Games, Nixxes Software",
    publisher: "PlayStation PC LLC",
    releaseDate: "2022-08-12",
    features: [SINGLE, CONTROLLER, ACHIEVEMENTS, "Ray Tracing", "Ultrawide Support"],
    systemRequirements: {
      minimum: req({
        os: "Windows 10 (64-bit)",
        processor: "Intel Core i3-4160 / AMD Ryzen 3 1200",
        memory: "8 GB RAM",
        graphics: "NVIDIA GeForce GTX 950 / AMD Radeon RX 470",
        storage: "75 GB available space (SSD recommended)",
        directX: "Version 12",
      }),
      recommended: req({
        os: "Windows 10 (64-bit)",
        processor: "Intel Core i5-4670 / AMD Ryzen 5 1600",
        memory: "16 GB RAM",
        graphics: "NVIDIA GeForce GTX 1060 / AMD Radeon RX 580",
        storage: "75 GB available space (SSD recommended)",
        directX: "Version 12",
      }),
    },
    achievements: [
      ach("Swing Into Action", "Complete the tutorial mission.", "bronze", 94.2),
      ach("Friendly Neighborhood", "Finish 10 street crimes.", "bronze", 68.0),
      ach("Suit Up", "Unlock 10 different suits.", "silver", 37.5),
      ach("Web Of Tricks", "Perform a 20-hit combo.", "silver", 29.8),
      ach("City That Never Sleeps", "Reach 100% district completion.", "gold", 8.6),
      ach("Spectacular", "Earn every trophy in the game.", "platinum", 1.9),
    ],
    addOns: [
      addOn(
        "Digital Soundtrack",
        "Soundtrack",
        "Full orchestral score from the game.",
        299,
      ),
      addOn(
        "Suit Style Pack",
        "Cosmetic",
        "A set of alternate suit styles.",
        349,
      ),
    ],
  },

  // ==========================================================
  "007-first-light": {
    developer: "IO Interactive",
    publisher: "IO Interactive",
    releaseDate: "2026-05-27",
    features: [SINGLE, CONTROLLER, ACHIEVEMENTS, "Stealth", "Driving"],
    systemRequirements: {
      minimum: req({
        os: "Windows 10 / 11 (64-bit)",
        processor: "Intel Core i5-9500K / AMD Ryzen 5 3500",
        memory: "16 GB RAM",
        graphics:
          "NVIDIA GeForce GTX 1660 / AMD Radeon RX 5700 / Intel discrete GPU equivalent (6 GB VRAM)",
        storage: "80 GB available space",
        performanceTarget: "1080p · 30 FPS",
      }),
      recommended: req({
        os: "Windows 10 / 11 (64-bit)",
        processor: "Intel Core i5-13500 / AMD Ryzen 5 7600",
        memory: "16 GB RAM",
        graphics:
          "NVIDIA GeForce RTX 3060 Ti / AMD Radeon RX 6700 XT / Intel discrete GPU equivalent",
        storage: "80 GB available space",
        performanceTarget: "1080p · 60 FPS",
        additionalNotes:
          "IO Interactive revised the published RAM and VRAM figures after launch announcement.",
      }),
    },
    achievements: [
      ach("License To Thrill", "Complete the prologue.", "bronze", 90.1),
      ach("Shaken, Not Stirred", "Take down a guard without raising an alarm.", "bronze", 66.4),
      ach("Q Branch", "Use every gadget at least once.", "silver", 35.2),
      ach("The Getaway", "Win a vehicle chase without taking damage.", "silver", 24.6),
      ach("Double Agent", "Complete a mission with zero kills.", "gold", 10.3),
      ach("Name's Bond", "Finish the campaign on the highest difficulty.", "platinum", 2.2),
    ],
    addOns: [
      addOn(
        "Digital Deluxe Upgrade",
        "Edition Upgrade",
        "Bonus outfits and gadget skins.",
        799,
      ),
      addOn(
        "Aston Martin Livery Pack",
        "Cosmetic",
        "Alternate paint finishes for Bond's car.",
        299,
      ),
    ],
  },

  // ==========================================================
  "sherlock-holmes-devils-daughter": {
    developer: "Frogwares",
    publisher: "Frogwares",
    releaseDate: "2016-06-10",
    features: [SINGLE, CONTROLLER, "Investigation", "Branching Choices"],
    systemRequirements: {
      minimum: req({
        os: "Windows 7 / 8.1 / 10 (64-bit)",
        processor: "Intel Core i3 3.6 GHz / AMD FX Series 4.2 GHz Quad-Core",
        memory: "6 GB RAM",
        graphics:
          "AMD Radeon HD 7790 / NVIDIA GeForce GTX 460 (1024 MB, DirectX 11 compatible)",
        storage: "20 GB available space",
        directX: "Version 11 · DirectX compatible sound card",
      }),
      recommended: req({
        os: "Windows 7 / 8.1 / 10 (64-bit)",
        processor: "Intel Core i5-2100 3.1 GHz / AMD A8-7600 3.1 GHz",
        memory: "8 GB RAM",
        graphics: "NVIDIA GeForce GTX 760 or equivalent",
        storage: "20 GB available space",
        directX: "Version 11 · DirectX compatible sound card",
      }),
    },
    achievements: [
      ach("Elementary", "Solve your first case.", "bronze", 86.3),
      ach("Eye For Detail", "Find every clue in a single scene.", "bronze", 61.0),
      ach("Master Of Disguise", "Complete a disguise sequence.", "silver", 40.9),
      ach("Deductive Mind", "Draw the correct conclusion in 10 cases.", "silver", 28.4),
      ach("The Great Detective", "Solve every case.", "gold", 13.7),
      ach("Baker Street Regular", "Collect every hidden item in London.", "platinum", 3.1),
    ],
    addOns: [
      addOn(
        "Digital Soundtrack",
        "Soundtrack",
        "Original music from the game.",
        149,
      ),
      addOn(
        "Case Files Artbook",
        "Artbook",
        "Concept art and notes from the studio.",
        149,
      ),
    ],
  },

  // ==========================================================
  "winter-survival": {
    developer: "DRAGO entertainment",
    publisher: "DRAGO entertainment",
    releaseDate: "2024-03-06",
    features: [SINGLE, "Survival", "Base Building", "Sanity System"],
    systemRequirements: {
      minimum: req({
        os: "Windows 10 (64-bit)",
        processor: "Intel Core i3 3.0 GHz or Ryzen (recent generation)",
        memory: "8 GB RAM",
        graphics: "NVIDIA GeForce GTX 1060 (4 GB VRAM)",
        storage: "15 GB available space",
        directX: "Version 12",
      }),
      recommended: req({
        os: "Windows 10 (64-bit)",
        processor: "Intel Core i5 (recent generation)",
        memory: "16 GB RAM",
        graphics: "NVIDIA GeForce RTX 3070 (8 GB VRAM)",
        storage: "15 GB available space",
        directX: "Version 12",
      }),
    },
    achievements: [
      ach("Cold Start", "Light your first fire.", "bronze", 89.5),
      ach("Frostbitten", "Recover from severe hypothermia.", "bronze", 57.8),
      ach("Stalker", "Take down prey without being spotted.", "silver", 38.2),
      ach("Lost In Thought", "Survive a full sanity episode.", "silver", 26.1),
      ach("Home Sweet Shelter", "Fully upgrade your base.", "gold", 12.4),
      ach("Cold Wave Survivor", "Outlast the longest cold wave.", "platinum", 2.6),
    ],
    addOns: [
      addOn(
        "Digital Soundtrack",
        "Soundtrack",
        "Ambient score from the game.",
        149,
      ),
      addOn(
        "Survivor Supply Crate",
        "Bundle",
        "A one-time bundle of starting supplies.",
        99,
      ),
    ],
  },

  // ==========================================================
  "stranded-deep": {
    developer: "Beam Team Games",
    publisher: "Beam Team Games",
    releaseDate: "2022-08-10",
    features: [SINGLE, "Co-op (2 players)", "Survival", "Crafting"],
    systemRequirements: {
      minimum: req({
        os: "Windows 7",
        processor: "x64 Quad Core CPU 2.0 GHz+",
        memory: "8 GB RAM",
        graphics: "2 GB VRAM",
        storage: "4 GB available space",
        directX: "Version 11",
      }),
      recommended: req({
        os: "Windows 10 (64-bit)",
        processor: "x64 Quad Core CPU 3.0 GHz+",
        memory: "8 GB RAM",
        graphics: "4 GB VRAM",
        storage: "4 GB available space",
        directX: "Version 11",
      }),
    },
    achievements: [
      ach("Washed Ashore", "Survive your first night.", "bronze", 92.7),
      ach("Spearfisher", "Catch your first fish with a spear.", "bronze", 74.3),
      ach("Raft Builder", "Build and launch a raft.", "silver", 49.6),
      ach("Deep Diver", "Dive to the deepest wreck.", "silver", 31.9),
      ach("Island Hopper", "Visit every island type.", "gold", 14.2),
      ach("Castaway", "Survive 100 in-game days.", "platinum", 4.0),
    ],
    addOns: [
      addOn(
        "Digital Soundtrack",
        "Soundtrack",
        "The ocean-side score of Stranded Deep.",
        99,
      ),
      addOn(
        "Castaway Cosmetic Pack",
        "Cosmetic",
        "Alternate clothing for your survivor.",
        149,
      ),
    ],
  },

  // ==========================================================
  "sherlock-holmes-the-awakened": {
    developer: "Frogwares",
    publisher: "Frogwares",
    releaseDate: "2023-04-11",
    features: [SINGLE, CONTROLLER, "Investigation", "Cosmic Horror"],
    systemRequirements: {
      minimum: req({
        os: "Windows 10 (64-bit)",
        processor: "Intel Core i5-3470 / AMD Ryzen 3 1200",
        memory: "8 GB RAM",
        graphics: "NVIDIA GeForce GTX 770 (4 GB) / AMD Radeon R9 380 (4 GB)",
        storage: "30 GB available space (SSD recommended)",
        directX: "Version 11",
      }),
      recommended: req({
        os: "Windows 10 (64-bit)",
        processor: "Intel Core i7-6700 / AMD Ryzen 5 2600",
        memory: "12 GB RAM",
        graphics: "NVIDIA GeForce GTX 1060 (6 GB) / AMD Radeon RX 590 (8 GB)",
        storage: "30 GB available space (SSD recommended)",
        directX: "Version 11",
      }),
    },
    achievements: [
      ach("Whispers", "Begin the investigation.", "bronze", 87.9),
      ach("Curious Mind", "Examine ten objects in a single room.", "bronze", 63.5),
      ach("Dark Visions", "Complete a vision sequence.", "silver", 42.8),
      ach("Sanity Check", "Resolve a case without losing composure.", "silver", 27.7),
      ach("Beyond The Veil", "Reach the final chapter.", "gold", 19.0),
      ach("The Awakened", "Discover every ending.", "platinum", 3.5),
    ],
    addOns: [
      addOn(
        "The Whispered Dreams",
        "DLC",
        "A side-quest pack with additional investigations.",
        299,
      ),
      addOn(
        "Digital Artbook",
        "Artbook",
        "Concept art from the remake.",
        149,
      ),
      addOn(
        "Digital Soundtrack",
        "Soundtrack",
        "The full score in MP3 and FLAC.",
        149,
      ),
    ],
  },

  // ==========================================================
  "gta-v-enhanced": {
    developer: "Rockstar North",
    publisher: "Rockstar Games",
    releaseDate: "2025-03-04",
    features: [SINGLE, "Online Multiplayer", CONTROLLER, "Ray Tracing", "DirectStorage"],
    systemRequirements: {
      minimum: req({
        os: "Windows 10 (build 1909 or above)",
        processor: "Intel Core i7-4770 / AMD FX-9590",
        memory: "8 GB RAM",
        graphics: "NVIDIA GeForce GTX 1630 (4 GB) / AMD Radeon RX 6400 (4 GB)",
        storage: "105 GB available space (SSD required)",
        directX: "100% DirectX 10 compatible sound card",
        additionalNotes:
          "Rockstar Games account required. Internet connection required for activation and online play.",
      }),
      recommended: req({
        os: "Windows 11",
        processor: "Intel Core i5-9600K / AMD Ryzen 5 3600",
        memory: "16 GB RAM (dual-channel)",
        graphics:
          "NVIDIA GeForce RTX 3060 (8 GB) / AMD Radeon RX 6600 XT (8 GB)",
        storage: "105 GB available space (DirectStorage-compatible drive)",
        directX: "Windows Spatial Sound compatible audio",
        additionalNotes:
          "Rockstar Games account required. Internet connection required for activation and online play.",
      }),
    },
    achievements: [
      ach("Welcome To Los Santos", "Complete the opening heist.", "bronze", 93.0),
      ach("Three Of A Kind", "Play as all three protagonists.", "bronze", 81.6),
      ach("Wheels Up", "Land a plane on the first try.", "silver", 52.3),
      ach("Heist Master", "Complete every heist with the best payout.", "gold", 17.4),
      ach("Epsilon Believer", "Complete the secret society storyline.", "gold", 6.8),
      ach("Fully Loaded", "Reach 100% completion.", "platinum", 1.4),
    ],
    addOns: [
      addOn(
        "Criminal Enterprise Starter Pack",
        "Bundle",
        "Cash and a property bundle for online play.",
        499,
      ),
      addOn(
        "Great White Shark Cash Card",
        "Currency",
        "In-game currency for online play.",
        649,
      ),
    ],
  },

  // ==========================================================
  "among-us": {
    developer: "Innersloth",
    publisher: "Innersloth",
    releaseDate: "2018-11-16",
    features: ["Online Multiplayer", "Local Multiplayer", "Cross-Platform", "Cosmetics"],
    systemRequirements: {
      minimum: req({
        os: "Windows 7 SP1+",
        processor: "SSE2 instruction set support",
        memory: "1 GB RAM",
        graphics: "Integrated Intel HD",
        storage: "250 MB available space",
        network: "Internet connection for online play",
      }),
    },
    achievements: [
      ach("Crewmate", "Finish your first game.", "bronze", 95.1),
      ach("Task Master", "Complete all of your tasks in one round.", "bronze", 77.9),
      ach("Sus", "Win a game as an impostor.", "silver", 48.5),
      ach("Perfect Alibi", "Be voted innocent after a vote-out.", "silver", 21.0),
      ach("Eagle Eye", "Spot a venting impostor.", "gold", 33.4),
      ach("Ship Shape", "Win 100 games.", "platinum", 6.5),
    ],
    addOns: [
      addOn(
        "Cosmicube Starter",
        "Cosmetic",
        "A cosmetic bundle with new hats and visors.",
        119,
      ),
      addOn(
        "Pet Collection",
        "Cosmetic",
        "Adorable companions for your crewmate.",
        99,
      ),
    ],
  },

  // ==========================================================
  "hogwarts-legacy": {
    developer: "Avalanche Software",
    publisher: "Warner Bros. Games",
    releaseDate: "2023-02-10",
    features: [SINGLE, CONTROLLER, ACHIEVEMENTS, "Ray Tracing", "DLSS"],
    systemRequirements: {
      minimum: req({
        os: "Windows 10 (64-bit)",
        processor: "Intel Core i5-6600 (3.3 GHz) / AMD Ryzen 5 1400 (3.2 GHz)",
        memory: "16 GB RAM",
        graphics: "NVIDIA GeForce GTX 960 (4 GB) / AMD Radeon RX 470 (4 GB)",
        storage: "85 GB available space (SSD)",
        directX: "Version 12",
      }),
      recommended: req({
        os: "Windows 10 (64-bit)",
        processor: "Intel Core i7-8700 / AMD Ryzen 5 3600",
        memory: "16 GB RAM",
        graphics:
          "NVIDIA GeForce GTX 1080 Ti / AMD Radeon RX 5700 XT / Intel Arc A750",
        storage: "85 GB available space (SSD)",
        directX: "Version 12",
      }),
    },
    achievements: [
      ach("A New Student", "Arrive at Hogwarts.", "bronze", 90.4),
      ach("Sorted", "Join your house.", "bronze", 85.7),
      ach("Brew Master", "Brew ten different potions.", "silver", 44.1),
      ach("Beast Keeper", "Rescue and care for a fantastic beast.", "silver", 38.6),
      ach("Room Of Requirement", "Fully upgrade your personal room.", "gold", 16.2),
      ach("Legacy", "Complete the main story and every side quest.", "platinum", 3.4),
    ],
    addOns: [
      addOn(
        "Dark Arts Pack",
        "DLC",
        "Cosmetics inspired by the dark arts.",
        399,
      ),
      addOn(
        "Deluxe Edition Upgrade",
        "Edition Upgrade",
        "Extra cosmetics and mounts.",
        699,
      ),
    ],
  },

  // ==========================================================
  "forza-horizon-5": {
    developer: "Playground Games",
    publisher: "Xbox Game Studios",
    releaseDate: "2021-11-09",
    features: ["Online Multiplayer", "Single Player", CONTROLLER, "Racing Wheel Support", "Ray Tracing"],
    systemRequirements: {
      minimum: req({
        os: "Windows 10 version 15063.0 or higher",
        processor: "Intel Core i5-4460 / AMD Ryzen 3 1200",
        memory: "8 GB RAM",
        graphics: "NVIDIA GeForce GTX 970 / AMD Radeon RX 470",
        storage: "110 GB available space",
        directX: "Version 12",
      }),
      recommended: req({
        os: "Windows 10 version 15063.0 or higher",
        processor: "Intel Core i5-8400 / AMD Ryzen 5 1500X",
        memory: "16 GB RAM",
        graphics: "NVIDIA GeForce GTX 1070 / AMD Radeon RX 590",
        storage: "110 GB available space",
        directX: "Version 12",
      }),
    },
    achievements: [
      ach("Festival Welcome", "Take part in your first Horizon event.", "bronze", 91.8),
      ach("Drift King", "Earn 100,000 drift points in one run.", "bronze", 58.2),
      ach("Speed Trap", "Break 250 km/h on a public road.", "silver", 46.7),
      ach("Collector", "Own 50 different cars.", "silver", 30.4),
      ach("Horizon Champion", "Win every championship.", "gold", 9.9),
      ach("Garage Legend", "Complete the full car collection.", "platinum", 1.8),
    ],
    addOns: [
      addOn(
        "Hot Wheels",
        "Expansion",
        "A toy-inspired expansion with new tracks and cars.",
        1099,
      ),
      addOn(
        "Rally Adventure",
        "Expansion",
        "A rally expansion with new terrain and cars.",
        1099,
      ),
      addOn(
        "Welcome Pack",
        "Bundle",
        "A bundle of starter cars.",
        399,
      ),
    ],
  },

  // ==========================================================
  "crimson-desert": {
    developer: "Pearl Abyss",
    publisher: "Pearl Abyss",
    releaseDate: "2026-03-19",
    features: [SINGLE, CONTROLLER, "Open World", "Ray Tracing"],
    systemRequirements: {
      minimum: req({
        os: "Windows 10 (64-bit)",
        processor: "AMD Ryzen 5 2600X / Intel Core i5-8500",
        memory: "16 GB RAM",
        graphics: "NVIDIA GeForce GTX 1060 / AMD Radeon RX 5500 XT",
        storage: "150 GB available space (SSD required)",
        directX: "Version 12",
        additionalNotes: "64-bit processor and operating system required.",
      }),
      recommended: req({
        os: "Windows 10 (64-bit)",
        processor: "Intel Core i5-11600K",
        memory: "16 GB RAM",
        graphics: "NVIDIA GeForce RTX 2080 / AMD Radeon RX 6700 XT",
        storage: "150 GB available space (SSD required)",
        directX: "Version 12",
        additionalNotes:
          "Pearl Abyss lists five performance presets; the 4K 60 FPS Ultra preset needs an RTX 5070 Ti / RX 9070 XT class GPU.",
      }),
    },
    achievements: [
      ach("A Land Called Pywel", "Set foot in the continent for the first time.", "bronze", 92.0),
      ach("Blade And Bow", "Defeat 50 enemies in combat.", "bronze", 69.4),
      ach("Boss Hunter", "Defeat your first major boss.", "silver", 43.0),
      ach("Wanderer", "Discover 30 points of interest.", "silver", 32.3),
      ach("Legend Of Pywel", "Complete the main story.", "gold", 14.7),
      ach("Crimson Completionist", "Unlock every achievement.", "platinum", 1.5),
    ],
    addOns: [
      addOn(
        "Deluxe Edition Upgrade",
        "Edition Upgrade",
        "Bonus armour sets and a digital soundtrack.",
        799,
      ),
      addOn(
        "Digital Artbook",
        "Artbook",
        "Concept art from the world of Pywel.",
        249,
      ),
    ],
  },

  // ==========================================================
  "subnautica-2": {
    developer: "Unknown Worlds Entertainment",
    publisher: "Krafton",
    releaseDate: "2026-05-14",
    features: [SINGLE, "Co-op", "Survival", "Early Access"],
    systemRequirements: {
      minimum: req({
        os: "Windows 10 / 11",
        processor: "Intel Core i5-8400 / AMD Ryzen 5 2600",
        memory: "12 GB RAM",
        graphics: "NVIDIA GeForce GTX 1660 / AMD Radeon RX 5500 XT (6 GB VRAM)",
        storage: "20 GB available space",
        directX: "Version 12",
        performanceTarget: "1080p · 30 FPS · Low",
        additionalNotes:
          "Early Access: requirements may change as development continues.",
      }),
      recommended: req({
        os: "Windows 10 / 11",
        processor: "Intel Core i7-13700 / AMD Ryzen 7 7700X",
        memory: "16 GB RAM",
        graphics: "NVIDIA GeForce RTX 3070 / AMD Radeon RX 6700 XT",
        storage: "20 GB available space",
        directX: "Version 12",
        performanceTarget: "1440p · 60 FPS",
        additionalNotes:
          "Early Access: requirements may change as development continues.",
      }),
    },
    achievements: [
      ach("Splashdown", "Make your first dive.", "bronze", 93.5),
      ach("Scanner Room", "Scan ten new species.", "bronze", 70.8),
      ach("Seabase", "Build your first habitat.", "silver", 51.0),
      ach("Into The Deep", "Reach the deepest zone.", "silver", 27.2),
      ach("Leviathan Encounter", "Survive an encounter with a leviathan.", "gold", 12.0),
      ach("Master Of The Ocean", "Complete the Early Access story.", "platinum", 2.1),
    ],
    addOns: [
      addOn(
        "Digital Soundtrack",
        "Soundtrack",
        "The ambient ocean score.",
        199,
      ),
      addOn(
        "Founder's Cosmetic Pack",
        "Cosmetic",
        "Early supporter cosmetics for your diver.",
        299,
      ),
    ],
  },

  // ==========================================================
  "death-stranding-2": {
    developer: "Kojima Productions, Nixxes Software",
    publisher: "Sony Interactive Entertainment",
    releaseDate: "2026-03-19",
    features: [SINGLE, CONTROLLER, ACHIEVEMENTS, "DLSS 4", "FSR 4", "XeSS 2", "Ultrawide Support"],
    systemRequirements: {
      minimum: req({
        os: "Windows 10 / 11 (version 1909 or newer)",
        processor: "Intel Core i3-10100 / AMD Ryzen 3 3100",
        memory: "16 GB RAM",
        graphics: "NVIDIA GeForce GTX 1660 / AMD Radeon RX 5500 XT (8 GB)",
        storage: "150 GB available space (SSD)",
        performanceTarget: "1080p · 30 FPS · Low preset",
      }),
      recommended: req({
        os: "Windows 10 / 11 (version 1909 or newer)",
        processor: "Intel Core i7-11700 / AMD Ryzen 7 5700X",
        memory: "16 GB RAM",
        graphics: "NVIDIA GeForce RTX 3070 / AMD Radeon RX 6800",
        storage: "150 GB available space (SSD)",
        performanceTarget: "1440p · 60 FPS · High preset",
        additionalNotes:
          "Medium preset (1080p · 60 FPS) needs an RTX 3060 12 GB / RX 6600 with an Intel Core i5-11400 / Ryzen 5 5600. Very High (4K · 60 FPS) needs an RTX 4080 / RX 9070 XT.",
      }),
    },
    achievements: [
      ach("On The Beach", "Begin the journey.", "bronze", 90.7),
      ach("Porter", "Complete 25 deliveries.", "bronze", 66.9),
      ach("Connected", "Link a region to the chiral network.", "silver", 45.2),
      ach("Strand Together", "Receive likes from 100 other players.", "silver", 29.5),
      ach("Bridge Builder", "Reach 100% connection in a region.", "gold", 13.1),
      ach("Should We Have Connected?", "Complete the main story.", "platinum", 3.0),
    ],
    addOns: [
      addOn(
        "Digital Deluxe Upgrade",
        "Edition Upgrade",
        "Bonus skeletons, patches and a digital art pack.",
        1299,
      ),
      addOn(
        "Porter Suit Pack",
        "Cosmetic",
        "A set of alternate porter suits.",
        349,
      ),
    ],
  },

  // ==========================================================
  breathedge: {
    developer: "RedRuins Softworks",
    publisher: "HypeTrain Digital",
    releaseDate: "2021-02-25",
    features: [SINGLE, CONTROLLER, "Survival", "Crafting"],
    systemRequirements: {
      minimum: req({
        os: "Windows 7 / 8 / 10 (64-bit)",
        processor: "Intel Core i3 (3rd generation)",
        memory: "8 GB RAM",
        graphics: "NVIDIA GeForce GTX 660",
        storage: "7 GB available space",
        directX: "Version 10",
        additionalNotes: "64-bit processor and operating system required.",
      }),
      recommended: req({
        os: "Windows 7 / 8 / 10 (64-bit)",
        processor: "Intel Core i5 (4th generation)",
        memory: "8 GB RAM",
        graphics: "NVIDIA GeForce GTX 1060",
        storage: "7 GB available space",
        directX: "Version 11",
        additionalNotes: "64-bit processor and operating system required.",
      }),
    },
    achievements: [
      ach("Adrift", "Wake up in the wreckage.", "bronze", 90.9),
      ach("Oxygen Debt", "Survive on your last breath of oxygen.", "bronze", 55.4),
      ach("Handy Engineer", "Craft ten different items.", "silver", 49.8),
      ach("Chicken Tender", "Look after your very important companion.", "silver", 40.1),
      ach("Space Explorer", "Visit every location.", "gold", 18.6),
      ach("Breathedge", "Finish the story.", "platinum", 7.2),
    ],
    addOns: [
      addOn(
        "Digital Soundtrack",
        "Soundtrack",
        "The score from the game.",
        149,
      ),
      addOn(
        "Chicken Costume Pack",
        "Cosmetic",
        "Silly outfits for your feathered friend.",
        99,
      ),
    ],
  },

  // ==========================================================
  "resonance-a-plague-tale-legacy": {
    developer: "Asobo Studio",
    publisher: "Focus Entertainment",
    releaseDate: "2026-08-27",
    features: [SINGLE, CONTROLLER, ACHIEVEMENTS, "Melee Combat", "Puzzles"],
    systemRequirements: {
      minimum: req({
        os: "Windows 10 / 11 (64-bit)",
        processor: "AMD Ryzen 3 3100 / Intel Core i3-12100",
        memory: "16 GB RAM",
        graphics: "AMD Radeon RX 5500 XT / NVIDIA GeForce GTX 1060 (6 GB VRAM)",
        storage: "75 GB available space (SSD required)",
        directX: "Version 12",
        performanceTarget: "1080p · 30 FPS · Low preset",
        additionalNotes:
          "CPU with 4 cores / 8 threads required. GPU with DX12.1 / Shader Model 6.6 required.",
      }),
      recommended: req({
        os: "Windows 10 / 11 (64-bit)",
        processor: "AMD Ryzen 5 5600X / Intel Core i5-12400F",
        memory: "16 GB RAM",
        graphics: "AMD Radeon RX 6700 XT / NVIDIA GeForce RTX 3060 Ti (8 GB VRAM)",
        storage: "75 GB available space (SSD required)",
        directX: "Version 12",
        performanceTarget: "1080p · 60 FPS · Ultra preset",
        additionalNotes:
          "CPU with 4 cores / 8 threads required. GPU with DX12.1 / Shader Model 6.6 required.",
      }),
    },
    achievements: [
      ach("Plunderer", "Set sail for the island.", "bronze", 89.2),
      ach("Perfect Parry", "Block an attack at the last moment.", "bronze", 72.5),
      ach("Light Bearer", "Solve your first light puzzle.", "silver", 55.9),
      ach("Two Timelines", "Switch between both eras.", "silver", 38.7),
      ach("Minotaur's Maze", "Escape the labyrinth.", "gold", 16.8),
      ach("Legacy Of The Macula", "Uncover the island's final secret.", "platinum", 3.3),
    ],
    addOns: [
      addOn(
        "Digital Soundtrack",
        "Soundtrack",
        "The score from Sophia's adventure.",
        249,
      ),
      addOn(
        "Plunderer Outfit Pack",
        "Cosmetic",
        "Alternate outfits for Sophia.",
        299,
      ),
    ],
  },

  // ==========================================================
  "assassins-creed-black-flag-resynced": {
    developer: "Ubisoft",
    publisher: "Ubisoft",
    releaseDate: "2026-07-09",
    features: [SINGLE, CONTROLLER, ACHIEVEMENTS, "Naval Combat", "Ray Tracing"],
    systemRequirements: {
      minimum: req({
        os: "Windows 10 (64-bit) / Windows 11",
        processor: "Intel Core i7-8700K 3.7 GHz / AMD Ryzen 5 3600 3.6 GHz",
        memory: "16 GB RAM (dual-channel)",
        graphics: "NVIDIA GeForce GTX 1660 / AMD Radeon RX 5500 XT / Intel Arc A580",
        storage: "65 GB available space (SSD required)",
        directX: "Version 12",
        performanceTarget: "1080p · 30 FPS · Low preset",
      }),
      recommended: req({
        os: "Windows 10 (64-bit) / Windows 11",
        processor: "Intel Core i5-10600K 4.1 GHz / AMD Ryzen 5 3600 3.6 GHz",
        memory: "16 GB RAM (dual-channel)",
        graphics: "NVIDIA GeForce RTX 3060 / AMD Radeon RX 6600 XT / Intel Arc B580",
        storage: "65 GB available space (SSD required)",
        directX: "Version 12",
        performanceTarget: "1080p · 60 FPS · Medium preset",
        additionalNotes:
          "High (1440p · 60 FPS) needs an RTX 3080 / RX 6800 XT. Extreme (4K · 60 FPS) needs an RTX 4090 / RX 7900 XTX.",
      }),
    },
    achievements: [
      ach("Pirate's Life", "Take command of the Jackdaw.", "bronze", 91.3),
      ach("Broadside", "Sink 25 enemy ships.", "bronze", 62.8),
      ach("Hidden Blade", "Perform 30 stealth assassinations.", "silver", 47.4),
      ach("Treasure Hunter", "Uncover ten buried treasures.", "silver", 34.0),
      ach("Pirate King", "Reach the end of the story.", "gold", 21.5),
      ach("Golden Age", "Complete every activity in the Caribbean.", "platinum", 2.7),
    ],
    addOns: [
      addOn(
        "Digital Deluxe Upgrade",
        "Edition Upgrade",
        "Bonus ship skins and outfits.",
        999,
      ),
      addOn(
        "Jackdaw Sails Pack",
        "Cosmetic",
        "Alternate sails for your ship.",
        299,
      ),
    ],
  },

  // ==========================================================
  dispatch: {
    developer: "AdHoc Studio",
    publisher: "AdHoc Studio",
    releaseDate: "2025-10-22",
    features: [SINGLE, CONTROLLER, ACHIEVEMENTS, "Branching Choices", "Episodic"],
    systemRequirements: {
      minimum: req({
        os: "Windows 10 (64-bit) or later",
        processor: "Intel Core i5-6402P / AMD Ryzen 5 1600 or higher",
        memory: "2 GB RAM",
        graphics: "NVIDIA GeForce GTX 960 (2 GB) / AMD Radeon RX 560 (4 GB)",
        storage: "25 GB available space (SSD)",
        directX: "Version 11",
      }),
      recommended: req({
        os: "Windows 10 (64-bit) or later",
        processor: "Intel Core i5-7400 / AMD Ryzen 5 2600 or higher",
        memory: "16 GB RAM",
        graphics: "NVIDIA GeForce GTX 1050 (2 GB) / AMD Radeon RX 580 (8 GB)",
        storage: "25 GB available space (SSD)",
        directX: "Version 11",
      }),
    },
    achievements: [
      ach("First Shift", "Complete your first dispatch.", "bronze", 94.8),
      ach("Team Player", "Send a hero out on a mission.", "bronze", 83.1),
      ach("Choices Matter", "Make a decision that changes the story.", "silver", 64.6),
      ach("Workplace Banter", "Share a joke with every teammate.", "silver", 36.3),
      ach("Employee Of The Month", "Succeed on every mission in an episode.", "gold", 15.9),
      ach("Dispatch Legend", "See every ending.", "platinum", 4.8),
    ],
    addOns: [
      addOn(
        "Digital Soundtrack",
        "Soundtrack",
        "The score from the series.",
        199,
      ),
      addOn(
        "Digital Artbook",
        "Artbook",
        "Concept art and storyboards.",
        199,
      ),
    ],
  },
};

module.exports = gameExtraData;
