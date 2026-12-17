
import { z } from "zod";

import {
  CATALOGUE_LIMITS,
  CATALOGUE_SORT_OPTIONS,
  AVAILABILITY_STATUSES,
} from "./constants.js";


// ==================================================
// VALIDATION SCHEMAS
// ==================================================

const uuidSchema = z.uuid();

const slugSchema = z
  .string()
  .min(1)
  .max(CATALOGUE_LIMITS.maximumSlugLength)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

const sortSchema = z.enum(
  CATALOGUE_SORT_OPTIONS
);

const availabilitySchema = z.enum(
  AVAILABILITY_STATUSES
);

const priceSchema = z
  .string()
  .regex(/^\d{1,10}(?:\.\d{1,2})?$/)
  .refine(
    (value) =>
      Number(value) >= 0 &&
      Number(value) <= 9999999999.99
  );


// ==================================================
// INTERNAL INPUT HELPERS
// ==================================================

function firstValue(value) {
  if (Array.isArray(value)) {
    return value[0];
  }

  return value;
}


function readString(value) {
  const candidate = firstValue(value);

  if (typeof candidate === "string") {
    return candidate.trim();
  }

  if (
    typeof candidate === "number" &&
    Number.isFinite(candidate)
  ) {
    return String(candidate);
  }

  return "";
}


// ==================================================
// PAGINATION VALIDATION
// ==================================================

export function normalizePositiveInteger(
  value,
  fallback,
  maximum
) {
  const candidate = readString(value);

  if (!/^\d+$/.test(candidate)) {
    return fallback;
  }

  const parsed = Number(candidate);

  if (
    !Number.isSafeInteger(parsed) ||
    parsed < 1
  ) {
    return fallback;
  }

  return Math.min(parsed, maximum);
}


// ==================================================
// SEARCH VALIDATION
// ==================================================

export function normalizeSearch(value) {
  const candidate = readString(value);

  return candidate
    .normalize("NFKC")
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(
      0,
      CATALOGUE_LIMITS.maximumSearchLength
    )
    .trim();
}


// ==================================================
// SLUG VALIDATION
// ==================================================

export function normalizeSlug(value) {
  const candidate = readString(value);

  if (!candidate) {
    return null;
  }

  const result =
    slugSchema.safeParse(candidate);

  return result.success
    ? result.data
    : null;
}


// ==================================================
// UUID VALIDATION
// ==================================================

export function normalizeUuid(value) {
  const candidate = readString(value);

  const result =
    uuidSchema.safeParse(candidate);

  return result.success
    ? result.data
    : null;
}


// ==================================================
// SORTING VALIDATION
// ==================================================

export function normalizeSort(value) {
  const candidate = readString(value);

  const result =
    sortSchema.safeParse(candidate);

  return result.success
    ? result.data
    : "newest";
}


// ==================================================
// AVAILABILITY VALIDATION
// ==================================================

export function normalizeAvailability(value) {
  const candidate = readString(value);

  if (
    !candidate ||
    candidate === "all"
  ) {
    return null;
  }

  const result =
    availabilitySchema.safeParse(candidate);

  return result.success
    ? result.data
    : null;
}


// ==================================================
// PRICE VALIDATION
// ==================================================

export function normalizePrice(value) {
  const candidate = readString(value);

  if (!candidate) {
    return null;
  }

  const result =
    priceSchema.safeParse(candidate);

  return result.success
    ? result.data
    : null;
}


// ==================================================
// BOOLEAN FILTER VALIDATION
// ==================================================

export function normalizeBoolean(value) {
  const candidate = firstValue(value);

  return (
    candidate === true ||
    candidate === 1 ||
    candidate === "1" ||
    candidate === "true"
  );
}


// ==================================================
// COMPLETE CATALOGUE FILTER VALIDATION
// ==================================================

export function normalizeCatalogueFilters(
  input = {}
) {
  const source =
    input && typeof input === "object"
      ? input
      : {};

  const page = normalizePositiveInteger(
    source.page,
    1,
    CATALOGUE_LIMITS.maximumPage
  );

  const pageSize = normalizePositiveInteger(
    source.pageSize,
    CATALOGUE_LIMITS.defaultPageSize,
    CATALOGUE_LIMITS.maximumPageSize
  );

  let minimumPrice = normalizePrice(
    source.minPrice
  );

  let maximumPrice = normalizePrice(
    source.maxPrice
  );

  if (
    minimumPrice !== null &&
    maximumPrice !== null &&
    Number(minimumPrice) >
      Number(maximumPrice)
  ) {
    [minimumPrice, maximumPrice] = [
      maximumPrice,
      minimumPrice,
    ];
  }

  return {
    search: normalizeSearch(
      source.q ?? source.search
    ),

    categorySlug: normalizeSlug(
      source.category
    ),

    brandSlug: normalizeSlug(
      source.brand
    ),

    sort: normalizeSort(
      source.sort
    ),

    availability: normalizeAvailability(
      source.availability
    ),

    featuredOnly: normalizeBoolean(
      source.featured
    ),

    offersOnly: normalizeBoolean(
      source.offers
    ),

    inStockOnly: normalizeBoolean(
      source.inStock
    ),

    minimumPrice,

    maximumPrice,

    page,

    pageSize,
  };
}


// ==================================================
// DATABASE PAGINATION RANGE
// ==================================================

export function getCatalogueRange(
  page,
  pageSize
) {
  const safePage = normalizePositiveInteger(
    page,
    1,
    CATALOGUE_LIMITS.maximumPage
  );

  const safePageSize = normalizePositiveInteger(
    pageSize,
    CATALOGUE_LIMITS.defaultPageSize,
    CATALOGUE_LIMITS.maximumPageSize
  );

  const from =
    (safePage - 1) * safePageSize;

  const to =
    from + safePageSize - 1;

  return {
    from,
    to,
  };
}
