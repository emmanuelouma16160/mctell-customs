
"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { requireStaff } from "@/lib/auth/require-staff";
import { createClient } from "@/lib/supabase/server";


// Product validation schema

const productSchema = z.object({

  name: z
    .string()
    .trim()
    .min(1, "Product name is required.")
    .max(250, "Product name is too long."),

  slug: z
    .string()
    .trim()
    .max(250)
    .regex(
      /^[a-z0-9]+(-[a-z0-9]+)*$/,
      "Use lowercase letters, numbers and hyphens for the slug."
    ),

  categoryId: z
    .string()
    .uuid("Select a valid category."),

  brandId: z.union([
    z.string().uuid("Select a valid brand."),
    z.literal(""),
  ]),

  shortDescription: z
    .string()
    .trim()
    .max(
      500,
      "Short description must not exceed 500 characters."
    ),

  sku: z
    .string()
    .trim()
    .regex(
      /^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/,
      "Enter a valid SKU using letters, numbers, dots, hyphens or underscores."
    ),

  variantName: z
    .string()
    .trim()
    .min(1, "Variant name is required.")
    .max(150),

  retailPrice: z
    .string()
    .trim()
    .regex(
      /^\d{1,10}(\.\d{1,2})?$/,
      "Enter a valid retail price with up to two decimal places."
    )
    .refine(
      (value) =>
        Number(value) >= 0.01 &&
        Number(value) <= 9999999999.99,
      "Retail price must be greater than zero and within the allowed range."
    ),

});


// Create a new draft product

export async function createProduct(
  previousState,
  formData
) {

  // 1. Verify the administrator

  await requireStaff(["owner"]);


  // 2. Validate submitted information

  const result = productSchema.safeParse({

    name: formData.get("name"),

    slug: formData.get("slug"),

    categoryId: formData.get("categoryId"),

    brandId: formData.get("brandId"),

    shortDescription: formData.get("shortDescription"),

    sku: formData.get("sku"),

    variantName: formData.get("variantName"),

    retailPrice: formData.get("retailPrice"),

  });


  if (!result.success) {

    return {
      error: result.error.issues[0].message,
    };

  }


  const values = result.data;


  // 3. Initialize the authenticated Supabase client

  const supabase = await createClient();


  // 4. Execute our transactional database function

  const { data, error } = await supabase.rpc(
    "create_product_draft",
    {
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


  // 5. Handle database errors safely

  if (error) {

    console.error("Product creation failed:", {
      code: error.code,
      message: error.message,
    });


    if (error.code === "23505") {

      return {
        error: "A product slug or SKU already exists. Use a unique value.",
      };

    }


    if (error.code === "42501") {

      return {
        error: "You do not have permission to create products.",
      };

    }


    if (error.code === "22023") {

      return {
        error: error.message,
      };

    }


    if (error.code === "23503") {

      return {
        error: "The selected category or brand is no longer available.",
      };

    }


    return {
      error: "Unable to create the product. Please try again.",
    };

  }


  // 6. Confirm successful creation

  if (!data) {

    return {
      error: "Product creation could not be confirmed.",
    };

  }


  // 7. Refresh the relevant pages

  revalidatePath("/admin/products");
  revalidatePath("/admin");


  // 8. Return to the product catalogue

  redirect("/admin/products");

}
