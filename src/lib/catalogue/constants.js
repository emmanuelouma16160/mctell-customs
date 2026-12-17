
// ==================================================
// MCTELL CUSTOMS
// PUBLIC CATALOGUE CONSTANTS
// ==================================================

export const CATALOGUE_VIEWS = Object.freeze({
  products: "storefront_products",

  variants: "storefront_variants",

  images: "storefront_product_images",

  categories: "storefront_categories",

  brands: "storefront_brands",

  bulkPriceTiers: "storefront_bulk_price_tiers",

  availability: "storefront_variant_availability",
});


export const CATALOGUE_LIMITS = Object.freeze({
  defaultPageSize: 24,

  maximumPageSize: 60,

  maximumPage: 1000,

  maximumSearchLength: 100,

  maximumSlugLength: 250,

  defaultFeaturedLimit: 8,

  defaultOffersLimit: 8,

  maximumClassificationRecords: 1000,

  maximumDetailRecords: 1000,
});


export const CATALOGUE_SORT_OPTIONS =
  Object.freeze([
    "newest",
    "name-asc",
    "name-desc",
    "price-asc",
    "price-desc",
  ]);


export const AVAILABILITY_STATUSES =
  Object.freeze([
    "in_stock",
    "low_stock",
    "out_of_stock",
    "unavailable",
  ]);


// ==================================================
// PUBLIC PRODUCT LISTING FIELDS
// ==================================================

export const PRODUCT_LIST_FIELDS = [
  "product_id",
  "name",
  "slug",
  "short_description",
  "category_id",
  "category_name",
  "category_slug",
  "brand_id",
  "brand_name",
  "brand_slug",
  "is_featured",
  "is_on_offer",
  "created_at",
  "updated_at",
  "variant_count",
  "minimum_retail_price",
  "minimum_effective_price",
  "maximum_effective_price",
  "has_discount",
  "availability_status",
  "is_in_stock",
  "cover_image_id",
  "cover_cloudinary_public_id",
  "cover_cloudinary_version",
  "cover_width",
  "cover_height",
  "cover_alt_text",
].join(",");


// ==================================================
// PRODUCT DETAILS
// ==================================================

export const PRODUCT_DETAIL_FIELDS = [
  PRODUCT_LIST_FIELDS,
  "description",
  "specifications",
  "warranty_months",
  "seo_title",
  "seo_description",
].join(",");


// ==================================================
// PRODUCT VARIANTS
// ==================================================

export const PRODUCT_VARIANT_FIELDS = [
  "variant_id",
  "product_id",
  "sku",
  "variant_name",
  "options",
  "specifications",
  "retail_price",
  "sale_price",
  "effective_price",
  "has_discount",
  "minimum_bulk_quantity",
  "weight_grams",
  "sort_order",
  "availability_status",
  "is_in_stock",
].join(",");


// ==================================================
// PRODUCT PHOTOGRAPHS
// ==================================================

export const PRODUCT_IMAGE_FIELDS = [
  "image_id",
  "product_id",
  "variant_id",
  "cloudinary_public_id",
  "cloudinary_version",
  "width",
  "height",
  "format",
  "alt_text",
  "sort_order",
].join(",");


// ==================================================
// PRODUCT CLASSIFICATIONS
// ==================================================

export const CATEGORY_FIELDS = [
  "id",
  "name",
  "slug",
  "description",
  "image_path",
  "parent_id",
  "sort_order",
].join(",");


export const BRAND_FIELDS = [
  "id",
  "name",
  "slug",
  "description",
].join(",");


// ==================================================
// WHOLESALE PRICING
// ==================================================

export const BULK_PRICE_FIELDS = [
  "tier_id",
  "variant_id",
  "minimum_quantity",
  "unit_price",
].join(",");
