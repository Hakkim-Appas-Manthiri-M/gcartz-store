const mongoose = require("mongoose");

const gameMediaSchema = new mongoose.Schema(
  {
    trailerType: {
      type: String,
      enum: ["youtube", "mp4"],
      default: "youtube",
    },

    trailer: {
      type: String,
      default: "",
      trim: true,
    },

    trailerThumbnail: {
      type: String,
      default: "",
      trim: true,
    },

    screenshots: {
      type: [String],
      default: [],
    },
  },
  { _id: false }
);

// ============================================================
// SYSTEM REQUIREMENTS
// One block per tier (minimum / recommended). Every field is a
// plain string so the values can be shown exactly as the
// publisher lists them.
// ============================================================
const requirementTierSchema = new mongoose.Schema(
  {
    os: { type: String, default: "", trim: true },
    processor: { type: String, default: "", trim: true },
    memory: { type: String, default: "", trim: true },
    graphics: { type: String, default: "", trim: true },
    storage: { type: String, default: "", trim: true },
    directX: { type: String, default: "", trim: true },
    network: { type: String, default: "", trim: true },
    additionalNotes: { type: String, default: "", trim: true },
    performanceTarget: { type: String, default: "", trim: true },
  },
  { _id: false }
);

const systemRequirementsSchema = new mongoose.Schema(
  {
    minimum: { type: requirementTierSchema, default: undefined },
    recommended: { type: requirementTierSchema, default: undefined },
  },
  { _id: false }
);

// ============================================================
// ACHIEVEMENTS
// ============================================================
const achievementSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, default: "", trim: true, maxlength: 240 },
    tier: {
      type: String,
      enum: ["bronze", "silver", "gold", "platinum"],
      default: "bronze",
    },
    points: { type: Number, default: 10, min: 0 },
    // Percentage of players who have unlocked it
    unlockRate: { type: Number, default: 0, min: 0, max: 100 },
  },
  { _id: false }
);

