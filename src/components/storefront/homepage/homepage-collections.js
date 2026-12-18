import Link from "next/link";

import {
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  Tag,
} from "lucide-react";

import ProductCard from
  "@/components/storefront/catalogue/product-card";

import ProductArtwork from
  "@/components/storefront/catalogue/product-artwork";

import {
  getProductCardData,
} from "@/lib/storefront/presentation";


// ==================================================
// MCTELL CUSTOMS
// HOMEPAGE PROMOTIONS AND COLLECTIONS
// ==================================================


// ==================================================
// PROMOTIONAL DESIGN CONFIGURATION
// ==================================================

const PROMOTION_CONFIG = {
  offer: {
    label: "Special offers",

    title: "Discover exceptional value.",

    description:
      "Explore the products currently available in our special offers collection.",

    collectionHref: "/shop?offers=true",

    collectionLabel: "Explore all offers",

    background:
      "border-orange-100 bg-[#FFF0DF]",

    accent:
      "bg-[#FF6B00]",

    Icon: Tag,
  },

  featured: {
    label: "Featured collection",

    title: "Discover our featured products.",

    description:
      "Explore selected products from the Mctell Customs catalogue.",

    collectionHref: "/shop?featured=true",

    collectionLabel: "Browse featured products",

    background:
      "border-[#DCE5EE] bg-[#E8EEF5]",

    accent:
      "bg-[#143E65]",

    Icon: Sparkles,
  },

  latest: {
    label: "New arrivals",

    title: "Discover something new.",

    description:
      "Explore the latest additions to our product catalogue.",

    collectionHref: "/shop",

    collectionLabel: "Browse the store",

    background:
      "border-[#E8DED0] bg-[#F0EAE1]",

    accent:
      "bg-[#B94700]",

    Icon: Sparkles,
  },
};


// ==================================================
// SELECT A VALID PROMOTIONAL PRODUCT
// ==================================================

function findPromotionalProduct(products = []) {
  let fallbackCard = null;


  for (const product of products) {

    const card =
      getProductCardData(product);


    if (!card) {
      continue;
    }


    if (!fallbackCard) {
      fallbackCard = card;
    }


    // Prioritize eligible products with images.

    if (
      card.image?.hasImage &&
      typeof card.image.src === "string"
    ) {

      return card;

    }

  }


  return fallbackCard;
}


// ==================================================
// RESOLVE THE ACTIVE PROMOTION
// ==================================================

function resolvePromotion({
  featuredProducts = [],

  offerProducts = [],

  latestProducts = [],
}) {

  // First priority: genuine special offers.

  const offerCard =
    findPromotionalProduct(offerProducts);


  if (offerCard) {
    return {
      type: "offer",

      card: offerCard,
    };
  }


  // Second priority: featured products.

  const featuredCard =
    findPromotionalProduct(featuredProducts);


  if (featuredCard) {
    return {
      type: "featured",

      card: featuredCard,
    };
  }


  // Third priority: latest published products.

  const latestCard =
    findPromotionalProduct(latestProducts);


  if (latestCard) {
    return {
      type: "latest",

      card: latestCard,
    };
  }


  return null;
}


// ==================================================
// DYNAMIC PROMOTIONAL BANNER
// ==================================================

