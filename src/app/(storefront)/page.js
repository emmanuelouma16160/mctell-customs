
import Link from "next/link";

import { Suspense } from "react";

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

import {
  getWholesaleWhatsAppLink,
} from "@/lib/storefront/contact-links";

export const metadata = {
  title: "Mctell Customs | Retail and Wholesale Store",

  description:
    "Explore Mctell Customs products, categories and retail and wholesale purchasing options in Kenya.",
};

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

      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">

        <div>
          <p className="mc-eyebrow">
            {eyebrow}
          </p>

          <h2 className="mc-heading mt-3 text-3xl sm:text-4xl">
            {title}
          </h2>
        </div>

        <Link
          href={href}
          className="inline-flex items-center gap-2 text-sm font-bold text-[#B94700]"
        >
          View all

          <ArrowRight
            size={16}
            aria-hidden="true"
          />
        </Link>

      </div>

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

function IntroductoryHero() {
  return (
    <section className="mc-container pt-5">

      <div className="relative isolate grid overflow-hidden rounded-3xl bg-[#F0EAE1] md:grid-cols-2">

        <div className="relative z-10 px-6 py-12 sm:px-12 sm:py-20">

          <p className="mc-eyebrow">
            Welcome to Mctell Customs
          </p>

          <h1 className="mc-heading mt-6 text-4xl sm:text-5xl lg:text-7xl">

            Discover more.

            <span className="block text-[#B94700]">
              Shop smarter.
            </span>

          </h1>

          <p className="mt-6 max-w-lg text-base leading-7 text-slate-600 sm:text-lg">
            Explore our collections, discover
            retail and wholesale purchasing
            options, and find products suited
            to your everyday and business needs.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">

            <Link
              href="/shop"
              className="mc-button-primary"
            >
              Explore the store

              <ArrowRight
                size={19}
                aria-hidden="true"
              />
            </Link>

            <Link
              href="/contact"
              className="mc-button-secondary"
            >
              Contact our team
            </Link>

          </div>

        </div>

        <div className="relative isolate flex min-h-56 items-center justify-center overflow-hidden bg-[#10243A] md:min-h-full">

          <div
            aria-hidden="true"
            className="absolute -right-20 -top-32 -z-10 h-96 w-96 rounded-full bg-[#FF6B00]"
          />

          <div
            aria-hidden="true"
            className="absolute -bottom-32 -left-20 -z-10 h-96 w-96 rounded-full bg-[#143E65]"
          />

          <div className="relative rounded-[2rem] border border-white/25 bg-white/10 p-12 text-white shadow-2xl">

            <Package
              size={100}
              strokeWidth={1.1}
              aria-hidden="true"
            />

            <p className="mt-5 text-center text-sm font-bold uppercase tracking-[0.2em]">
              Mctell Customs
            </p>

          </div>

        </div>

      </div>

    </section>
  );
}

async function HomepageCollections() {
  const catalogue =
    await getHomepageCatalogue();

  return (
    <>

      <section
        id="categories"
        className="mc-container scroll-mt-8 py-12"
      >

        <p className="mc-eyebrow">
          Our collections
        </p>

        <h2 className="mc-heading mt-3 text-3xl sm:text-4xl">
          Explore our categories
        </h2>

        {catalogue.categories.length > 0 ? (
          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">

            {catalogue.categories.map((category) => (
              <Link
                key={category.id}
                href={`/shop?category=${encodeURIComponent(category.slug)}`}
                className="mc-interactive-card flex flex-col items-center gap-4 rounded-2xl border border-slate-200 bg-white px-4 py-7 text-center"
              >
                <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FFF0DF] text-[#B94700]">

                  <Boxes
                    size={30}
                    aria-hidden="true"
                  />

                </span>

                <span className="text-sm font-bold text-[#10243A]">
                  {category.name}
                </span>
              </Link>
            ))}

          </div>
        ) : (
          <p className="mt-5 text-slate-600">
            Our collections are being prepared.
          </p>
        )}

      </section>

      <ProductSection
        title="Featured products"
        eyebrow="Discover our collection"
        products={catalogue.featuredProducts}
        href="/shop?featured=true"
      />

      <ProductSection
        title="Special offers"
        eyebrow="Explore exceptional value"
        products={catalogue.offerProducts}
        href="/shop?offers=true"
      />

      <ProductSection
        title="Latest products"
        eyebrow="Recently added"
        products={catalogue.latestProducts}
        href="/shop"
      />

      {catalogue.latestProducts.length === 0 && (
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
      )}

    </>
  );
}

export default function HomePage() {
  return (
    <main>

      <IntroductoryHero />

      <Suspense
        fallback={
          <div className="mc-container py-12 text-sm text-slate-600">
            Loading our collections...
          </div>
        }
      >
        <HomepageCollections />
      </Suspense>

      <section className="mc-container py-8">

        <div className="relative isolate overflow-hidden rounded-3xl bg-[#143E65] p-8 text-white sm:p-12">

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-32 -top-40 -z-10 h-96 w-96 rounded-full bg-[#FF6B00]"
          />

          <p className="text-xs font-bold uppercase tracking-widest text-orange-300">
            Business purchasing
          </p>

          <h2 className="mt-4 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-5xl">
            Buying for your business?
          </h2>

          <p className="mt-5 max-w-xl leading-7 text-slate-200">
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

      <section className="mc-container grid grid-cols-1 gap-4 py-10 sm:grid-cols-3">

        {[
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
        ].map(({ title, description, Icon }) => (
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

    </main>
  );
}
