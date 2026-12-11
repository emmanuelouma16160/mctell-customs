
import {
  getProductPricePresentation,
} from "./pricing.js";

import {
  getProductCoverImage,
} from "./images.js";

import {
  getProductWhatsAppLink,
} from "./contact-links.js";

const availabilityMap =
  Object.freeze({
    in_stock: Object.freeze({
      label: "In stock",

      tone: "success",

      purchasable: true,
    }),

    low_stock: Object.freeze({
      label: "Low stock",

      tone: "warning",

      purchasable: true,
    }),

    out_of_stock: Object.freeze({
      label: "Out of stock",

      tone: "danger",

      purchasable: false,
    }),

    unavailable: Object.freeze({
      label: "Currently unavailable",

      tone: "neutral",

      purchasable: false,
    }),
  });

export function getAvailabilityPresentation(
  status
) {
  if (
    typeof status === "string" &&
    Object.hasOwn(
      availabilityMap,
      status
    )
  ) {
    return {
      ...availabilityMap[status],
    };
  }

  return {
    ...availabilityMap.unavailable,
  };
}

export function getProductCardData(
  product,
  options = {}
) {
  if (
    !product ||
    typeof product !== "object"
  ) {
    return null;
  }

  const slug =
    typeof product.slug === "string"
      ? product.slug
      : "";

  if (
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(
      slug
    )
  ) {
    return null;
  }

  const name =
    typeof product.name === "string"

      ? product.name.trim()

      : "";

  if (!name) {
    return null;
  }

  const pricing =
    getProductPricePresentation(
      product
    );

  const availability =
    getAvailabilityPresentation(
      product.availability_status
    );

  const badges = [];

  if (
    product.is_featured === true
  ) {
    badges.push("Featured");
  }

  if (
    product.has_discount === true
  ) {
    badges.push("Sale");
  }

  return {
    id: product.product_id,

    name,

    slug,

    href:
      `/products/${
        encodeURIComponent(slug)
      }`,

    brand:
      product.brand_name ?? null,

    category:
      product.category_name ?? null,

    shortDescription:
      product.short_description ?? "",

    pricing,

    availability,

    image:
      getProductCoverImage(
        product,
        options
      ),

    badges,

    enquiryHref:
      getProductWhatsAppLink({
        productName: name,
      }),

    canPurchase:
      pricing.available &&
      availability.purchasable,
  };
}
