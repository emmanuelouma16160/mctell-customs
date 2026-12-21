// ==================================================
// MCTELL CUSTOMS
// EXACT SHOPPING CART TOTALS
// ==================================================

import {
  parseMoneyToCents,
} from "../storefront/pricing.js";

import {
  normalizeCartLines,
} from "./cart-engine.js";

import {
  CART_ERROR_CODES,
} from "./constants.js";


// ==================================================
// CONVERT CENTS TO DECIMAL STRING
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
// VALIDATE POSITIVE MONEY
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

  return (
    typeof cents === "bigint" &&

    cents > 0n
  )
    ? cents

    : null;
}


// ==================================================
// STANDARD ERROR RESPONSE
// ==================================================

function fail(code) {
  return {
    ok: false,

    code,
  };
}


// ==================================================
// CALCULATE COMPLETE CART TOTALS
// ==================================================

export function calculateCartTotals(
  cartLines,

  quotes
) {
  const lines =
    normalizeCartLines(cartLines);

  if (lines === null) {
    return fail(
      CART_ERROR_CODES.invalidCart
    );
  }

  if (
    !Array.isArray(quotes) ||

    quotes.length !== lines.length
  ) {
    return fail(
      CART_ERROR_CODES.invalidQuotes
    );
  }


  // Index successful quotations by variant.

  const quotesByVariant =
    new Map();

  for (const quote of quotes) {
    if (
      !quote ||

      quote.ok !== true
    ) {
      return fail(
        CART_ERROR_CODES.quoteUnavailable
      );
    }

    if (
      typeof quote.variantId !== "string" ||

      quotesByVariant.has(
        quote.variantId
      )
    ) {
      return fail(
        CART_ERROR_CODES.invalidQuotes
      );
    }

    quotesByVariant.set(
      quote.variantId,

      quote
    );
  }


  // Accumulate exact monetary amounts.

  let retailSubtotal = 0n;

  let subtotal = 0n;

  let totalQuantity = 0;

  for (const line of lines) {
    const quote =
      quotesByVariant.get(
        line.variantId
      );


    // Reject missing or stale quotations.

    if (
      !quote ||

      quote.productSlug !== line.slug ||

      quote.quantity !== line.quantity ||

      quote.currency !== "KES"
    ) {
      return fail(
        CART_ERROR_CODES.invalidQuotes
      );
    }


    // Validate the quoted unit prices.

    const retailUnitPrice =
      parsePositiveMoney(
        quote.retailUnitPrice
      );

    const unitPrice =
      parsePositiveMoney(
        quote.unitPrice
      );

    if (
      retailUnitPrice === null ||

      unitPrice === null ||

      unitPrice > retailUnitPrice
    ) {
      return fail(
        CART_ERROR_CODES.invalidQuotes
      );
    }


    // Recalculate individual line amounts.

    const quantity =
      BigInt(line.quantity);

    const lineRetailSubtotal =
      retailUnitPrice * quantity;

    const lineSubtotal =
      unitPrice * quantity;

    const lineSavings =
      lineRetailSubtotal - lineSubtotal;


    // Reject internally inconsistent quotations.

    if (
      quote.retailSubtotal !==
        centsToDecimal(
          lineRetailSubtotal
        ) ||

      quote.subtotal !==
        centsToDecimal(
          lineSubtotal
        ) ||

      quote.savings !==
        centsToDecimal(
          lineSavings
        )
    ) {
      return fail(
        CART_ERROR_CODES.invalidQuotes
      );
    }

    retailSubtotal +=
      lineRetailSubtotal;

    subtotal +=
      lineSubtotal;

    totalQuantity +=
      line.quantity;
  }


  // Calculate total customer savings.

  const savings =
    retailSubtotal - subtotal;


  // Return JSON-compatible totals.

  return {
    ok: true,

    currency: "KES",

    itemCount:
      totalQuantity,

    lineCount:
      lines.length,

    retailSubtotal:
      centsToDecimal(
        retailSubtotal
      ),

    subtotal:
      centsToDecimal(
        subtotal
      ),

    savings:
      centsToDecimal(
        savings
      ),

    hasSavings:
      savings > 0n,
  };
}