
import test from "node:test";
import assert from "node:assert/strict";

import {
  CATALOGUE_VIEWS,
  CATALOGUE_LIMITS,
  PRODUCT_LIST_FIELDS,
  PRODUCT_DETAIL_FIELDS,
  PRODUCT_VARIANT_FIELDS,
  PRODUCT_IMAGE_FIELDS,
  CATEGORY_FIELDS,
  BRAND_FIELDS,
  BULK_PRICE_FIELDS,
} from "../src/lib/catalogue/constants.js";

import {
  normalizePositiveInteger,
  normalizeSearch,
  normalizeSlug,
  normalizeUuid,
  normalizeSort,
  normalizeAvailability,
  normalizePrice,
  normalizeBoolean,
  normalizeCatalogueFilters,
  getCatalogueRange,
} from "../src/lib/catalogue/validation.js";


// ==================================================
// MCTELL CUSTOMS
// PUBLIC CATALOGUE AUTOMATED TESTS
// ==================================================


// ==================================================
// 1. PAGINATION TESTS
// ==================================================

const paginationCases = [
  ["Valid page", "3", 3],

  ["Zero page", "0", 1],

  ["Negative page", "-5", 1],

  ["Fractional page", "1.5", 1],

  ["Missing page", undefined, 1],

  ["Excessive page", "5000", 1000],
];

for (const [name, input, expected] of paginationCases) {
  test(name, () => {
    assert.equal(
      normalizePositiveInteger(input, 1, 1000),
      expected
    );
  });
}


test("Default pagination", () => {
  const filters = normalizeCatalogueFilters();

  assert.equal(filters.page, 1);

  assert.equal(filters.pageSize, 24);
});


test("Maximum page size", () => {
  const filters = normalizeCatalogueFilters({
    pageSize: "500",
  });

  assert.equal(
    filters.pageSize,
    CATALOGUE_LIMITS.maximumPageSize
  );
});


for (const page of [1, 2, 3]) {
  test(`Pagination range for page ${page}`, () => {
    assert.deepEqual(
      getCatalogueRange(page, 24),

      {
        from: (page - 1) * 24,

        to: page * 24 - 1,
      }
    );
  });
}


// ==================================================
// 2. SEARCH VALIDATION TESTS
// ==================================================

const searchCases = [
  [
    "Trim search",
    "   phone   ",
    "phone",
  ],

  [
    "Repeated spaces",
    "smart     phone",
    "smart phone",
  ],

  [
    "Filter punctuation",
    "phone,brand(test)%",
    "phone brand test",
  ],

  [
    "Hyphenated names",
    "USB-C cable",
    "USB-C cable",
  ],

  [
    "Missing search",
    undefined,
    "",
  ],

  [
    "Repeated parameters",
    ["phone", "laptop"],
    "phone",
  ],
];


for (const [name, input, expected] of searchCases) {
  test(name, () => {
    assert.equal(
      normalizeSearch(input),
      expected
    );
  });
}


test("Maximum search length", () => {
  assert.equal(
    normalizeSearch("a".repeat(500)).length,

    CATALOGUE_LIMITS.maximumSearchLength
  );
});


// ==================================================
// 3. SLUG AND IDENTIFIER VALIDATION
// ==================================================

test("Valid category slug", () => {
  assert.equal(
    normalizeSlug("mobile-accessories"),

    "mobile-accessories"
  );
});


test("Invalid path slug", () => {
  assert.equal(
    normalizeSlug("../admin"),

    null
  );
});


test("Uppercase slug rejected", () => {
  assert.equal(
    normalizeSlug("INVALID-SLUG"),

    null
  );
});


test("Valid UUID", () => {
  const uuid =
    "d94b43a5-01aa-4aba-bf5f-59fce03cb023";

  assert.equal(
    normalizeUuid(uuid),

    uuid
  );
});


test("Invalid UUID", () => {
  assert.equal(
    normalizeUuid("invalid-id"),

    null
  );
});


// ==================================================
// 4. SORTING AND AVAILABILITY
// ==================================================

test("Valid sorting option", () => {
  assert.equal(
    normalizeSort("price-asc"),

    "price-asc"
  );
});


