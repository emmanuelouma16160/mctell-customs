"use client";

import Image from "next/image";

import Link from "next/link";

import {
  useState,
} from "react";

import {
  Package,
  Minus,
  Plus,
  Trash2,
} from "lucide-react";

import {
  useCart,
} from "./cart-provider";

import {
  PURCHASE_LIMITS,
} from "@/lib/purchasing/constants";

import {
  formatCartAmount,

  getCartPriceLabel,

  getCartErrorMessage,
} from "@/lib/cart/cart-presentation";


// ==================================================
// INDIVIDUAL SHOPPING CART ITEM
// ==================================================

export default function CartItem({
  line,

  quote,

  loading,
}) {
  const setQuantity =
    useCart(
      (state) => state.setQuantity
    );

  const removeItem =
    useCart(
      (state) => state.removeItem
    );

  const [
    message,
    setMessage,
  ] = useState("");

  const available =
    quote?.ok === true;

  const name =
    available

      ? quote.productName

      : line.slug.replace(/-/g, " ");

  const productHref =
    `/products/${line.slug}`;


  // ==================================================
  // UPDATE PRODUCT QUANTITY
  // ==================================================

  function updateQuantity(quantity) {
    const result =
      setQuantity(
        line.variantId,

        quantity
      );

    setMessage(
      result.ok

        ? ""

        : getCartErrorMessage(
            result.code
          )
    );
  }


  // ==================================================
  // HANDLE MANUAL QUANTITY ENTRY
  // ==================================================

  function handleQuantitySubmit(event) {
    event.preventDefault();

    const field =
      event.currentTarget.elements
        .namedItem("quantity");

    updateQuantity(
      field.valueAsNumber
    );
  }


  // ==================================================
  // REMOVE PRODUCT FROM CART
  // ==================================================

  function handleRemove() {
    const result =
      removeItem(
        line.variantId
      );

    if (!result.ok) {
      setMessage(
        getCartErrorMessage(
          result.code
        )
      );
    }
  }


  // ==================================================
  // CART ITEM INTERFACE
  // ==================================================

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">


      {/* Product photograph and information */}

      <div className="flex min-w-0 gap-4">

        <Link
          href={productHref}
          aria-label={`View ${name}`}
          className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-slate-50 sm:h-32 sm:w-32"
        >

          {available && quote.image ? (

            <Image
              src={quote.image.src}
              alt={quote.image.alt}
              fill
              unoptimized
              sizes="128px"
              className="object-contain p-2"
            />

          ) : (

            <Package
              size={36}
              className="text-slate-300"
              aria-hidden="true"
            />

          )}

        </Link>


        <div className="min-w-0 flex-1">

          <Link
            href={productHref}
            className="break-words text-base font-bold capitalize text-[#10243A] hover:text-[#B94700] sm:text-lg"
          >
            {name}
          </Link>


          {available && (
            <>

              <p className="mt-1 text-xs text-slate-500">
                {quote.variantName}
              </p>


              {quote.sku && (
                <p className="mt-1 break-words text-xs text-slate-500">
                  SKU: {quote.sku}
                </p>
              )}


              <span className="mt-3 inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">

                {getCartPriceLabel(
                  quote.priceType
                )}

              </span>


              <p className="mt-2 font-extrabold text-[#B94700]">

                {formatCartAmount(
                  quote.unitPrice
                )}

                <span className="ml-1 text-xs font-normal text-slate-500">

                  / unit

                </span>

              </p>


              {quote.hasSavings && (
                <p className="mt-1 text-sm text-slate-500 line-through">

                  {formatCartAmount(
                    quote.retailUnitPrice
                  )}

                </p>
              )}

            </>
          )}


          {loading && (
            <p
              role="status"
              className="mt-2 text-sm text-slate-500"
            >
              Updating price...
            </p>
          )}


          {!loading && quote && !available && (
            <p className="mt-2 text-sm font-semibold text-red-700">

              {getCartErrorMessage(
                quote.code
              )}

            </p>
          )}

        </div>

      </div>


      {/* Quantity and removal controls */}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">

        <form
          key={line.quantity}
          onSubmit={handleQuantitySubmit}
          className="flex max-w-full flex-wrap items-center gap-2"
        >

          <button
            type="button"
            disabled={line.quantity <= 1}
            onClick={() =>
              updateQuantity(
                line.quantity - 1
              )
            }
            aria-label={`Decrease quantity of ${name}`}
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 text-[#10243A] hover:bg-slate-50 disabled:opacity-40"
          >

            <Minus
              size={16}
              aria-hidden="true"
            />

          </button>


          <input
            name="quantity"
            type="number"
            min="1"
            max={
              PURCHASE_LIMITS
                .maximumQuantityPerVariant
            }
            step="1"
            required
            defaultValue={line.quantity}
            aria-label={`Quantity of ${name}`}
            className="h-11 w-20 rounded-lg border border-slate-200 text-center text-sm font-bold text-[#10243A]"
          />


          <button
            type="button"
            disabled={
              line.quantity >=
                PURCHASE_LIMITS
                  .maximumQuantityPerVariant
            }
            onClick={() =>
              updateQuantity(
                line.quantity + 1
              )
            }
            aria-label={`Increase quantity of ${name}`}
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 text-[#10243A] hover:bg-slate-50 disabled:opacity-40"
          >

            <Plus
              size={16}
              aria-hidden="true"
            />

          </button>


          <button
            type="submit"
            className="min-h-11 px-2 text-sm font-semibold text-[#B94700]"
          >
            Update
          </button>

        </form>


        <button
          type="button"
          onClick={handleRemove}
          aria-label={`Remove ${name} from cart`}
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-red-700 hover:text-red-900"
        >

          <Trash2
            size={16}
            aria-hidden="true"
          />

          Remove

        </button>

      </div>


      {/* Wholesale eligibility and subtotal */}

      {available && (
        <div className="mt-4 space-y-3">

          {quote.nextWholesaleTier && (
            <p className="rounded-lg bg-emerald-50 p-3 text-sm leading-6 text-emerald-900">

              Add{" "}
              {quote.nextWholesaleTier.additionalUnits}
              {" "}more units to unlock{" "}

              <strong>

                {formatCartAmount(
                  quote.nextWholesaleTier.unitPrice
                )}

              </strong>

              {" "}per unit.

            </p>
          )}


          {quote.hasSavings && (
            <div className="flex flex-wrap items-center justify-between gap-2">

              <span className="text-sm text-slate-600">
                Total savings
              </span>

              <span className="text-sm font-bold text-emerald-700">

                {formatCartAmount(
                  quote.savings
                )}

              </span>

            </div>
          )}


          <div className="flex flex-wrap items-center justify-between gap-2">

            <span className="text-sm font-semibold text-slate-600">
              Item subtotal
            </span>

            <span className="text-lg font-extrabold text-[#10243A]">

              {formatCartAmount(
                quote.subtotal
              )}

            </span>

          </div>

        </div>
      )}


      {/* Validation feedback */}

      {message && (
        <p
          role="alert"
          className="mt-3 text-sm text-red-700"
        >
          {message}
        </p>
      )}

    </article>
  );
}