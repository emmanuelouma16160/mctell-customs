import test from "node:test";

import assert from "node:assert/strict";

import {
  normalizeCartLine,

  normalizeCartLines,

  addCartLine,

  updateCartLineQuantity,

  removeCartLine,

  getCartItemCount,

  getCartLineCount,

  getCartVariantQuantity,
} from "../src/lib/cart/cart-engine.js";

import {
  serializeCart,

  deserializeCart,
} from "../src/lib/cart/cart-storage.js";

import {
  calculateCartTotals,
} from "../src/lib/cart/cart-totals.js";

import {
  quoteVariantPurchase,
} from "../src/lib/purchasing/pricing.js";


// ==================================================
// TEST FIXTURES
// ==================================================

const FIRST_VARIANT =
  "11111111-1111-4111-8111-111111111111";

const SECOND_VARIANT =
  "22222222-2222-4222-8222-222222222222";

const TIER_ID =
  "33333333-3333-4333-8333-333333333333";

function createLine(overrides = {}) {
  return {
    variantId:
      FIRST_VARIANT,

    slug:
      "solar-floodlight",

    quantity: 1,

    ...overrides,
  };
}

function createQuote(quantity) {
  return {
    ...quoteVariantPurchase(
      {
        variant_id:
          FIRST_VARIANT,

        retail_price:
          "2500.00",

        sale_price:
          null,

        effective_price:
          "2500.00",

        minimum_bulk_quantity:
          10,

        is_in_stock:
          true,

        availability_status:
          "in_stock",

        bulkPrices: [
          {
            tier_id:
              TIER_ID,

            variant_id:
              FIRST_VARIANT,

            minimum_quantity:
              10,

            unit_price:
              "2000.00",
          },
        ],
      },

      quantity
    ),

    productSlug:
      "solar-floodlight",
  };
}


// ==================================================
// CART LINE VALIDATION
// ==================================================

test("accepts a valid cart line", () => {
  assert.deepEqual(
    normalizeCartLine(createLine()),

    createLine()
  );
});

test("rejects invalid product identifiers", () => {
  assert.equal(
    normalizeCartLine(
      createLine({
        variantId: "invalid",
      })
    ),

    null
  );
});

test("rejects unsafe product slugs", () => {
  assert.equal(
    normalizeCartLine(
      createLine({
        slug: "../admin",
      })
    ),

    null
  );
});

test("rejects invalid cart quantities", () => {
  for (const quantity of [
    0,
    -1,
    1.5,
    1001,
    null,
    "10",
  ]) {
    assert.equal(
      normalizeCartLine(
        createLine({ quantity })
      ),

      null
    );
  }
});

test("removes unapproved cart fields", () => {
  const line =
    normalizeCartLine(
      createLine({
        unitPrice: "0.01",

        supplierCost: "100.00",

        role: "owner",
      })
    );

  assert.deepEqual(
    line,

    createLine()
  );
});

test("rejects duplicate stored variant identifiers", () => {
  assert.equal(
    normalizeCartLines([
      createLine(),

      createLine(),
    ]),

    null
  );
});


// ==================================================
// ADD PRODUCTS
// ==================================================

test("adds a new product variant", () => {
  const result =
    addCartLine(
      [],

      createLine()
    );

  assert.equal(
    result.ok,

    true
  );

  assert.equal(
    result.lines.length,

    1
  );
});

test("combines duplicate variants", () => {
  const result =
    addCartLine(
      [
        createLine({
          quantity: 4,
        }),
      ],

      createLine({
        quantity: 6,
      })
    );

  assert.equal(
    result.lines.length,

    1
  );

  assert.equal(
    result.lines[0].quantity,

    10
  );
});

test("keeps different variants separate", () => {
  const result =
    addCartLine(
      [createLine()],

      createLine({
        variantId:
          SECOND_VARIANT,
      })
    );

  assert.equal(
    result.lines.length,

    2
  );
});

test("rejects excessive combined quantities", () => {
  const result =
    addCartLine(
      [
        createLine({
          quantity: 999,
        }),
      ],

      createLine({
        quantity: 2,
      })
    );

  assert.equal(
    result.code,

    "QUANTITY_LIMIT_REACHED"
  );
});

test("rejects more than 100 distinct cart lines", () => {
  const lines =
    Array.from(
      { length: 100 },

      (_, index) =>
        createLine({
          variantId:
            `44444444-4444-4444-8444-${String(index).padStart(12, "0")}`,
        })
    );

  const result =
    addCartLine(
      lines,

      createLine()
    );

  assert.equal(
    result.code,

    "CART_LIMIT_REACHED"
  );
});


// ==================================================
// UPDATE AND REMOVE PRODUCTS
// ==================================================

test("updates a product quantity", () => {
  const result =
    updateCartLineQuantity(
      [createLine()],

      FIRST_VARIANT,

      20
    );

  assert.equal(
    result.lines[0].quantity,

    20
  );
});

test("rejects zero quantity updates", () => {
  const result =
    updateCartLineQuantity(
      [createLine()],

      FIRST_VARIANT,

      0
    );

  assert.equal(
    result.code,

    "INVALID_QUANTITY"
  );
});