function HomepagePromotion({
  featuredProducts,

  offerProducts,

  latestProducts,
}) {
  const promotion =
    resolvePromotion({
      featuredProducts,

      offerProducts,

      latestProducts,
    });


  // Do not display fabricated product promotions
  // when there are no eligible public products.

  if (!promotion) {
    return null;
  }


  const config =
    PROMOTION_CONFIG[promotion.type];


  const card =
    promotion.card;


  const Icon =
    config.Icon;


  const hasImage =
    card.image?.hasImage &&
    typeof card.image.src === "string";


  return (
    <section
      aria-labelledby="homepage-promotion-heading"
      className="mc-container py-8 sm:py-12"
    >

      <div
        className={[
          "relative isolate overflow-hidden",
          "rounded-[1.75rem] border",
          "sm:rounded-[2rem]",
          config.background,
        ].join(" ")}
      >

        {/* Decorative background accent */}

        <div
          aria-hidden="true"
          className={[
            "pointer-events-none",
            "absolute -right-40 -top-48",
            "-z-10 h-[30rem] w-[30rem]",
            "rounded-full opacity-10",
            config.accent,
          ].join(" ")}
        />


        <div
          className={[
            "grid items-center gap-8",
            "px-6 py-10",
            "sm:px-10 sm:py-14",
            "lg:px-14",
            hasImage
              ? "md:grid-cols-[1.2fr_0.8fr]"
              : "",
          ].join(" ")}
        >

          {/* Promotional information */}

          <div className="relative z-10">

            <div
              className={[
                "inline-flex items-center",
                "gap-2 rounded-full",
                "bg-white/80 px-4 py-2",
                "text-xs font-bold",
                "text-[#B94700]",
                "sm:text-sm",
              ].join(" ")}
            >

              <Icon
                size={16}
                aria-hidden="true"
              />


              {config.label}

            </div>


            <h2
              id="homepage-promotion-heading"
              className={[
                "mt-5 max-w-2xl",
                "text-3xl font-extrabold",
                "leading-tight tracking-tight",
                "text-[#10243A]",
                "sm:text-4xl lg:text-5xl",
              ].join(" ")}
            >

              {config.title}

            </h2>


            <p className="mt-4 max-w-lg text-sm leading-7 text-slate-600 sm:text-base">

              {config.description}

            </p>


            {/* Actual selected product */}

            <div className="mt-6">

              <p className="text-lg font-bold text-[#10243A] sm:text-xl">

                {card.name}

              </p>


              <p className="mt-2 text-xl font-extrabold text-[#B94700] sm:text-2xl">

                {card.pricing.label}

              </p>

            </div>


            {/* Promotional navigation */}

            <div className="mt-7 flex flex-wrap items-center gap-3">

              <Link
                href={card.href}
                className="mc-button-secondary"
              >

                View product


                <ArrowUpRight
                  size={18}
                  aria-hidden="true"
                />

              </Link>


              <Link
                href={config.collectionHref}
                className={[
                  "inline-flex min-h-11",
                  "items-center gap-2",
                  "px-2 text-sm",
                  "font-bold text-[#B94700]",
                  "hover:underline",
                ].join(" ")}
              >

                {config.collectionLabel}


                <ArrowRight
                  size={16}
                  aria-hidden="true"
                />

              </Link>

            </div>

          </div>


          {/* Actual promotional product artwork */}

          {hasImage && (

            <div className="flex items-center justify-center">

              <div
                className={[
                  "w-full max-w-[240px]",
                  "overflow-hidden rounded-[1.5rem]",
                  "border border-white/90",
                  "bg-white shadow-xl",
                  "sm:max-w-[280px]",
                  "lg:max-w-[340px]",
                ].join(" ")}
              >

                <ProductArtwork
                  key={card.image.src}
                  src={card.image.src}
                  alt={card.image.alt || card.name}
                  hasImage={true}
                />

              </div>

            </div>

          )}

        </div>

      </div>

    </section>
  );
}


// ==================================================
// REUSABLE PRODUCT COLLECTION HEADER
// ==================================================

function CollectionHeading({
  id,

  title,

  description,

  href,

  linkLabel,
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">

      <div className="max-w-2xl">

        <h2
          id={id}
          className="mc-heading text-3xl sm:text-4xl"
        >

          {title}

        </h2>


        {description && (

          <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">

            {description}

          </p>

        )}

      </div>


      <Link
        href={href}
        className={[
          "inline-flex min-h-11",
          "items-center gap-2",
          "rounded-lg border border-slate-200",
          "bg-white px-4 py-2",
          "text-sm font-bold",
          "text-[#10243A]",
          "transition-colors",
          "hover:border-orange-300",
          "hover:text-[#B94700]",
        ].join(" ")}
      >

        {linkLabel}


        <ArrowRight
          size={16}
          aria-hidden="true"
        />

      </Link>

    </div>
  );
}


// ==================================================
// REUSABLE PRODUCT COLLECTION
// ==================================================

function ProductCollection({
  id,

  title,

  description,

  href,

  linkLabel,

  products = [],
}) {
  if (products.length === 0) {
    return null;
  }


  return (
    <section
      aria-labelledby={id}
      className="mc-container py-10 sm:py-12"
    >

      <CollectionHeading
        id={id}
        title={title}
        description={description}
        href={href}
        linkLabel={linkLabel}
      />


      <div
        className={[
          "grid grid-cols-2",
          "gap-3",
          "md:grid-cols-3",
          "lg:grid-cols-4",
          "lg:gap-5",
          "xl:gap-6",
        ].join(" ")}
      >

        {products.map((product) => (

          <ProductCard
            key={product.product_id}
            product={product}
          />

        ))}

      </div>

    </section>
  );
}


// ==================================================
// PREMIUM HOMEPAGE PRODUCT COLLECTIONS
// ==================================================

export default function HomepageProductCollections({
  featuredProducts = [],

  offerProducts = [],

  latestProducts = [],
}) {
  return (
    <>

      {/* Featured product collection */}

      <ProductCollection
        id="homepage-featured-products"
        title="Featured products"
        description="Explore selected products from our catalogue."
        href="/shop?featured=true"
        linkLabel="View all"
        products={featuredProducts}
      />


      {/* Dynamic promotional banner */}

      <HomepagePromotion
        featuredProducts={featuredProducts}
        offerProducts={offerProducts}
        latestProducts={latestProducts}
      />


      {/* Genuine special offers collection */}

      <ProductCollection
        id="homepage-special-offers"
        title="Special offers"
        description="Explore our currently available product offers."
        href="/shop?offers=true"
        linkLabel="View all offers"
        products={offerProducts}
      />


      {/* New arrivals collection */}

      <ProductCollection
        id="homepage-new-arrivals"
        title="New arrivals"
        description="Discover the latest additions to our collection."
        href="/shop"
        linkLabel="Explore the store"
        products={latestProducts}
      />

    </>
  );
}