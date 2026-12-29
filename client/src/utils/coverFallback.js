/**
 * Runtime cover fallback.
 *
 * A game that has no artwork URL yet (for example a "coming soon" listing you
 * haven't received art for) still needs something to show. Instead of shipping
 * placeholder image files, this draws a tasteful typographic poster in code and
 * returns it as a data URI.
 *
 * It is only used when `image` / `media.trailerThumbnail` are empty. As soon as
 * you set a real URL in the database, the real artwork is used and this code
 * is never reached.
 */

function hashString(value) {
  let hash = 0;

  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }

  return hash;
}

function escapeXml(value) {
  return value.replace(/[<>&"']/g, (char) => {
    const map = {
      "<": "&lt;",
      ">": "&gt;",
      "&": "&amp;",
      '"': "&quot;",
      "'": "&apos;",
    };

    return map[char];
  });
}

function wrapTitle(title, maxChars) {
  const words = title.toUpperCase().split(/\s+/);
  const lines = [];
  let line = "";

  words.forEach((word) => {
    const next = line ? `${line} ${word}` : word;

    if (next.length > maxChars && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  });

  if (line) lines.push(line);

  return lines.slice(0, 4);
}

export function makeCover(title = "GCARTZ", { wide = false } = {}) {
  const width = wide ? 1280 : 600;
  const height = wide ? 720 : 800;
  const seed = hashString(title);

  const hueA = seed % 360;
  const hueB = (hueA + 40 + (seed % 70)) % 360;

  const size = wide ? 74 : 62;
  const maxChars = Math.max(7, Math.floor((width * 0.82) / (size * 0.62)));
  const lines = wrapTitle(title, maxChars);
  const startY = height * (wide ? 0.5 : 0.58) - ((lines.length - 1) * size * 1.05) / 2;

  const text = lines
    .map(
      (line, index) =>
        `<text x="${width / 2}" y="${startY + index * size * 1.05}" text-anchor="middle" font-family="Arial Black, Impact, Arial, sans-serif" font-weight="900" font-size="${size}" fill="#fff" stroke="rgba(0,0,0,.35)" stroke-width="3" paint-order="stroke">${escapeXml(line)}</text>`,
    )
    .join("");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hueA} 70% 34%)"/><stop offset="1" stop-color="hsl(${hueB} 75% 13%)"/></linearGradient></defs><rect width="${width}" height="${height}" fill="url(#g)"/><circle cx="${width * 0.78}" cy="${height * 0.2}" r="${Math.min(width, height) * 0.34}" fill="hsl(${hueA} 80% 62%)" opacity=".14"/><polygon points="0,${height * 0.64} ${width},${height * 0.3} ${width},${height} 0,${height}" fill="#000" opacity=".28"/>${text}</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/**
 * Old database rows may still point at the removed placeholder files
 * (/covers/...). Treat those as "no artwork" until the data is re-seeded.
 */
const usable = (url) =>
  typeof url === "string" && url !== "" && !url.startsWith("/covers/");

/** Fills in any missing artwork on a single game object. */
function withCoverFallback(game) {
  if (!game || typeof game !== "object") return game;

  const hasImage = usable(game.image);
  const hasWide = usable(game.media?.trailerThumbnail);
  const shots = (game.media?.screenshots || []).filter(usable);
  const hasShots = shots.length > 0;

  if (hasImage && hasWide && hasShots) return game;

  const portrait = hasImage ? game.image : makeCover(game.title);
  const landscape = hasWide
    ? game.media.trailerThumbnail
    : shots[0] || makeCover(game.title, { wide: true });

  return {
    ...game,
    image: portrait,
    media: {
      ...(game.media || {}),
      trailerThumbnail: landscape,
      screenshots: hasShots ? shots : [landscape],
    },
  };
}

function looksLikeGame(value) {
  return (
    value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    typeof value.title === "string" &&
    typeof value.slug === "string" &&
    "price" in value
  );
}

/**
 * Walks an API response and applies the fallback to every game inside it
 * (lists, single games and the grouped "discover" sections).
 */
export function applyCoverFallbacks(data) {
  if (Array.isArray(data)) return data.map(applyCoverFallbacks);

  if (!data || typeof data !== "object") return data;

  if (looksLikeGame(data)) return withCoverFallback(data);

  const result = {};

  Object.entries(data).forEach(([key, value]) => {
    result[key] = applyCoverFallbacks(value);
  });

  // Add-on rows in "Top Add-Ons" point at their parent game's artwork
  if (result.parentTitle && !result.parentImage) {
    result.parentImage = makeCover(result.parentTitle);
  }

  return result;
}
