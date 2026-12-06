
"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth/require-staff";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({
  id: z.string().uuid(),
  kind: z.enum(["category", "brand"]),
  name: z.string().trim().min(1).max(100),
  slug: z.string().trim().min(1).max(100)
    .regex(
      /^[a-z0-9]+(-[a-z0-9]+)*$/,
      "Use lowercase letters, numbers and hyphens."
    ),
  description: z.string().trim().max(500),
  updatedAt: z.string().max(64).refine(
    value => Number.isFinite(Date.parse(value)),
    "Invalid record version."
  ),
});

export async function updateClassification(
  previousState,
  formData
) {
  await requireStaff(["owner"]);

  const result = schema.safeParse({
    id: formData.get("id"),
    kind: formData.get("kind"),
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    updatedAt: formData.get("updatedAt"),
  });

  if (!result.success) {
    return {
      error: result.error.issues[0].message,
      success: "",
    };
  }

  const values = result.data;

  const table = values.kind === "category"
    ? "categories"
    : "brands";

  const supabase = await createClient();

  const { data, error } = await supabase
    .from(table)
    .update({
      name: values.name,
      slug: values.slug,
      description: values.description || null,
    })
    .eq("id", values.id)
    .eq("updated_at", values.updatedAt)
    .select("id, updated_at")
    .maybeSingle();

  if (error) {
    console.error("Classification update failed:", error.code);

    return {
      error: error.code === "23505"
        ? "This name or slug is already in use."
        : error.code === "42501"
          ? "You do not have permission."
          : "Unable to update this record.",
      success: "",
    };
  }

  if (!data) {
    return {
      error: "This record has changed or no longer exists. Reload the page before editing.",
      success: "",
    };
  }

  revalidatePath("/admin/products/setup");
  revalidatePath("/admin/products");
  revalidatePath("/admin/products/new");
  revalidatePath("/admin/products/[productId]", "page");
  revalidatePath("/admin");

  return {
    error: "",
    success: `${values.name} updated successfully.`,
    updatedAt: data.updated_at,
  };
}
