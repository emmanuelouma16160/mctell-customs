// ==================================================
// MCTELL CUSTOMS
// CENTRALIZED PURCHASING CONFIGURATION
// ==================================================

export const PURCHASE_LIMITS = Object.freeze({
  minimumQuantity: 1,

  maximumQuantityPerVariant: 1000,

  maximumCartLines: 100,

  maximumWholesaleThreshold: 2147483647,
});

export const PURCHASE_PRICE_TYPES = Object.freeze({
  retail: "retail",

  sale: "sale",

  wholesale: "wholesale",
});

export const PURCHASABLE_AVAILABILITY = Object.freeze([
  "in_stock",

  "low_stock",
]);

export const PURCHASE_ERROR_CODES = Object.freeze({
  invalidQuantity: "INVALID_QUANTITY",

  invalidVariant: "INVALID_VARIANT",

  invalidPricing: "INVALID_PRICING",

  invalidWholesaleTiers: "INVALID_WHOLESALE_TIERS",

  unavailable: "PRODUCT_UNAVAILABLE",

  notFound: "PRODUCT_NOT_FOUND",
});

export function isValidPurchaseQuantity(quantity) {
  return (
    Number.isSafeInteger(quantity) &&

    quantity >= PURCHASE_LIMITS.minimumQuantity &&

    quantity <= PURCHASE_LIMITS.maximumQuantityPerVariant
  );
}

export function isValidWholesaleThreshold(quantity) {
  return (
    Number.isSafeInteger(quantity) &&

    quantity >= 1 &&

    quantity <= PURCHASE_LIMITS.maximumWholesaleThreshold
  );
}