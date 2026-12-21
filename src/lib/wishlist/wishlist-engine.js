import {
  WISHLIST_LIMITS,

  WISHLIST_ERRORS,
} from "./constants.js";


// ==================================================
// VALIDATE PRODUCT IDENTIFIER
// ==================================================

export function normalizeWishlistProductId(value) {
  if (
    typeof value !== "string" ||

    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      .test(value)
  ) {
    return null;
  }

  return value.toLowerCase();
}


// ==================================================
// VALIDATE PRODUCT SLUG
// ==================================================

function normalizeWishlistSlug(value) {
  if (
    typeof value !== "string" ||

    value.length === 0 ||

    value.length >
      WISHLIST_LIMITS.maximumSlugLength ||

    !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(value)
  ) {
    return null;
  }

  return value;
}


// ==================================================
// NORMALIZE SAVED PRODUCT
// ==================================================

export function normalizeWishlistEntry(input) {
  if (
    !input ||

    typeof input !== "object" ||

    Array.isArray(input)
  ) {
    return null;
  }

  const productId =
    normalizeWishlistProductId(
      input.productId
    );

  const slug =
    normalizeWishlistSlug(
      input.slug
    );

  if (!productId || !slug) {
    return null;
  }

  return {
    productId,

    slug,
  };
}


// ==================================================
// VALIDATE COMPLETE WISHLIST
// ==================================================

export function normalizeWishlistEntries(input) {
  if (
    !Array.isArray(input) ||

    input.length >
      WISHLIST_LIMITS.maximumProducts
  ) {
    return null;
  }

  const entries = [];

  const usedIds =
    new Set();

  for (const candidate of input) {
    const entry =
      normalizeWishlistEntry(candidate);

    if (
      !entry ||

      usedIds.has(entry.productId)
    ) {
      return null;
    }

    usedIds.add(entry.productId);

    entries.push(entry);
  }

  return entries;
}


// ==================================================
// CHECK FAVORITE STATUS
// ==================================================

export function isWishlistProduct(
  entries,

  productId
) {
  const safeId =
    normalizeWishlistProductId(
      productId
    );

  if (
    !safeId ||

    !Array.isArray(entries)
  ) {
    return false;
  }

  return entries.some(
    (entry) =>
      entry.productId === safeId
  );
}


// ==================================================
// ADD OR REMOVE FAVORITE
// ==================================================

export function toggleWishlistProduct(
  currentEntries,

  input
) {
  const entries =
    normalizeWishlistEntries(
      currentEntries
    );

  if (entries === null) {
    return {
      ok: false,

      code:
        WISHLIST_ERRORS.invalidWishlist,
    };
  }

  const entry =
    normalizeWishlistEntry(input);

  if (!entry) {
    return {
      ok: false,

      code:
        WISHLIST_ERRORS.invalidProduct,
    };
  }

  const exists =
    isWishlistProduct(
      entries,

      entry.productId
    );

  // Remove an existing favorite.

  if (exists) {
    return {
      ok: true,

      saved: false,

      entries:
        entries.filter(
          (item) =>
            item.productId !==
              entry.productId
        ),
    };
  }

  // Reject excessive saved products.

  if (
    entries.length >=
      WISHLIST_LIMITS.maximumProducts
  ) {
    return {
      ok: false,

      code:
        WISHLIST_ERRORS.maximumProducts,
    };
  }

  // Save newest favorites first.

  return {
    ok: true,

    saved: true,

    entries: [
      entry,

      ...entries,
    ],
  };
}


// ==================================================
// REMOVE SAVED PRODUCT
// ==================================================

export function removeWishlistProduct(
  currentEntries,

  productId
) {
  const entries =
    normalizeWishlistEntries(
      currentEntries
    );

  if (entries === null) {
    return {
      ok: false,

      code:
        WISHLIST_ERRORS.invalidWishlist,
    };
  }

  const safeId =
    normalizeWishlistProductId(
      productId
    );

  if (!safeId) {
    return {
      ok: false,

      code:
        WISHLIST_ERRORS.invalidProduct,
    };
  }

  return {
    ok: true,

    saved: false,

    entries:
      entries.filter(
        (entry) =>
          entry.productId !== safeId
      ),
  };
}