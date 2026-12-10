
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

const allowedFilters = [
  "all",
  "missing",
  "recorded",
  "loss",
];

const allowedSorts = [
  "name",
  "cost-high",
  "cost-low",
  "profit-high",
  "profit-low",
];

export default function CostFilters({
  initialSearch = "",
  initialFilter = "all",
  initialSort = "name",
}) {
  const router = useRouter();

  const [isPending, startTransition] =
    useTransition();

  const [search, setSearch] = useState(
    initialSearch
  );

  const [filter, setFilter] = useState(
    allowedFilters.includes(initialFilter)
      ? initialFilter
      : "all"
  );

  const [sort, setSort] = useState(
    allowedSorts.includes(initialSort)
      ? initialSort
      : "name"
  );

  function applyFilters(event) {
    event.preventDefault();

    const params = new URLSearchParams();

    const normalizedSearch = search
      .trim()
      .slice(0, 100);

    if (normalizedSearch) {
      params.set("q", normalizedSearch);
    }

    if (filter !== "all") {
      params.set("filter", filter);
    }

    if (sort !== "name") {
      params.set("sort", sort);
    }

    const query = params.toString();

    startTransition(() => {
      router.push(
        query
          ? `/admin/inventory/costs?${query}`
          : "/admin/inventory/costs"
      );
    });
  }

  function clearFilters() {
    setSearch("");
    setFilter("all");
    setSort("name");

    startTransition(() => {
      router.push("/admin/inventory/costs");
    });
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5">
        <h2 className="text-lg font-bold text-slate-900">
          Find product variants
        </h2>

        <p className="mt-1 text-sm text-slate-600">
          Search and filter products by their
          purchase cost and profitability.
        </p>
      </div>

      <form
        onSubmit={applyFilters}
        aria-busy={isPending}
        className="space-y-4"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="xl:col-span-2">
            <label
              htmlFor="cost-search"
              className="mb-2 block text-sm font-semibold text-slate-800"
            >
              Search products
            </label>

            <input
              id="cost-search"
              type="search"
              maxLength={100}
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Product name, variant or SKU"
              disabled={isPending}
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="cost-status"
              className="mb-2 block text-sm font-semibold text-slate-800"
            >
              Cost status
            </label>

            <select
              id="cost-status"
              value={filter}
              onChange={(event) =>
                setFilter(event.target.value)
              }
              disabled={isPending}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            >
              <option value="all">
                All variants
              </option>

              <option value="missing">
                Missing purchase cost
              </option>

              <option value="recorded">
                Recorded purchase cost
              </option>

              <option value="loss">
                Negative gross profit
              </option>
            </select>
          </div>

          <div>
            <label
              htmlFor="cost-sort"
              className="mb-2 block text-sm font-semibold text-slate-800"
            >
              Sort by
            </label>

            <select
              id="cost-sort"
              value={sort}
              onChange={(event) =>
                setSort(event.target.value)
              }
              disabled={isPending}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            >
              <option value="name">
                Product name
              </option>

              <option value="cost-high">
                Highest purchase cost
              </option>

              <option value="cost-low">
                Lowest purchase cost
              </option>

              <option value="profit-high">
                Highest gross profit
              </option>

              <option value="profit-low">
                Lowest gross profit
              </option>
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={clearFilters}
            disabled={isPending}
            className="rounded-lg border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          >
            Clear filters
          </button>

          <button
            type="submit"
            disabled={isPending}
            className="rounded-lg bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending
              ? "Applying filters..."
              : "Apply filters"}
          </button>
        </div>

        <p
          role="status"
          aria-live="polite"
          className="text-xs text-slate-500"
        >
          {isPending
            ? "Retrieving matching product variants..."
            : "Use the filters to narrow your financial records."}
        </p>
      </form>
    </section>
  );
}