// ============================================================
// ADD-ONS (DLC, upgrades, cosmetics, extras)
// ============================================================
const addOnSchema = new mongoose.Schema(
  {
    slug: { type: String, default: "", trim: true, lowercase: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    type: { type: String, default: "DLC", trim: true, maxlength: 40 },
    description: { type: String, default: "", trim: true, maxlength: 500 },
    highlights: { type: [String], default: [] },
    price: { type: Number, default: 0, min: 0 },
    originalPrice: { type: Number, default: 0, min: 0 },
    image: { type: String, default: "", trim: true },
    releaseDate: { type: Date },
    isExtra: { type: Boolean, default: false },
    firstRun: { type: Boolean, default: false },
  },
  { _id: false }
);

// ============================================================
// EDITIONS (Standard, Deluxe, Ultimate, Online ...)
// ============================================================
const editionSchema = new mongoose.Schema(
  {
    slug: { type: String, default: "", trim: true, lowercase: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    type: { type: String, default: "Edition", trim: true, maxlength: 40 },
    description: { type: String, default: "", trim: true, maxlength: 600 },
    highlights: { type: [String], default: [] },
    price: { type: Number, default: 0, min: 0 },
    originalPrice: { type: Number, default: 0, min: 0 },
    discount: { type: Number, default: 0, min: 0, max: 100 },
    image: { type: String, default: "", trim: true },
    isBaseGame: { type: Boolean, default: false },
  },
  { _id: false }
);

const ageRatingSchema = new mongoose.Schema(
  {
    code: { type: String, default: "16+", trim: true, maxlength: 16 },
    label: { type: String, default: "GCARTZ Rated 16+", trim: true, maxlength: 80 },
    descriptors: { type: String, default: "", trim: true, maxlength: 200 },
  },
  { _id: false }
);

const gameSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },

    genre: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    subtitle: {
      type: String,
      default: "",
      trim: true,
      maxlength: 200,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    originalPrice: {
      type: Number,
      default: 0,
      min: 0,
    },

    discount: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },

    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },

    reviews: {
      type: String,
      default: "",
      trim: true,
    },

    accent: {
      type: String,
      default: "violet",
      trim: true,
    },

    image: {
      type: String,
      // Artwork is mandatory, except for listings still waiting for real art
      required: [
        function requiresImage() {
          // Document validation: `this` is the game.
          // Update validation (findByIdAndUpdate ...): `this` is the query,
          // so read the flag from the update instead.
          if (typeof this.getUpdate === "function") {
            const update = this.getUpdate() || {};
            const values = update.$set || update;

            return !values.artworkPending;
          }

          return !this.artworkPending;
        },
        "Game image is required",
      ],
      default: "",
      trim: true,
    },

    // true while a listing has no real artwork URL yet. The client draws a
    // typographic fallback until you set `image` (seed sets this automatically).
    artworkPending: { type: Boolean, default: false },

    // Transparent title-logo artwork (PNG/WebP), shown on the details page
    // and in the hero instead of plain text. Optional.
    logoImage: {
      type: String,
      default: "",
      trim: true,
    },

    // Optional separate artwork for the hero on phones (screens < 768px).
    // Falls back to `image` when empty.
    mobileImage: {
      type: String,
      default: "",
      trim: true,
    },

    portraitImage: {
      type: String,
      default: "",
      trim: true,
    },

    platforms: {
      type: [String],
      default: [],
    },

    // ============================================================
    // GAME DOWNLOAD
    // ============================================================
    download: {
      downloadSize: {
        type: Number,
        default: 0,
        min: 0,
      },

      installSize: {
        type: Number,
        default: 0,
        min: 0,
      },

      version: {
        type: String,
        default: "1.0.0",
        trim: true,
      },

      url: {
        type: String,
        default: "",
        trim: true,
      },
    },

    releaseDate: {
      type: Date,
    },

    developer: {
      type: String,
      default: "",
      trim: true,
    },

    publisher: {
      type: String,
      default: "",
      trim: true,
    },

    featured: {
      type: Boolean,
      default: false,
    },

    trending: {
      type: Boolean,
      default: false,
    },

    newRelease: {
      type: Boolean,
      default: false,
    },

    // ============================================================
    // DISCOVER PAGE (Epic-style store sections)
    // ============================================================
    contentType: {
      type: String,
      enum: ["Base Game", "Demo", "Add-On", "Edition", "App"],
      default: "Base Game",
    },

    // Not released yet: shows "Coming Soon" instead of a price
    comingSoon: { type: Boolean, default: false },

    // Temporarily free to claim (price is 0 while the promotion runs)
    freeNow: { type: Boolean, default: false },
    freeFrom: { type: Date, default: null },
    freeUntil: { type: Date, default: null },

    // Regular sale discount expiry (reverts to originalPrice when passed)
    saleEndsAt: { type: Date, default: null },

    // Exclusive limited-time flash sale (overrides regular sale price while active)
    flashSale: {
      type: new mongoose.Schema(
        {
          active: { type: Boolean, default: false },
          discount: { type: Number, default: 0, min: 0, max: 99 },
          startsAt: { type: Date, default: null },
          endsAt: { type: Date, default: null },
        },
        { _id: false }
      ),
      default: () => ({
        active: false,
        discount: 0,
        startsAt: null,
        endsAt: null,
      }),
    },

    dealOfTheWeek: { type: Boolean, default: false },
    firstRun: { type: Boolean, default: false },
    spotlight: { type: Boolean, default: false },

    // Optional free demo that belongs to this game (shown on the game page)
    demo: {
      type: new mongoose.Schema(
        {
          available: { type: Boolean, default: false },
          name: { type: String, default: "", trim: true },
          description: { type: String, default: "", trim: true },
          url: { type: String, default: "", trim: true },
        },
        { _id: false }
      ),
      default: undefined,
    },

    // Ranking signals used by Top Sellers, Most Played, Top Wishlisted ...
    salesCount: { type: Number, default: 0, min: 0 },
    playerCount: { type: Number, default: 0, min: 0 },
    wishlistCount: { type: Number, default: 0, min: 0 },
    lastPatchedAt: { type: Date },

    // ============================================================
    // STORE PAGE CONTENT
    // ============================================================
    features: {
      type: [String],
      default: [],
    },

    systemRequirements: {
      type: systemRequirementsSchema,
      default: () => ({}),
    },

    achievements: {
      type: [achievementSchema],
      default: [],
    },

    addOns: {
      type: [addOnSchema],
      default: [],
    },

    editions: {
      type: [editionSchema],
      default: [],
    },

    // Set true once editions have been explicitly managed in Admin so deleting
    // all editions keeps the list empty instead of regenerating defaults.
    editionsCustomized: {
      type: Boolean,
      default: false,
    },

    ageRating: {
      type: ageRatingSchema,
      default: undefined,
    },

    includedNotice: {
      type: new mongoose.Schema(
        {
          title: { type: String, default: "", trim: true, maxlength: 160 },
          body: { type: String, default: "", trim: true, maxlength: 500 },
        },
        { _id: false }
      ),
      default: undefined,
    },

    aboutSections: {
      type: [
        new mongoose.Schema(
          {
            heading: { type: String, default: "", trim: true, maxlength: 120 },
            body: { type: String, default: "", trim: true, maxlength: 1200 },
          },
          { _id: false }
        ),
      ],
      default: [],
    },

    // ============================================================
    // GAME MEDIA
    // ============================================================
    media: {
      type: gameMediaSchema,
      default: () => ({}),
    },
  },
  {
    timestamps: true,
  }
);

const Game = mongoose.model("Game", gameSchema);

module.exports = Game;