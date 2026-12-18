// ==================================================
// MCTELL CUSTOMS
// CLOUDINARY IMAGE DELIVERY AND OPTIMIZATION
// ==================================================

const IMAGE_WIDTHS = Object.freeze({
  thumbnail: 240,

  card: 640,

  detail: 1000,

  hero: 1440,
});

const RESPONSIVE_WIDTHS = Object.freeze([
  240,
  320,
  480,
  640,
  960,
  1000,
  1440,
]);

const MAXIMUM_DELIVERY_WIDTH = 1440;


// ==================================================
// VALIDATE CLOUDINARY CLOUD NAME
// ==================================================

function normalizeCloudName(value) {
  if (typeof value !== "string") {
    return null;
  }

  const name = value.trim();

  return /^[a-zA-Z0-9_-]{1,100}$/.test(name)
    ? name
    : null;
}


// ==================================================
// VALIDATE AND ENCODE CLOUDINARY PUBLIC ID
// ==================================================

function encodePublicId(value) {
  if (
    typeof value !== "string" ||
    !value.trim()
  ) {
    return null;
  }

  const publicId = value.trim();

  if (publicId.length > 500) {
    return null;
  }

  const segments = publicId.split("/");

  if (
    segments.some(
      (segment) =>
        !segment ||
        segment === "." ||
        segment === ".." ||
        /[\\?#\u0000-\u001f\u007f]/.test(segment)
    )
  ) {
    return null;
  }

  return segments
    .map(encodeURIComponent)
    .join("/");
}


// ==================================================
// VALIDATE CLOUDINARY IMAGE VERSION
// ==================================================

function normalizeVersion(value) {
  const version = String(value ?? "");

  return /^[1-9]\d{0,19}$/.test(version)
    ? `v${version}`
    : null;
}


// ==================================================
// VALIDATE IMAGE DIMENSIONS
// ==================================================

function positiveDimension(value, fallback = null) {
  if (
    typeof value !== "number" &&
    typeof value !== "string"
  ) {
    return fallback;
  }

  if (
    typeof value === "string" &&
    !value.trim()
  ) {
    return fallback;
  }

  const dimension = Number(value);

  return (
    Number.isSafeInteger(dimension) &&
    dimension > 0 &&
    dimension <= 20000
  )
    ? dimension
    : fallback;
}


// ==================================================
// VALIDATE IMAGE SORT ORDER
// ==================================================

function normalizeSortOrder(value) {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return 1;
  }

  const order = Number(value);

  return (
    Number.isSafeInteger(order) &&
    order >= 0
  )
    ? order
    : 1;
}


// ==================================================
// NORMALIZE ALTERNATIVE TEXT
// ==================================================

function normalizeText(value) {
  return typeof value === "string"
    ? value.trim()
    : "";
}


// ==================================================
// RESOLVE IMAGE WIDTH
// ==================================================

function resolveImageWidth(size, requestedWidth) {
  const profileWidth =
    Object.hasOwn(IMAGE_WIDTHS, size)
      ? IMAGE_WIDTHS[size]
      : IMAGE_WIDTHS.card;

  const customWidth =
    positiveDimension(requestedWidth);

  if (!customWidth) {
    return profileWidth;
  }

  return Math.min(
    customWidth,
    MAXIMUM_DELIVERY_WIDTH
  );
}


// ==================================================
// GENERATE OPTIMIZED CLOUDINARY IMAGE URL
// ==================================================

export function getCloudinaryImageUrl({
  publicId,

  version = null,

  size = "card",

  width = null,

  cloudName =
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
} = {}) {
  const safeCloudName =
    normalizeCloudName(cloudName);

  const safePublicId =
    encodePublicId(publicId);

  if (
    !safeCloudName ||
    !safePublicId
  ) {
    return null;
  }

  const deliveryWidth =
    resolveImageWidth(size, width);

  const safeVersion =
    normalizeVersion(version);

  // Preserve aspect ratio.
  // Avoid unnecessary enlargement.
  // Apply automatic quality and format.

  const transformations = [
    `c_limit,w_${deliveryWidth}`,

    "q_auto:good",

    "f_auto",
  ];

  const segments = [
    "https://res.cloudinary.com",

    safeCloudName,

    "image",

    "upload",

    ...transformations,
  ];

  if (safeVersion) {
    segments.push(safeVersion);
  }

  segments.push(safePublicId);

  return segments.join("/");
}


