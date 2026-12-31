import { applyCoverFallbacks } from "../utils/coverFallback";

const API_URL = import.meta.env.VITE_API_URL;

// Lightweight in-memory GET cache + in-flight deduplication (30s TTL)
// Prevents duplicate StrictMode calls and makes back/forward navigation instant.
const GET_CACHE_TTL_MS = 30_000;
const getCache = new Map();
const inflightRequests = new Map();

function clearGamesCache() {
  getCache.clear();
  inflightRequests.clear();
}

async function request(endpoint, options = {}) {
  const method = (options.method || "GET").toUpperCase();
  const isGet = method === "GET";

  if (isGet) {
    const cached = getCache.get(endpoint);
    if (cached && Date.now() - cached.timestamp < GET_CACHE_TTL_MS) {
      return cached.data;
    }

    const inflight = inflightRequests.get(endpoint);
    if (inflight) return inflight;
  }

  const promise = (async () => {
    const response = await fetch(`${API_URL}${endpoint}`, {
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    });

    const data = await response.json();

    if (!response.ok) {
      const error = new Error(data.message || "Something went wrong");

      // Field-level messages from the server's validation (if any)
      error.details = data.errors || [];
      error.status = response.status;

      throw error;
    }

    if (isGet) {
      getCache.set(endpoint, { data, timestamp: Date.now() });
    } else {
      // Admin write (create/update/delete) invalidates cached catalog responses
      clearGamesCache();
    }

    return data;
  })();

  if (isGet) {
    inflightRequests.set(endpoint, promise);
    promise.finally(() => {
      if (inflightRequests.get(endpoint) === promise) {
        inflightRequests.delete(endpoint);
      }
    });
  }

  return promise;
}

export async function getGames(params = {}) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (
      value !== undefined &&
      value !== null &&
      value !== ""
    ) {
      searchParams.set(key, value);
    }
  });

  const query = searchParams.toString();

  return applyCoverFallbacks(
    await request(`/games${query ? `?${query}` : ""}`),
  );
}

/**
 * Loads every page of a game query.
 * The API returns at most 50 games per request, so catalogs larger than that
 * need more than one call.
 */
export async function getAllGames(params = {}) {
  const limit = 50;
  const first = await getGames({ ...params, limit, page: 1 });

  const totalPages = first.pagination?.totalPages || 1;
  const seen = new Set();
  const games = [];

  const appendUnique = (items = []) => {
    for (const game of items) {
      const key = String(game?._id || game?.slug || "");
      if (key && seen.has(key)) continue;
      if (key) seen.add(key);
      games.push(game);
    }
  };

  appendUnique(first.games);

  for (let page = 2; page <= totalPages; page += 1) {
    const next = await getGames({ ...params, limit, page });
    appendUnique(next.games);
  }

  return { ...first, games };
}

export async function getDiscoverSections() {
  return applyCoverFallbacks(await request("/games/discover"));
}

export async function getFreeGamesPage() {
  return applyCoverFallbacks(await request("/games/free-games"));
}

export async function getTopFreeToPlay(sort = "played") {
  const query = sort ? `?sort=${encodeURIComponent(sort)}` : "";
  return applyCoverFallbacks(await request(`/games/top-free-to-play${query}`));
}

export async function getExtrasPage() {
  return applyCoverFallbacks(await request("/games/extras"));
}

export async function getHolidaySalePage() {
  return applyCoverFallbacks(await request("/games/holiday-sale"));
}

export async function getActiveFlashSale() {
  return applyCoverFallbacks(await request("/games/flash-sale"));
}

export async function getAddOnDetails(gameId, addOnSlug) {
  return applyCoverFallbacks(
    await request(
      `/games/${encodeURIComponent(gameId)}/add-ons/${encodeURIComponent(addOnSlug)}`
    )
  );
}

export async function getEditionDetails(gameId, editionSlug) {
  return applyCoverFallbacks(
    await request(
      `/games/${encodeURIComponent(gameId)}/editions/${encodeURIComponent(editionSlug)}`
    )
  );
}

export async function getGameById(gameId) {
  return applyCoverFallbacks(await request(`/games/${gameId}`));
}

export async function getTrendingGames() {
  return getGames({
    trending: true,
  });
}

export async function getNewReleaseGames() {
  return getGames({
    newRelease: true,
  });
}
// ------------------------------------------------------------
// Admin (the server only accepts these from an admin account)
// ------------------------------------------------------------

/** Raw game for the edit form (no placeholder artwork or flash override mixed in). */
export async function getGameForEdit(gameId) {
  return request(`/games/${gameId}?raw=1`);
}

export async function getAdminPromotions() {
  return request("/games/admin/promotions");
}

export async function updateFlashSaleSchedule(gameId, payload) {
  return request(`/games/${gameId}/flash-sale`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function updateFreeSchedule(gameId, payload) {
  return request(`/games/${gameId}/free-schedule`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function updateGlobalSaleExpiry(saleEndsAt) {
  return request("/games/admin/sale-expiry", {
    method: "PUT",
    body: JSON.stringify({ saleEndsAt }),
  });
}

export async function createGame(payload) {
  return request("/games", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateGame(gameId, payload) {
  return request(`/games/${gameId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function deleteGame(gameId) {
  return request(`/games/${gameId}`, { method: "DELETE" });
}
