// ==================================================
// MCTELL CUSTOMS
// SHOPPING CART BUSINESS LOGIC
// ==================================================

import {
  PURCHASE_LIMITS,

  isValidPurchaseQuantity,
} from "../purchasing/constants.js";

import {
  CART_ERROR_CODES,
} from "./constants.js";


// ==================================================
// NORMALIZE VARIANT IDENTIFIER
// ==================================================

export function normalizeCartVariantId(value) {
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

function normalizeCartSlug(value) {
  if (
    typeof value !== "string" ||

    value.length === 0 ||

    value.length > 250 ||

    !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(value)
  ) {
    return null;
  }

  return value;
}


// ==================================================
// STANDARD CART RESPONSES
// ==================================================

function fail(code) {
  return {
    ok: false,

    code,
  };
}

function succeed(lines) {
  return {
    ok: true,

    lines,
  };
}


// ==================================================
// NORMALIZE SINGLE CART LINE
// ==================================================

export function normalizeCartLine(input) {
  if (
    !input ||

    typeof input !== "object" ||

    Array.isArray(input)
  ) {
    return null;
  }

  const variantId =
    normalizeCartVariantId(
      input.variantId
    );

  const slug =
    normalizeCartSlug(
      input.slug
    );

  const quantity =
    input.quantity;

  if (
    !variantId ||

    !slug ||

    !isValidPurchaseQuantity(quantity)
  ) {
    return null;
  }

  // Only approved fields are retained.

  return {
    variantId,

    slug,

    quantity,
  };
}


// ==================================================
// VALIDATE COMPLETE SHOPPING CART
// ==================================================

export function normalizeCartLines(input) {
  if (
    !Array.isArray(input) ||

    input.length >
      PURCHASE_LIMITS.maximumCartLines
  ) {
    return null;
  }

  const lines = [];

  const variantIds = new Set();

  for (const inputLine of input) {
    const line =
      normalizeCartLine(inputLine);

    if (
      !line ||

      variantIds.has(line.variantId)
    ) {
      return null;
    }

    variantIds.add(
      line.variantId
    );

    lines.push(line);
  }

  return lines;
}


// ==================================================
// ADD PRODUCT TO CART
// ==================================================

export function addCartLine(
  currentLines,

  input
) {
  const lines =
    normalizeCartLines(currentLines);

  if (lines === null) {
    return fail(
      CART_ERROR_CODES.invalidCart
    );
  }

  const line =
    normalizeCartLine(input);

  if (!line) {
    return fail(
      CART_ERROR_CODES.invalidLine
    );
  }

  const existing =
    lines.find(
      (entry) =>
        entry.variantId ===
          line.variantId
    );

  // Combine duplicate variants.

  if (existing) {
    const newQuantity =
      existing.quantity +
      line.quantity;

    if (
      !isValidPurchaseQuantity(
        newQuantity
      )
    ) {
      return fail(
        CART_ERROR_CODES.quantityLimit
      );
    }

    return succeed(
      lines.map((entry) =>
        entry.variantId ===
          line.variantId

          ? {
              ...entry,

              slug: line.slug,

              quantity: newQuantity,
            }

          : entry
      )
    );
  }

  // Restrict distinct cart lines.

  if (
    lines.length >=
      PURCHASE_LIMITS.maximumCartLines
  ) {
    return fail(
      CART_ERROR_CODES.cartLimit
    );
  }

  return succeed([
    ...lines,

    line,
  ]);
}


// ==================================================
// UPDATE PRODUCT QUANTITY
// ==================================================

export function updateCartLineQuantity(
  currentLines,

  variantId,

  quantity
) {
  const lines =
    normalizeCartLines(currentLines);

  if (lines === null) {
    return fail(
      CART_ERROR_CODES.invalidCart
    );
  }

  const safeVariantId =
    normalizeCartVariantId(variantId);

  if (!safeVariantId) {
    return fail(
      CART_ERROR_CODES.invalidLine
    );
  }

  if (
    !isValidPurchaseQuantity(quantity)
  ) {
    return fail(
      CART_ERROR_CODES.invalidQuantity
    );
  }

  const existing =
    lines.find(
      (line) =>
        line.variantId ===
          safeVariantId
    );

  if (!existing) {
    return fail(
      CART_ERROR_CODES.lineNotFound
    );
  }

  return succeed(
    lines.map((line) =>
      line.variantId ===
        safeVariantId

        ? {
            ...line,

            quantity,
          }

        : line
    )
  );
}


// ==================================================
// REMOVE PRODUCT FROM CART
// ==================================================

export function removeCartLine(
  currentLines,

  variantId
) {
  const lines =
    normalizeCartLines(currentLines);

  if (lines === null) {
    return fail(
      CART_ERROR_CODES.invalidCart
    );
  }

  const safeVariantId =
    normalizeCartVariantId(variantId);

  if (!safeVariantId) {
    return fail(
      CART_ERROR_CODES.invalidLine
    );
  }

  if (
    !lines.some(
      (line) =>
        line.variantId === safeVariantId
    )
  ) {
    return fail(
      CART_ERROR_CODES.lineNotFound
    );
  }

  return succeed(
    lines.filter(
      (line) =>
        line.variantId !== safeVariantId
    )
  );
}


// ==================================================
// GET TOTAL CART QUANTITY
// ==================================================

export function getCartItemCount(lines) {
  const safeLines =
    normalizeCartLines(lines);

  if (safeLines === null) {
    return 0;
  }

  return safeLines.reduce(
    (total, line) =>
      total + line.quantity,

    0
  );
}


// ==================================================
// GET DISTINCT CART LINE COUNT
// ==================================================

export function getCartLineCount(lines) {
  const safeLines =
    normalizeCartLines(lines);

  return safeLines?.length ?? 0;
}


// ==================================================
// GET QUANTITY OF A SPECIFIC VARIANT
// ==================================================

export function getCartVariantQuantity(
  lines,

  variantId
) {
  const safeLines =
    normalizeCartLines(lines);

  const safeVariantId =
    normalizeCartVariantId(variantId);

  if (
    !safeLines ||

    !safeVariantId
  ) {
    return 0;
  }

  const line =
    safeLines.find(
      (entry) =>
        entry.variantId === safeVariantId
    );

  return line?.quantity ?? 0;
}