"use client";

import Link from "next/link";

import {
  Heart,
} from "lucide-react";

import {
  useWishlistCount,

  useWishlistReady,
} from "./wishlist-provider";


// ==================================================
// HEADER WISHLIST LINK
// ==================================================

export default function WishlistLink({
  className = "",

  showLabel = false,
}) {
  const ready =
    useWishlistReady();

  const count =
    useWishlistCount();

  const label =
    ready

      ? `Wishlist, ${count} saved ${count === 1 ? "product" : "products"}`

      : "Wishlist";

  return (
    <Link
      href="/wishlist"
      aria-label={label}
      className={[
        "relative inline-flex min-h-11",
        "min-w-11 items-center justify-center",
        "gap-2 rounded-xl px-3",
        "focus-visible:outline-2",
        "focus-visible:outline-offset-2",
        "focus-visible:outline-[#143E65]",

        className,
      ].join(" ")}
    >

      <Heart
        size={23}
        strokeWidth={1.8}
        aria-hidden="true"
      />

      {showLabel && (
        <span className="text-sm font-semibold">
          Wishlist
        </span>
      )}


      {ready && count > 0 && (
        <span
          aria-hidden="true"
          className="absolute -right-1 -top-1 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-[#B94700] px-1.5 text-[10px] font-extrabold text-white"
        >

          {count}

        </span>
      )}

    </Link>
  );
}