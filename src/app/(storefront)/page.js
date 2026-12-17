import Link from "next/link";

import { Suspense } from "react";

import { connection } from "next/server";

import {
  ArrowRight,
  Package,
  Headphones,
  Boxes,
  MessageCircle,
} from "lucide-react";

import {
  getHomepageCatalogue,
} from "@/lib/catalogue/queries";

import ProductCard from
  "@/components/storefront/catalogue/product-card";

import HomepageHero from
  "@/components/storefront/homepage/homepage-hero";

import CategorySection from
  "@/components/storefront/homepage/category-section";

import {
  getWholesaleWhatsAppLink,
} from "@/lib/storefront/contact-links";


// ==================================================
// HOMEPAGE METADATA
// ==================================================

export const metadata = {
  title:
    "Mctell Customs | Retail and Wholesale Store",

  description:
    "Explore Mctell Customs products, categories and retail and wholesale purchasing options in Kenya.",
};


// ==================================================
// GET UNIQUE HOMEPAGE PRODUCTS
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
// PREPARE HOMEPAGE HERO SLIDES
// ==================================================

function createHeroSlides(products) {
  return products
    .slice(0, 5)
    .map((product) => ({

      id: product.product_id,

      name: product.name,

      href:
        `/products/${encodeURIComponent(product.slug)}`,

      content: (
        <ProductCard
          product={product}
        />
      ),

    }));
}


// ==================================================
// REUSABLE SECTION HEADING
// ==================================================

function SectionHeading({
  title,

  eyebrow,

  href,

  linkLabel = "View all",
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">

      <div>

        <p className="mc-eyebrow">

          {eyebrow}

        </p>


        <h2 className="mc-heading mt-3 text-3xl sm:text-4xl">

          {title}

        </h2>

      </div>


      {href && (

        <Link
          href={href}
          className="inline-flex items-center gap-2 text-sm font-bold text-[#B94700] hover:underline"
        >

          {linkLabel}

          <ArrowRight
            size={16}
            aria-hidden="true"
          />

        </Link>

      )}

    </div>
  );
}


// ==================================================
// REUSABLE HOMEPAGE PRODUCT SECTION
// ==================================================

function ProductSection({
  title,

  eyebrow,

  products,

  href,
}) {
  if (products.length === 0) {
    return null;
  }


  return (
    <section className="mc-container py-10">

      <SectionHeading
        eyebrow={eyebrow}
        title={title}
        href={href}
      />


      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">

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

  // Preserve request-time catalogue rendering.

  await connection();


  const catalogue =
    await getHomepageCatalogue();


  const homepageProducts =
    getUniqueHomepageProducts(catalogue);


  const heroSlides =
    createHeroSlides(homepageProducts);


  return (
    <>

      {/* Dynamic homepage hero */}

      <HomepageHero
        slides={heroSlides}
      />


      {/* Dynamic premium category section */}

      <CategorySection
        categories={catalogue.categories}
        products={homepageProducts}
      />


      {/* Featured products */}

      <ProductSection
        title="Featured products"
        eyebrow="Discover our collection"
        products={catalogue.featuredProducts}
        href="/shop?featured=true"
      />


      {/* Special offers */}

      <ProductSection
        title="Special offers"
        eyebrow="Explore exceptional value"
        products={catalogue.offerProducts}
        href="/shop?offers=true"
      />


      {/* Recently added products */}

      <ProductSection
        title="Latest products"
        eyebrow="Recently added"
        products={catalogue.latestProducts}
        href="/shop"
      />


      {/* Empty catalogue state */}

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

      <HomepageHero
        slides={[]}
      />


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


          <div className="mb-7 mt-4 h-8 w-56 rounded bg-slate-200" />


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

                    <div className="h-4 w-24 rounded bg-slate-200" />


                    <div className="h-8 w-8 rounded-full bg-slate-200" />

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
// WHOLESALE PROMOTIONAL SECTION
// ==================================================

function WholesaleBanner() {
  return (
    <section className="mc-container py-8">

      <div className="relative isolate overflow-hidden rounded-3xl bg-[#143E65] p-8 text-white sm:p-12">

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 -top-40 -z-10 h-96 w-96 rounded-full bg-[#FF6B00] opacity-80"
        />


        <p className="text-xs font-bold uppercase tracking-widest text-orange-200">

          Business purchasing

        </p>


        <h2 className="mt-4 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-5xl">

          Buying for your business?

        </h2>


        <p className="mt-5 max-w-xl leading-7 text-slate-100">

          Discuss your wholesale requirements
          with our team and request a quotation
          tailored to your needs.

        </p>


        <a
          href={getWholesaleWhatsAppLink()}
          target="_blank"
          rel="noopener noreferrer"
          className="mc-button-primary mt-7"
        >

          Request a quotation

          <ArrowRight
            size={18}
            aria-hidden="true"
          />

        </a>

      </div>

    </section>
  );
}


// ==================================================
// CUSTOMER BENEFITS
// ==================================================

function CustomerBenefits() {
  const benefits = [
    {
      title: "Retail and wholesale",

      description:
        "Explore purchasing options for your needs.",

      Icon: Boxes,
    },
    {
      title: "Customer assistance",

      description:
        "Connect directly with our team.",

      Icon: Headphones,
    },
    {
      title: "Product enquiries",

      description:
        "Ask about prices and product availability.",

      Icon: MessageCircle,
    },
  ];


  return (
    <section className="mc-container grid grid-cols-1 gap-4 py-10 sm:grid-cols-3">

      {benefits.map(({
        title,
        description,
        Icon,
      }) => (

        <div
          key={title}
          className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5"
        >

          <Icon
            size={28}
            aria-hidden="true"
            className="shrink-0 text-[#B94700]"
          />


          <div>

            <h3 className="font-bold text-[#10243A]">

              {title}

            </h3>


            <p className="mt-2 text-sm leading-6 text-slate-600">

              {description}

            </p>

          </div>

        </div>

      ))}

    </section>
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


      <WholesaleBanner />


      <CustomerBenefits />

    </main>
  );
}