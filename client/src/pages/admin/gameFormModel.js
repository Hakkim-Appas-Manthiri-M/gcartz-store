/**
 * Data logic for the admin "Add / Edit game" form:
 * default values, form <-> API conversion and validation.
 */

export const GENRES = [
  "Action",
  "Action RPG",
  "Adventure",
  "Battle Royale",
  "Horror",
  "Indie",
  "Multiplayer",
  "Puzzle",
  "Racing",
  "RPG",
  "Simulation",
  "Social Deduction",
  "Sports",
  "Strategy",
  "Survival",
  "Survival Horror",
  "Turn-Based RPG",
];

export const PLATFORMS = ["PC", "PS5", "Xbox", "Switch", "Mobile"];

export const TIER_POINTS = { bronze: 10, silver: 25, gold: 50, platinum: 100 };

export const REQUIREMENT_FIELDS = [
  { key: "os", label: "OS", placeholder: "Windows 11 (64-bit)" },
  { key: "processor", label: "Processor", placeholder: "Intel Core i5-8500 / AMD Ryzen 5 3500" },
  { key: "memory", label: "Memory", placeholder: "16 GB RAM" },
  { key: "graphics", label: "Graphics", placeholder: "NVIDIA GeForce GTX 1660 (6 GB)" },
  { key: "storage", label: "Storage", placeholder: "70 GB available space" },
  { key: "directX", label: "DirectX / Audio", placeholder: "Version 12" },
  { key: "network", label: "Network", placeholder: "Broadband Internet connection" },
  { key: "additionalNotes", label: "Additional notes", placeholder: "64-bit processor and OS required" },
  { key: "performanceTarget", label: "Performance target", placeholder: "1080p · 60 FPS" },
];

const emptyRequirements = () =>
  Object.fromEntries(REQUIREMENT_FIELDS.map((field) => [field.key, ""]));

export const AGE_RATING_PRESETS = ["3+", "7+", "12+", "16+", "18+"];

export const emptyForm = () => ({
  title: "",
  slug: "",
  slugTouched: false,
  subtitle: "",
  genre: "",
  description: "",
  contentType: "Base Game",
  platforms: ["PC"],
  developer: "",
  publisher: "",
  releaseDate: "",
  features: "",

  price: "",
  originalPrice: "",
  rating: "",
  reviews: "",

  ageRating: { code: "", label: "", descriptors: "" },
  includedNotice: { title: "", body: "" },
  aboutSections: [],

  image: "",
  portraitImage: "",
  mobileImage: "",
  logoImage: "",
  trailerThumbnail: "",
  trailerType: "youtube",
  trailer: "",
  screenshots: "",

  featured: false,
  trending: false,
  newRelease: false,
  comingSoon: false,
  firstRun: false,
  spotlight: false,
  dealOfTheWeek: false,
  freeNow: false,
  freeUntil: "",

  downloadSize: "",
  installSize: "",
  version: "1.0.0",
  downloadUrl: "",

  minimum: emptyRequirements(),
  recommended: emptyRequirements(),

  achievements: [],
  addOns: [],
  editions: [],
  demo: { available: false, name: "", description: "", url: "" },
});

export const emptyAchievement = () => ({
  name: "",
  description: "",
  tier: "bronze",
  points: TIER_POINTS.bronze,
  unlockRate: "",
});

export const emptyAddOn = () => ({
  name: "",
  slug: "",
  type: "DLC",
  description: "",
  price: "",
  originalPrice: "",
  image: "",
});

export const emptyEdition = () => ({
  name: "",
  slug: "",
  type: "Edition",
  description: "",
  price: "",
  originalPrice: "",
  image: "",
  highlights: "",
  isBaseGame: false,
});

export const emptyAboutSection = () => ({
  heading: "",
  body: "",
});

