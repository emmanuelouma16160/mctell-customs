
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";

import {
  CATALOGUE_VIEWS,
  AVAILABILITY_STATUSES,
  PRODUCT_LIST_FIELDS,
  PRODUCT_DETAIL_FIELDS,
  PRODUCT_VARIANT_FIELDS,
  PRODUCT_IMAGE_FIELDS,
  CATEGORY_FIELDS,
  BRAND_FIELDS,
  BULK_PRICE_FIELDS,
} from "../src/lib/catalogue/constants.js";

// ==================================================
// MCTELL CUSTOMS
// STANDALONE PUBLIC CATALOGUE API VERIFICATION
// ==================================================

const envPath = fileURLToPath(
  new URL("../.env.local", import.meta.url)
);

if (existsSync(envPath)) {
  process.loadEnvFile(envPath);
}

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();

const publishableKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

if (!supabaseUrl || !publishableKey) {
  console.error("Missing public Supabase configuration.");
  process.exit(1);
}

// ==================================================
// PUBLIC KEY VALIDATION
// ==================================================

function isPublicKey(key) {
  if (key.startsWith("sb_publishable_")) {
    return true;
  }

  try {
    const parts = key.split(".");

    if (parts.length !== 3) {
      return false;
    }

    const payload = JSON.parse(
      Buffer.from(parts[1], "base64url").toString("utf8")
    );

    return payload.role === "anon";
  } catch {
    return false;
  }
}

if (!isPublicKey(publishableKey)) {
  console.error(
    "Expected a public publishable or anonymous Supabase key."
  );

  process.exit(1);
}

// ==================================================
// STANDALONE SUPABASE CLIENT
// ==================================================

const supabase = createClient(
  supabaseUrl,
  publishableKey,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  }
);

// ==================================================
// VERIFICATION HELPERS
// ==================================================

const results = [];

async function runCheck(label, operation) {
  try {
    await operation();

    results.push({
      label,
      passed: true,
    });

    console.log(`[PASS] ${label}`);
  } catch (error) {
    results.push({
      label,
      passed: false,
    });

    console.error(`[FAIL] ${label}`);
    console.error(error.message);
  }
}

async function verifyPublicView(viewName, fields) {
  const response = await supabase
    .from(viewName)
    .select(fields, {
      count: "exact",
    })
    .range(0, 23);

  if (response.error) {
    throw new Error(
      `${viewName}: ${
        response.error.code || `HTTP ${response.status}`
      }`
    );
  }

  assert.ok(
    Array.isArray(response.data),
    "Expected an array response."
  );

  assert.ok(
    Number.isSafeInteger(response.count) &&
      response.count >= 0,
    "Expected a valid record count."
  );

  console.log(
    `       Visible records: ${response.count}`
  );

  return response;
}

async function verifyPrivateObject(objectName) {
  const response = await supabase
    .from(objectName)
    .select("*")
    .limit(1);

  assert.ok(
    response.error,
    `Anonymous access unexpectedly succeeded: ${objectName}`
  );

  assert.equal(
    response.error.code,
    "42501",
    `Expected permission denial for ${objectName}`
  );
}

// ==================================================
// VERIFICATION HEADER
// ==================================================

console.log(
  "\nMCTELL CUSTOMS - PUBLIC CATALOGUE API VERIFICATION"
);

console.log("Execution environment: Standalone Node.js");
console.log("Authentication: Anonymous public client");
console.log("Database writes: None\n");

// ==================================================
// CHECKS 1-7: PUBLIC DATABASE VIEWS
// ==================================================

const publicViews = [
  [CATALOGUE_VIEWS.categories, CATEGORY_FIELDS],
  [CATALOGUE_VIEWS.brands, BRAND_FIELDS],
  [CATALOGUE_VIEWS.products, PRODUCT_LIST_FIELDS],
  [CATALOGUE_VIEWS.variants, PRODUCT_VARIANT_FIELDS],
  [CATALOGUE_VIEWS.images, PRODUCT_IMAGE_FIELDS],
  [CATALOGUE_VIEWS.bulkPriceTiers, BULK_PRICE_FIELDS],
  [
    CATALOGUE_VIEWS.availability,
    "variant_id,availability_status",
  ],
];

for (const [view, fields] of publicViews) {
  await runCheck(
    `Public read: ${view}`,
    async () => {
      await verifyPublicView(view, fields);
    }
  );
}

// ==================================================
// CHECK 8: PUBLIC PRODUCT DETAILS
// ==================================================

