import "server-only";

import {
  getProductBySlug,

  getProductVariants,

  getVariantBulkPrices,
} from "@/lib/catalogue/queries";

import {
  quoteVariantPurchase,
} from "./pricing.js";

import {
  PURCHASE_ERROR_CODES,

  isValidPurchaseQuantity,
} from "./constants.js";


// ==================================================
// VALIDATE PURCHASE REQUEST
// ==================================================

function isValidVariantId(value) {
  return (
    typeof value === "string" &&

    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      .test(value)
  );
}


// ==================================================
// RESOLVE SERVER-SIDE PURCHASE QUOTATION
// ==================================================

export async function getPurchaseQuote(input) {
  if (
    !input ||
    typeof input !== "object" ||
    Array.isArray(input)
  ) {
    return {
      ok: false,

      code:
        PURCHASE_ERROR_CODES.invalidVariant,
    };
  }

  const {
    slug,

    variantId,

    quantity,
  } = input;


  // Reject invalid quantities before database access.

  if (!isValidPurchaseQuantity(quantity)) {
    return {
      ok: false,

      code:
        PURCHASE_ERROR_CODES.invalidQuantity,
    };
  }


  // Validate product and variant identifiers.

  if (
    typeof slug !== "string" ||

    slug.length === 0 ||

    slug.length > 250 ||

    !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) ||

    !isValidVariantId(variantId)
  ) {
    return {
      ok: false,

      code:
        PURCHASE_ERROR_CODES.invalidVariant,
    };
  }


  // Fetch the current published product.

  const product =
    await getProductBySlug(slug);

  if (!product) {
    return {
      ok: false,

      code:
        PURCHASE_ERROR_CODES.notFound,
    };
  }


  // Retrieve approved public product variants.

  const variants =
    await getProductVariants(
      product.product_id
    );


  // Verify that the variant belongs to this product.

  const variant =
    variants.find(
      (entry) =>
        entry.variant_id ===
          variantId.toLowerCase()
    );

  if (!variant) {
    return {
      ok: false,

      code:
        PURCHASE_ERROR_CODES.notFound,
    };
  }


  // Fetch current wholesale pricing from the database.

  const bulkPrices =
    await getVariantBulkPrices(
      variant.variant_id
    );


  // Calculate pricing using server-retrieved information.

  const quote =
    quoteVariantPurchase(
      variant,

      quantity,

      bulkPrices
    );

  if (!quote.ok) {
    return quote;
  }


  // Return approved purchasing information only.

  return {
    ...quote,

    productId:
      product.product_id,

    productName:
      product.name,

    productSlug:
      product.slug,

    variantName:
      variant.variant_name,

    sku:
      variant.sku,

    availabilityStatus:
      variant.availability_status,

    stockQuantityVerified:
      false,
  };
}