// ==================================================
// MCTELL CUSTOMS
// SHOPPING CART CONFIGURATION
// ==================================================

export const CART_STORAGE_KEY =
  "mctell-customs-cart";

export const CART_STORAGE_VERSION = 1;

export const CART_MAXIMUM_STORAGE_LENGTH =
  65536;

export const CART_ERROR_CODES = Object.freeze({
  invalidLine: "INVALID_CART_LINE",

  invalidCart: "INVALID_CART",

  invalidQuantity: "INVALID_QUANTITY",

  quantityLimit: "QUANTITY_LIMIT_REACHED",

  cartLimit: "CART_LIMIT_REACHED",

  lineNotFound: "CART_LINE_NOT_FOUND",

  notReady: "CART_NOT_READY",

  invalidQuotes: "INVALID_CART_QUOTES",

  quoteUnavailable: "CART_QUOTE_UNAVAILABLE",
});

export const CART_STORAGE_STATUS = Object.freeze({
  pending: "pending",

  ready: "ready",

  invalid: "invalid",

  unavailable: "unavailable",
});