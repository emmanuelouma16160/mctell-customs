import {
  normalizeWishlistEntries,
} from "@/lib/wishlist/wishlist-engine";

import {
  getProductBySlug,
} from "@/lib/catalogue/queries";

const MAXIMUM_REQUEST_BYTES =
  32768;

const BATCH_SIZE = 4;


// ==================================================
// STANDARD JSON RESPONSE
// ==================================================

function jsonResponse(
  body,

  status = 200
) {
  return Response.json(body, {
    status,

    headers: {
      "Cache-Control":
        "no-store, max-age=0",

      "X-Content-Type-Options":
        "nosniff",
    },
  });
}


// ==================================================
// BOUNDED JSON REQUEST READER
// ==================================================

async function readBody(request) {
  const contentType =
    request.headers
      .get("content-type")
      ?.split(";")[0]
      .trim()
      .toLowerCase();

  if (
    contentType !== "application/json"
  ) {
    return {
      ok: false,

      status: 415,
    };
  }

  const declaredLength =
    request.headers.get(
      "content-length"
    );

  if (declaredLength !== null) {
    if (
      !/^\d+$/.test(declaredLength)
    ) {
      return {
        ok: false,

        status: 400,
      };
    }

    if (
      Number(declaredLength) >
        MAXIMUM_REQUEST_BYTES
    ) {
      return {
        ok: false,

        status: 413,
      };
    }
  }

  if (!request.body) {
    return {
      ok: false,

      status: 400,
    };
  }

  const reader =
    request.body.getReader();

  const decoder =
    new TextDecoder("utf-8", {
      fatal: true,
    });

  let bytes = 0;

  let text = "";

  try {
    while (true) {
      const {
        done,

        value,
      } = await reader.read();

      if (done) {
        break;
      }

      bytes += value.byteLength;

      if (
        bytes >
          MAXIMUM_REQUEST_BYTES
      ) {
        await reader.cancel();

        return {
          ok: false,

          status: 413,
        };
      }

      text += decoder.decode(
        value,

        {
          stream: true,
        }
      );
    }

    text += decoder.decode();

    return {
      ok: true,

      data:
        JSON.parse(text),
    };

  } catch {
    return {
      ok: false,

      status: 400,
    };

  } finally {
    reader.releaseLock();
  }
}


// ==================================================
// APPROVED PUBLIC CARD FIELDS
// ==================================================

function createPublicProduct(product) {
  return {
    product_id:
      product.product_id,

    name:
      product.name,

    slug:
      product.slug,

    short_description:
      product.short_description,

    brand_name:
      product.brand_name,

    category_name:
      product.category_name,

    brand_slug:
      product.brand_slug,

    category_slug:
      product.category_slug,

    is_featured:
      product.is_featured,

    is_on_offer:
      product.is_on_offer,

    variant_count:
      product.variant_count,

    minimum_retail_price:
      product.minimum_retail_price,

    minimum_effective_price:
      product.minimum_effective_price,

    maximum_effective_price:
      product.maximum_effective_price,

    has_discount:
      product.has_discount,

    availability_status:
      product.availability_status,

    is_in_stock:
      product.is_in_stock,

    cover_image_id:
      product.cover_image_id,

    cover_cloudinary_public_id:
      product.cover_cloudinary_public_id,

    cover_cloudinary_version:
      product.cover_cloudinary_version,

    cover_width:
      product.cover_width,

    cover_height:
      product.cover_height,

    cover_alt_text:
      product.cover_alt_text,
  };
}


// ==================================================
// RESOLVE INDIVIDUAL SAVED PRODUCT
// ==================================================

async function resolveProduct(entry) {
  const product =
    await getProductBySlug(
      entry.slug
    );

  if (
    !product ||

    product.product_id !==
      entry.productId
  ) {
    return {
      entry,

      available: false,

      product: null,
    };
  }

  return {
    entry,

    available: true,

    product:
      createPublicProduct(product),
  };
}


// ==================================================
// RESOLVE COMPLETE WISHLIST
// ==================================================

export async function POST(request) {
  const body =
    await readBody(request);

  if (!body.ok) {
    return jsonResponse(
      {
        ok: false,

        code:
          "INVALID_WISHLIST_REQUEST",
      },

      body.status
    );
  }

  const entries =
    normalizeWishlistEntries(
      body.data?.entries
    );

  if (entries === null) {
    return jsonResponse(
      {
        ok: false,

        code:
          "INVALID_WISHLIST",
      },

      400
    );
  }

  try {
    const items = [];

    for (
      let index = 0;

      index < entries.length;

      index += BATCH_SIZE
    ) {
      if (
        request.signal.aborted
      ) {
        return jsonResponse(
          {
            ok: false,

            code:
              "REQUEST_CANCELLED",
          },

          400
        );
      }

      const batch =
        entries.slice(
          index,

          index + BATCH_SIZE
        );

      const results =
        await Promise.all(
          batch.map(resolveProduct)
        );

      items.push(...results);
    }

    return jsonResponse({
      ok: true,

      items,
    });

  } catch {
    console.error(
      "[Wishlist] Unable to resolve saved products."
    );

    return jsonResponse(
      {
        ok: false,

        code:
          "WISHLIST_UNAVAILABLE",
      },

      503
    );
  }
}