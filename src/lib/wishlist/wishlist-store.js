"use client";

import {
  createStore,
} from "zustand/vanilla";

import {
  toggleWishlistProduct,

  removeWishlistProduct,
} from "./wishlist-engine.js";

import {
  readStoredWishlist,

  writeStoredWishlist,
} from "./wishlist-storage.js";

import {
  WISHLIST_ERRORS,

  WISHLIST_STORAGE_STATUS,
} from "./constants.js";


// ==================================================
// CREATE ISOLATED WISHLIST STORE
// ==================================================

export function createWishlistStore() {
  return createStore((set, get) => {

    function requireReady() {
      if (!get().hydrated) {
        return {
          ok: false,

          code:
            WISHLIST_ERRORS.notReady,
        };
      }

      return null;
    }


    function commit(result) {
      if (!result.ok) {
        return result;
      }

      const persisted =
        writeStoredWishlist(
          result.entries
        );

      set({
        entries:
          result.entries,

        storageStatus:
          persisted

            ? WISHLIST_STORAGE_STATUS.ready

            : WISHLIST_STORAGE_STATUS.unavailable,
      });

      return {
        ...result,

        persisted,
      };
    }


    return {
      entries: [],

      hydrated: false,

      storageStatus:
        WISHLIST_STORAGE_STATUS.pending,


      // Restore saved favorites after mounting.

      initializeWishlist: () => {
        if (
          typeof window === "undefined" ||

          get().hydrated
        ) {
          return;
        }

        const stored =
          readStoredWishlist();

        set({
          entries:
            stored.entries,

          storageStatus:
            stored.status,

          hydrated: true,
        });
      },


      // Add or remove a favorite.

      toggleFavorite: (input) => {
        const error =
          requireReady();

        if (error) {
          return error;
        }

        return commit(
          toggleWishlistProduct(
            get().entries,

            input
          )
        );
      },


      // Remove a specific favorite.

      removeFavorite: (productId) => {
        const error =
          requireReady();

        if (error) {
          return error;
        }

        return commit(
          removeWishlistProduct(
            get().entries,

            productId
          )
        );
      },


      // Clear all favorites.

      clearWishlist: () => {
        const error =
          requireReady();

        if (error) {
          return error;
        }

        return commit({
          ok: true,

          entries: [],
        });
      },
    };
  });
}