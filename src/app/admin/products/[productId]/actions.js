
"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { requireStaff } from "@/lib/auth/require-staff";
import { createClient } from "@/lib/supabase/server";


// Product editing validation

const editProductSchema = z.object({

  productId: z.string().uuid(
    "Invalid product identifier."
  ),

  updatedAt: z.string()
    .min(1)
    .max(64)
    .refine(
      value => Number.isFinite(Date.parse(value)),
      "Invalid product version."
    ),

  name: z.string()
    .trim()
    .min(1, "Product name is required.")
    .max(250),

  slug: z.string()
    .trim()
    .max(250)
    .regex(
      /^[a-z0-9]+(-[a-z0-9]+)*$/,
      "Use lowercase letters, numbers and hyphens."
    ),

  categoryId: z.string().uuid(
    "Select a valid category."
  ),

  brandId: z.union([
    z.string().uuid(),
    z.literal(""),
  ]),

  shortDescription: z.string()
    .trim()
    .max(500),

  description: z.string()
    .trim()
    .max(20000),

  specifications: z.string()
    .trim()
    .min(2)
    .max(12000),

  warrantyMonths: z.string()
    .trim()
    .refine(
      value =>
        value === "" ||
        (
          /^\d{1,3}$/.test(value) &&
          Number(value) <= 120
        ),
      "Warranty must be between 0 and 120 months."
    ),

  seoTitle: z.string()
    .trim()
    .max(70),

  seoDescription: z.string()
    .trim()
    .max(160),

});


// Update an existing product

export async function updateProduct(
  previousState,
  formData
) {

  // 1. Verify owner authorization

  await requireStaff(["owner"]);


  // 2. Validate the submitted information

  const result = editProductSchema.safeParse({

    productId: formData.get("productId"),

    updatedAt: formData.get("updatedAt"),

    name: formData.get("name"),

    slug: formData.get("slug"),

    categoryId: formData.get("categoryId"),

    brandId: formData.get("brandId"),

    shortDescription:
      formData.get("shortDescription"),

    description:
      formData.get("description"),

    specifications:
      formData.get("specifications"),

    warrantyMonths:
      formData.get("warrantyMonths"),

    seoTitle:
      formData.get("seoTitle"),

    seoDescription:
      formData.get("seoDescription"),

  });


  if (!result.success) {

    return {
      error: result.error.issues[0].message,
    };

  }


  const values = result.data;


  // 3. Parse technical specifications

  let specifications;

  try {

    specifications = JSON.parse(
      values.specifications
    );

  } catch {

    return {
      error: "Technical specifications must contain valid JSON.",
    };

  }


  // 4. Require a JSON object

  if (
    specifications === null ||
    typeof specifications !== "object" ||
    Array.isArray(specifications)
  ) {

    return {
      error: "Technical specifications must be a JSON object.",
    };

  }


  // 5. Initialize Supabase

  const supabase = await createClient();


  // 6. Execute the database editing function

  const { data, error } = await supabase.rpc(
    "update_product_draft",
    {

      p_product_id: values.productId,

      // Preserve the database timestamp exactly
      p_expected_updated_at: values.updatedAt,

      p_name: values.name,

      p_slug: values.slug,

      p_category_id: values.categoryId,

      p_brand_id: values.brandId || null,

      p_short_description:
        values.shortDescription,

      p_description:
        values.description,

      p_specifications:
        specifications,

      p_warranty_months:
        values.warrantyMonths === ""
          ? null
          : Number(values.warrantyMonths),

      p_seo_title:
        values.seoTitle,

      p_seo_description:
        values.seoDescription,

    }
  );


  // 7. Handle database errors

  if (error) {

    console.error("Product update failed:", {
      code: error.code,
    });


    if (
      error.code === "P0001" &&
      error.message === "PRODUCT_VERSION_CONFLICT"
    ) {

      return {

        error:
          "This product was changed after you opened the form. Copy any unsaved information, reload the page and review the latest changes before saving again.",

      };

    }


    if (error.code === "23505") {

      return {
        error: "Another product is already using this slug.",
      };

    }


    if (error.code === "42501") {

      return {
        error: "You do not have permission to edit products.",
      };

    }


    if (error.code === "22023") {

      return {
        error: error.message,
      };

    }


    if (
      error.code === "23503" ||
      error.code === "23514" ||
      error.code === "23502"
    ) {

      return {
        error: "The submitted information does not meet the database requirements. Review the category, brand and product details.",
      };

    }


    return {

      error: "Unable to update the product. Please try again.",

    };

  }


  // 8. Confirm successful database update

  if (!data) {

    return {
      error: "The product update could not be confirmed.",
    };

  }


  // 9. Refresh affected pages

  revalidatePath("/admin/products");

  revalidatePath(
    `/admin/products/${values.productId}`
  );


  // 10. Return to the updated product

  redirect(
    `/admin/products/${values.productId}?saved=1`
  );

}
