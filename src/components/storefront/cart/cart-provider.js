"use client";

// ==================================================
// MCTELL CUSTOMS
// SHOPPING CART CONTEXT PROVIDER
// ==================================================

import {
  createContext,

  useContext,

  useEffect,

  useState,
} from "react";

import {
  useStore,
} from "zustand";

import {
  createCartStore,
} from "@/lib/cart/cart-store";

import {
  getCartItemCount,

  getCartLineCount,

  getCartVariantQuantity,
} from "@/lib/cart/cart-engine";


// ==================================================
// SHOPPING CART CONTEXT
// ==================================================

const CartContext =
  createContext(null);


// ==================================================
// SHOPPING CART PROVIDER
// ==================================================

export default function CartProvider({
  children,
}) {
  const [store] =
    useState(
      () => createCartStore()
    );


  // Restore browser storage after mounting.

  useEffect(() => {
    store
      .getState()
      .initializeCart();

  }, [store]);


  return (
    <CartContext.Provider value={store}>

      {children}

    </CartContext.Provider>
  );
}


// ==================================================
// MAIN SHOPPING CART HOOK
// ==================================================

export function useCart(selector) {
  const store =
    useContext(CartContext);

  if (!store) {
    throw new Error(
      "useCart must be used within CartProvider."
    );
  }

  return useStore(
    store,

    selector
  );
}


// ==================================================
// HYDRATION STATUS
// ==================================================

export function useCartReady() {
  return useCart(
    (state) => state.hydrated
  );
}


// ==================================================
// TOTAL CART ITEM COUNT
// ==================================================

export function useCartItemCount() {
  return useCart(
    (state) =>
      getCartItemCount(
        state.lines
      )
  );
}


// ==================================================
// DISTINCT CART LINE COUNT
// ==================================================

export function useCartLineCount() {
  return useCart(
    (state) =>
      getCartLineCount(
        state.lines
      )
  );
}


// ==================================================
// SELECTED VARIANT QUANTITY
// ==================================================

export function useCartVariantQuantity(
  variantId
) {
  return useCart(
    (state) =>
      getCartVariantQuantity(
        state.lines,

        variantId
      )
  );
}