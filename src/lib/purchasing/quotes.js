import "server-only";

import {
  getProductBySlug,
  getProductVariants,
  getVariantBulkPrices,
} from "@/lib/catalogue/queries";

import {
  getProductCoverImage,
} from "@/lib/storefront/images";

import {
  quoteVariantPurchase,
} from "./pricing.js";

import {
  PURCHASE_ERROR_CODES,
  isValidPurchaseQuantity,
} from "./constants.js";


function isValidVariantId(value) {
  return (
    typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      .test(value)
  );
}


export async function getPurchaseQuote(input) {
  if (
    !input ||
    typeof input !== "object" ||
    Array.isArray(input)
  ) {
    return {
      ok: false,
      code: PURCHASE_ERROR_CODES.invalidVariant,
    };
  }

  const {
    slug,
    variantId,
    quantity,
  } = input;

  if (!isValidPurchaseQuantity(quantity)) {
    return {
      ok: false,
      code: PURCHASE_ERROR_CODES.invalidQuantity,
    };
  }

  if (
    typeof slug !== "string" ||
    slug.length === 0 ||
    slug.length > 250 ||
    !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) ||
    !isValidVariantId(variantId)
  ) {
    return {
      ok: false,
      code: PURCHASE_ERROR_CODES.invalidVariant,
    };
  }

  const product =
    await getProductBySlug(slug);

  if (!product) {
    return {
      ok: false,
      code: PURCHASE_ERROR_CODES.notFound,
    };
  }

  const variants =
    await getProductVariants(
      product.product_id
    );

  const variant =
    variants.find(
      (entry) =>
        entry.variant_id ===
          variantId.toLowerCase()
    );

  if (!variant) {
    return {
      ok: false,
      code: PURCHASE_ERROR_CODES.notFound,
    };
  }

  const bulkPrices =
    await getVariantBulkPrices(
      variant.variant_id
    );

  const quote =
    quoteVariantPurchase(
      variant,
      quantity,
      bulkPrices
    );

  if (!quote.ok) {
    return quote;
  }

  const cover =
    getProductCoverImage(
      product,
      {
        size: "thumbnail",
      }
    );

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

    image:
      cover.hasImage

        ? {
            src: cover.src,
            alt: cover.alt,
            width: cover.width,
            height: cover.height,
          }

        : null,

    stockQuantityVerified:
      false,
  };
}