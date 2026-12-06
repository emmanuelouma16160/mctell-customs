"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";

import { requireStaff } from "@/lib/auth/require-staff";
import { createClient } from "@/lib/supabase/server";


const quantitySchema = z.string()

  .trim()

  .regex(
    /^[1-9]\d{0,9}$/,
    "Enter a positive whole number."
  )

  .refine(
    value => Number(value) <= 1000000000,
    "Quantity exceeds the supported limit."
  );


const thresholdNumberSchema = z.string()

  .trim()

  .regex(
    /^\d{1,10}$/,
    "Enter a non-negative whole number."
  )

  .refine(
    value => Number(value) <= 1000000000,
    "Threshold exceeds the supported limit."
  );


const movementSchema = z.object({

  variantId: z.string().uuid(),

  requestId: z.string().uuid(),

  reason: z.enum([
    "opening_stock",
    "purchase",
    "return",
    "damage",
    "external_sale",
    "correction",
  ]),

  quantity: quantitySchema,

  correctionDirection: z.enum([
    "increase",
    "decrease",
  ]),

  note: z.string()
    .trim()
    .min(1, "Enter a stock movement note.")
    .max(500),

});


const thresholdSchema = z.object({

  variantId: z.string().uuid(),

  expectedThreshold: thresholdNumberSchema,

  newThreshold: thresholdNumberSchema,

});


function refreshInventory(variantId) {

  revalidatePath("/admin/inventory");

  revalidatePath(
    `/admin/inventory/${variantId}`
  );

  revalidatePath("/admin/products");

  revalidatePath("/admin");

}


// ==================================================
// RECORD A STOCK MOVEMENT
// ==================================================

export async function recordInventoryMovement(input) {

  await requireStaff(["owner"]);

  const result = movementSchema.safeParse(input);

  if (!result.success) {

    return {
      ok: false,
      retry: false,
      message: result.error.issues[0].message,
    };

  }

  const values = result.data;

  const quantity = Number(values.quantity);

  const decreasesStock =

    values.reason === "damage"

    || values.reason === "external_sale"

    || (

      values.reason === "correction"

      && values.correctionDirection === "decrease"

    );


  const delta = decreasesStock

    ? -quantity

    : quantity;


  const supabase = await createClient();


  const { data, error } = await supabase.rpc(

    "admin_record_stock_movement",

    {

      p_variant_id: values.variantId,

      p_delta: delta,

      p_reason: values.reason,

      p_note: values.note,

      p_request_id: values.requestId,

    }

  );


  if (error) {

    console.error(
      "Inventory movement failed:",
      error.code
    );


    if (error.code === "42501") {

      return {
        ok: false,
        retry: false,
        message: "You do not have inventory management permission.",
      };

    }


    if (error.code === "22023") {

      return {
        ok: false,
        retry: false,
        message: error.message,
      };

    }


    if (
      error.code === "23514"
      || error.code === "22003"
      || error.code === "23503"
      || error.code === "23502"
    ) {

      return {
        ok: false,
        retry: false,
        message:
          "Adjustment rejected. Check the current balance, available stock and submitted quantity.",
      };

    }


    if (
      error.code === "23505"
      || error.code === "P0001"
    ) {

      return {
        ok: false,
        retry: false,
        message:
          "The stock operation was rejected. Review the available balance and movement history before submitting another adjustment.",
      };

    }


    return {
      ok: false,
      retry: true,
      message:
        "The stock operation could not be confirmed. Retry the same request to avoid duplicate stock movements.",
    };

  }


  if (
    !data
    || String(data).toLowerCase()
       !== values.requestId.toLowerCase()
  ) {

    return {
      ok: false,
      retry: true,
      message:
        "Movement confirmation was incomplete. Retry the same request.",
    };

  }


  refreshInventory(values.variantId);


  return {

    ok: true,

    retry: false,

    message: "Stock movement recorded successfully.",

    movementId: data,

  };

}


// ==================================================
// UPDATE LOW-STOCK THRESHOLD
// ==================================================

export async function updateLowStockThreshold(input) {

  await requireStaff(["owner"]);

  const result = thresholdSchema.safeParse(input);

  if (!result.success) {

    return {
      ok: false,
      message: result.error.issues[0].message,
    };

  }


  const values = result.data;

  const supabase = await createClient();


  const { data, error } = await supabase.rpc(

    "admin_set_low_stock_threshold",

    {

      p_variant_id: values.variantId,

      p_expected_threshold:
        Number(values.expectedThreshold),

      p_new_threshold:
        Number(values.newThreshold),

    }

  );


  if (error) {

    console.error(
      "Low-stock threshold update failed:",
      error.code
    );


    if (
      error.code === "P0001"

      && error.message ===
        "THRESHOLD_VERSION_CONFLICT"
    ) {

      return {
        ok: false,
        message:
          "The threshold changed in another session. Refresh the page and review the latest value.",
      };

    }


    if (error.code === "42501") {

      return {
        ok: false,
        message: "Inventory access denied.",
      };

    }


    if (error.code === "22023") {

      return {
        ok: false,
        message: error.message,
      };

    }


    return {
      ok: false,
      message:
        "Threshold update could not be confirmed. Refresh the page before retrying.",
    };

  }


  if (
    data === null
    || data === undefined
    || Number(data) !== Number(values.newThreshold)
  ) {

    return {
      ok: false,
      message: "The threshold update could not be confirmed.",
    };

  }


  refreshInventory(values.variantId);


  return {

    ok: true,

    threshold: Number(data),

    message: "Low-stock threshold updated successfully.",

  };

}