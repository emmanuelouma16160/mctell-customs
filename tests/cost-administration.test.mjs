
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

async function loadPureModule(relativePath) {
  const source = await readFile(
    new URL(relativePath, import.meta.url),
    "utf8"
  );

  const encodedSource = Buffer.from(
    source,
    "utf8"
  ).toString("base64");

  return import(
    `data:text/javascript;base64,${encodedSource}`
  );
}

const {
  formatMoney,
  formatQuantity,
  formatPercentage,
  formatDateTime,
  getProfitTone,
} = await loadPureModule(
  "../src/app/admin/inventory/costs/formatters.js"
);

const {
  getAdminNavigation,
  getActiveNavigation,
} = await loadPureModule(
  "../src/app/admin/_components/admin-navigation-config.js"
);

// -------------------------------------------
// FINANCIAL FORMATTING TESTS
// -------------------------------------------

test("formats a normal purchase cost", () => {
  assert.equal(
    formatMoney("1500.00"),
    "KSh 1,500.00"
  );
});

test("preserves two decimal places", () => {
  assert.equal(
    formatMoney("1700.50"),
    "KSh 1,700.50"
  );
});

test("formats whole monetary amounts", () => {
  assert.equal(
    formatMoney("2500"),
    "KSh 2,500.00"
  );
});

test("formats one decimal place correctly", () => {
  assert.equal(
    formatMoney("100.5"),
    "KSh 100.50"
  );
});

test("formats a genuine zero amount", () => {
  assert.equal(
    formatMoney("0"),
    "KSh 0.00"
  );
});

test("does not convert missing costs to zero", () => {
  assert.equal(
    formatMoney(null),
    "Not recorded"
  );

  assert.equal(
    formatMoney(undefined),
    "Not recorded"
  );

  assert.equal(
    formatMoney(""),
    "Not recorded"
  );
});

test("formats negative gross profit", () => {
  assert.equal(
    formatMoney("-500.00"),
    "-KSh 500.00"
  );
});

test("preserves large exact decimal strings", () => {
  assert.equal(
    formatMoney("9007199254740993.45"),
    "KSh 9,007,199,254,740,993.45"
  );
});

test("rejects invalid financial text", () => {
  assert.equal(
    formatMoney("invalid"),
    "Unavailable"
  );
});

test("rejects unsupported monetary precision", () => {
  assert.equal(
    formatMoney("1500.123"),
    "Unavailable"
  );
});

// -------------------------------------------
// QUANTITY FORMATTING TESTS
// -------------------------------------------

test("formats stock quantities", () => {
  assert.equal(
    formatQuantity("12500"),
    "12,500"
  );
});

test("formats zero stock", () => {
  assert.equal(
    formatQuantity(0),
    "0"
  );
});

test("handles missing stock information", () => {
  assert.equal(
    formatQuantity(null),
    "—"
  );
});

test("rejects fractional stock quantities", () => {
  assert.equal(
    formatQuantity("10.5"),
    "Unavailable"
  );
});

test("preserves large integer quantities", () => {
  assert.equal(
    formatQuantity("9007199254740993"),
    "9,007,199,254,740,993"
  );
});

// -------------------------------------------
// PERCENTAGE FORMATTING TESTS
// -------------------------------------------

test("formats a positive gross margin", () => {
  assert.equal(
    formatPercentage("32"),
    "32.00%"
  );
});

test("formats a negative gross margin", () => {
  assert.equal(
    formatPercentage("-20"),
    "-20.00%"
  );
});

test("formats a zero percentage", () => {
  assert.equal(
    formatPercentage(0),
    "0.00%"
  );
});

test("rounds percentage display correctly", () => {
  assert.equal(
    formatPercentage("47.058823"),
    "47.06%"
  );
});

test("handles unavailable percentages", () => {
  assert.equal(
    formatPercentage(null),
    "—"
  );

  assert.equal(
    formatPercentage("invalid"),
    "Unavailable"
  );
});

