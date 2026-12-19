import test from "node:test";

import assert from "node:assert/strict";

import {
  quoteVariantPurchase,
} from "../src/lib/purchasing/pricing.js";

import {
  isValidPurchaseQuantity,
} from "../src/lib/purchasing/constants.js";


// ==================================================
// TEST FIXTURES
// ==================================================

const VARIANT_ID =
  "37d63d77-d94d-406c-88a6-8405e0196906";

const FIRST_TIER =
  "11111111-1111-4111-8111-111111111111";

const SECOND_TIER =
  "22222222-2222-4222-8222-222222222222";

const THIRD_TIER =
  "33333333-3333-4333-8333-333333333333";

function createVariant(overrides = {}) {
  return {
    variant_id: VARIANT_ID,

    retail_price: "2500.00",

    sale_price: null,

    effective_price: "2500.00",

    minimum_bulk_quantity: 10,

    is_in_stock: true,

    availability_status: "in_stock",

    bulkPrices: [
      {
        tier_id: FIRST_TIER,

        variant_id: VARIANT_ID,

        minimum_quantity: 10,

        unit_price: "2000.00",
      },

      {
        tier_id: SECOND_TIER,

        variant_id: VARIANT_ID,

        minimum_quantity: 20,

        unit_price: "1700.00",
      },

      {
        tier_id: THIRD_TIER,

        variant_id: VARIANT_ID,

        minimum_quantity: 50,

        unit_price: "1500.00",
      },
    ],

    ...overrides,
  };
}


// ==================================================
// QUANTITY VALIDATION
// ==================================================

test("accepts a single unit", () => {
  assert.equal(
    isValidPurchaseQuantity(1),

    true
  );
});

test("accepts maximum online purchase quantity", () => {
  assert.equal(
    isValidPurchaseQuantity(1000),

    true
  );
});

test("rejects invalid purchase quantities", () => {
  for (const quantity of [
    0,
    -1,
    1.5,
    1001,
    NaN,
    Infinity,
    null,
    "10",
  ]) {
    assert.equal(
      isValidPurchaseQuantity(quantity),

      false
    );
  }
});


// ==================================================
// RETAIL PRICING
// ==================================================

test("single unit receives retail price", () => {
  const quote =
    quoteVariantPurchase(
      createVariant(),

      1
    );

  assert.equal(quote.ok, true);

  assert.equal(
    quote.priceType,

    "retail"
  );

  assert.equal(
    quote.subtotal,

    "2500.00"
  );
});

test("quantity below wholesale threshold uses retail", () => {
  const quote =
    quoteVariantPurchase(
      createVariant(),

      9
    );

  assert.equal(
    quote.subtotal,

    "22500.00"
  );

  assert.equal(
    quote.isWholesale,

    false
  );
});


// ==================================================
// WHOLESALE PRICING
// ==================================================

test("first wholesale tier applies automatically", () => {
  const quote =
    quoteVariantPurchase(
      createVariant(),

      10
    );

  assert.equal(
    quote.unitPrice,

    "2000.00"
  );

  assert.equal(
    quote.subtotal,

    "20000.00"
  );

  assert.equal(
    quote.savings,

    "5000.00"
  );
});

test("second wholesale tier applies automatically", () => {
  const quote =
    quoteVariantPurchase(
      createVariant(),

      20
    );

  assert.equal(
    quote.unitPrice,

    "1700.00"
  );

  assert.equal(
    quote.subtotal,

    "34000.00"
  );
});

test("highest beneficial wholesale tier applies", () => {
  const quote =
    quoteVariantPurchase(
      createVariant(),

      50
    );

  assert.equal(
    quote.unitPrice,

    "1500.00"
  );

  assert.equal(
    quote.subtotal,

    "75000.00"
  );
});

test("variant-level wholesale threshold is respected", () => {
  const quote =
    quoteVariantPurchase(
      createVariant({
        minimum_bulk_quantity: 15,
      }),

      10
    );

  assert.equal(
    quote.priceType,

    "retail"
  );

  assert.equal(
    quote.nextWholesaleTier.minimumQuantity,

    15
  );
});

test("null variant-level threshold uses tier requirements", () => {
  const quote =
    quoteVariantPurchase(
      createVariant({
        minimum_bulk_quantity: null,
      }),

      10
    );

  assert.equal(
    quote.unitPrice,

    "2000.00"
  );
});


// ==================================================
// PROMOTIONAL PRICING
// ==================================================

test("promotional price applies to retail purchases", () => {
  const quote =
    quoteVariantPurchase(
      createVariant({
        sale_price: "1800.00",

        effective_price: "1800.00",
      }),

      1
    );

  assert.equal(
    quote.priceType,

    "sale"
  );

  assert.equal(
    quote.unitPrice,

    "1800.00"
  );
});

