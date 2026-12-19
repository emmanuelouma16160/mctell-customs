// ==================================================
// MCTELL CUSTOMS
// RETAIL, PROMOTIONAL AND WHOLESALE PRICING ENGINE
// ==================================================

import {
  parseMoneyToCents,
} from "../storefront/pricing.js";

import {
  PURCHASE_PRICE_TYPES,

  PURCHASE_ERROR_CODES,

  PURCHASABLE_AVAILABILITY,

  isValidPurchaseQuantity,

  isValidWholesaleThreshold,
} from "./constants.js";


// ==================================================
// VALIDATE VARIANT AND TIER IDENTIFIERS
// ==================================================

function isValidUuid(value) {
  return (
    typeof value === "string" &&

    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      .test(value)
  );
}


// ==================================================
// STANDARD PURCHASE FAILURE
// ==================================================

function fail(code) {
  return {
    ok: false,

    code,
  };
}


// ==================================================
// VALIDATE POSITIVE MONETARY VALUES
// ==================================================

function parsePositiveMoney(value) {
  if (
    typeof value !== "string" &&
    typeof value !== "number"
  ) {
    return null;
  }

  const cents =
    parseMoneyToCents(value);

  if (
    typeof cents !== "bigint" ||
    cents <= 0n
  ) {
    return null;
  }

  return cents;
}


// ==================================================
// CONVERT EXACT CENTS TO DECIMAL STRING
// ==================================================

function centsToDecimal(cents) {
  const whole =
    cents / 100n;

  const fraction =
    (cents % 100n)
      .toString()
      .padStart(2, "0");

  return `${whole}.${fraction}`;
}


// ==================================================
// VALIDATE WHOLESALE TIERS
// ==================================================

function normalizeWholesaleTiers(
  variantId,

  bulkPrices
) {
  if (!Array.isArray(bulkPrices)) {
    return null;
  }

  const normalized = [];

  const usedQuantities = new Set();

  for (const tier of bulkPrices) {
    if (
      !tier ||
      typeof tier !== "object" ||
      !isValidUuid(tier.tier_id) ||
      tier.variant_id !== variantId ||
      !isValidWholesaleThreshold(
        tier.minimum_quantity
      )
    ) {
      return null;
    }

    if (
      usedQuantities.has(
        tier.minimum_quantity
      )
    ) {
      return null;
    }

    const unitPrice =
      parsePositiveMoney(
        tier.unit_price
      );

    if (unitPrice === null) {
      return null;
    }

    usedQuantities.add(
      tier.minimum_quantity
    );

    normalized.push({
      tierId: tier.tier_id,

      minimumQuantity:
        tier.minimum_quantity,

      unitPrice,
    });
  }

  return normalized.sort(
    (first, second) =>
      first.minimumQuantity -
      second.minimumQuantity
  );
}


// ==================================================
// RESOLVE BEST PRICE FOR A GIVEN QUANTITY
// ==================================================

function resolveBestPrice({
  quantity,

  retailPrice,

  salePrice,

  minimumBulkQuantity,

  tiers,
}) {
  let unitPrice =
    salePrice ?? retailPrice;

  let priceType =
    salePrice !== null

      ? PURCHASE_PRICE_TYPES.sale

      : PURCHASE_PRICE_TYPES.retail;

  let appliedTier = null;

  if (quantity >= minimumBulkQuantity) {
    for (const tier of tiers) {
      if (
        quantity >= tier.minimumQuantity &&

        tier.unitPrice < unitPrice
      ) {
        unitPrice = tier.unitPrice;

        priceType =
          PURCHASE_PRICE_TYPES.wholesale;

        appliedTier = tier;
      }
    }
  }

  return {
    unitPrice,

    priceType,

    appliedTier,
  };
}


// ==================================================
// FIND NEXT WHOLESALE SAVING
// ==================================================

function findNextWholesaleSaving({
  quantity,

  currentUnitPrice,

  minimumBulkQuantity,

  tiers,
}) {
  const candidateQuantities =
    Array.from(
      new Set(
        tiers.map((tier) =>
          Math.max(
            minimumBulkQuantity,

            tier.minimumQuantity
          )
        )
      )
    ).sort(
      (first, second) => first - second
    );

  for (const threshold of candidateQuantities) {
    if (
      threshold <= quantity ||

      !isValidPurchaseQuantity(threshold)
    ) {
      continue;
    }

    let nextPrice = currentUnitPrice;

    for (const tier of tiers) {
      if (
        threshold >= tier.minimumQuantity &&

        tier.unitPrice < nextPrice
      ) {
        nextPrice = tier.unitPrice;
      }
    }

    if (nextPrice < currentUnitPrice) {
      return {
        minimumQuantity: threshold,

        additionalUnits:
          threshold - quantity,

        unitPrice:
          centsToDecimal(nextPrice),

        savingsPerUnit:
          centsToDecimal(
            currentUnitPrice - nextPrice
          ),
      };
    }
  }

  return null;
}


