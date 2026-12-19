import Link from "next/link";

import { Suspense } from "react";

import {
  PackageOpen,
  ChevronLeft,
  ChevronRight,
  Calculator,
  ArrowRight,
} from "lucide-react";

import {
  getCatalogueProducts,
} from "@/lib/catalogue/queries";

import ProductCard from
  "@/components/storefront/catalogue/product-card";

import StorefrontSearch from
  "@/components/storefront/layout/storefront-search";


// ==================================================
// SHOP METADATA
// ==================================================

export const metadata = {
  title: "Shop Products | Mctell Customs",

  description:
    "Browse the Mctell Customs public product catalogue.",
};


// ==================================================
// SOLAR CATEGORY
// ==================================================

const SOLAR_CATEGORY_SLUG =
  "solar-products";


// ==================================================
// PAGINATION URL BUILDER
// ==================================================

function getPageHref(filters, page) {
  const parameters = new URLSearchParams();

  if (filters.search) {
    parameters.set(
      "q",
      filters.search
    );
  }

  if (filters.categorySlug) {
    parameters.set(
      "category",
      filters.categorySlug
    );
  }

  if (filters.brandSlug) {
    parameters.set(
      "brand",
      filters.brandSlug
    );
  }

  if (filters.featuredOnly) {
    parameters.set("featured", "true");
  }

  if (filters.offersOnly) {
    parameters.set("offers", "true");
  }

  if (filters.inStockOnly) {
    parameters.set("inStock", "true");
  }

  if (filters.availability) {
    parameters.set(
      "availability",
      filters.availability
    );
  }

  if (filters.minimumPrice !== null) {
    parameters.set(
      "minPrice",
      filters.minimumPrice
    );
  }

  if (filters.maximumPrice !== null) {
    parameters.set(
      "maxPrice",
      filters.maximumPrice
    );
  }

  if (filters.sort !== "newest") {
    parameters.set(
      "sort",
      filters.sort
    );
  }

  parameters.set(
    "pageSize",
    String(filters.pageSize)
  );

  parameters.set(
    "page",
    String(page)
  );

  return `/shop?${parameters.toString()}`;
}


// ==================================================
// SOLAR SHOPPING CONSULTATION
// ==================================================

function SolarShoppingNotice() {
  return (
    <aside
      aria-labelledby="solar-shopping-heading"
      className="mt-6 rounded-2xl border border-orange-200 bg-[#FFF5EB] p-4 sm:p-6"
    >

      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">

        <span
          className={[
            "flex h-12 w-12 shrink-0",
            "items-center justify-center",
            "rounded-xl bg-orange-100",
            "text-[#B94700]",
          ].join(" ")}
        >

          <Calculator
            size={26}
            aria-hidden="true"
          />

        </span>


        <div className="min-w-0 flex-1">

          <h2
            id="solar-shopping-heading"
            className="text-base font-bold text-[#10243A] sm:text-lg"
          >
            Planning to purchase solar equipment?
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Estimate your energy requirements
            before choosing solar panels and
            battery equipment.
          </p>

          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            Preliminary estimates only.
            Professional equipment assessment
            is recommended.
          </p>

        </div>


        <Link
          href="/solar-calculator"
          className={[
            "inline-flex min-h-12 w-full",
            "shrink-0 items-center justify-center",
            "gap-2 rounded-xl bg-[#10243A]",
            "px-4 py-3 text-center",
            "text-sm font-bold text-white",
            "transition-colors",
            "hover:bg-[#143E65]",
            "focus-visible:outline",
            "focus-visible:outline-2",
            "focus-visible:outline-offset-4",
            "focus-visible:outline-[#10243A]",
            "sm:w-auto",
          ].join(" ")}
        >

          Solar calculator

          <ArrowRight
            size={17}
            aria-hidden="true"
          />

        </Link>

      </div>

    </aside>
  );
}


// ==================================================
// LIVE SHOP CONTENT
// ==================================================