// -------------------------------------------
// PROFIT STATUS TESTS
// -------------------------------------------

test("positive profit uses success styling", () => {
  assert.equal(
    getProfitTone("800"),
    "text-emerald-700"
  );
});

test("negative profit uses warning styling", () => {
  assert.equal(
    getProfitTone("-500"),
    "text-red-700"
  );
});

test("zero profit uses neutral styling", () => {
  assert.equal(
    getProfitTone("0"),
    "text-slate-700"
  );
});

test("missing profit uses unavailable styling", () => {
  assert.equal(
    getProfitTone(null),
    "text-slate-500"
  );
});

// -------------------------------------------
// DATE FORMATTING TESTS
// -------------------------------------------

test("handles missing cost timestamps", () => {
  assert.equal(
    formatDateTime(null),
    "Not recorded"
  );
});

test("handles invalid cost timestamps", () => {
  assert.equal(
    formatDateTime("invalid"),
    "Unavailable"
  );
});

test("formats dates using Nairobi timezone", () => {
  const timestamp = "2026-12-09T22:30:00Z";

  const expected = new Intl.DateTimeFormat(
    "en-KE",
    {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Africa/Nairobi",
    }
  ).format(new Date(timestamp));

  assert.equal(
    formatDateTime(timestamp),
    expected
  );
});

// -------------------------------------------
// ADMINISTRATIVE NAVIGATION TESTS
// -------------------------------------------

const ownerNavigation =
  getAdminNavigation("owner");

function navigationHrefs(role) {
  return getAdminNavigation(role)
    .flatMap((group) => group.items)
    .map((item) => item.href);
}

test("owner receives financial navigation", () => {
  assert.ok(
    navigationHrefs("owner").includes(
      "/admin/inventory/costs"
    )
  );
});

test("customer does not receive financial navigation", () => {
  assert.ok(
    !navigationHrefs("customer").includes(
      "/admin/inventory/costs"
    )
  );
});

test("unauthorized staff do not receive financial navigation", () => {
  assert.ok(
    !navigationHrefs("staff").includes(
      "/admin/inventory/costs"
    )
  );
});

test("unknown roles do not receive owner navigation", () => {
  assert.ok(
    !navigationHrefs(undefined).includes(
      "/admin/inventory/costs"
    )
  );
});

test("overview navigation matches exact route", () => {
  assert.equal(
    getActiveNavigation(
      "/admin",
      ownerNavigation
    ),
    "/admin"
  );
});

test("product detail highlights Products", () => {
  assert.equal(
    getActiveNavigation(
      "/admin/products/example-id",
      ownerNavigation
    ),
    "/admin/products"
  );
});

test("new product highlights Add new product", () => {
  assert.equal(
    getActiveNavigation(
      "/admin/products/new",
      ownerNavigation
    ),
    "/admin/products/new"
  );
});

test("classification page highlights its own section", () => {
  assert.equal(
    getActiveNavigation(
      "/admin/products/setup",
      ownerNavigation
    ),
    "/admin/products/setup"
  );
});

test("inventory detail highlights Inventory", () => {
  assert.equal(
    getActiveNavigation(
      "/admin/inventory/example-id",
      ownerNavigation
    ),
    "/admin/inventory"
  );
});

test("cost dashboard highlights Cost and Profitability", () => {
  assert.equal(
    getActiveNavigation(
      "/admin/inventory/costs",
      ownerNavigation
    ),
    "/admin/inventory/costs"
  );
});

test("individual cost page highlights Cost and Profitability", () => {
  assert.equal(
    getActiveNavigation(
      "/admin/inventory/costs/example-id",
      ownerNavigation
    ),
    "/admin/inventory/costs"
  );
});

test("unrelated routes do not activate admin navigation", () => {
  assert.equal(
    getActiveNavigation(
      "/unrelated-route",
      ownerNavigation
    ),
    null
  );
});