// ==================================================
// CREATE VARIANT PURCHASE QUOTATION
// ==================================================

export function quoteVariantPurchase(
  variant,

  quantity,

  bulkPrices = variant?.bulkPrices
) {
  // Validate requested quantity.

  if (!isValidPurchaseQuantity(quantity)) {
    return fail(
      PURCHASE_ERROR_CODES.invalidQuantity
    );
  }


  // Validate the selected product variant.

  if (
    !variant ||
    typeof variant !== "object" ||
    !isValidUuid(variant.variant_id)
  ) {
    return fail(
      PURCHASE_ERROR_CODES.invalidVariant
    );
  }


  // Reject unavailable variants.

  if (
    variant.is_in_stock !== true ||

    !PURCHASABLE_AVAILABILITY.includes(
      variant.availability_status
    )
  ) {
    return fail(
      PURCHASE_ERROR_CODES.unavailable
    );
  }


  // Validate the normal retail price.

  const retailPrice =
    parsePositiveMoney(
      variant.retail_price
    );

  if (retailPrice === null) {
    return fail(
      PURCHASE_ERROR_CODES.invalidPricing
    );
  }


  // Validate the optional promotional price.

  let salePrice = null;

  if (
    variant.sale_price !== null &&
    variant.sale_price !== undefined
  ) {
    salePrice =
      parsePositiveMoney(
        variant.sale_price
      );

    if (
      salePrice === null ||

      salePrice >= retailPrice
    ) {
      return fail(
        PURCHASE_ERROR_CODES.invalidPricing
      );
    }
  }


  // Verify the catalogue effective price.

  const effectivePrice =
    parsePositiveMoney(
      variant.effective_price
    );

  if (
    effectivePrice === null ||

    effectivePrice !==
      (salePrice ?? retailPrice)
  ) {
    return fail(
      PURCHASE_ERROR_CODES.invalidPricing
    );
  }


  // Resolve the variant-level wholesale threshold.

  const minimumBulkQuantity =
    variant.minimum_bulk_quantity ?? 1;

  if (
    !isValidWholesaleThreshold(
      minimumBulkQuantity
    )
  ) {
    return fail(
      PURCHASE_ERROR_CODES.invalidWholesaleTiers
    );
  }


  // Validate all applicable wholesale tiers.

  const tiers =
    normalizeWholesaleTiers(
      variant.variant_id,

      bulkPrices
    );

  if (tiers === null) {
    return fail(
      PURCHASE_ERROR_CODES.invalidWholesaleTiers
    );
  }


  // Select the most affordable eligible price.

  const {
    unitPrice,

    priceType,

    appliedTier,
  } = resolveBestPrice({
    quantity,

    retailPrice,

    salePrice,

    minimumBulkQuantity,

    tiers,
  });


  // Perform exact monetary calculations.

  const units =
    BigInt(quantity);

  const retailSubtotal =
    retailPrice * units;

  const subtotal =
    unitPrice * units;

  const savings =
    retailSubtotal - subtotal;


  // Determine the next beneficial wholesale tier.

  const nextWholesaleTier =
    findNextWholesaleSaving({
      quantity,

      currentUnitPrice: unitPrice,

      minimumBulkQuantity,

      tiers,
    });


  // Return JSON-serializable purchasing information.

  return {
    ok: true,

    variantId:
      variant.variant_id,

    currency: "KES",

    quantity,

    priceType,

    retailUnitPrice:
      centsToDecimal(retailPrice),

    effectiveRetailUnitPrice:
      centsToDecimal(effectivePrice),

    saleUnitPrice:
      salePrice === null

        ? null

        : centsToDecimal(salePrice),

    unitPrice:
      centsToDecimal(unitPrice),

    retailSubtotal:
      centsToDecimal(retailSubtotal),

    subtotal:
      centsToDecimal(subtotal),

    savings:
      centsToDecimal(savings),

    savingsPerUnit:
      centsToDecimal(
        retailPrice - unitPrice
      ),

    hasSavings:
      savings > 0n,

    isWholesale:
      priceType ===
        PURCHASE_PRICE_TYPES.wholesale,

    appliedWholesaleTier:
      appliedTier === null

        ? null

        : {
            tierId:
              appliedTier.tierId,

            minimumQuantity:
              Math.max(
                minimumBulkQuantity,

                appliedTier.minimumQuantity
              ),

            unitPrice:
              centsToDecimal(
                appliedTier.unitPrice
              ),
          },

    nextWholesaleTier,
  };
}