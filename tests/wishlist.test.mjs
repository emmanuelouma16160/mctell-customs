import test from "node:test";

import assert from "node:assert/strict";

import {
  normalizeWishlistEntry,

  normalizeWishlistEntries,

  isWishlistProduct,

  toggleWishlistProduct,

  removeWishlistProduct,
} from "../src/lib/wishlist/wishlist-engine.js";

import {
  serializeWishlist,

  deserializeWishlist,
} from "../src/lib/wishlist/wishlist-storage.js";

// ==================================================
// TEST FIXTURES
// ==================================================

const FIRST_PRODUCT =
  "11111111-1111-4111-8111-111111111111";

const SECOND_PRODUCT =
  "22222222-2222-4222-8222-222222222222";

function createEntry(overrides = {}) {
  return {
    productId:
      FIRST_PRODUCT,

    slug:
      "solar-floodlight",

    ...overrides,
  };
}

// ==================================================
// INPUT VALIDATION
// ==================================================

test("accepts a valid saved product", () => {
  assert.deepEqual(
    normalizeWishlistEntry(
      createEntry()
    ),

    createEntry()
  );
});

test("rejects invalid product UUIDs", () => {
  assert.equal(
    normalizeWishlistEntry(
      createEntry({
        productId: "invalid",
      })
    ),

    null
  );
});

test("rejects unsafe product slugs", () => {
  assert.equal(
    normalizeWishlistEntry(
      createEntry({
        slug: "../admin",
      })
    ),

    null
  );
});

test("rejects duplicate stored products", () => {
  assert.equal(
    normalizeWishlistEntries([
      createEntry(),

      createEntry(),
    ]),

    null
  );
});

test("removes unauthorized stored fields", () => {
  assert.deepEqual(
    normalizeWishlistEntry(
      createEntry({
        price: "0.01",

        role: "owner",
      })
    ),

    createEntry()
  );
});

// ==================================================
// FAVORITE OPERATIONS
// ==================================================

test("saves a new favorite", () => {
  const result =
    toggleWishlistProduct(
      [],

      createEntry()
    );

  assert.equal(result.ok, true);

  assert.equal(result.saved, true);

  assert.equal(
    result.entries.length,

    1
  );
});

test("removes an existing favorite by toggling", () => {
  const result =
    toggleWishlistProduct(
      [createEntry()],

      createEntry()
    );

  assert.equal(result.saved, false);

  assert.deepEqual(
    result.entries,

    []
  );
});

test("newest favorites appear first", () => {
  const result =
    toggleWishlistProduct(
      [createEntry()],

      createEntry({
        productId:
          SECOND_PRODUCT,

        slug:
          "solar-panel",
      })
    );

  assert.equal(
    result.entries[0].productId,

    SECOND_PRODUCT
  );
});

test("identifies saved products", () => {
  assert.equal(
    isWishlistProduct(
      [createEntry()],

      FIRST_PRODUCT
    ),

    true
  );
});

test("identifies products not saved", () => {
  assert.equal(
    isWishlistProduct(
      [createEntry()],

      SECOND_PRODUCT
    ),

    false
  );
});

test("removes a specific saved product", () => {
  const result =
    removeWishlistProduct(
      [
        createEntry(),

        createEntry({
          productId:
            SECOND_PRODUCT,
        }),
      ],

      FIRST_PRODUCT
    );

  assert.equal(
    result.entries.length,

    1
  );

  assert.equal(
    result.entries[0].productId,

    SECOND_PRODUCT
  );
});

test("rejects more than 50 saved products", () => {
  const entries =
    Array.from(
      { length: 50 },

      (_, index) =>
        createEntry({
          productId:
            `33333333-3333-4333-8333-${String(index).padStart(12, "0")}`,
        })
    );

  const result =
    toggleWishlistProduct(
      entries,

      createEntry()
    );

  assert.equal(
    result.code,

    "WISHLIST_LIMIT_REACHED"
  );
});

// ==================================================
// PERSISTENCE
// ==================================================

test("serializes and restores saved products", () => {
  const entries = [
    createEntry(),
  ];

  assert.deepEqual(
    deserializeWishlist(
      serializeWishlist(entries)
    ),

    entries
  );
});

test("rejects corrupted wishlist storage", () => {
  assert.equal(
    deserializeWishlist("{invalid"),

    null
  );
});

test("rejects unsupported storage versions", () => {
  assert.equal(
    deserializeWishlist(
      JSON.stringify({
        version: 999,

        entries: [],
      })
    ),

    null
  );
});

test("rejects oversized wishlist storage", () => {
  assert.equal(
    deserializeWishlist(
      "x".repeat(32769)
    ),

    null
  );
});

test("does not mutate existing favorites", () => {
  const original = [
    createEntry(),
  ];

  toggleWishlistProduct(
    original,

    createEntry({
      productId:
        SECOND_PRODUCT,
    })
  );

  assert.equal(
    original.length,

    1
  );
});