export function slugify(text = "") {
  return String(text)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const text = (value) => String(value ?? "").trim();
const num = (value) => (text(value) === "" ? undefined : Number(value));

const hasValues = (object) => Object.values(object).some((v) => text(v) !== "");

const cleanRequirements = (tier) =>
  Object.fromEntries(
    Object.entries(tier)
      .map(([key, value]) => [key, text(value)])
      .filter(([, value]) => value !== "")
  );

/** Form state -> JSON the API expects. */
export function toPayload(form) {
  const payload = {
    title: text(form.title),
    slug: slugify(form.slug || form.title),
    subtitle: text(form.subtitle),
    genre: text(form.genre),
    description: text(form.description),
    contentType: form.contentType,
    platforms: form.platforms,
    developer: text(form.developer),
    publisher: text(form.publisher),
    releaseDate: text(form.releaseDate),
    features: text(form.features)
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),

    price: Number(form.price),
    originalPrice: num(form.originalPrice) ?? 0,
    rating: num(form.rating) ?? 0,
    reviews: text(form.reviews),

    image: text(form.image),
    portraitImage: text(form.portraitImage),
    mobileImage: text(form.mobileImage),
    logoImage: text(form.logoImage),
    media: {
      trailerType: form.trailerType,
      trailer: text(form.trailer),
      trailerThumbnail: text(form.trailerThumbnail),
      screenshots: text(form.screenshots)
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
    },

    featured: form.featured,
    trending: form.trending,
    newRelease: form.newRelease,
    comingSoon: form.comingSoon,
    firstRun: form.firstRun,
    spotlight: form.spotlight,
    dealOfTheWeek: form.dealOfTheWeek,
    freeNow: form.freeNow,

    download: {
      downloadSize: num(form.downloadSize) ?? 0,
      installSize: num(form.installSize) ?? 0,
      version: text(form.version) || "1.0.0",
      url: text(form.downloadUrl),
    },

    achievements: form.achievements
      .filter((item) => text(item.name))
      .map((item) => ({
        name: text(item.name),
        description: text(item.description),
        tier: item.tier,
        points: num(item.points) ?? TIER_POINTS[item.tier],
        unlockRate: num(item.unlockRate) ?? 0,
      })),

    addOns: form.addOns
      .filter((item) => text(item.name))
      .map((item) => ({
        slug: slugify(item.slug || item.name),
        name: text(item.name),
        type: text(item.type) || "DLC",
        description: text(item.description),
        price: num(item.price) ?? 0,
        originalPrice: num(item.originalPrice) ?? 0,
        image: text(item.image),
      })),

    editions: form.editions
      .filter((item) => text(item.name))
      .map((item) => {
        const price = num(item.price) ?? 0;
        const originalPrice = num(item.originalPrice) ?? 0;
        const discount =
          originalPrice > price && originalPrice > 0
            ? Math.round((1 - price / originalPrice) * 100)
            : 0;
        return {
          slug: slugify(item.slug || item.name),
          name: text(item.name),
          type: text(item.type) || "Edition",
          description: text(item.description),
          price,
          originalPrice,
          discount,
          image: text(item.image),
          highlights: text(item.highlights)
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean),
          isBaseGame: Boolean(item.isBaseGame),
        };
      }),

    aboutSections: form.aboutSections
      .filter((item) => text(item.heading) || text(item.body))
      .map((item) => ({
        heading: text(item.heading),
        body: text(item.body),
      })),
  };

  if (text(form.ageRating.code) || text(form.ageRating.label) || text(form.ageRating.descriptors)) {
    const rawCode = text(form.ageRating.code) || "16+";
    const normalizedCode = rawCode.endsWith("+") ? rawCode : `${rawCode}+`;
    payload.ageRating = {
      code: normalizedCode,
      label:
        text(form.ageRating.label) ||
        `PEGI ${normalizedCode.replace(/\D/g, "") || "16"}`,
      descriptors: text(form.ageRating.descriptors),
    };
  }

  if (text(form.includedNotice.title) || text(form.includedNotice.body)) {
    payload.includedNotice = {
      title: text(form.includedNotice.title),
      body: text(form.includedNotice.body),
    };
  } else {
    payload.includedNotice = { title: "", body: "" };
  }

  // An empty string isn't a valid date for the API, so leave it out
  if (!payload.releaseDate) delete payload.releaseDate;

  if (form.freeNow && text(form.freeUntil)) {
    payload.freeUntil = new Date(form.freeUntil).toISOString();
  }

  const systemRequirements = {};

  if (hasValues(form.minimum)) {
    systemRequirements.minimum = cleanRequirements(form.minimum);
  }

  if (hasValues(form.recommended)) {
    systemRequirements.recommended = cleanRequirements(form.recommended);
  }

  payload.systemRequirements = systemRequirements;

  payload.demo = form.demo.available
    ? {
        available: true,
        name: text(form.demo.name),
        description: text(form.demo.description),
        url: text(form.demo.url),
      }
    : { available: false, name: "", description: "", url: "" };

  return payload;
}

const toDateInput = (value) => {
  if (!value) return "";

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
};

const toDateTimeInput = (value) => {
  if (!value) return "";

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 16);
};

const fillRequirements = (tier = {}) => ({
  ...emptyRequirements(),
  ...Object.fromEntries(
    Object.entries(tier || {}).filter(([key]) =>
      REQUIREMENT_FIELDS.some((field) => field.key === key)
    )
  ),
});

