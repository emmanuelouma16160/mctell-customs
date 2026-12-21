"use client";

// ==================================================
// MCTELL CUSTOMS
// ZUSTAND SHOPPING CART STATE MANAGEMENT
// ==================================================

import {
  createStore,
} from "zustand/vanilla";

import {
  addCartLine,

  updateCartLineQuantity,

  removeCartLine,

  getCartItemCount,

  getCartLineCount,

  getCartVariantQuantity,
} from "./cart-engine.js";

import {
  readStoredCart,

  writeStoredCart,
} from "./cart-storage.js";

import {
  CART_ERROR_CODES,

  CART_STORAGE_STATUS,
} from "./constants.js";


// ==================================================
// CREATE ISOLATED CART STORE
// ==================================================

export function createCartStore() {
  return createStore((set, get) => {

    // Apply successful cart mutations.

    function commitResult(result) {
      if (!result.ok) {
        return result;
      }

      const persisted =
        writeStoredCart(
          result.lines
        );

      set({
        lines:
          result.lines,

        storageStatus:
          persisted

            ? CART_STORAGE_STATUS.ready

            : CART_STORAGE_STATUS.unavailable,
      });

      return {
        ...result,

        persisted,
      };
    }


    // Prevent mutations before restoration.

    function requireReady() {
      if (!get().hydrated) {
        return {
          ok: false,

          code:
            CART_ERROR_CODES.notReady,
        };
      }

      return null;
    }


    return {

      // Initial state.

      lines: [],

      hydrated: false,

      storageStatus:
        CART_STORAGE_STATUS.pending,


      // Restore persistent shopping cart.

      initializeCart: () => {
        if (
          typeof window === "undefined" ||

          get().hydrated
        ) {
          return;
        }

        const stored =
          readStoredCart();

        set({
          lines:
            stored.lines,

          storageStatus:
            stored.status,

          hydrated:
            true,
        });
      },


      // Add product variant.

      addItem: (input) => {
        const error =
          requireReady();

        if (error) {
          return error;
        }

        return commitResult(
          addCartLine(
            get().lines,

            input
          )
        );
      },


      // Set a specific quantity.

      setQuantity: (
        variantId,

        quantity
      ) => {
        const error =
          requireReady();

        if (error) {
          return error;
        }

        return commitResult(
          updateCartLineQuantity(
            get().lines,

            variantId,

            quantity
          )
        );
      },


      // Increase product quantity.

      incrementItem: (variantId) => {
        const error =
          requireReady();

        if (error) {
          return error;
        }

        const quantity =
          getCartVariantQuantity(
            get().lines,

            variantId
          );

        if (quantity === 0) {
          return {
            ok: false,

            code:
              CART_ERROR_CODES.lineNotFound,
          };
        }

        return get().setQuantity(
          variantId,

          quantity + 1
        );
      },


      // Decrease product quantity.

      decrementItem: (variantId) => {
        const error =
          requireReady();

        if (error) {
          return error;
        }

        const quantity =
          getCartVariantQuantity(
            get().lines,

            variantId
          );

        if (quantity === 0) {
          return {
            ok: false,

            code:
              CART_ERROR_CODES.lineNotFound,
          };
        }

        if (quantity === 1) {
          return {
            ok: false,

            code:
              CART_ERROR_CODES.invalidQuantity,
          };
        }

        return get().setQuantity(
          variantId,

          quantity - 1
        );
      },


      // Remove item completely.

      removeItem: (variantId) => {
        const error =
          requireReady();

        if (error) {
          return error;
        }

        return commitResult(
          removeCartLine(
            get().lines,

            variantId
          )
        );
      },


      // Remove all products.

      clearCart: () => {
        const error =
          requireReady();

        if (error) {
          return error;
        }

        return commitResult({
          ok: true,

          lines: [],
        });
      },


      // Retrieve total number of units.

      getItemCount: () =>
        getCartItemCount(
          get().lines
        ),


      // Retrieve distinct product variant count.

      getLineCount: () =>
        getCartLineCount(
          get().lines
        ),


      // Retrieve selected variant quantity.

      getVariantQuantity: (variantId) =>
        getCartVariantQuantity(
          get().lines,

          variantId
        ),
    };
  });
}