// ==================================================
// MCTELL CUSTOMS
// PERSISTENT SHOPPING CART STORAGE
// ==================================================

import {
  CART_STORAGE_KEY,

  CART_STORAGE_VERSION,

  CART_MAXIMUM_STORAGE_LENGTH,

  CART_STORAGE_STATUS,
} from "./constants.js";

import {
  normalizeCartLines,
} from "./cart-engine.js";


// ==================================================
// SERIALIZE CART
// ==================================================

export function serializeCart(lines) {
  const safeLines =
    normalizeCartLines(lines);

  if (safeLines === null) {
    return null;
  }

  return JSON.stringify({
    version:
      CART_STORAGE_VERSION,

    lines:
      safeLines,
  });
}


// ==================================================
// DESERIALIZE AND VALIDATE STORED CART
// ==================================================

export function deserializeCart(raw) {
  if (
    typeof raw !== "string" ||

    raw.length === 0 ||

    raw.length >
      CART_MAXIMUM_STORAGE_LENGTH
  ) {
    return null;
  }

  try {
    const parsed =
      JSON.parse(raw);

    if (
      !parsed ||

      typeof parsed !== "object" ||

      Array.isArray(parsed) ||

      parsed.version !==
        CART_STORAGE_VERSION
    ) {
      return null;
    }

    return normalizeCartLines(
      parsed.lines
    );

  } catch {
    return null;
  }
}


// ==================================================
// RESTORE CART FROM BROWSER STORAGE
// ==================================================

export function readStoredCart() {
  if (
    typeof window === "undefined"
  ) {
    return {
      lines: [],

      status:
        CART_STORAGE_STATUS.unavailable,
    };
  }

  try {
    const raw =
      window.localStorage.getItem(
        CART_STORAGE_KEY
      );

    if (raw === null) {
      return {
        lines: [],

        status:
          CART_STORAGE_STATUS.ready,
      };
    }

    const lines =
      deserializeCart(raw);

    if (lines === null) {
      return {
        lines: [],

        status:
          CART_STORAGE_STATUS.invalid,
      };
    }

    return {
      lines,

      status:
        CART_STORAGE_STATUS.ready,
    };

  } catch {
    return {
      lines: [],

      status:
        CART_STORAGE_STATUS.unavailable,
    };
  }
}


// ==================================================
// SAVE CART TO BROWSER STORAGE
// ==================================================

export function writeStoredCart(lines) {
  if (
    typeof window === "undefined"
  ) {
    return false;
  }

  const serialized =
    serializeCart(lines);

  if (serialized === null) {
    return false;
  }

  try {
    window.localStorage.setItem(
      CART_STORAGE_KEY,

      serialized
    );

    return true;

  } catch {
    return false;
  }
}