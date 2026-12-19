import Link from "next/link";

import { Suspense } from "react";

import { connection } from "next/server";

import { Package } from "lucide-react";

import {
  getHomepageCatalogue,
} from "@/lib/catalogue/queries";

import ProductCard from
  "@/components/storefront/catalogue/product-card";

import HomepageHero from
  "@/components/storefront/homepage/homepage-hero";

import CategorySection from
  "@/components/storefront/homepage/category-section";

import HomepageProductCollections from
  "@/components/storefront/homepage/homepage-collections";

import HomepageBusiness from
  "@/components/storefront/homepage/homepage-business";

import SolarCalculatorPromo from
  "@/components/storefront/solar/solar-calculator-promo";


// ==================================================
// HOMEPAGE METADATA
// ==================================================

export const metadata = {
  title:
    "Mctell Customs | Retail and Wholesale Store",

  description:
    "Explore Mctell Customs products, retail and wholesale purchasing options in Kenya, and estimate your solar energy requirements with our free solar calculator.",
};


// ==================================================
// HERO RESPONSIVE IMAGE SIZES
// ==================================================

const HERO_IMAGE_SIZES = [
  "(max-width: 359px) calc(100vw - 64px)",

  "(max-width: 639px) 320px",

  "350px",
].join(", ");


// ==================================================
// UNIQUE HOMEPAGE PRODUCTS
// ==================================================

function getUniqueHomepageProducts(catalogue) {
  const products = [
    ...catalogue.featuredProducts,

    ...catalogue.offerProducts,

    ...catalogue.latestProducts,
  ];

  const uniqueProducts = new Map();

  for (const product of products) {
    if (
      !product.product_id ||
      !product.slug ||
      !product.name
    ) {
      continue;
    }

    if (!uniqueProducts.has(product.product_id)) {
      uniqueProducts.set(
        product.product_id,
        product
      );
    }
  }

  return Array.from(
    uniqueProducts.values()
  );
}


// ==================================================
// OPTIMIZED HERO SLIDES
// ==================================================

function createHeroSlides(products) {
  return products

    .slice(0, 5)

    .map((product, index) => ({
      id: product.product_id,

      name: product.name,

      href:
        `/products/${encodeURIComponent(product.slug)}`,

      content: (
        <ProductCard
          product={product}
          eagerImage={index === 0}
          imageSizes={HERO_IMAGE_SIZES}
        />
      ),
    }));
}


// ==================================================
// EMPTY PUBLIC CATALOGUE
// ==================================================

function EmptyCatalogue() {
  return (
    <section className="mc-container pb-10">

      <div className="rounded-3xl border border-slate-200 bg-white px-6 py-12 text-center">

        <Package
          size={52}
          aria-hidden="true"
          className="mx-auto text-slate-400"
        />

        <h2 className="mc-heading mt-5 text-2xl">
          Our product collection is coming soon
        </h2>

        <p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-slate-600">
          We are preparing our catalogue.
          In the meantime, contact our team
          for product and purchasing enquiries.
        </p>

        <Link
          href="/contact"
          className="mc-button-primary mt-6"
        >
          Get in touch
        </Link>

      </div>

    </section>
  );
}


// ==================================================
// LIVE HOMEPAGE CONTENT
// ==================================================

async function HomepageCollections() {
  await connection();

  const catalogue =
    await getHomepageCatalogue();

  const homepageProducts =
    getUniqueHomepageProducts(catalogue);

  const heroSlides =
    createHeroSlides(homepageProducts);

  return (
    <>

      {/* Animated storefront hero */}

      <HomepageHero
        slides={heroSlides}
      />


      {/* Dynamic product categories */}

      <CategorySection
        categories={catalogue.categories}
        products={homepageProducts}
      />


      {/* Solar calculator promotion */}

      <SolarCalculatorPromo />


      {/* Premium product collections */}

      <HomepageProductCollections
        featuredProducts={catalogue.featuredProducts}
        offerProducts={catalogue.offerProducts}
        latestProducts={catalogue.latestProducts}
      />


      {/* Empty catalogue fallback */}

      {homepageProducts.length === 0 && (
        <EmptyCatalogue />
      )}

    </>
  );
}


// ==================================================
// HOMEPAGE LOADING INTERFACE
// ==================================================

function HomepageCollectionsLoading() {
  return (
    <>

      <HomepageHero slides={[]} />

      <section
        className="mc-container py-12 sm:py-16"
        role="status"
      >
        <span className="sr-only">
          Loading our collections...
        </span>

        <div
          aria-hidden="true"
          className="motion-safe:animate-pulse"
        >

          <div className="h-4 w-36 rounded bg-slate-200" />

          <div className="mb-7 mt-4 h-8 w-56 max-w-full rounded bg-slate-200" />

          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">

            {Array.from(
              { length: 4 },
              (_, index) => (
                <div
                  key={index}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                >

                  <div className="aspect-[5/4] bg-slate-200" />

                  <div className="flex min-h-16 items-center justify-between gap-3 p-4">

                    <div className="h-4 w-24 min-w-0 rounded bg-slate-200" />

                    <div className="h-8 w-8 shrink-0 rounded-full bg-slate-200" />

                  </div>

                </div>
              )
            )}

          </div>

        </div>

      </section>

    </>
  );
}


// ==================================================
// MAIN HOMEPAGE
// ==================================================

export default function HomePage() {
  return (
    <main>

      <Suspense
        fallback={
          <HomepageCollectionsLoading />
        }
      >

        <HomepageCollections />

      </Suspense>

      <HomepageBusiness />

    </main>
  );
}