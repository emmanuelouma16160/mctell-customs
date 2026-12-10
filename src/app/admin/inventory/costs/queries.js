
import "server-only";

import { createClient } from "@/lib/supabase/server";
import { requireStaff } from "@/lib/auth/require-staff";

export const PAGE_SIZE = 20;

const SORT_OPTIONS = {
  name: {
    column: "product_name",
    ascending: true,
  },

  "cost-high": {
    column: "unit_cost_sort",
    ascending: false,
  },

  "cost-low": {
    column: "unit_cost_sort",
    ascending: true,
  },

  "profit-high": {
    column: "gross_profit_sort",
    ascending: false,
  },

  "profit-low": {
    column: "gross_profit_sort",
    ascending: true,
  },
};

const ALLOWED_FILTERS = [
  "all",
  "missing",
  "recorded",
  "loss",
];

function getString(value) {
  return typeof value === "string"
    ? value
    : "";
}

export function normalizeCostSearchParams(
  params = {}
) {
  const search = getString(params.q)
    .trim()
    .slice(0, 100)
    .replace(/[^\p{L}\p{N}\s.-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

  const requestedFilter = getString(
    params.filter
  );

  const requestedSort = getString(
    params.sort
  );

  const rawPage = getString(params.page);

  const parsedPage = /^\d+$/.test(rawPage)
    ? Number(rawPage)
    : 1;

  return {
    search,

    filter: ALLOWED_FILTERS.includes(
      requestedFilter
    )
      ? requestedFilter
      : "all",

    sort: Object.hasOwn(
      SORT_OPTIONS,
      requestedSort
    )
      ? requestedSort
      : "name",

    page:
      Number.isSafeInteger(parsedPage) &&
      parsedPage > 0
        ? Math.min(parsedPage, 100000)
        : 1,
  };
}

export async function getCostDashboard(
  options
) {
  await requireStaff(["owner"]);

  const supabase = await createClient();

  const {
    search,
    filter,
    sort,
    page,
  } = options;

  const selectedSort =
    SORT_OPTIONS[sort] ??
    SORT_OPTIONS.name;

  const start = (page - 1) * PAGE_SIZE;

  const end = start + PAGE_SIZE - 1;

  let query = supabase
    .from("admin_cost_dashboard")
    .select("*", {
      count: "exact",
    })
    .is("archived_at", null);

  if (search) {
    const pattern = `*${search}*`;

    query = query.or(
      [
        `product_name.ilike.${pattern}`,
        `variant_name.ilike.${pattern}`,
        `sku.ilike.${pattern}`,
      ].join(",")
    );
  }

  if (filter === "missing") {
    query = query.is("unit_cost_sort", null);
  }

  if (filter === "recorded") {
    query = query.not(
      "unit_cost_sort",
      "is",
      null
    );
  }

  if (filter === "loss") {
    query = query.lt(
      "gross_profit_sort",
      0
    );
  }

  query = query
    .order(selectedSort.column, {
      ascending: selectedSort.ascending,
      nullsFirst: false,
    })
    .order("variant_id", {
      ascending: true,
    })
    .range(start, end);

  const [summaryResult, productsResult] =
    await Promise.all([
      supabase.rpc("admin_cost_summary"),
      query,
    ]);

  if (summaryResult.error) {
    console.error(
      "Cost summary error:",
      summaryResult.error.code,
      summaryResult.error.message
    );

    throw new Error(
      "Unable to load the financial summary."
    );
  }

  if (productsResult.error) {
    console.error(
      "Cost dashboard error:",
      productsResult.error.code,
      productsResult.error.message
    );

    throw new Error(
      "Unable to load product cost records."
    );
  }

  const summary = summaryResult.data;

  if (
    !summary ||
    typeof summary !== "object" ||
    Array.isArray(summary)
  ) {
    throw new Error(
      "Unexpected financial summary response."
    );
  }

  const totalCount =
    productsResult.count ?? 0;

  return {
    summary,
    products: productsResult.data ?? [],
    totalCount,

    totalPages: Math.max(
      1,
      Math.ceil(totalCount / PAGE_SIZE)
    ),

    page,
  };
}