test("Private sorting option rejected", () => {
  assert.equal(
    normalizeSort("purchase-cost"),

    "newest"
  );
});


for (const status of [
  "in_stock",

  "low_stock",

  "out_of_stock",

  "unavailable",
]) {
  test(`Availability: ${status}`, () => {
    assert.equal(
      normalizeAvailability(status),

      status
    );
  });
}


test("Invalid availability rejected", () => {
  assert.equal(
    normalizeAvailability("private-stock-level"),

    null
  );
});


// ==================================================
// 5. PRICE VALIDATION
// ==================================================

const priceCases = [
  [
    "Valid decimal price",
    "2500.50",
    "2500.50",
  ],

  [
    "Zero filter boundary",
    "0",
    "0",
  ],

  [
    "Negative price",
    "-100",
    null,
  ],

  [
    "Excessive precision",
    "2500.123",
    null,
  ],

  [
    "Excessive price",
    "10000000000",
    null,
  ],

  [
    "Missing price",
    "",
    null,
  ],
];


for (const [name, input, expected] of priceCases) {
  test(name, () => {
    assert.equal(
      normalizePrice(input),

      expected
    );
  });
}


test("Reversed price boundaries corrected", () => {
  const filters = normalizeCatalogueFilters({
    minPrice: "5000",

    maxPrice: "1000",
  });

  assert.equal(
    filters.minimumPrice,

    "1000"
  );

  assert.equal(
    filters.maximumPrice,

    "5000"
  );
});


// ==================================================
// 6. BOOLEAN VALIDATION
// ==================================================

test("Supported true values", () => {
  for (const value of [
    true,

    1,

    "true",

    "1",
  ]) {
    assert.equal(
      normalizeBoolean(value),

      true
    );
  }
});


test("Unsupported true values", () => {
  for (const value of [
    false,

    0,

    "false",

    "0",

    "yes",

    undefined,
  ]) {
    assert.equal(
      normalizeBoolean(value),

      false
    );
  }
});


test("Combined boolean filters", () => {
  const filters = normalizeCatalogueFilters({
    featured: "true",

    offers: "1",

    inStock: "true",
  });

  assert.equal(
    filters.featuredOnly,

    true
  );

  assert.equal(
    filters.offersOnly,

    true
  );

  assert.equal(
    filters.inStockOnly,

    true
  );
});


// ==================================================
// 7. PUBLIC DATABASE CONTRACT
// ==================================================

test("Seven approved public views", () => {
  const expected = [
    "storefront_products",

    "storefront_variants",

    "storefront_product_images",

    "storefront_categories",

    "storefront_brands",

    "storefront_bulk_price_tiers",

    "storefront_variant_availability",
  ];

  assert.deepEqual(
    Object.values(CATALOGUE_VIEWS).sort(),

    expected.sort()
  );
});


test("Private fields excluded from public selections", () => {
  const privateFields = [
    "unit_cost",

    "gross_profit_per_unit",

    "gross_margin_pct",

    "markup_pct",

    "physical_cost_value",

    "on_hand",

    "reserved",

    "available",

    "performed_by",

    "low_stock_threshold",
  ];

  const selections = [
    PRODUCT_LIST_FIELDS,

    PRODUCT_DETAIL_FIELDS,

    PRODUCT_VARIANT_FIELDS,

    PRODUCT_IMAGE_FIELDS,

    CATEGORY_FIELDS,

    BRAND_FIELDS,

    BULK_PRICE_FIELDS,
  ];

  for (const selection of selections) {
    const fields = selection.split(",");

    for (const field of privateFields) {
      assert.ok(
        !fields.includes(field),

        `Unexpected private field: ${field}`
      );
    }
  }
});


test("Product detail contains additional approved fields", () => {
  const fields =
    PRODUCT_DETAIL_FIELDS.split(",");

  for (const field of [
    "description",

    "specifications",

    "warranty_months",
  ]) {
    assert.ok(
      fields.includes(field)
    );
  }
});


test("Null filter input handled safely", () => {
  const filters =
    normalizeCatalogueFilters(null);

  assert.equal(
    filters.page,

    1
  );

  assert.equal(
    filters.search,

    ""
  );

  assert.equal(
    filters.sort,

    "newest"
  );
});
