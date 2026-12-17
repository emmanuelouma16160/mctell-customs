
import "server-only";

import {
  createPublicCatalogueClient,
} from "@/lib/supabase/public-catalogue";

import {
  CATALOGUE_VIEWS,
  CATALOGUE_LIMITS,
  PRODUCT_LIST_FIELDS,
  PRODUCT_DETAIL_FIELDS,
  PRODUCT_VARIANT_FIELDS,
  PRODUCT_IMAGE_FIELDS,
  CATEGORY_FIELDS,
  BRAND_FIELDS,
  BULK_PRICE_FIELDS,
} from "./constants.js";

import {
  normalizeCatalogueFilters,
  normalizePositiveInteger,
  normalizeSlug,
  normalizeUuid,
  getCatalogueRange,
} from "./validation.js";

import {
  assertCatalogueResult,
  requireCatalogueArray,
  requireCatalogueCount,
  CatalogueQueryError,
} from "./errors.js";


// ==================================================
// INTERNAL SORTING HELPER
// ==================================================

function applyProductSorting(query, sort) {
  switch (sort) {
    case "name-asc":
      query = query.order("name", {
        ascending: true,
      });
      break;

    case "name-desc":
      query = query.order("name", {
        ascending: false,
      });
      break;

    case "price-asc":
      query = query.order(
        "minimum_effective_price",
        { ascending: true }
      );
      break;

    case "price-desc":
      query = query.order(
        "minimum_effective_price",
        { ascending: false }
      );
      break;

    case "newest":
    default:
      query = query.order("created_at", {
        ascending: false,
      });
      break;
  }

  return query.order("product_id", {
    ascending: true,
  });
}


// ==================================================
// INTERNAL FILTERING HELPER
// ==================================================

function applyProductFilters(query, filters) {
  if (filters.search) {
    const pattern = `%${filters.search}%`;

    query = query.or(
      [
        `name.ilike.${pattern}`,
        `short_description.ilike.${pattern}`,
        `category_name.ilike.${pattern}`,
        `brand_name.ilike.${pattern}`,
      ].join(",")
    );
  }

  if (filters.categorySlug) {
    query = query.eq(
      "category_slug",
      filters.categorySlug
    );
  }

  if (filters.brandSlug) {
    query = query.eq(
      "brand_slug",
      filters.brandSlug
    );
  }

  if (filters.availability) {
    query = query.eq(
      "availability_status",
      filters.availability
    );
  }

  if (filters.featuredOnly) {
    query = query.eq(
      "is_featured",
      true
    );
  }

  if (filters.offersOnly) {
    query = query.eq(
      "is_on_offer",
      true
    );
  }

  if (filters.inStockOnly) {
    query = query.eq(
      "is_in_stock",
      true
    );
  }

  if (filters.minimumPrice !== null) {
    query = query.gte(
      "minimum_effective_price",
      filters.minimumPrice
    );
  }

  if (filters.maximumPrice !== null) {
    query = query.lte(
      "minimum_effective_price",
      filters.maximumPrice
    );
  }

  return query;
}


// ==================================================
// COMPLETE COLLECTION VERIFICATION
// ==================================================

function readCompleteCollection(
  response,
  operation
) {
  const rows = requireCatalogueArray(
    response,
    operation
  );

  const count = requireCatalogueCount(
    response,
    operation
  );

  if (rows.length !== count) {
    console.error(
      "[Catalogue] Incomplete collection",
      {
        operation,
        received: rows.length,
        expected: count,
      }
    );

    throw new CatalogueQueryError(
      operation
    );
  }

  return rows;
}


// ==================================================
// PAGINATION RESPONSE HELPER
// ==================================================

function createProductListing(
  products,
  totalCount,
  filters
) {
  const totalPages = Math.ceil(
    totalCount / filters.pageSize
  );

  return {
    products,

    totalCount,

    totalPages,

    page: filters.page,

    pageSize: filters.pageSize,

    hasPreviousPage:
      filters.page > 1 &&
      totalCount > 0,

    hasNextPage:
      filters.page < totalPages &&
      filters.page < CATALOGUE_LIMITS.maximumPage,

    isOutOfRange:
      totalPages > 0 &&
      filters.page > totalPages,

    filters,
  };
}


// ==================================================
// 1. PUBLIC PRODUCT LISTING
// ==================================================