await runCheck(
  "Public product detail fields",
  async () => {
    await verifyPublicView(
      CATALOGUE_VIEWS.products,
      PRODUCT_DETAIL_FIELDS
    );
  }
);

// ==================================================
// CHECK 9: NONEXISTENT PRODUCT
// ==================================================

await runCheck(
  "Nonexistent product returns null",
  async () => {
    const missingSlug =
      `verification-nonexistent-${randomUUID()}`;

    const response = await supabase
      .from(CATALOGUE_VIEWS.products)
      .select(PRODUCT_DETAIL_FIELDS)
      .eq("slug", missingSlug)
      .maybeSingle();

    assert.equal(response.error, null);
    assert.equal(response.data, null);
  }
);

// ==================================================
// CHECK 10: PRODUCT PRICE SORTING
// ==================================================

await runCheck(
  "Public numeric price sorting",
  async () => {
    const response = await supabase
      .from(CATALOGUE_VIEWS.products)
      .select("product_id,minimum_effective_price")
      .order("minimum_effective_price", {
        ascending: true,
      })
      .order("product_id", {
        ascending: true,
      })
      .limit(24);

    assert.equal(response.error, null);
    assert.ok(Array.isArray(response.data));

    for (const row of response.data) {
      assert.ok(
        row.minimum_effective_price !== null &&
          Number.isFinite(
            Number(row.minimum_effective_price)
          )
      );
    }

    for (
      let index = 1;
      index < response.data.length;
      index += 1
    ) {
      const previous = Number(
        response.data[index - 1].minimum_effective_price
      );

      const current = Number(
        response.data[index].minimum_effective_price
      );

      assert.ok(previous <= current);
    }

    if (response.data.length < 2) {
      console.log(
        "       Query verified; populated sorting still needs testing."
      );
    }
  }
);

// ==================================================
// CHECK 11: PUBLIC AVAILABILITY
// ==================================================

await runCheck(
  "Restricted availability response",
  async () => {
    const response = await supabase
      .from(CATALOGUE_VIEWS.availability)
      .select("*")
      .limit(24);

    assert.equal(response.error, null);
    assert.ok(Array.isArray(response.data));

    for (const row of response.data) {
      assert.deepEqual(
        Object.keys(row).sort(),
        [
          "availability_status",
          "variant_id",
        ]
      );

      assert.ok(
        AVAILABILITY_STATUSES.includes(
          row.availability_status
        )
      );
    }

    if (response.data.length === 0) {
      console.log(
        "       Empty availability collection is valid."
      );

      console.log(
        "       Verify actual view columns in SQL Editor."
      );
    }
  }
);

// ==================================================
// CHECKS 12-19: CONFIDENTIAL DATABASE OBJECTS
// ==================================================

const privateObjects = [
  "inventory_levels",
  "stock_movements",
  "variant_costs",
  "variant_cost_history",
  "staff_members",
  "admin_inventory_overview",
  "admin_variant_profitability",
  "admin_cost_dashboard",
];

for (const objectName of privateObjects) {
  await runCheck(
    `Anonymous access denied: ${objectName}`,
    async () => {
      await verifyPrivateObject(objectName);
    }
  );
}

// ==================================================
// CHECK 20: PRIVATE FINANCIAL FUNCTION
// ==================================================

await runCheck(
  "Anonymous financial summary execution denied",
  async () => {
    const response = await supabase.rpc(
      "admin_cost_summary"
    );

    assert.ok(
      response.error,
      "Anonymous financial summary unexpectedly succeeded."
    );

    assert.ok(
      ["42501", "PGRST202"].includes(
        response.error.code
      ),
      "Unexpected financial RPC response."
    );
  }
);

// ==================================================
// FINAL VERIFICATION SUMMARY
// ==================================================

const passedCount = results.filter(
  (result) => result.passed
).length;

const failedCount = results.filter(
  (result) => !result.passed
).length;

console.log("\n========================================");
console.log("PUBLIC CATALOGUE VERIFICATION SUMMARY");
console.log("========================================");

console.log(`Total checks: ${results.length}`);
console.log(`Passed checks: ${passedCount}`);
console.log(`Failed checks: ${failedCount}`);

if (failedCount > 0) {
  console.error(
    "\nPublic catalogue verification failed."
  );

  process.exitCode = 1;
} else {
  console.log(
    "\nAll public catalogue API checks passed."
  );

  console.log(
    "No database records were modified."
  );

  console.log(
    "An empty public catalogue is valid."
  );
}