async function ShopContent({
  searchParams,
}) {
  const input = await searchParams;

  const result =
    await getCatalogueProducts(input);

  const {
    products,
    filters,
    totalCount,
    totalPages,
    page,
    hasPreviousPage,
    hasNextPage,
    isOutOfRange,
  } = result;

  const isSolarCategory =
    filters.categorySlug ===
    SOLAR_CATEGORY_SLUG;

  let shopTitle =
    "Explore our products";

  if (filters.offersOnly) {
    shopTitle = "Special offers";

  } else if (filters.featuredOnly) {
    shopTitle = "Featured products";

  } else if (isSolarCategory) {
    shopTitle = "Solar Products";
  }

  return (
    <main className="mc-container py-10">

      {/* Breadcrumb navigation */}

      <nav
        aria-label="Breadcrumb"
        className="mb-7 flex flex-wrap items-center gap-3 text-sm text-slate-600"
      >

        <Link
          href="/"
          className="hover:text-[#B94700]"
        >
          Home
        </Link>

        <span aria-hidden="true">
          /
        </span>

        {isSolarCategory ? (
          <>

            <Link
              href="/shop"
              className="hover:text-[#B94700]"
            >
              Shop
            </Link>

            <span aria-hidden="true">
              /
            </span>

            <span aria-current="page">
              Solar Products
            </span>

          </>
        ) : (
          <span aria-current="page">
            Shop
          </span>
        )}

      </nav>


      {/* Premium shop introduction */}

      <section className="rounded-3xl bg-[#10243A] px-6 py-10 text-white sm:px-10">

        <p className="text-xs font-bold uppercase tracking-widest text-orange-300">
          Mctell Customs catalogue
        </p>

        <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">
          {shopTitle}
        </h1>

        <p className="mt-4 text-sm text-slate-300">

          {isSolarCategory
            ? "Explore our solar energy products and discover equipment for your energy requirements."

            : "Browse our available collections and discover your next purchase."}

        </p>

      </section>


      {/* Relevant solar calculator promotion */}

      {isSolarCategory && (
        <SolarShoppingNotice />
      )}


      {/* Product search and filters */}

      <div className="my-8 flex flex-wrap items-center justify-between gap-4">

        <StorefrontSearch
          id="shop-product-search"
          defaultValue={filters.search}
          className="w-full max-w-lg"
        />

        <Link
          href="/shop"
          className="text-sm font-bold text-[#B94700]"
        >
          Clear filters
        </Link>

      </div>


      {/* Product result information */}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">

        <p className="text-sm font-semibold text-slate-600">

          {totalCount}{" "}

          {totalCount === 1
            ? "product"
            : "products"}{" "}

          found

          {filters.search && (
            <>
              {" "}for &quot;{filters.search}&quot;
            </>
          )}

        </p>

        {totalPages > 0 && (
          <p className="text-sm text-slate-600">
            Page {page} of {totalPages}
          </p>
        )}

      </div>


      {/* Responsive product collection */}

      {products.length > 0 ? (

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 xl:gap-5">

          {products.map((product) => (
            <ProductCard
              key={product.product_id}
              product={product}
            />
          ))}

        </div>

      ) : (

        <section className="rounded-3xl border border-slate-200 bg-white px-5 py-16 text-center">

          <PackageOpen
            size={64}
            className="mx-auto text-slate-400"
            aria-hidden="true"
          />

          <h2 className="mc-heading mt-6 text-2xl">

            {isOutOfRange
              ? "This page is unavailable"
              : "No products to display"}

          </h2>

          <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-slate-600">
            Try exploring another collection
            or contact our team for assistance
            with your product requirements.
          </p>

          <div className="mt-7 flex flex-wrap justify-center gap-3">

            <Link
              href="/shop"
              className="mc-button-primary"
            >
              Browse all products
            </Link>

            <Link
              href="/contact"
              className="mc-button-secondary"
            >
              Contact us
            </Link>

          </div>

        </section>

      )}


      {/* Product pagination */}

      {totalPages > 1 && (

        <nav
          aria-label="Product pagination"
          className="mt-10 flex flex-wrap items-center justify-center gap-4"
        >

          {hasPreviousPage && (
            <Link
              href={getPageHref(
                filters,

                Math.min(
                  page - 1,
                  totalPages
                )
              )}
              className="mc-button-secondary"
            >

              <ChevronLeft
                size={17}
                aria-hidden="true"
              />

              Previous

            </Link>
          )}


          <span className="text-sm font-semibold text-slate-600">
            {page} / {totalPages}
          </span>


          {hasNextPage && (
            <Link
              href={getPageHref(
                filters,
                page + 1
              )}
              className="mc-button-primary"
            >

              Next

              <ChevronRight
                size={17}
                aria-hidden="true"
              />

            </Link>
          )}

        </nav>

      )}

    </main>
  );
}


// ==================================================
// MAIN SHOP PAGE
// ==================================================

export default function ShopPage({
  searchParams,
}) {
  return (
    <Suspense
      fallback={
        <div
          role="status"
          className="mc-container py-16"
        >
          Loading products...
        </div>
      }
    >

      <ShopContent
        searchParams={searchParams}
      />

    </Suspense>
  );
}