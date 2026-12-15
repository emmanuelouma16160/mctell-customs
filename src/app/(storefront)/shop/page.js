
import Link from "next/link";

import { Suspense } from "react";

import {
  PackageOpen,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import {
  getCatalogueProducts,
} from "@/lib/catalogue/queries";

import ProductCard from
  "@/components/storefront/catalogue/product-card";

import StorefrontSearch from
  "@/components/storefront/layout/storefront-search";

export const metadata = {
  title: "Shop Products | Mctell Customs",

  description:
    "Browse the Mctell Customs public product catalogue.",
};

function getPageHref(filters, page) {
  const parameters = new URLSearchParams();

  if (filters.search) {
    parameters.set("q", filters.search);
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
    parameters.set("sort", filters.sort);
  }

  parameters.set(
    "pageSize",
    String(filters.pageSize)
  );

  parameters.set("page", String(page));

  return `/shop?${parameters.toString()}`;
}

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

  return (
    <main className="mc-container py-10">

      <nav
        aria-label="Breadcrumb"
        className="mb-7 flex items-center gap-3 text-sm text-slate-600"
      >
        <Link
          href="/"
          className="hover:text-[#B94700]"
        >
          Home
        </Link>

        <span aria-hidden="true">/</span>

        <span aria-current="page">
          Shop
        </span>
      </nav>

      <section className="rounded-3xl bg-[#10243A] px-6 py-10 text-white sm:px-10">

        <p className="text-xs font-bold uppercase tracking-widest text-orange-300">
          Mctell Customs catalogue
        </p>

        <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">
          {filters.offersOnly
            ? "Special offers"
            : filters.featuredOnly
              ? "Featured products"
              : "Explore our products"}
        </h1>

        <p className="mt-4 text-sm text-slate-300">
          Browse our available collections and
          discover your next purchase.
        </p>

      </section>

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

export default function ShopPage({
  searchParams,
}) {
  return (
    <Suspense
      fallback={
        <div className="mc-container py-16">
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
