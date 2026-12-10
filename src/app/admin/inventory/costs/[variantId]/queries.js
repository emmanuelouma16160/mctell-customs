
import "server-only";

import { z } from "zod";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireStaff } from "@/lib/auth/require-staff";

export const HISTORY_PAGE_SIZE = 20;

const variantIdSchema = z.string().uuid();

export function normalizeHistoryPage(value) {
  if (
    typeof value !== "string" ||
    !/^\d+$/.test(value)
  ) {
    return 1;
  }

  const page = Number(value);

  if (
    !Number.isSafeInteger(page) ||
    page < 1
  ) {
    return 1;
  }

  return Math.min(page, 100000);
}

export async function getVariantCostDetails(
  variantId,
  historyPage = 1
) {
  await requireStaff(["owner"]);

  const parsedId =
    variantIdSchema.safeParse(variantId);

  if (!parsedId.success) {
    notFound();
  }

  const supabase = await createClient();

  const { data: variant, error: variantError } =
    await supabase
      .from("admin_variant_profitability")
      .select(`
        variant_id,
        product_id,
        product_name,
        variant_name,
        sku,
        variant_is_active,
        product_is_active,
        archived_at,
        on_hand,
        reserved,
        available,
        retail_price,
        sale_price,
        effective_price,
        unit_cost,
        cost_updated_at,
        has_cost,
        retail_profit_per_unit,
        gross_profit_per_unit,
        gross_margin_pct,
        markup_pct,
        below_cost,
        physical_cost_value,
        potential_revenue,
        potential_gross_profit
      `)
      .eq("variant_id", parsedId.data)
      .maybeSingle();

  if (variantError) {
    console.error(
      "Variant profitability query failed:",
      variantError.code
    );

    throw new Error(
      "Unable to retrieve variant financial information."
    );
  }

  if (!variant) {
    notFound();
  }

  const start =
    (historyPage - 1) * HISTORY_PAGE_SIZE;

  const end =
    start + HISTORY_PAGE_SIZE - 1;

  const {
    data: history,
    error: historyError,
    count,
  } = await supabase
    .from("variant_cost_history")
    .select(
      `
        id,
        variant_id,
        previous_cost,
        previous_updated_at,
        new_cost,
        note,
        performed_by,
        created_at
      `,
      {
        count: "exact",
      }
    )
    .eq("variant_id", parsedId.data)
    .order("created_at", {
      ascending: false,
    })
    .order("id", {
      ascending: false,
    })
    .range(start, end);

  if (historyError) {
    console.error(
      "Purchase cost history query failed:",
      historyError.code
    );

    throw new Error(
      "Unable to retrieve purchase cost history."
    );
  }

  const historyCount = count ?? 0;

  const historyTotalPages = Math.max(
    1,
    Math.ceil(
      historyCount / HISTORY_PAGE_SIZE
    )
  );

  return {
    variant,
    history: history ?? [],
    historyCount,
    historyPage,
    historyTotalPages,
  };
}
