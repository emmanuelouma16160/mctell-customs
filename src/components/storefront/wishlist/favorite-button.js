"use client";

import {
  useState,
} from "react";

import {
  Heart,
} from "lucide-react";

import {
  useWishlist,

  useWishlistReady,

  useIsFavorite,
} from "./wishlist-provider";

import {
  normalizeWishlistEntry,
} from "@/lib/wishlist/wishlist-engine";


// ==================================================
// FUNCTIONAL FAVORITE BUTTON
// ==================================================

export default function FavoriteButton({
  productId,

  slug,

  productName = "product",

  showLabel = false,

  className = "",
}) {
  const ready =
    useWishlistReady();

  const saved =
    useIsFavorite(productId);

  const toggleFavorite =
    useWishlist(
      (state) => state.toggleFavorite
    );

  const [message, setMessage] =
    useState("");

  const validProduct =
    normalizeWishlistEntry({
      productId,

      slug,
    });

  const label =
    saved

      ? `Remove ${productName} from favorites`

      : `Save ${productName} to favorites`;


  function handleToggle(event) {
    event.preventDefault();

    event.stopPropagation();

    const result =
      toggleFavorite({
        productId,

        slug,
      });

    if (!result.ok) {
      setMessage(
        result.code ===
          "WISHLIST_LIMIT_REACHED"

          ? "Your wishlist can contain up to 50 products."

          : "Unable to update favorites."
      );

      return;
    }

    setMessage(
      result.persisted === false

        ? "Updated for this session only."

        : ""
    );
  }


  return (
    <div className={className}>

      <button
        type="button"
        disabled={
          !ready || !validProduct
        }
        aria-label={label}
        aria-pressed={saved}
        title={label}
        onClick={handleToggle}
        className={[
          "inline-flex min-h-11 min-w-11",
          "items-center justify-center gap-2",
          "rounded-xl border",
          "bg-white px-3 py-2",
          "shadow-sm transition-colors",

          saved

            ? "border-red-200 text-red-600 hover:bg-red-50"

            : "border-slate-200 text-[#10243A] hover:border-red-200 hover:text-red-600",

          "disabled:cursor-not-allowed",
          "disabled:opacity-50",
          "focus-visible:outline-2",
          "focus-visible:outline-offset-2",
          "focus-visible:outline-[#143E65]",
        ].join(" ")}
      >

        <Heart
          size={21}
          strokeWidth={1.8}
          fill={
            saved
              ? "currentColor"
              : "none"
          }
          aria-hidden="true"
        />

        {showLabel && (
          <span className="text-sm font-semibold">
            {saved
              ? "Saved"
              : "Save product"}
          </span>
        )}

      </button>


      {message && (
        <p
          role="status"
          className="mt-1 max-w-40 rounded-md bg-white p-2 text-xs font-semibold text-slate-700 shadow-sm"
        >
          {message}
        </p>
      )}

    </div>
  );
}