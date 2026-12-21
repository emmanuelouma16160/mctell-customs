"use client";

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
  createWishlistStore,
} from "@/lib/wishlist/wishlist-store";

import {
  isWishlistProduct,
} from "@/lib/wishlist/wishlist-engine";


const WishlistContext =
  createContext(null);


// ==================================================
// WISHLIST PROVIDER
// ==================================================

export default function WishlistProvider({
  children,
}) {
  const [store] =
    useState(
      () => createWishlistStore()
    );

  useEffect(() => {
    store
      .getState()
      .initializeWishlist();

  }, [store]);

  return (
    <WishlistContext.Provider
      value={store}
    >

      {children}

    </WishlistContext.Provider>
  );
}


// ==================================================
// SHARED WISHLIST HOOK
// ==================================================

export function useWishlist(selector) {
  const store =
    useContext(WishlistContext);

  if (!store) {
    throw new Error(
      "useWishlist must be used within WishlistProvider."
    );
  }

  return useStore(
    store,

    selector
  );
}


// ==================================================
// WISHLIST RESTORATION STATUS
// ==================================================

export function useWishlistReady() {
  return useWishlist(
    (state) => state.hydrated
  );
}


// ==================================================
// SAVED PRODUCT COUNTER
// ==================================================

export function useWishlistCount() {
  return useWishlist(
    (state) => state.entries.length
  );
}


// ==================================================
// INDIVIDUAL PRODUCT FAVORITE STATUS
// ==================================================

export function useIsFavorite(productId) {
  return useWishlist(
    (state) =>
      isWishlistProduct(
        state.entries,

        productId
      )
  );
}