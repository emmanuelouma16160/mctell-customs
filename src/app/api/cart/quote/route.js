import {
  normalizeCartLines,
} from "@/lib/cart/cart-engine";

import {
  calculateCartTotals,
} from "@/lib/cart/cart-totals";

import {
  getPurchaseQuote,
} from "@/lib/purchasing/quotes";

const MAXIMUM_REQUEST_BYTES =
  65536;

const QUOTE_BATCH_SIZE = 4;


function jsonResponse(
  body,
  status = 200
) {
  return Response.json(body, {
    status,

    headers: {
      "Cache-Control":
        "no-store, max-age=0",

      "X-Content-Type-Options":
        "nosniff",
    },
  });
}


async function readRequestBody(request) {
  const contentType =
    request.headers
      .get("content-type")
      ?.split(";")[0]
      .trim()
      .toLowerCase();

  if (
    contentType !== "application/json"
  ) {
    return {
      ok: false,
      status: 415,
      code: "UNSUPPORTED_CONTENT_TYPE",
    };
  }

  const declaredLength =
    request.headers.get(
      "content-length"
    );

  if (declaredLength !== null) {
    if (!/^\d+$/.test(declaredLength)) {
      return {
        ok: false,
        status: 400,
        code: "INVALID_REQUEST_LENGTH",
      };
    }

    if (
      Number(declaredLength) >
      MAXIMUM_REQUEST_BYTES
    ) {
      return {
        ok: false,
        status: 413,
        code: "REQUEST_TOO_LARGE",
      };
    }
  }

  if (!request.body) {
    return {
      ok: false,
      status: 400,
      code: "EMPTY_REQUEST",
    };
  }

  const reader =
    request.body.getReader();

  const decoder =
    new TextDecoder("utf-8", {
      fatal: true,
    });

  let totalBytes = 0;

  let text = "";

  try {
    while (true) {
      const {
        done,
        value,
      } = await reader.read();

      if (done) {
        break;
      }

      totalBytes += value.byteLength;

      if (
        totalBytes >
          MAXIMUM_REQUEST_BYTES
      ) {
        await reader.cancel();

        return {
          ok: false,
          status: 413,
          code: "REQUEST_TOO_LARGE",
        };
      }

      text += decoder.decode(value, {
        stream: true,
      });
    }

    text += decoder.decode();

    return {
      ok: true,
      body: JSON.parse(text),
    };

  } catch {
    return {
      ok: false,
      status: 400,
      code: "INVALID_JSON",
    };

  } finally {
    reader.releaseLock();
  }
}


export async function POST(request) {
  const parsed =
    await readRequestBody(request);

  if (!parsed.ok) {
    return jsonResponse(
      {
        ok: false,
        code: parsed.code,
      },
      parsed.status
    );
  }

  const body =
    parsed.body;

  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    return jsonResponse(
      {
        ok: false,
        code: "INVALID_CART",
      },
      400
    );
  }

  const lines =
    normalizeCartLines(body.lines);

  if (lines === null) {
    return jsonResponse(
      {
        ok: false,
        code: "INVALID_CART",
      },
      400
    );
  }

  try {
    const items = [];

    for (
      let index = 0;
      index < lines.length;
      index += QUOTE_BATCH_SIZE
    ) {
      if (request.signal.aborted) {
        return jsonResponse(
          {
            ok: false,
            code: "REQUEST_CANCELLED",
          },
          400
        );
      }

      const batch =
        lines.slice(
          index,
          index + QUOTE_BATCH_SIZE
        );

      const results =
        await Promise.all(
          batch.map(async (line) => ({
            line,

            quote:
              await getPurchaseQuote(line),
          }))
        );

      items.push(...results);
    }

    const totals =
      calculateCartTotals(
        lines,
        items.map(
          (item) => item.quote
        )
      );

    return jsonResponse({
      ok: true,

      items,

      totals,

      allItemsAvailable:
        totals.ok,

      stockQuantityVerified:
        false,

      quotedAt:
        new Date().toISOString(),
    });

  } catch {
    console.error(
      "[Cart] Unable to retrieve quotations."
    );

    return jsonResponse(
      {
        ok: false,

        code:
          "QUOTATION_UNAVAILABLE",
      },
      503
    );
  }
}