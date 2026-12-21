"use client";

import Link from "next/link";

import {
  Heart,

  ArrowLeft,

  RefreshCw,

  Trash2,
} from "lucide-react";

import ProductCard from
  "@/components/storefront/catalogue/product-card";

import {
  useWishlist,
} from "./wishlist-provider";

import {
  useWishlistProducts,
} from "./use-wishlist-products";

// ==================================================
// UNAVAILABLE SAVED PRODUCT
// ==================================================

function UnavailableProduct({
  entry,

  temporary = false,
}) {
  const removeFavorite =
    useWishlist(
      (state) => state.removeFavorite
    );

  return (
    <article className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-4">

      <div className="flex aspect-square items-center justify-center rounded-xl bg-slate-50">

        <Heart
          size={36}
          aria-hidden="true"
          className="text-slate-300"
        />

      </div>

      <h2 className="mt-4 break-words text-sm font-bold capitalize text-[#10243A]">

        {entry.slug.replace(/-/g, " ")}

      </h2>

      <p className="mt-2 text-xs leading-5 text-slate-600">

        {temporary

          ? "Current product information is temporarily unavailable."

          : "This product is no longer available through its saved catalogue link."}

      </p>

      <button
        type="button"
        onClick={() =>
          removeFavorite(
            entry.productId
          )
        }
        className="mt-4 inline-flex min-h-11 items-center gap-2 text-xs font-semibold text-red-700"
      >

        <Trash2
          size={16}
          aria-hidden="true"
        />

        Remove

      </button>

    </article>
  );
}

// ==================================================
// PREMIUM WISHLIST PAGE
// ==================================================

export default function WishlistPageContent() {
  const {
    ready,

    entries,

    items,

    loading,

    error,

    refresh,
  } = useWishlistProducts();

  const clearWishlist =
    useWishlist(
      (state) => state.clearWishlist
    );

  const storageStatus =
    useWishlist(
      (state) => state.storageStatus
    );

  if (!ready) {
    return (
      <main
        className="mc-container py-16"
        role="status"
      >

        <p className="text-sm text-slate-600">
          Loading your favorites...
        </p>

      </main>
    );
  }

  // Empty wishlist.

  if (entries.length === 0) {
    return (
      <main className="mc-container py-12 sm:py-20">

        <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">

          <Heart
            size={64}
            aria-hidden="true"
            className="mx-auto text-[#B94700]"
          />

          <h1 className="mt-6 text-3xl font-extrabold text-[#10243A]">
            Your wishlist is empty
          </h1>

          <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-slate-600">
            Save your favorite lighting,
            solar and electronic products
            to find them easily later.
          </p>

          <Link
            href="/shop"
            className="mc-button-primary mt-7"
          >
            Explore products
          </Link>

        </div>

      </main>
    );
  }

  return (
    <main className="mc-container py-8 sm:py-12">

      <Link
        href="/shop"
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#B94700]"
      >

        <ArrowLeft
          size={17}
          aria-hidden="true"
        />

        Continue shopping

      </Link>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">

        <div>

          <h1 className="text-3xl font-extrabold text-[#10243A] sm:text-4xl">
            My wishlist
          </h1>

          <p className="mt-2 text-sm text-slate-600">

            {entries.length} saved{" "}

            {entries.length === 1

              ? "product"

              : "products"}

          </p>

        </div>

        <div className="flex flex-wrap items-center gap-3">

          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-[#10243A] disabled:opacity-50"
          >

            <RefreshCw
              size={17}
              aria-hidden="true"
              className={
                loading

                  ? "motion-safe:animate-spin"

                  : ""
              }
            />

            Refresh

          </button>

          <button
            type="button"
            onClick={() => {
              if (
                window.confirm(
                  "Remove all saved products?"
                )
              ) {
                clearWishlist();
              }
            }}
            className="min-h-11 px-2 text-sm font-semibold text-red-700"
          >
            Clear wishlist
          </button>

        </div>

      </div>

      {storageStatus === "unavailable" && (
        <p
          role="status"
          className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900"
        >
          Browser storage is unavailable.
          Your saved products may not
          persist after leaving this page.
        </p>
      )}

      {error && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4"
        >

          <p className="text-sm text-red-800">
            {error}
          </p>

          <button
            type="button"
            onClick={refresh}
            className="mt-2 text-sm font-bold text-red-800 underline"
          >
            Try again
          </button>

        </div>
      )}

      {loading ? (

        <section
          aria-label="Loading saved products"
          aria-busy="true"
          className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-5"
        >

          {Array.from(
            {
              length:
                Math.min(
                  entries.length,

                  8
                ),
            },

            (_, index) => (
              <div
                key={index}
                aria-hidden="true"
                className="rounded-2xl border border-slate-200 bg-white p-3 motion-safe:animate-pulse"
              >

                <div className="aspect-square rounded-xl bg-slate-200" />

                <div className="mt-4 h-4 w-3/4 rounded bg-slate-200" />

                <div className="mt-3 h-5 w-1/2 rounded bg-slate-200" />

              </div>
            )
          )}

        </section>

      ) : (

        <section
          aria-label="Saved products"
          className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-5"
        >

          {error

            ? entries.map((entry) => (

                <UnavailableProduct
                  key={entry.productId}
                  entry={entry}
                  temporary
                />

              ))

            : items.map((item) => (

                item.available &&
                item.product

                  ? (
                    <ProductCard
                      key={item.entry.productId}
                      product={item.product}
                    />
                  )

                  : (
                    <UnavailableProduct
                      key={item.entry.productId}
                      entry={item.entry}
                    />
                  )

              ))}

        </section>

      )}

    </main>
  );
}