// ==================================================
// GENERATE RESPONSIVE IMAGE WIDTH CANDIDATES
// ==================================================

function getResponsiveWidths({
  originalWidth,

  size = "card",
}) {
  const validOriginalWidth =
    positiveDimension(originalWidth);

  if (!validOriginalWidth) {
    return [];
  }

  let maximumWidth = 960;

  if (size === "thumbnail") {
    maximumWidth = 240;
  } else if (size === "detail") {
    maximumWidth = 1000;
  } else if (size === "hero") {
    maximumWidth = 1440;
  }

  const limit = Math.min(
    validOriginalWidth,

    maximumWidth,

    MAXIMUM_DELIVERY_WIDTH
  );

  const candidates =
    RESPONSIVE_WIDTHS.filter(
      (width) => width <= limit
    );

  candidates.push(limit);

  return Array.from(
    new Set(candidates)
  ).sort(
    (first, second) => first - second
  );
}


// ==================================================
// GENERATE RESPONSIVE CLOUDINARY SRCSET
// ==================================================

export function getCloudinaryImageSrcSet({
  publicId,

  version = null,

  originalWidth,

  size = "card",

  cloudName =
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
} = {}) {
  const widths =
    getResponsiveWidths({
      originalWidth,

      size,
    });

  if (widths.length === 0) {
    return null;
  }

  const candidates = widths

    .map((width) => {
      const source =
        getCloudinaryImageUrl({
          publicId,

          version,

          size,

          width,

          cloudName,
        });

      if (!source) {
        return null;
      }

      return `${source} ${width}w`;
    })

    .filter(Boolean);

  return candidates.length > 0
    ? candidates.join(", ")
    : null;
}


// ==================================================
// PRODUCT COVER IMAGE
// ==================================================

export function getProductCoverImage(
  product = {},
  options = {}
) {
  const size =
    options.size ?? "card";

  const cloudName =
    options.cloudName ??
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

  const source =
    getCloudinaryImageUrl({
      publicId:
        product?.cover_cloudinary_public_id,

      version:
        product?.cover_cloudinary_version,

      size,

      cloudName,
    });

  const image = {
    src: source,

    alt:
      normalizeText(product?.cover_alt_text) ||
      normalizeText(product?.name) ||
      "Product photograph",

    width:
      positiveDimension(
        product?.cover_width,
        800
      ),

    height:
      positiveDimension(
        product?.cover_height,
        800
      ),

    hasImage:
      source !== null,
  };

  // Responsive delivery is opt-in.
  // Preserve the existing object structure
  // for all other callers.

  if (options.responsive === true) {
    image.srcSet = source
      ? getCloudinaryImageSrcSet({
          publicId:
            product?.cover_cloudinary_public_id,

          version:
            product?.cover_cloudinary_version,

          originalWidth:
            product?.cover_width,

          size,

          cloudName,
        })
      : null;
  }

  return image;
}


// ==================================================
// PRODUCT GALLERY IMAGES
// ==================================================

export function getProductGalleryImages(
  images = [],
  {
    size = "detail",

    cloudName =
      process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  } = {}
) {
  if (!Array.isArray(images)) {
    return [];
  }

  return images

    .filter(
      (image) =>
        image &&
        typeof image === "object"
    )

    .map((image) => ({
      id: image.image_id,

      variantId:
        image.variant_id ?? null,

      src:
        getCloudinaryImageUrl({
          publicId:
            image.cloudinary_public_id,

          version:
            image.cloudinary_version,

          size,

          cloudName,
        }),

      alt:
        normalizeText(image.alt_text) ||
        "Product photograph",

      width:
        positiveDimension(
          image.width,
          800
        ),

      height:
        positiveDimension(
          image.height,
          800
        ),

      sortOrder:
        normalizeSortOrder(
          image.sort_order
        ),
    }))

    .filter(
      (image) => image.src !== null
    )

    .sort(
      (first, second) =>
        first.sortOrder - second.sortOrder
    )

    .slice(0, 5);
}