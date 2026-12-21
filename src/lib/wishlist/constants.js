// ==================================================
// MCTELL CUSTOMS
// WISHLIST CONFIGURATION
// ==================================================

export const WISHLIST_STORAGE_KEY =
  "mctell-customs-wishlist";

export const WISHLIST_STORAGE_VERSION = 1;

export const WISHLIST_LIMITS =
  Object.freeze({
    maximumProducts: 50,

    maximumSlugLength: 250,

    maximumStorageLength: 32768,
  });

export const WISHLIST_ERRORS =
  Object.freeze({
    invalidProduct:
      "INVALID_WISHLIST_PRODUCT",

    invalidWishlist:
      "INVALID_WISHLIST",

    maximumProducts:
      "WISHLIST_LIMIT_REACHED",

    notReady:
      "WISHLIST_NOT_READY",
  });

export const WISHLIST_STORAGE_STATUS =
  Object.freeze({
    pending: "pending",

    ready: "ready",

    invalid: "invalid",

    unavailable: "unavailable",
  });