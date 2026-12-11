
const IMAGE_WIDTHS = Object.freeze({
  thumbnail: 240,

  card: 640,

  detail: 1000,

  hero: 1440,
});

function normalizeCloudName(value) {
  if (
    typeof value !== "string"
  ) {
    return null;
  }

  const name = value.trim();

  return /^[a-zA-Z0-9_-]{1,100}$/.test(
    name
  )
    ? name
    : null;
}

function encodePublicId(value) {
  if (
    typeof value !== "string" ||
    !value.trim()
  ) {
    return null;
  }

  const publicId = value.trim();

  if (
    publicId.length > 500
  ) {
    return null;
  }

  const segments =
    publicId.split("/");

  if (
    segments.some(
      (segment) =>
        !segment ||
        segment === "." ||
        segment === ".." ||
        /[\\?#\u0000-\u001f\u007f]/.test(
          segment
        )
    )
  ) {
    return null;
  }

  return segments
    .map(encodeURIComponent)
    .join("/");
}

function normalizeVersion(value) {
  const version = String(
    value ?? ""
  );

  return /^[1-9]\d{0,19}$/.test(
    version
  )
    ? `v${version}`
    : null;
}

export function getCloudinaryImageUrl({
  publicId,

  version = null,

  size = "card",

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

  const width =
    Object.hasOwn(
      IMAGE_WIDTHS,
      size
    )

      ? IMAGE_WIDTHS[size]

      : IMAGE_WIDTHS.card;

  const transformation =
    `f_auto,q_auto:good,c_limit,w_${width}`;

  const safeVersion =
    normalizeVersion(version);

  const segments = [
    "https://res.cloudinary.com",

    safeCloudName,

    "image",

    "upload",

    transformation,
  ];

  if (safeVersion) {
    segments.push(safeVersion);
  }

  segments.push(safePublicId);

  return segments.join("/");
}

function positiveDimension(
  value,
  fallback
) {
  const dimension = Number(value);

  return (
    Number.isSafeInteger(dimension) &&
    dimension > 0 &&
    dimension <= 20000
  )
    ? dimension
    : fallback;
}

export function getProductCoverImage(
  product = {},
  options = {}
) {
  const source =
    getCloudinaryImageUrl({
      publicId:
        product?.cover_cloudinary_public_id,

      version:
        product?.cover_cloudinary_version,

      size:
        options.size ?? "card",

      cloudName:
        options.cloudName ??
        process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    });

  return {
    src: source,

    alt:
      product?.cover_alt_text?.trim() ||
      product?.name ||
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
}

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
        image.alt_text?.trim() ||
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
        positiveDimension(
          image.sort_order,
          1
        ),
    }))

    .filter(
      (image) => image.src !== null
    )

    .sort(
      (first, second) =>
        first.sortOrder -
        second.sortOrder
    )

    .slice(0, 5);
}
