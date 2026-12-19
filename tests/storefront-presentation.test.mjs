import test from "node:test";

import assert from "node:assert/strict";

import {
  BUSINESS_CONFIG,
} from "../src/lib/storefront/business-config.js";

import {
  getWhatsAppLink,
  getPhoneLink,
  getEmailLink,
  getWholesaleWhatsAppLink,
  getProductWhatsAppLink,
  getSocialLinks,
} from "../src/lib/storefront/contact-links.js";

import {
  parseMoneyToCents,
  formatPrice,
  formatPriceRange,
  getVariantPricing,
  getProductPricePresentation,
  formatWholesaleTiers,
} from "../src/lib/storefront/pricing.js";

import {
  getCloudinaryImageUrl,
  getCloudinaryImageSrcSet,
  getProductCoverImage,
  getProductGalleryImages,
} from "../src/lib/storefront/images.js";

import {
  getAvailabilityPresentation,
  getProductCardData,
} from "../src/lib/storefront/presentation.js";


// ==================================================
// OFFICIAL BUSINESS CONTACTS
// ==================================================

test("official WhatsApp number is correct", () => {
  assert.equal(
    BUSINESS_CONFIG.contact.whatsappNumber,

    "254796905492"
  );
});

test("official email address is correct", () => {
  assert.equal(
    BUSINESS_CONFIG.contact.email,

    "mctellscustoms@gmail.com"
  );
});

test("WhatsApp link uses the official number", () => {
  const url = new URL(
    getWhatsAppLink()
  );

  assert.equal(
    url.hostname,
    "wa.me"
  );

  assert.equal(
    url.pathname,
    "/254796905492"
  );
});

test("WhatsApp message is correctly encoded", () => {
  const message =
    "Hello & welcome? #Mctell";

  const url = new URL(
    getWhatsAppLink(message)
  );

  assert.equal(
    url.searchParams.get("text"),

    message
  );
});

test("telephone link is international", () => {
  assert.equal(
    getPhoneLink(),

    "tel:+254796905492"
  );
});

test("email destination is correct", () => {
  assert.equal(
    getEmailLink(),

    "mailto:mctellscustoms@gmail.com"
  );
});

test("email subject is encoded", () => {
  assert.equal(
    getEmailLink({
      subject: "Product enquiry",
    }),

    "mailto:mctellscustoms@gmail.com?subject=Product%20enquiry"
  );
});


// ==================================================
// PRODUCT AND WHOLESALE ENQUIRIES
// ==================================================

test("product enquiry includes the product and variant", () => {
  const url = new URL(
    getProductWhatsAppLink({
      productName: "Example lamp",

      variantName: "White",

      sku: "TEST-001",
    })
  );

  const message =
    url.searchParams.get("text");

  assert.ok(
    message.includes("Example lamp")
  );

  assert.ok(
    message.includes("White")
  );

  assert.ok(
    message.includes("TEST-001")
  );
});

test("wholesale enquiry includes the product name", () => {
  const url = new URL(
    getWholesaleWhatsAppLink(
      "Example lamp"
    )
  );

  assert.ok(
    url.searchParams
      .get("text")
      .includes("Example lamp")
  );
});


// ==================================================
// OFFICIAL SOCIAL MEDIA CHANNELS
// ==================================================

test("all four official social links exist", () => {
  const links = getSocialLinks();

  assert.deepEqual(
    links.map(
      (link) => link.id
    ),

    [
      "facebook",
      "instagram",
      "tiktok",
      "whatsapp",
    ]
  );
});

test("social links preserve official destinations", () => {
  const links = getSocialLinks();

  const destinations = new Map(
    links.map((link) => [
      link.id,
      link.href,
    ])
  );

  assert.equal(
    destinations.get("facebook"),

    "https://www.facebook.com/share/1JPEutbPgZ/"
  );

  assert.equal(
    destinations.get("instagram"),

    "https://www.instagram.com/mctellcustomslight?evlk=eGRqa3F3ajBucGx4"
  );

  assert.equal(
    destinations.get("tiktok"),

    "https://www.tiktok.com/@mctellscustoms"
  );

  assert.equal(
    destinations.get("whatsapp"),

    "https://whatsapp.com/channel/0029VbE3KmvAu3aN3KqqLd2T"
  );
});


// ==================================================
// MONEY AND PRICE FORMATTING
// ==================================================

test("money converts to exact integer cents", () => {
  assert.equal(
    parseMoneyToCents("2500.50"),

    250050n
  );
});

