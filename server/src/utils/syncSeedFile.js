const fs = require("fs");
const path = require("path");
const vm = require("vm");

const SEED_FILE_PATH = path.resolve(__dirname, "../data/gameSeedData.js");

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Replaces a string field inside a single game object block.
 * Supports both single-line (`image: "https://..."`) and multi-line
 * (`image:\n    "https://..."`) formatting.
 */
function replaceField(block, field, newValue) {
  const safeValue = JSON.stringify(String(newValue ?? "").trim());
  const pattern = new RegExp(
    `(^([ \\t]*)${escapeRegExp(field)}:[ \\t]*(?:\\r?\\n[ \\t]*)?)(["'])(?:\\\\.|(?!\\3).)*\\3`,
    "m"
  );

  if (!pattern.test(block)) {
    return { block, replaced: false };
  }

  return {
    block: block.replace(pattern, `$1${safeValue}`),
    replaced: true,
  };
}

/**
 * Syncs updated image URLs from an Admin Panel edit into
 * `server/src/data/gameSeedData.js`, replacing old URLs with the new ones.
 *
 * Non-fatal by design: if a game isn't listed in gameSeedData.js (e.g. a
 * custom game or synced F2P game), it returns cleanly without failing the save.
 */
function syncGameImagesToSeed(slug, body = {}) {
  try {
    if (!slug || !fs.existsSync(SEED_FILE_PATH)) {
      return { updated: false, reason: "missing-slug-or-file" };
    }

    const updates = [];

    if (body.image !== undefined) updates.push(["image", body.image]);
    if (body.portraitImage !== undefined) {
      updates.push(["portraitImage", body.portraitImage]);
    }
    if (body.mobileImage !== undefined) {
      updates.push(["mobileImage", body.mobileImage]);
    }
    if (body.logoImage !== undefined) {
      updates.push(["logoImage", body.logoImage]);
    }
    if (body.media && body.media.trailerThumbnail !== undefined) {
      updates.push(["trailerThumbnail", body.media.trailerThumbnail]);
    }

    if (updates.length === 0) {
      return { updated: false, reason: "no-image-fields" };
    }

    const source = fs.readFileSync(SEED_FILE_PATH, "utf8");
    const slugPattern = new RegExp(
      `slug:\\s*(["'])${escapeRegExp(slug)}\\1`
    );
    const slugMatch = slugPattern.exec(source);

    if (!slugMatch) {
      return { updated: false, reason: "not-in-seed" };
    }

    // Bound edits strictly to this game object (start at preceding "{",
    // end at the next object's closing "\n  },")
    const blockStart = source.lastIndexOf("{", slugMatch.index);
    const nextCloseIdx = source.indexOf("\n  },", slugMatch.index);

    if (blockStart === -1 || nextCloseIdx === -1) {
      return { updated: false, reason: "block-boundary-not-found" };
    }

    const blockEnd = nextCloseIdx + "\n  },".length;
    let block = source.slice(blockStart, blockEnd);
    const changedFields = [];

    for (const [field, value] of updates) {
      const result = replaceField(block, field, value);
      if (result.replaced) {
        block = result.block;
        changedFields.push(field);
      } else if (field === "portraitImage" || field === "logoImage") {
        // Insert right after the `image` line if the field didn't exist yet
        const imageLine = new RegExp(
          `(^([ \\t]*)image:[ \\t]*(?:\\r?\\n[ \\t]*)?(?:["'])(?:\\\\.|[^"'\\r\\n])*(?:["']),?)`,
          "m"
        );
        if (imageLine.test(block)) {
          block = block.replace(
            imageLine,
            `$1\n$2${field}: ${JSON.stringify(String(value ?? "").trim())},`
          );
          changedFields.push(field);
        }
      }
    }

    if (changedFields.length === 0) {
      return { updated: false, reason: "no-changes" };
    }

    const nextSource =
      source.slice(0, blockStart) + block + source.slice(blockEnd);

    // Safety check: confirm the file remains valid JavaScript before writing
    new vm.Script(nextSource, { filename: "gameSeedData.js" });

    if (nextSource !== source) {
      fs.writeFileSync(SEED_FILE_PATH, nextSource, "utf8");
    }

    return { updated: true, fields: changedFields };
  } catch (error) {
    console.warn("syncGameImagesToSeed warning:", error.message);
    return { updated: false, reason: "error", message: error.message };
  }
}

module.exports = { syncGameImagesToSeed };
