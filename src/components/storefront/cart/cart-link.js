"use client";

import Link from "next/link";

import {
  ShoppingCart,
} from "lucide-react";

import {
  useCartItemCount,
  useCartReady,
} from "./cart-provider";


export default function CartLink({
  className = "",
  showLabel = false,
}) {
  const ready =
    useCartReady();

  const count =
    useCartItemCount();

  const badgeCount =
    count > 99 ? "99+" : String(count);

  const accessibilityLabel =
    ready

      ? `Shopping cart, ${count} ${count === 1 ? "unit" : "units"}`

      : "Shopping cart";


  return (
    <Link
      href="/cart"
      aria-label={accessibilityLabel}
      className={[
        "relative inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3",
        className,
      ].filter(Boolean).join(" ")}
    >

      <ShoppingCart
        size={23}
        aria-hidden="true"
      />


      {showLabel && (
        <span className="text-sm font-semibold">
          Cart
        </span>
      )}


      {ready && count > 0 && (
        <span
          aria-hidden="true"
          className="absolute -right-1 -top-1 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-[#B94700] px-1.5 text-[10px] font-extrabold text-white"
        >
          {badgeCount}
        </span>
      )}

    </Link>
  );
}