test("rejects updates for missing variants", () => {
  const result =
    updateCartLineQuantity(
      [createLine()],

      SECOND_VARIANT,

      5
    );

  assert.equal(
    result.code,

    "CART_LINE_NOT_FOUND"
  );
});

test("removes a selected product variant", () => {
  const result =
    removeCartLine(
      [
        createLine(),

        createLine({
          variantId:
            SECOND_VARIANT,
        }),
      ],

      FIRST_VARIANT
    );

  assert.equal(
    result.lines.length,

    1
  );

  assert.equal(
    result.lines[0].variantId,

    SECOND_VARIANT
  );
});

test("cart operations do not mutate existing input", () => {
  const original = [
    createLine({
      quantity: 5,
    }),
  ];

  addCartLine(
    original,

    createLine({
      quantity: 5,
    })
  );

  assert.equal(
    original[0].quantity,

    5
  );
});


// ==================================================
// CART COUNTERS
// ==================================================

test("counts total cart units", () => {
  const lines = [
    createLine({
      quantity: 10,
    }),

    createLine({
      variantId:
        SECOND_VARIANT,

      quantity: 5,
    }),
  ];

  assert.equal(
    getCartItemCount(lines),

    15
  );

  assert.equal(
    getCartLineCount(lines),

    2
  );
});

test("returns selected variant quantity", () => {
  assert.equal(
    getCartVariantQuantity(
      [
        createLine({
          quantity: 8,
        }),
      ],

      FIRST_VARIANT
    ),

    8
  );
});

test("empty cart counters return zero", () => {
  assert.equal(
    getCartItemCount([]),

    0
  );

  assert.equal(
    getCartLineCount([]),

    0
  );
});


// ==================================================
// PERSISTENT STORAGE
// ==================================================

test("serializes and restores cart contents", () => {
  const lines = [
    createLine({
      quantity: 20,
    }),
  ];

  const serialized =
    serializeCart(lines);

  assert.deepEqual(
    deserializeCart(serialized),

    lines
  );
});

test("rejects corrupted browser storage", () => {
  assert.equal(
    deserializeCart("{invalid-json"),

    null
  );
});

test("rejects unsupported storage versions", () => {
  assert.equal(
    deserializeCart(
      JSON.stringify({
        version: 999,

        lines: [
          createLine(),
        ],
      })
    ),

    null
  );
});

test("rejects oversized stored cart data", () => {
  assert.equal(
    deserializeCart(
      "x".repeat(65537)
    ),

    null
  );
});

test("stored cart excludes injected prices", () => {
  const serialized =
    serializeCart([
      createLine({
        unitPrice: "0.01",
      }),
    ]);

  assert.equal(
    serialized.includes("unitPrice"),

    false
  );
});


// ==================================================
// RETAIL AND WHOLESALE TOTALS
// ==================================================

test("calculates retail cart subtotal", () => {
  const totals =
    calculateCartTotals(
      [
        createLine({
          quantity: 2,
        }),
      ],

      [
        createQuote(2),
      ]
    );

  assert.equal(
    totals.subtotal,

    "5000.00"
  );

  assert.equal(
    totals.savings,

    "0.00"
  );
});

test("calculates automatic wholesale savings", () => {
  const totals =
    calculateCartTotals(
      [
        createLine({
          quantity: 10,
        }),
      ],

      [
        createQuote(10),
      ]
    );

  assert.equal(
    totals.subtotal,

    "20000.00"
  );

  assert.equal(
    totals.retailSubtotal,

    "25000.00"
  );

  assert.equal(
    totals.savings,

    "5000.00"
  );
});

test("rejects stale quantity quotations", () => {
  const totals =
    calculateCartTotals(
      [
        createLine({
          quantity: 20,
        }),
      ],

      [
        createQuote(10),
      ]
    );

  assert.equal(
    totals.ok,

    false
  );
});

test("rejects inconsistent quoted subtotals", () => {
  const quote =
    createQuote(10);

  quote.subtotal =
    "1.00";

  const totals =
    calculateCartTotals(
      [
        createLine({
          quantity: 10,
        }),
      ],

      [quote]
    );

  assert.equal(
    totals.ok,

    false
  );
});

test("rejects missing cart quotations", () => {
  const totals =
    calculateCartTotals(
      [
        createLine(),
      ],

      []
    );

  assert.equal(
    totals.ok,

    false
  );
});

test("rejects quotations for unavailable products", () => {
  const totals =
    calculateCartTotals(
      [
        createLine(),
      ],

      [
        {
          ok: false,

          code:
            "PRODUCT_UNAVAILABLE",
        },
      ]
    );

  assert.equal(
    totals.code,

    "CART_QUOTE_UNAVAILABLE"
  );
});

test("empty cart produces zero monetary totals", () => {
  const totals =
    calculateCartTotals(
      [],

      []
    );

  assert.equal(
    totals.subtotal,

    "0.00"
  );

  assert.equal(
    totals.savings,

    "0.00"
  );

  assert.equal(
    totals.itemCount,

    0
  );
});