export async function getCatalogueProducts(
  input = {}
) {
  const filters =
    normalizeCatalogueFilters(input);

  const { from, to } =
    getCatalogueRange(
      filters.page,
      filters.pageSize
    );

  const supabase =
    createPublicCatalogueClient();

  let query = supabase
    .from(CATALOGUE_VIEWS.products)
    .select(PRODUCT_LIST_FIELDS, {
      count: "exact",
    });

  query = applyProductFilters(
    query,
    filters
  );

  query = applyProductSorting(
    query,
    filters.sort
  );

  const response = await query.range(
    from,
    to
  );

  // Recover from an out-of-range request only
  // when an independent count confirms it.

  if (response.error?.code === "PGRST103") {
    let countQuery = supabase
      .from(CATALOGUE_VIEWS.products)
      .select("product_id", {
        count: "exact",
        head: true,
      });

    countQuery = applyProductFilters(
      countQuery,
      filters
    );

    const countResponse = await countQuery;

    const totalCount = requireCatalogueCount(
      countResponse,
      "getCatalogueProducts.rangeCount"
    );

    if (from >= totalCount) {
      return createProductListing(
        [],
        totalCount,
        filters
      );
    }
  }

  const products = requireCatalogueArray(
    response,
    "getCatalogueProducts"
  );

  const totalCount = requireCatalogueCount(
    response,
    "getCatalogueProducts"
  );

  return createProductListing(
    products,
    totalCount,
    filters
  );
}


// ==================================================
// 2. FEATURED PRODUCTS
// ==================================================

export async function getFeaturedProducts(
  limit = CATALOGUE_LIMITS.defaultFeaturedLimit
) {
  const pageSize = normalizePositiveInteger(
    limit,
    CATALOGUE_LIMITS.defaultFeaturedLimit,
    CATALOGUE_LIMITS.maximumPageSize
  );

  const result = await getCatalogueProducts({
    featured: true,
    sort: "newest",
    page: 1,
    pageSize,
  });

  return result.products;
}


// ==================================================
// 3. SPECIAL OFFER PRODUCTS
// ==================================================

export async function getOfferProducts(
  limit = CATALOGUE_LIMITS.defaultOffersLimit
) {
  const pageSize = normalizePositiveInteger(
    limit,
    CATALOGUE_LIMITS.defaultOffersLimit,
    CATALOGUE_LIMITS.maximumPageSize
  );

  const result = await getCatalogueProducts({
    offers: true,
    sort: "newest",
    page: 1,
    pageSize,
  });

  return result.products;
}


// ==================================================
// 4. LATEST PRODUCTS
// ==================================================

export async function getLatestProducts(
  limit = 12
) {
  const pageSize = normalizePositiveInteger(
    limit,
    12,
    CATALOGUE_LIMITS.maximumPageSize
  );

  const result = await getCatalogueProducts({
    sort: "newest",
    page: 1,
    pageSize,
  });

  return result.products;
}


// ==================================================
// 5. PUBLIC CATEGORIES
// ==================================================

export async function getCatalogueCategories() {
  const supabase =
    createPublicCatalogueClient();

  const response = await supabase
    .from(CATALOGUE_VIEWS.categories)
    .select(CATEGORY_FIELDS, {
      count: "exact",
    })
    .order("sort_order", {
      ascending: true,
    })
    .order("name", {
      ascending: true,
    })
    .order("id", {
      ascending: true,
    })
    .range(
      0,
      CATALOGUE_LIMITS.maximumClassificationRecords - 1
    );

  return readCompleteCollection(
    response,
    "getCatalogueCategories"
  );
}


// ==================================================
// 6. PUBLIC BRANDS
// ==================================================

export async function getCatalogueBrands() {
  const supabase =
    createPublicCatalogueClient();

  const response = await supabase
    .from(CATALOGUE_VIEWS.brands)
    .select(BRAND_FIELDS, {
      count: "exact",
    })
    .order("name", {
      ascending: true,
    })
    .order("id", {
      ascending: true,
    })
    .range(
      0,
      CATALOGUE_LIMITS.maximumClassificationRecords - 1
    );

  return readCompleteCollection(
    response,
    "getCatalogueBrands"
  );
}


// ==================================================
// 7. CATEGORY BY SLUG
// ==================================================

export async function getCategoryBySlug(slug) {
  const safeSlug = normalizeSlug(slug);

  if (!safeSlug) {
    return null;
  }

  const supabase =
    createPublicCatalogueClient();

  const response = await supabase
    .from(CATALOGUE_VIEWS.categories)
    .select(CATEGORY_FIELDS)
    .eq("slug", safeSlug)
    .maybeSingle();

  return assertCatalogueResult(
    response,
    "getCategoryBySlug"
  ).data ?? null;
}


// ==================================================
// 8. BRAND BY SLUG
// ==================================================

export async function getBrandBySlug(slug) {
  const safeSlug = normalizeSlug(slug);

  if (!safeSlug) {
    return null;
  }

  const supabase =
    createPublicCatalogueClient();

  const response = await supabase
    .from(CATALOGUE_VIEWS.brands)
    .select(BRAND_FIELDS)
    .eq("slug", safeSlug)
    .maybeSingle();

  return assertCatalogueResult(
    response,
    "getBrandBySlug"
  ).data ?? null;
}


// ==================================================
// 9. PRODUCT BY SLUG
// ==================================================

