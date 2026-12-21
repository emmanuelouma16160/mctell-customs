"use client";

import Link from "next/link";

import {
  useState,
} from "react";

import {
  ShoppingCart,
  Minus,
  Plus,
  CheckCircle2,
} from "lucide-react";

import {
  useCart,
  useCartReady,
  useCartVariantQuantity,
} from "./cart-provider";

import {
  quoteVariantPurchase,
} from "@/lib/purchasing/pricing";

import {
  PURCHASE_LIMITS,
  isValidPurchaseQuantity,
} from "@/lib/purchasing/constants";

import {
  formatCartAmount,
  getCartPriceLabel,
  getCartErrorMessage,
} from "@/lib/cart/cart-presentation";


export default function ProductPurchaseControls({
  productSlug,
  variant,
}) {
  const ready =
    useCartReady();

  const addItem =
    useCart(
      (state) => state.addItem
    );

  const existingQuantity =
    useCartVariantQuantity(
      variant.variant_id
    );

  const [
    quantityText,
    setQuantityText,
  ] = useState("1");

  const [
    feedback,
    setFeedback,
  ] = useState(null);

  const quantity =
    /^\d+$/.test(quantityText)

      ? Number(quantityText)

      : NaN;

  const combinedQuantity =
    existingQuantity + quantity;

  const validQuantity =
    isValidPurchaseQuantity(quantity) &&
    isValidPurchaseQuantity(
      combinedQuantity
    );

  const quote =
    validQuantity

      ? quoteVariantPurchase(
          variant,
          combinedQuantity,
          variant.bulkPrices
        )

      : null;


  function changeQuantity(value) {
    setQuantityText(
      String(value)
    );

    setFeedback(null);
  }


  function handleAddToCart(event) {
    event.preventDefault();

    if (
      !ready ||
      !validQuantity ||
      !quote?.ok
    ) {
      return;
    }

    const result =
      addItem({
        slug:
          productSlug,

        variantId:
          variant.variant_id,

        quantity,
      });

    if (!result.ok) {
      setFeedback({
        success: false,

        text:
          getCartErrorMessage(
            result.code
          ),
      });

      return;
    }

    setFeedback({
      success: true,

      text:
        `${quantity} ${quantity === 1 ? "unit" : "units"} added to your cart.`,
    });

    setQuantityText("1");
  }


  return (
    <form
      onSubmit={handleAddToCart}
      className="mt-5 space-y-4 border-t border-slate-200 pt-5"
    >

      <p className="text-sm font-bold text-[#10243A]">
        Select quantity
      </p>

      <div className="flex flex-wrap items-center gap-2">

        <button
          type="button"
          aria-label="Decrease purchase quantity"
          disabled={
            !ready ||
            !Number.isSafeInteger(quantity) ||
            quantity <= 1
          }
          onClick={() =>
            changeQuantity(
              quantity - 1
            )
          }
          className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 text-[#10243A] disabled:opacity-40"
        >
          <Minus
            size={18}
            aria-hidden="true"
          />
        </button>


        <input
          type="number"
          min="1"
          max={
            Math.max(
              1,
              PURCHASE_LIMITS
                .maximumQuantityPerVariant -
                existingQuantity
            )
          }
          step="1"
          required
          value={quantityText}
          onChange={(event) =>
            changeQuantity(
              event.target.value
            )
          }
          aria-label="Purchase quantity"
          className="h-11 w-24 rounded-lg border border-slate-200 px-2 text-center font-bold text-[#10243A]"
        />


        <button
          type="button"
          aria-label="Increase purchase quantity"
          disabled={
            !ready ||
            !Number.isSafeInteger(quantity) ||
            quantity < 1 ||
            combinedQuantity >=
              PURCHASE_LIMITS
                .maximumQuantityPerVariant
          }
          onClick={() =>
            changeQuantity(
              quantity + 1
            )
          }
          className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 text-[#10243A] disabled:opacity-40"
        >
          <Plus
            size={18}
            aria-hidden="true"
          />
        </button>

      </div>


      {existingQuantity > 0 && (
        <p className="text-xs text-slate-600">
          {existingQuantity}{" "}
          units of this option already
          in your cart.
        </p>
      )}


      {quote?.ok && (
        <div className="space-y-2 rounded-xl bg-slate-50 p-4">

          <p className="text-xs font-bold text-emerald-700">
            {getCartPriceLabel(
              quote.priceType
            )}
          </p>

          <p className="text-xl font-extrabold text-[#B94700]">
            {formatCartAmount(
              quote.unitPrice
            )}

            <span className="ml-1 text-xs font-normal text-slate-600">
              / unit
            </span>
          </p>

          <p className="text-sm text-slate-600">
            Estimated subtotal for{" "}
            {combinedQuantity}{" "}
            units in your cart:
            {" "}

            <strong>
              {formatCartAmount(
                quote.subtotal
              )}
            </strong>
          </p>

          {quote.hasSavings && (
            <p className="text-sm font-semibold text-emerald-700">
              Total savings:{" "}

              {formatCartAmount(
                quote.savings
              )}
            </p>
          )}

          {quote.nextWholesaleTier && (
            <p className="text-xs leading-5 text-emerald-800">
              Add{" "}
              {quote.nextWholesaleTier.additionalUnits}
              {" "}more units to unlock{" "}

              {formatCartAmount(
                quote.nextWholesaleTier.unitPrice
              )}

              {" "}per unit.
            </p>
          )}

        </div>
      )}


      {!validQuantity && (
        <p className="text-xs leading-5 text-red-700">
          Your combined quantity must
          be between 1 and 1,000 units
          for this variant.
        </p>
      )}


      {quote && !quote.ok && (
        <p className="text-sm text-red-700">
          {getCartErrorMessage(
            quote.code
          )}
        </p>
      )}


      <button
        type="submit"
        disabled={
          !ready ||
          !validQuantity ||
          !quote?.ok
        }
        className="flex min-h-12 w-full items-center justify-center gap-3 rounded-xl bg-[#B94700] px-4 py-3 font-bold text-white transition-colors hover:bg-[#963A00] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
      >
        <ShoppingCart
          size={20}
          aria-hidden="true"
        />

        Add to Cart
      </button>


      {feedback && (
        <div
          role="status"
          className={
            feedback.success

              ? "space-y-3 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900"

              : "rounded-xl bg-red-50 p-4 text-sm text-red-800"
          }
        >

          <div className="flex items-center gap-2">

            {feedback.success && (
              <CheckCircle2
                size={18}
                aria-hidden="true"
              />
            )}

            <span>
              {feedback.text}
            </span>

          </div>

          {feedback.success && (
            <Link
              href="/cart"
              className="inline-flex font-bold underline"
            >
              View shopping cart
            </Link>
          )}

        </div>
      )}

    </form>
  );
}