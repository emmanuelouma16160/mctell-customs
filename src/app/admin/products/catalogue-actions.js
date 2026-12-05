
"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { requireStaff } from "@/lib/auth/require-staff";
import { createClient } from "@/lib/supabase/server";


// Category and brand validation

const classificationSchema = z.object({
  kind: z.enum(["category", "brand"]),
  name: z.string().trim().min(1).max(100),
  slug: z.string().trim().max(100),
  description: z.string().trim().max(500),
});


function generateSlug(name) {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100)
    .replace(/-+$/g, "");
}


// Create a category or brand

export async function createClassification(
  previousState,
  formData
) {

  await requireStaff(["owner"]);

  const result = classificationSchema.safeParse({
    kind: formData.get("kind"),
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description"),
  });

  if (!result.success) {
    return {
      error: "Enter a valid name, slug and description.",
      success: "",
    };
  }

  const values = result.data;

  const slug = values.slug || generateSlug(values.name);

  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    return {
      error: "Use a valid slug containing lowercase letters, numbers and hyphens.",
      success: "",
    };
  }

  const table = values.kind === "category"
    ? "categories"
    : "brands";

  const supabase = await createClient();

  const { error } = await supabase
    .from(table)
    .insert({
      name: values.name,
      slug,
      description: values.description || null,
      is_active: true,
    });

  if (error) {

    console.error("Classification creation failed:", {
      code: error.code,
    });

    if (error.code === "23505") {
      return {
        error: "This name or slug is already in use.",
        success: "",
      };
    }

    if (error.code === "42501") {
      return {
        error: "You do not have permission to perform this action.",
        success: "",
      };
    }

    return {
      error: `Unable to create ${values.kind}. Check the submitted information.`,
      success: "",
    };
  }

  revalidatePath("/admin/products");
  revalidatePath("/admin/products/new");
  revalidatePath("/admin/products/setup");
  revalidatePath("/admin");

  return {
    error: "",
    success: `${values.name} was created successfully.`,
  };
}


// Product archive validation

const archiveSchema = z.object({
  productId: z.string().uuid(),

  updatedAt: z.string()
    .max(64)
    .refine(
      value => Number.isFinite(Date.parse(value))
    ),

  operation: z.enum(["archive", "restore"]),
});


// Archive or restore an existing product

export async function changeProductArchive(
  previousState,
  formData
) {

  await requireStaff(["owner"]);

  const result = archiveSchema.safeParse({
    productId: formData.get("productId"),
    updatedAt: formData.get("updatedAt"),
    operation: formData.get("operation"),
  });

  if (!result.success) {
    return {
      error: "Invalid product request.",
    };
  }

  const values = result.data;

  const supabase = await createClient();

  const { data, error } = await supabase.rpc(
    "set_product_archived",
    {
      p_product_id: values.productId,
      p_expected_updated_at: values.updatedAt,
      p_archive: values.operation === "archive",
    }
  );

  if (error) {

    console.error("Product archive action failed:", {
      code: error.code,
    });

    if (
      error.code === "P0001" &&
      error.message === "PRODUCT_VERSION_CONFLICT"
    ) {
      return {
        error: "This product has changed. Refresh the page and try again.",
      };
    }

    if (error.code === "42501") {
      return {
        error: "You do not have permission to perform this action.",
      };
    }

    return {
      error: "Unable to update the product status.",
    };
  }

  if (!data) {
    return {
      error: "The operation could not be confirmed.",
    };
  }

  revalidatePath("/admin/products");

  revalidatePath(
    `/admin/products/${values.productId}`
  );

  revalidatePath("/admin");

  redirect(
    values.operation === "archive"
      ? "/admin/products?notice=archived"
      : "/admin/products?notice=restored"
  );
}