export async function getProductBySlug(slug) {
  const safeSlug = normalizeSlug(slug);

  if (!safeSlug) {
    return null;
  }

  const supabase =
    createPublicCatalogueClient();

  const response = await supabase
    .from(CATALOGUE_VIEWS.products)
    .select(PRODUCT_DETAIL_FIELDS)
    .eq("slug", safeSlug)
    .maybeSingle();

  return assertCatalogueResult(
    response,
    "getProductBySlug"
  ).data ?? null;
}


// ==================================================
// 10. PRODUCT VARIANTS
// ==================================================

export async function getProductVariants(
  productId
) {
  const safeProductId =
    normalizeUuid(productId);

  if (!safeProductId) {
    return [];
  }

  const supabase =
    createPublicCatalogueClient();

  const response = await supabase
    .from(CATALOGUE_VIEWS.variants)
    .select(PRODUCT_VARIANT_FIELDS, {
      count: "exact",
    })
    .eq("product_id", safeProductId)
    .order("sort_order", {
      ascending: true,
    })
    .order("variant_id", {
      ascending: true,
    })
    .range(
      0,
      CATALOGUE_LIMITS.maximumDetailRecords - 1
    );

  return readCompleteCollection(
    response,
    "getProductVariants"
  );
}


// ==================================================
// 11. PRODUCT PHOTOGRAPHS
// ==================================================

export async function getProductImages(
  productId
) {
  const safeProductId =
    normalizeUuid(productId);

  if (!safeProductId) {
    return [];
  }

  const supabase =
    createPublicCatalogueClient();

  const response = await supabase
    .from(CATALOGUE_VIEWS.images)
    .select(PRODUCT_IMAGE_FIELDS, {
      count: "exact",
    })
    .eq("product_id", safeProductId)
    .order("sort_order", {
      ascending: true,
    })
    .order("image_id", {
      ascending: true,
    })
    .range(0, 4);

  return readCompleteCollection(
    response,
    "getProductImages"
  );
}


// ==================================================
// 12. VARIANT WHOLESALE PRICES
// ==================================================

export async function getVariantBulkPrices(
  variantId
) {
  const safeVariantId =
    normalizeUuid(variantId);

  if (!safeVariantId) {
    return [];
  }

  const supabase =
    createPublicCatalogueClient();

  const response = await supabase
    .from(CATALOGUE_VIEWS.bulkPriceTiers)
    .select(BULK_PRICE_FIELDS, {
      count: "exact",
    })
    .eq("variant_id", safeVariantId)
    .order("minimum_quantity", {
      ascending: true,
    })
    .order("tier_id", {
      ascending: true,
    })
    .range(
      0,
      CATALOGUE_LIMITS.maximumDetailRecords - 1
    );

  return readCompleteCollection(
    response,
    "getVariantBulkPrices"
  );
}


// ==================================================
// 13. COMPLETE PRODUCT DETAILS
// ==================================================

export async function getProductDetails(slug) {
  const product =
    await getProductBySlug(slug);

  if (!product) {
    return null;
  }

  const [variants, images] =
    await Promise.all([
      getProductVariants(
        product.product_id
      ),

      getProductImages(
        product.product_id
      ),
    ]);

  if (variants.length === 0) {
    return null;
  }

  const supabase =
    createPublicCatalogueClient();

  const bulkPricesByVariant = new Map();

  const variantIds = variants.map(
    (variant) => variant.variant_id
  );

  const batchSize = 50;

  for (
    let index = 0;
    index < variantIds.length;
    index += batchSize
  ) {
    const batch = variantIds.slice(
      index,
      index + batchSize
    );

    const response = await supabase
      .from(CATALOGUE_VIEWS.bulkPriceTiers)
      .select(BULK_PRICE_FIELDS, {
        count: "exact",
      })
      .in("variant_id", batch)
      .order("minimum_quantity", {
        ascending: true,
      })
      .order("tier_id", {
        ascending: true,
      })
      .range(
        0,
        CATALOGUE_LIMITS.maximumDetailRecords - 1
      );

    const tiers = readCompleteCollection(
      response,
      "getProductDetails.bulkPrices"
    );

    for (const tier of tiers) {
      const existing =
        bulkPricesByVariant.get(
          tier.variant_id
        ) ?? [];

      existing.push(tier);

      bulkPricesByVariant.set(
        tier.variant_id,
        existing
      );
    }
  }

  return {
    product,

    images,

    variants: variants.map((variant) => ({
      ...variant,

      bulkPrices:
        bulkPricesByVariant.get(
          variant.variant_id
        ) ?? [],
    })),
  };
}


// ==================================================
// 14. HOMEPAGE CATALOGUE COLLECTIONS
// ==================================================

export async function getHomepageCatalogue() {
  const [
    categories,
    brands,
    featuredProducts,
    offerProducts,
    latestProducts,
  ] = await Promise.all([
    getCatalogueCategories(),

    getCatalogueBrands(),

    getFeaturedProducts(),

    getOfferProducts(),

    getLatestProducts(),
  ]);

  return {
    categories,

    brands,

    featuredProducts,

    offerProducts,

    latestProducts,
  };
}
