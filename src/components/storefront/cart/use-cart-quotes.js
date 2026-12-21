"use client";

import {
  useEffect,
  useState,
} from "react";

import {
  useCart,
  useCartReady,
} from "./cart-provider";

const QUOTATION_DELAY_MS = 300;


export function useCartQuotes() {
  const hydrated =
    useCartReady();

  const lines =
    useCart(
      (state) => state.lines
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
      !hydrated ||
      lines.length === 0
    ) {
      return;
    }

    const controller =
      new AbortController();

    let active = true;

    const timeout =
      setTimeout(async () => {
        try {
          const result =
            await fetch(
              "/api/cart/quote",
              {
                method: "POST",

                headers: {
                  "Content-Type":
                    "application/json",
                },

                body:
                  JSON.stringify({
                    lines,
                  }),

                cache: "no-store",

                signal:
                  controller.signal,
              }
            );

          const data =
            await result.json();

          if (
            !result.ok ||
            data.ok !== true ||
            !Array.isArray(data.items) ||
            !data.totals
          ) {
            throw new Error(
              "Quotation unavailable"
            );
          }

          if (active) {
            setResponse({
              lines,
              refreshVersion,
              data,
              error: null,
            });
          }

        } catch {
          if (
            active &&
            !controller.signal.aborted
          ) {
            setResponse({
              lines,

              refreshVersion,

              data: null,

              error:
                "Unable to retrieve current prices. Please try again.",
            });
          }
        }
      }, QUOTATION_DELAY_MS);

    return () => {
      active = false;

      clearTimeout(timeout);

      controller.abort();
    };

  }, [
    hydrated,
    lines,
    refreshVersion,
  ]);


  const currentResponse =
    response?.lines === lines &&
    response?.refreshVersion ===
      refreshVersion

      ? response

      : null;


  return {
    lines,

    hydrated,

    loading:
      hydrated &&
      lines.length > 0 &&
      currentResponse === null,

    data:
      currentResponse?.data ?? null,

    error:
      currentResponse?.error ?? null,

    refresh: () =>
      setRefreshVersion(
        (current) => current + 1
      ),
  };
}