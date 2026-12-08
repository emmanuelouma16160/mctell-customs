"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";

import { requireStaff } from "@/lib/auth/require-staff";
import { createClient } from "@/lib/supabase/server";


const schema = z.object({

  variantId: z.string().uuid(),

  requestId: z.string().uuid(),

  expectedUpdatedAt: z.union([

    z.null(),

    z.string().max(80).refine(
      value => Number.isFinite(Date.parse(value)),
      "Invalid cost version."
    ),

  ]),

  unitCost: z.string()
    .trim()
    .regex(
      /^\d{1,10}(\.\d{1,2})?$/,
      "Enter a valid amount with up to two decimal places."
    )
    .refine(
      value =>
        Number(value) >= 0.01 &&
        Number(value) <= 9999999999.99,
      "Purchase cost must be greater than zero."
    ),

  note: z.string()
    .trim()
    .min(1, "Enter a reason for the cost change.")
    .max(500),

});


export async function savePurchaseCost(input) {

  await requireStaff(["owner"]);

  const parsed = schema.safeParse(input);

  if (!parsed.success) {

    return {
      ok: false,
      retry: false,
      message: parsed.error.issues[0].message,
    };

  }

  const values = parsed.data;

  const supabase = await createClient();

  const { data, error } = await supabase.rpc(

    "save_variant_unit_cost",

    {
      p_variant_id: values.variantId,

      p_expected_updated_at: values.expectedUpdatedAt,

      p_unit_cost: values.unitCost,

      p_note: values.note,

      p_request_id: values.requestId,
    }

  );


  if (error) {

    console.error(
      "Purchase cost update failed:",
      error.code
    );

    if (error.code === "42501") {

      return {
        ok: false,
        retry: false,
        message: "You do not have permission to manage purchase costs.",
      };

    }

    if (
      error.code === "P0001" &&
      error.message === "COST_VERSION_CONFLICT"
    ) {

      return {
        ok: false,
        retry: false,
        message: "Another session changed this cost. Reload the page before saving.",
      };

    }

    if (
      error.code === "P0001" &&
      error.message === "COST_REQUEST_CONFLICT"
    ) {

      return {
        ok: false,
        retry: false,
        message: "This request identifier has already been used. Review the cost history.",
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
      error.code === "23514" ||
      error.code === "22003" ||
      error.code === "23503" ||
      error.code === "23502"
    ) {

      return {
        ok: false,
        retry: false,
        message: "The purchase cost does not meet the database requirements.",
      };

    }

    return {
      ok: false,
      retry: true,
      message: "The cost update could not be confirmed. Retry the same request.",
    };

  }


  if (
    !data ||
    String(data).toLowerCase() !==
      values.requestId.toLowerCase()
  ) {

    return {
      ok: false,
      retry: true,
      message: "Incomplete confirmation. Retry this same request.",
    };

  }


  revalidatePath("/admin/inventory/costs");

  revalidatePath(
    `/admin/inventory/costs/${values.variantId}`
  );


  return {
    ok: true,
    retry: false,
    message: "Purchase cost saved successfully.",
  };

}