test("whole prices are formatted consistently", () => {
  assert.equal(
    formatPrice("2500.00"),

    "KSh 2,500"
  );
});

test("decimal prices are preserved", () => {
  assert.equal(
    formatPrice("2500.50"),

    "KSh 2,500.50"
  );
});

test("optional decimals are supported", () => {
  assert.equal(
    formatPrice(
      "2500",
      { showDecimals: true }
    ),

    "KSh 2,500.00"
  );
});

test("missing prices are not displayed as zero", () => {
  assert.equal(
    formatPrice(null),

    "Price unavailable"
  );
});

test("invalid precision is rejected", () => {
  assert.equal(
    parseMoneyToCents("2500.123"),

    null
  );
});

test("negative prices are rejected", () => {
  assert.equal(
    parseMoneyToCents("-100"),

    null
  );
});

test("excessive price is rejected", () => {
  assert.equal(
    parseMoneyToCents("10000000000"),

    null
  );
});

test("price ranges are formatted correctly", () => {
  assert.equal(
    formatPriceRange(
      "2500",
      "5000"
    ),

    "KSh 2,500 \u2013 KSh 5,000"
  );
});


// ==================================================
// VARIANT AND PRODUCT PRICING
// ==================================================

test("variant discounts use matching prices", () => {
  const pricing = getVariantPricing({
    retail_price: "2500",

    sale_price: "2000",

    effective_price: "2000",
  });

  assert.equal(
    pricing.currentPrice,

    "KSh 2,000"
  );

  assert.equal(
    pricing.discountPercentage,

    20
  );

  assert.equal(
    pricing.savings,

    "KSh 500"
  );
});

test("inconsistent effective price is rejected", () => {
  const pricing = getVariantPricing({
    retail_price: "2500",

    sale_price: "2000",

    effective_price: "1800",
  });

  assert.equal(
    pricing.available,

    false
  );
});

test("multi-variant product shows a starting price", () => {
  const pricing =
    getProductPricePresentation({
      minimum_effective_price: 2500,

      maximum_effective_price: 5000,
    });

  assert.equal(
    pricing.label,

    "From KSh 2,500"
  );
});


// ==================================================
// WHOLESALE PRICING
// ==================================================

test("wholesale tiers are ordered by quantity", () => {
  const tiers =
    formatWholesaleTiers([
      {
        tier_id: "second",

        minimum_quantity: 20,

        unit_price: 1800,
      },

      {
        tier_id: "first",

        minimum_quantity: 10,

        unit_price: 2000,
      },
    ]);

  assert.equal(
    tiers[0].minimumQuantity,

    10
  );

  assert.equal(
    tiers[1].minimumQuantity,

    20
  );
});

test("missing wholesale tiers return an empty array", () => {
  assert.deepEqual(
    formatWholesaleTiers([]),

    []
  );
});


// ==================================================
// CLOUDINARY IMAGE OPTIMIZATION
// ==================================================

test("Cloudinary URL contains optimized chained transformations", () => {
  assert.equal(
    getCloudinaryImageUrl({
      cloudName: "example-cloud",

      publicId: "products/example",

      version: 123,

      size: "card",
    }),

    "https://res.cloudinary.com/example-cloud/image/upload/c_limit,w_640/q_auto:good/f_auto/v123/products/example"
  );
});

test("hero images use larger image widths", () => {
  const url =
    getCloudinaryImageUrl({
      cloudName: "example-cloud",

      publicId: "products/example",

      size: "hero",
    });

  assert.ok(
    url.includes("c_limit,w_1440")
  );
});

test("missing Cloudinary configuration returns null", () => {
  assert.equal(
    getCloudinaryImageUrl({
      cloudName: "",

      publicId: "products/example",
    }),

    null
  );
});

test("image path traversal is rejected", () => {
  assert.equal(
    getCloudinaryImageUrl({
      cloudName: "example-cloud",

      publicId: "../private/image",
    }),

    null
  );
});


// ==================================================
// RESPONSIVE CLOUDINARY DELIVERY
// ==================================================

test("custom image widths are limited to the maximum delivery width", () => {
  const url =
    getCloudinaryImageUrl({
      cloudName: "example-cloud",

      publicId: "products/example",

      width: 2400,
    });

  assert.equal(
    url,

    "https://res.cloudinary.com/example-cloud/image/upload/c_limit,w_1440/q_auto:good/f_auto/products/example"
  );
});