test("cheaper promotional price beats wholesale", () => {
  const quote =
    quoteVariantPurchase(
      createVariant({
        sale_price: "1800.00",

        effective_price: "1800.00",
      }),

      10
    );

  assert.equal(
    quote.priceType,

    "sale"
  );

  assert.equal(
    quote.unitPrice,

    "1800.00"
  );
});

test("cheaper wholesale price beats promotional price", () => {
  const quote =
    quoteVariantPurchase(
      createVariant({
        sale_price: "1800.00",

        effective_price: "1800.00",
      }),

      20
    );

  assert.equal(
    quote.priceType,

    "wholesale"
  );

  assert.equal(
    quote.unitPrice,

    "1700.00"
  );
});


// ==================================================
// CUSTOMER SAVINGS
// ==================================================

test("identifies the next beneficial wholesale tier", () => {
  const quote =
    quoteVariantPurchase(
      createVariant(),

      8
    );

  assert.equal(
    quote.nextWholesaleTier.additionalUnits,

    2
  );

  assert.equal(
    quote.nextWholesaleTier.unitPrice,

    "2000.00"
  );
});

test("does not advertise an inferior wholesale price", () => {
  const quote =
    quoteVariantPurchase(
      createVariant({
        sale_price: "1400.00",

        effective_price: "1400.00",
      }),

      1
    );

  assert.equal(
    quote.nextWholesaleTier,

    null
  );
});

test("increasing quantity cannot worsen the unit price", () => {
  const variant = createVariant();

  variant.bulkPrices[1].unit_price =
    "2200.00";

  const quote =
    quoteVariantPurchase(
      variant,

      25
    );

  assert.equal(
    quote.unitPrice,

    "2000.00"
  );
});


// ==================================================
// MONETARY ACCURACY
// ==================================================

test("calculates decimal prices exactly", () => {
  const quote =
    quoteVariantPurchase(
      createVariant({
        retail_price: "649.96",

        effective_price: "649.96",

        bulkPrices: [],
      }),

      3
    );

  assert.equal(
    quote.subtotal,

    "1949.88"
  );
});

test("purchase quotation is JSON serializable", () => {
  const quote =
    quoteVariantPurchase(
      createVariant(),

      10
    );

  assert.doesNotThrow(
    () => JSON.stringify(quote)
  );
});


// ==================================================
// SECURITY AND INVALID DATA
// ==================================================

test("rejects inconsistent effective prices", () => {
  const quote =
    quoteVariantPurchase(
      createVariant({
        effective_price: "100.00",
      }),

      1
    );

  assert.equal(
    quote.ok,

    false
  );

  assert.equal(
    quote.code,

    "INVALID_PRICING"
  );
});

test("rejects zero retail prices", () => {
  const quote =
    quoteVariantPurchase(
      createVariant({
        retail_price: "0.00",

        effective_price: "0.00",
      }),

      1
    );

  assert.equal(
    quote.ok,

    false
  );
});

test("rejects invalid promotional prices", () => {
  const quote =
    quoteVariantPurchase(
      createVariant({
        sale_price: "3000.00",
      }),

      1
    );

  assert.equal(
    quote.ok,

    false
  );
});

test("rejects out-of-stock products", () => {
  const quote =
    quoteVariantPurchase(
      createVariant({
        is_in_stock: false,

        availability_status: "out_of_stock",
      }),

      1
    );

  assert.equal(
    quote.code,

    "PRODUCT_UNAVAILABLE"
  );
});

test("accepts low-stock variants for indicative quotes", () => {
  const quote =
    quoteVariantPurchase(
      createVariant({
        availability_status: "low_stock",
      }),

      1
    );

  assert.equal(
    quote.ok,

    true
  );
});

test("rejects wholesale tiers belonging to different variants", () => {
  const variant =
    createVariant();

  variant.bulkPrices[0].variant_id =
    THIRD_TIER;

  const quote =
    quoteVariantPurchase(
      variant,

      10
    );

  assert.equal(
    quote.code,

    "INVALID_WHOLESALE_TIERS"
  );
});

test("rejects duplicate wholesale thresholds", () => {
  const variant =
    createVariant();

  variant.bulkPrices[1].minimum_quantity =
    10;

  const quote =
    quoteVariantPurchase(
      variant,

      10
    );

  assert.equal(
    quote.code,

    "INVALID_WHOLESALE_TIERS"
  );
});

test("rejects invalid wholesale prices", () => {
  const variant =
    createVariant();

  variant.bulkPrices[0].unit_price =
    "-100.00";

  const quote =
    quoteVariantPurchase(
      variant,

      10
    );

  assert.equal(
    quote.code,

    "INVALID_WHOLESALE_TIERS"
  );
});

test("supports products without wholesale tiers", () => {
  const quote =
    quoteVariantPurchase(
      createVariant({
        bulkPrices: [],
      }),

      20
    );

  assert.equal(
    quote.priceType,

    "retail"
  );
});