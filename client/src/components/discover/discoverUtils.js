/** Landscape artwork for wide cards (falls back to the card image). */
export function getWideImage(game) {
  return (
    game?.media?.trailerThumbnail ||
    game?.media?.screenshots?.[0] ||
    game?.image ||
    ""
  );
}

/** Small portrait thumbnail used in ranked lists. */
function getThumb(game) {
  return game?.portraitImage || game?.image || "";
}

export function getGamePath(game) {
  return `/games/${game.slug || game._id || game.id}`;
}

/** Next Thursday 16:00 UTC (the weekly free-game rollover). */
export function getNextRollover(now = Date.now()) {
  const date = new Date(now);
  const target = new Date(
    Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate(),
      16,
      0,
      0,
    ),
  );

  const THURSDAY = 4;
  let diff = (THURSDAY - target.getUTCDay() + 7) % 7;

  if (diff === 0 && target.getTime() <= now) diff = 7;

  target.setUTCDate(target.getUTCDate() + diff);

  return target.getTime();
}

/** dd:hh:mm:ss */
export function formatCountdown(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;

  return [days, hours, minutes, seconds]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
}

export function formatRolloverDate(timestamp) {
  return new Date(timestamp).toLocaleString("en-IN", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export const formatPrice = (value) =>
  `₹${Number(value).toLocaleString("en-IN")}`;

/** Builds ranked-list items from plain game documents. */
export function toGameItems(games = []) {
  return games.map((game) => ({
    key: game._id,
    to: getGamePath(game),
    image: getThumb(game),
    title: game.title,
    game,
  }));
}
