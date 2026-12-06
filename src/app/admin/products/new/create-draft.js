
"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";

import { requireStaff } from "@/lib/auth/require-staff";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({

  requestId: z.string().uuid(),

  name: z.string()
    .trim()
    .min(1)
    .max(250),

  slug: z.string()
    .trim()
    .max(250)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),

  categoryId: z.string().uuid(),

  brandId: z.union([
    z.string().uuid(),
    z.literal(""),
  ]),

  shortDescription: z.string()
    .trim()
    .max(500),

  sku: z.string()
    .trim()
    .regex(
      /^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/
    ),

  variantName: z.string()
    .trim()
    .min(1)
    .max(150),

  retailPrice: z.string()
    .trim()
    .regex(/^\d{1,10}(\.\d{1,2})?$/)
    .refine(
      value =>
        Number(value) >= 0.01 &&
        Number(value) <= 9999999999.99
    ),

});

export async function createDraftForPhotos(formData) {

  await requireStaff(["owner"]);

  const result = schema.safeParse(
    Object.fromEntries(
      Object.keys(schema.shape).map(
        key => [key, formData.get(key)]
      )
    )
  );

  if (!result.success) {
    return {
      error: `Invalid ${result.error.issues[0].path.join(" ")}. Review your product information.`,
    };
  }

  const values = result.data;

  const supabase = await createClient();

  const { data, error } = await supabase.rpc(
    "create_product_draft_once",
    {
      p_request_id: values.requestId,
      p_name: values.name,
      p_slug: values.slug,
      p_category_id: values.categoryId,
      p_brand_id: values.brandId || null,
      p_short_description: values.shortDescription,
      p_sku: values.sku.toUpperCase(),
      p_variant_name: values.variantName,
      p_retail_price: values.retailPrice,
    }
  );

  if (error) {

    console.error(
      "Draft creation failed:",
      error.code
    );

    if (error.code === "23505") {
      return {
        error: "This SKU or slug is already in use. Check the product catalogue before retrying.",
      };
    }

    if (error.code === "42501") {
      return {
        error: "Catalogue access denied.",
      };
    }

    if (
      error.code === "P0001" &&
      error.message === "DRAFT_REQUEST_CONFLICT"
    ) {
      return {
        error: "A draft request has already been saved with different details. Check the catalogue rather than creating another copy.",
      };
    }

    if (error.code === "22023") {
      return {
        error: error.message,
      };
    }

    return {
      error: "Draft creation could not be confirmed. Retry with the same details or check the catalogue.",
    };
  }

  if (!data) {
    return {
      error: "Draft creation returned no product identifier.",
    };
  }

  revalidatePath("/admin/products");
  revalidatePath("/admin");

  return {
    productId: data,
  };
}
