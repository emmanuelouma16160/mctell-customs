"use client";

import {
  useEffect,

  useState,
} from "react";

import {
  useWishlist,

  useWishlistReady,
} from "./wishlist-provider";

// ==================================================
// CURRENT SAVED PRODUCT INFORMATION
// ==================================================

export function useWishlistProducts() {
  const ready =
    useWishlistReady();

  const entries =
    useWishlist(
      (state) => state.entries
    );

  const [
    refreshVersion,

    setRefreshVersion,
  ] = useState(0);

  const [
    response,

    setResponse,
  ] = useState(null);

  useEffect(() => {
    if (
      !ready ||

      entries.length === 0
    ) {
      return;
    }

    const controller =
      new AbortController();

    let active = true;

    async function loadProducts() {
      try {
        const result =
          await fetch(
            "/api/wishlist/resolve",

            {
              method: "POST",

              headers: {
                "Content-Type":
                  "application/json",
              },

              body:
                JSON.stringify({
                  entries,
                }),

              cache:
                "no-store",

              signal:
                controller.signal,
            }
          );

        const data =
          await result.json();

        if (
          !result.ok ||

          data.ok !== true ||

          !Array.isArray(data.items)
        ) {
          throw new Error(
            "Wishlist unavailable"
          );
        }

        if (active) {
          setResponse({
            entries,

            refreshVersion,

            items:
              data.items,

            error: null,
          });
        }

      } catch {
        if (
          active &&

          !controller.signal.aborted
        ) {
          setResponse({
            entries,

            refreshVersion,

            items: [],

            error:
              "Unable to retrieve saved products. Please try again.",
          });
        }
      }
    }

    loadProducts();

    return () => {
      active = false;

      controller.abort();
    };

  }, [
    ready,

    entries,

    refreshVersion,
  ]);

  const current =
    response?.entries === entries &&

    response?.refreshVersion ===
      refreshVersion

      ? response

      : null;

  return {
    ready,

    entries,

    items:
      current?.items ?? [],

    error:
      current?.error ?? null,

    loading:
      ready &&

      entries.length > 0 &&

      current === null,

    refresh: () =>
      setRefreshVersion(
        (value) => value + 1
      ),
  };
}