"use client";

import Link from "next/link";

import {
  ShoppingBag,
  ArrowLeft,
  RefreshCw,
  ShieldCheck,
  Truck,
} from "lucide-react";

import CartItem from "./cart-item";

import {
  useCartQuotes,
} from "./use-cart-quotes";

import {
  useCart,
  useCartItemCount,
} from "./cart-provider";

import {
  formatCartAmount,
} from "@/lib/cart/cart-presentation";


export default function CartPageContent() {
  const {
    lines,
    hydrated,
    loading,
    data,
    error,
    refresh,
  } = useCartQuotes();

  const itemCount =
    useCartItemCount();

  const storageStatus =
    useCart(
      (state) => state.storageStatus
    );

  const clearCart =
    useCart(
      (state) => state.clearCart
    );

  const totals =
    data?.totals?.ok

      ? data.totals

      : null;

  const quoteMap =
    new Map(
      (data?.items ?? []).map(
        (item) => [
          item.line.variantId,
          item.quote,
        ]
      )
    );


  if (!hydrated) {
    return (
      <main
        className="mc-container py-16"
        role="status"
      >
        <p className="text-sm text-slate-600">
          Loading your shopping cart...
        </p>
      </main>
    );
  }


  if (lines.length === 0) {
    return (
      <main className="mc-container py-12 sm:py-20">

        <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">

          <ShoppingBag
            size={64}
            aria-hidden="true"
            className="mx-auto text-[#B94700]"
          />

          <h1 className="mt-6 text-3xl font-extrabold text-[#10243A]">
            Your cart is empty
          </h1>

          <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-slate-600">
            Explore our lighting, solar,
            electronics and accessories
            collection to start shopping.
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
            Shopping cart
          </h1>

          <p className="mt-2 text-sm text-slate-600">
            {itemCount}{" "}
            {itemCount === 1 ? "unit" : "units"}
            {" "}in your cart
          </p>
        </div>


        <button
          type="button"
          onClick={() => {
            if (
              window.confirm(
                "Remove all products from your cart?"
              )
            ) {
              clearCart();
            }
          }}
          className="min-h-11 text-sm font-semibold text-red-700"
        >
          Clear cart
        </button>

      </div>


      {storageStatus === "unavailable" && (
        <p
          role="status"
          className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900"
        >
          Browser storage is unavailable.
          Your current cart may not be
          saved after leaving this page.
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


      {data && !totals && (
        <p
          role="alert"
          className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900"
        >
          One or more products cannot
          currently be quoted. Review
          the affected cart items before
          continuing.
        </p>
      )}


      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">

        <section
          aria-label="Cart products"
          className="min-w-0 space-y-4"
        >
          {lines.map((line) => (
            <CartItem
              key={line.variantId}
              line={line}
              quote={
                quoteMap.get(
                  line.variantId
                )
              }
              loading={loading}
            />
          ))}
        </section>


        <aside className="min-w-0 space-y-5 lg:sticky lg:top-32">

          <section
            aria-labelledby="order-summary-heading"
            aria-busy={loading}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
          >

            <div className="flex items-center justify-between gap-3">

              <h2
                id="order-summary-heading"
                className="text-xl font-extrabold text-[#10243A]"
              >
                Order summary
              </h2>

              <button
                type="button"
                onClick={refresh}
                disabled={loading}
                aria-label="Refresh cart pricing"
                title="Refresh cart pricing"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-[#B94700] disabled:opacity-40"
              >
                <RefreshCw
                  size={18}
                  aria-hidden="true"
                  className={
                    loading
                      ? "motion-safe:animate-spin"
                      : ""
                  }
                />
              </button>

            </div>


            <div
              aria-live="polite"
              className="mt-6 space-y-4 text-sm"
            >

              <div className="flex flex-wrap justify-between gap-2">
                <span className="text-slate-600">
                  Retail subtotal
                </span>

                <strong>
                  {totals

                    ? formatCartAmount(
                        totals.retailSubtotal
                      )

                    : "—"}
                </strong>
              </div>


              <div className="flex flex-wrap justify-between gap-2">
                <span className="text-slate-600">
                  Total savings
                </span>

                <strong className="text-emerald-700">
                  {totals

                    ? formatCartAmount(
                        totals.savings
                      )

                    : "—"}
                </strong>
              </div>


              <div className="flex flex-wrap justify-between gap-2">
                <span className="text-slate-600">
                  Delivery charges
                </span>

                <span className="text-slate-600">
                  At checkout
                </span>
              </div>


              <div className="border-t border-slate-200 pt-5">

                <p className="font-semibold text-slate-600">
                  Purchase subtotal
                </p>

                <p className="mt-2 break-words text-2xl font-extrabold text-[#B94700]">
                  {totals

                    ? formatCartAmount(
                        totals.subtotal
                      )

                    : loading

                      ? "Updating..."

                      : "Unavailable"}
                </p>

              </div>

            </div>


            <button
              type="button"
              disabled
              className="mt-7 flex min-h-12 w-full items-center justify-center rounded-xl bg-slate-200 px-4 font-bold text-slate-500"
            >
              Proceed to checkout
            </button>

            <p className="mt-3 text-xs leading-5 text-slate-500">
              Online checkout is being
              prepared. Final prices and
              stock will be confirmed
              before placing an order.
            </p>

          </section>


          <section className="space-y-4 rounded-2xl bg-[#10243A] p-5 text-white">

            <div className="flex items-start gap-3">

              <ShieldCheck
                size={24}
                aria-hidden="true"
                className="shrink-0 text-orange-300"
              />

              <div>
                <h3 className="text-sm font-bold">
                  Secure purchasing
                </h3>

                <p className="mt-1 text-xs leading-5 text-slate-200">
                  Prices are retrieved
                  directly from our catalogue.
                </p>
              </div>

            </div>


            <div className="flex items-start gap-3">

              <Truck
                size={24}
                aria-hidden="true"
                className="shrink-0 text-orange-300"
              />

              <div>
                <h3 className="text-sm font-bold">
                  Delivery options
                </h3>

                <p className="mt-1 text-xs leading-5 text-slate-200">
                  Delivery arrangements
                  will be confirmed
                  during checkout.
                </p>
              </div>

            </div>

          </section>

        </aside>

      </div>

    </main>
  );
}