test("responsive card images do not exceed the original image width", () => {
  const srcSet =
    getCloudinaryImageSrcSet({
      cloudName: "example-cloud",

      publicId: "products/example",

      version: 123,

      originalWidth: 700,

      size: "card",
    });

  const expectedWidths = [
    240,
    320,
    480,
    640,
    700,
  ];

  const expectedCandidates =
    expectedWidths.map(
      (width) =>
        `https://res.cloudinary.com/example-cloud/image/upload/c_limit,w_${width}/q_auto:good/f_auto/v123/products/example ${width}w`
    );

  assert.equal(
    srcSet,

    expectedCandidates.join(", ")
  );
});

test("responsive hero images respect the maximum delivery width", () => {
  const srcSet =
    getCloudinaryImageSrcSet({
      cloudName: "example-cloud",

      publicId: "products/example",

      originalWidth: 3000,

      size: "hero",
    });

  assert.ok(srcSet);

  const widths =
    srcSet.split(", ").map(
      (candidate) =>
        Number(
          candidate
            .match(/ (\d+)w$/)?.[1]
        )
    );

  assert.deepEqual(
    widths,

    [
      240,
      320,
      480,
      640,
      960,
      1000,
      1440,
    ]
  );

  assert.equal(
    Math.max(...widths),

    1440
  );
});

test("responsive images without original dimensions return null", () => {
  assert.equal(
    getCloudinaryImageSrcSet({
      cloudName: "example-cloud",

      publicId: "products/example",

      originalWidth: null,
    }),

    null
  );
});


// ==================================================
// PRODUCT COVER AND GALLERY IMAGES
// ==================================================

test("missing cover image is handled safely", () => {
  const image =
    getProductCoverImage(
      { name: "Example product" },

      { cloudName: "example-cloud" }
    );

  assert.equal(
    image.hasImage,

    false
  );

  assert.equal(
    image.alt,

    "Example product"
  );
});

test("gallery is limited to five images", () => {
  const images =
    Array.from(
      { length: 7 },

      (_, index) => ({
        image_id: String(index),

        cloudinary_public_id:
          `products/image-${index}`,

        sort_order: index + 1,
      })
    );

  const gallery =
    getProductGalleryImages(
      images,

      { cloudName: "example-cloud" }
    );

  assert.equal(
    gallery.length,

    5
  );
});

test("gallery images respect their configured display order", () => {
  const gallery =
    getProductGalleryImages(
      [
        {
          image_id: "third",

          cloudinary_public_id:
            "products/image-third",

          sort_order: 2,
        },

        {
          image_id: "first",

          cloudinary_public_id:
            "products/image-first",

          sort_order: 0,
        },

        {
          image_id: "second",

          cloudinary_public_id:
            "products/image-second",

          sort_order: 1,
        },
      ],

      {
        cloudName: "example-cloud",
      }
    );

  assert.deepEqual(
    gallery.map(
      (image) => image.id
    ),

    [
      "first",
      "second",
      "third",
    ]
  );
});


// ==================================================
// PRODUCT AVAILABILITY
// ==================================================

test("in-stock product is purchasable", () => {
  assert.equal(
    getAvailabilityPresentation(
      "in_stock"
    ).purchasable,

    true
  );
});

test("low-stock product is purchasable", () => {
  assert.equal(
    getAvailabilityPresentation(
      "low_stock"
    ).purchasable,

    true
  );
});

test("out-of-stock product is not purchasable", () => {
  assert.equal(
    getAvailabilityPresentation(
      "out_of_stock"
    ).purchasable,

    false
  );
});

test("unknown availability fails closed", () => {
  assert.equal(
    getAvailabilityPresentation(
      "unknown-status"
    ).purchasable,

    false
  );
});


// ==================================================
// PRODUCT CARD PRESENTATION
// ==================================================

test("invalid product slugs are rejected", () => {
  assert.equal(
    getProductCardData({
      name: "Invalid product",

      slug: "../admin",
    }),

    null
  );
});

test("product card combines public information", () => {
  const card = getProductCardData(
    {
      product_id: "test-product",

      name: "Example product",

      slug: "example-product",

      minimum_effective_price: 2500,

      maximum_effective_price: 2500,

      availability_status: "in_stock",
    },

    {
      cloudName: "example-cloud",
    }
  );

  assert.equal(
    card.href,

    "/products/example-product"
  );

  assert.equal(
    card.pricing.label,

    "KSh 2,500"
  );

  assert.equal(
    card.canPurchase,

    true
  );
});