/** API game -> form state (used by the edit page). */
export function fromGame(game) {
  const base = emptyForm();

  return {
    ...base,
    title: game.title || "",
    slug: game.slug || "",
    slugTouched: true,
    subtitle: game.subtitle || "",
    genre: game.genre || "",
    description: game.description || "",
    contentType: game.contentType || "Base Game",
    platforms: game.platforms?.length ? game.platforms : ["PC"],
    developer: game.developer || "",
    publisher: game.publisher || "",
    releaseDate: toDateInput(game.releaseDate),
    features: (game.features || []).join(", "),

    price: game.price ?? "",
    originalPrice: game.originalPrice || "",
    rating: game.rating || "",
    reviews: game.reviews || "",

    ageRating: {
      code: game.ageRating?.code || "",
      label: game.ageRating?.label || "",
      descriptors: game.ageRating?.descriptors || "",
    },

    includedNotice: {
      title: game.includedNotice?.title || "",
      body: game.includedNotice?.body || "",
    },

    aboutSections: (game.aboutSections || []).map((item) => ({
      heading: item.heading || "",
      body: item.body || "",
    })),

    image: game.image || "",
    portraitImage: game.portraitImage || "",
    mobileImage: game.mobileImage || "",
    logoImage: game.logoImage || "",
    trailerThumbnail: game.media?.trailerThumbnail || "",
    trailerType: game.media?.trailerType || "youtube",
    trailer:
      typeof game.media?.trailer === "string"
        ? game.media.trailer
        : game.media?.trailer?.url || "",
    screenshots: (game.media?.screenshots || []).join("\n"),

    featured: Boolean(game.featured),
    trending: Boolean(game.trending),
    newRelease: Boolean(game.newRelease),
    comingSoon: Boolean(game.comingSoon),
    firstRun: Boolean(game.firstRun),
    spotlight: Boolean(game.spotlight),
    dealOfTheWeek: Boolean(game.dealOfTheWeek),
    freeNow: Boolean(game.freeNow),
    freeUntil: toDateTimeInput(game.freeUntil),

    downloadSize: game.download?.downloadSize || "",
    installSize: game.download?.installSize || "",
    version: game.download?.version || "1.0.0",
    downloadUrl: game.download?.url || "",

    minimum: fillRequirements(game.systemRequirements?.minimum),
    recommended: fillRequirements(game.systemRequirements?.recommended),

    achievements: (game.achievements || []).map((item) => ({
      name: item.name || "",
      description: item.description || "",
      tier: item.tier || "bronze",
      points: item.points ?? TIER_POINTS[item.tier || "bronze"],
      unlockRate: item.unlockRate || "",
    })),

    addOns: (game.addOns || []).map((item) => ({
      name: item.name || "",
      slug: item.slug || "",
      type: item.type || "DLC",
      description: item.description || "",
      price: item.price ?? "",
      originalPrice: item.originalPrice ?? "",
      image: item.image || "",
    })),

    editions: (game.editions || []).map((item) => ({
      name: item.name || "",
      slug: item.slug || "",
      type: item.type || "Edition",
      description: item.description || "",
      price: item.price ?? "",
      originalPrice: item.originalPrice ?? "",
      image: item.image || "",
      highlights: (item.highlights || []).join("\n"),
      isBaseGame: Boolean(item.isBaseGame),
    })),

    demo: {
      available: Boolean(game.demo?.available),
      name: game.demo?.name || "",
      description: game.demo?.description || "",
      url: game.demo?.url || "",
    },
  };
}

/** Returns { field: "message" } for anything the admin must fix. */
export function validateForm(form) {
  const errors = {};

  if (!text(form.title)) errors.title = "Enter the game title.";

  if (!slugify(form.slug || form.title)) {
    errors.slug = "The slug can't be empty.";
  }

  if (!text(form.genre)) errors.genre = "Choose or type a genre.";

  if (!text(form.description)) errors.description = "Add a short description.";

  const price = num(form.price);

  if (price === undefined || Number.isNaN(price) || price < 0) {
    errors.price = form.comingSoon
      ? "Enter 0 for a coming soon game."
      : "Enter a price (0 for free).";
  }

  const original = num(form.originalPrice);

  if (original !== undefined && (Number.isNaN(original) || original < 0)) {
    errors.originalPrice = "Enter a valid original price.";
  }

  const rating = num(form.rating);

  if (rating !== undefined && (Number.isNaN(rating) || rating < 0 || rating > 5)) {
    errors.rating = "Rating must be between 0 and 5.";
  }

  if (form.platforms.length === 0) errors.platforms = "Pick at least one platform.";

  return errors;
}
