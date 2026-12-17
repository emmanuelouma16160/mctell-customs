import Link from "next/link";

import {
  ArrowRight,
  ArrowUpRight,
} from "lucide-react";

import {
  getProductCardData,
} from "@/lib/storefront/presentation";

import CategoryArtwork from
  "./category-artwork";

import styles from
  "./category-section.module.css";


// ==================================================
// CATEGORY VISUAL CLASSIFICATION
// ==================================================

function getCategoryKind(category) {
  const text = [
    category.slug || "",
    category.name || "",
  ]
    .join(" ")
    .toLowerCase();


  if (text.includes("solar")) {
    return "solar";
  }


  if (
    text.includes("light") ||
    text.includes("chandelier") ||
    text.includes("lamp")
  ) {
    return "lighting";
  }


  if (
    text.includes("accessor") ||
    text.includes("electrical") ||
    text.includes("socket") ||
    text.includes("switch")
  ) {
    return "accessories";
  }


  if (
    text.includes("electronic") ||
    text.includes("audio") ||
    text.includes("speaker") ||
    text.includes("television")
  ) {
    return "electronics";
  }


  return "generic";
}


// ==================================================
// VALIDATE DEDICATED CATEGORY IMAGE PATH
// ==================================================

function getCategoryImagePath(imagePath) {
  if (
    typeof imagePath !== "string" ||
    !imagePath.trim()
  ) {
    return null;
  }


  const value = imagePath.trim();


  // Support local category images stored under
  // public/categories/.

  const localImagePattern =
    /^\/categories\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_.-]+\.(avif|webp|png|jpe?g)$/i;


  if (localImagePattern.test(value)) {
    return value;
  }


  // Support dedicated Cloudinary image URLs.

  try {
    const url = new URL(value);


    const isCloudinaryImage =
      url.protocol === "https:" &&
      url.hostname === "res.cloudinary.com" &&
      !url.username &&
      !url.password &&
      !url.port &&
      url.pathname.includes("/image/upload/");


    if (isCloudinaryImage) {
      return url.toString();
    }

  } catch {
    return null;
  }


  return null;
}


// ==================================================
// FIND A REAL PUBLISHED PRODUCT IMAGE
// ==================================================

function findCategoryProductImage({
  category,

  products,
}) {
  for (const product of products) {

    const belongsToCategory =
      product.category_id === category.id ||
      product.category_slug === category.slug;


    if (!belongsToCategory) {
      continue;
    }


    const card =
      getProductCardData(product);


    if (
      card?.image?.hasImage &&
      typeof card.image.src === "string"
    ) {

      return card.image.src;

    }

  }


  return null;
}


// ==================================================
// RESOLVE CATEGORY IMAGE
// ==================================================

function resolveCategoryArtwork({
  category,

  products,
}) {
  // Priority 1:
  // Dedicated category image.

  const categoryImage =
    getCategoryImagePath(category.image_path);


  if (categoryImage) {

    return {
      src: categoryImage,

      imageType: "category",
    };

  }


  // Priority 2:
  // Published product image belonging
  // to the same category.

  const productImage =
    findCategoryProductImage({
      category,

      products,
    });


  if (productImage) {

    return {
      src: productImage,

      imageType: "product",
    };

  }


  // Priority 3:
  // Category-specific fallback icon.

  return {
    src: null,

    imageType: "fallback",
  };
}


// ==================================================
// INDIVIDUAL CATEGORY CARD
// ==================================================

function CategoryCard({
  category,

  products,
}) {
  const kind =
    getCategoryKind(category);


  const artwork =
    resolveCategoryArtwork({
      category,

      products,
    });


  const href =
    `/shop?category=${encodeURIComponent(category.slug)}`;


  return (
    <Link
      href={href}
      className={[
        styles.card,
        "mc-interactive-card",
      ].join(" ")}
    >

      <CategoryArtwork
        key={artwork.src || kind}
        kind={kind}
        src={artwork.src}
        imageType={artwork.imageType}
      />


      <div className={styles.cardBody}>

        <h3 className={styles.categoryName}>

          {category.name}

        </h3>


        <span
          aria-hidden="true"
          className={styles.arrowButton}
        >

          <ArrowUpRight
            size={19}
            strokeWidth={2}
          />

        </span>

      </div>

    </Link>
  );
}


// ==================================================
// MAIN CATEGORY SECTION
// ==================================================

export default function CategorySection({
  categories = [],

  products = [],
}) {
  return (
    <section
      id="categories"
      aria-labelledby="homepage-category-heading"
      className="mc-container scroll-mt-8 py-12 sm:py-16"
    >

      {/* Category section heading */}

      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">

        <div>

          <p className="mc-eyebrow">

            Our collections

          </p>


          <h2
            id="homepage-category-heading"
            className="mc-heading mt-3 text-3xl sm:text-4xl"
          >

            Shop by category

          </h2>

        </div>


        <Link
          href="/shop"
          className={[
            "inline-flex min-h-11",
            "items-center gap-2",
            "text-sm font-bold",
            "text-[#B94700]",
            "hover:underline",
          ].join(" ")}
        >

          Explore the store

          <ArrowRight
            size={17}
            aria-hidden="true"
          />

        </Link>

      </div>


      {/* Dynamic category cards */}

      {categories.length > 0 ? (

        <div className={styles.categoryGrid}>

          {categories.map((category) => (

            <CategoryCard
              key={category.id}
              category={category}
              products={products}
            />

          ))}

        </div>

      ) : (

        <div className={styles.emptyState}>

          <p className="font-semibold text-[#10243A]">

            Our collections are being prepared.

          </p>


          <Link
            href="/contact"
            className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-[#B94700]"
          >

            Contact our team

            <ArrowRight
              size={16}
              aria-hidden="true"
            />

          </Link>

        </div>

      )}

    </section>
  );
}