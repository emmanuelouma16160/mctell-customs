import {
  WISHLIST_STORAGE_KEY,

  WISHLIST_STORAGE_VERSION,

  WISHLIST_STORAGE_STATUS,

  WISHLIST_LIMITS,
} from "./constants.js";

import {
  normalizeWishlistEntries,
} from "./wishlist-engine.js";


// ==================================================
// SERIALIZE WISHLIST
// ==================================================

export function serializeWishlist(entries) {
  const normalized =
    normalizeWishlistEntries(entries);

  if (normalized === null) {
    return null;
  }

  return JSON.stringify({
    version:
      WISHLIST_STORAGE_VERSION,

    entries:
      normalized,
  });
}


// ==================================================
// DESERIALIZE WISHLIST
// ==================================================

export function deserializeWishlist(raw) {
  if (
    typeof raw !== "string" ||

    raw.length === 0 ||

    raw.length >
      WISHLIST_LIMITS.maximumStorageLength
  ) {
    return null;
  }

  try {
    const parsed =
      JSON.parse(raw);

    if (
      !parsed ||

      typeof parsed !== "object" ||

      Array.isArray(parsed) ||

      parsed.version !==
        WISHLIST_STORAGE_VERSION
    ) {
      return null;
    }

    return normalizeWishlistEntries(
      parsed.entries
    );

  } catch {
    return null;
  }
}


// ==================================================
// READ SAVED FAVORITES
// ==================================================

export function readStoredWishlist() {
  if (
    typeof window === "undefined"
  ) {
    return {
      entries: [],

      status:
        WISHLIST_STORAGE_STATUS.unavailable,
    };
  }

  try {
    const raw =
      window.localStorage.getItem(
        WISHLIST_STORAGE_KEY
      );

    if (raw === null) {
      return {
        entries: [],

        status:
          WISHLIST_STORAGE_STATUS.ready,
      };
    }

    const entries =
      deserializeWishlist(raw);

    if (entries === null) {
      return {
        entries: [],

        status:
          WISHLIST_STORAGE_STATUS.invalid,
      };
    }

    return {
      entries,

      status:
        WISHLIST_STORAGE_STATUS.ready,
    };

  } catch {
    return {
      entries: [],

      status:
        WISHLIST_STORAGE_STATUS.unavailable,
    };
  }
}


// ==================================================
// SAVE FAVORITES
// ==================================================

export function writeStoredWishlist(entries) {
  if (
    typeof window === "undefined"
  ) {
    return false;
  }

  const serialized =
    serializeWishlist(entries);

  if (serialized === null) {
    return false;
  }

  try {
    window.localStorage.setItem(
      WISHLIST_STORAGE_KEY,

      serialized
    );

    return true;

  } catch {
    return false;
  }
}