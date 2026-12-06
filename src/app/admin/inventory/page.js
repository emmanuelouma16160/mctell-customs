import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";

import { requireStaff } from "@/lib/auth/require-staff";
import { createClient } from "@/lib/supabase/server";


export const metadata = {

  title: "Inventory | Mctells Customs Admin",

  robots: {

    index: false,

    follow: false,

  },

};


const PAGE_SIZE = 25;


const formatNumber =
  new Intl.NumberFormat("en-KE");


const buttonClass =
  "rounded-lg border border-slate-300 bg-white px-4 py-3 text-center text-sm font-semibold text-slate-700 hover:border-sky-400 hover:text-sky-700";


const filters = [

  { value: "all", label: "Current inventory" },

  { value: "low", label: "Low stock" },

  { value: "out", label: "Out of stock" },

  { value: "archived", label: "Archived" },

];


function textParam(value) {

  return typeof value === "string"

    ? value

    : "";

}


// ==================================================
// APPLY INVENTORY FILTERS
// ==================================================

function applyScope(query, scope) {

  if (scope === "archived") {

    return query.not(
      "archived_at",
      "is",
      null
    );

  }


  let filtered = query.is(

    "archived_at",

    null

  );


  if (scope === "low") {

    filtered = filtered

      .eq("variant_is_active", true)

      .eq("is_low_stock", true)

      .gt("available", 0);

  }


  if (scope === "out") {

    filtered = filtered

      .eq("variant_is_active", true)

      .eq("available", 0);

  }


  return filtered;

}


// ==================================================
// INVENTORY STATUS
// ==================================================

function getStatus(row) {

  if (row.archived_at) {

    return {

      label: "Archived",

      className:
        "bg-slate-200 text-slate-700",

    };

  }


  if (!row.variant_is_active) {

    return {

      label: "Inactive variant",

      className:
        "bg-slate-200 text-slate-700",

    };

  }


  if (row.available === 0) {

    return {

      label: "Out of stock",

      className:
        "bg-red-100 text-red-800",

    };

  }


  if (row.is_low_stock) {

    return {

      label: "Low stock",

      className:
        "bg-amber-100 text-amber-800",

    };

  }


  return {

    label: "In stock",

    className:
      "bg-green-100 text-green-800",

  };

}


// ==================================================
// INDIVIDUAL INVENTORY CARD
// ==================================================

function InventoryCard({ row }) {

  const status = getStatus(row);


  return (

    <article className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">


      <div className="flex flex-wrap items-start justify-between gap-3">

        <div className="min-w-0">

          <h2 className="break-words text-lg font-bold text-slate-900">

            {row.product_name}

          </h2>

          <p className="mt-1 text-sm font-medium text-slate-600">

            {row.variant_name}

          </p>

          <p className="mt-1 break-all text-xs text-slate-500">

            SKU: {row.sku}

          </p>

        </div>


        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}>

          {status.label}

        </span>

      </div>


      <div className="mt-5 grid grid-cols-3 gap-2">

        <div className="min-w-0 rounded-lg bg-slate-50 p-3">

          <p className="text-xs text-slate-500">
            On hand
          </p>

          <p className="mt-2 break-all text-lg font-bold text-slate-900 sm:text-xl">

            {formatNumber.format(row.on_hand)}

          </p>

        </div>


        <div className="min-w-0 rounded-lg bg-amber-50 p-3">

          <p className="text-xs text-amber-800">
            Reserved
          </p>

          <p className="mt-2 break-all text-lg font-bold text-amber-900 sm:text-xl">

            {formatNumber.format(row.reserved)}

          </p>

        </div>


        <div className="min-w-0 rounded-lg bg-green-50 p-3">

          <p className="text-xs text-green-800">
            Available
          </p>

          <p className="mt-2 break-all text-lg font-bold text-green-900 sm:text-xl">

            {formatNumber.format(row.available)}

          </p>

        </div>

      </div>


      <div className="my-4 flex flex-wrap justify-between gap-2 text-xs text-slate-500">

        <span>

          Threshold: {formatNumber.format(
            row.low_stock_threshold
          )}

        </span>

        <span>

          Product: {

            row.archived_at

              ? "Archived"

              : row.product_is_active

                ? "Published"

                : "Draft"

          }

        </span>

      </div>


      <div className="mt-auto flex flex-wrap gap-2 border-t border-slate-100 pt-4">

        <Link

          href={`/admin/inventory/${row.variant_id}`}

          className="min-w-0 flex-1 rounded-lg bg-slate-900 px-4 py-3 text-center text-sm font-semibold text-white hover:bg-slate-700"

        >

          {row.archived_at
            ? "View stock history"
            : "Manage stock"}

        </Link>


        {!row.archived_at && (

          <Link

            href={`/admin/products/${row.product_id}`}

            className={`${buttonClass} min-w-0 flex-1`}

          >

            View product

          </Link>

        )}

      </div>

    </article>

  );

}


// ==================================================
// INVENTORY SUMMARY CARD
// ==================================================

function SummaryCard({ label, count, colour }) {

  return (

    <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">

      <p className="text-sm text-slate-500">

        {label}

      </p>

      <p className={`mt-2 break-all text-3xl font-bold ${colour}`}>

        {formatNumber.format(count)}

      </p>

    </div>

  );

}


// ==================================================
// PROTECTED INVENTORY DASHBOARD
// ==================================================

async function InventoryContent({ searchParams }) {

  await requireStaff(["owner"]);


  const params = await searchParams;


  const scopeValue = textParam(params?.scope);


  const scope = filters.some(

    filter => filter.value === scopeValue

  )

    ? scopeValue

    : "all";


  const search = textParam(params?.q)

    .trim()

    .slice(0, 80)

    .replace(/\*/g, "");


  const searchBy =

    textParam(params?.by) === "sku"

      ? "sku"

      : "product_name";


  const requestedPage = Number(

    textParam(params?.page) || 1

  );


  const page =

    Number.isSafeInteger(requestedPage)

    && requestedPage >= 1

    && requestedPage <= 10000

      ? requestedPage

      : 1;


  const start =

    (page - 1) * PAGE_SIZE;


  const end =

    start + PAGE_SIZE - 1;


  const supabase = await createClient();


  function url(nextScope, nextPage = 1) {

    const query = new URLSearchParams();

    query.set("scope", nextScope);

    query.set("by", searchBy);

    if (search) query.set("q", search);

    if (nextPage > 1) {

      query.set("page", String(nextPage));

    }

    return `/admin/inventory?${query.toString()}`;

  }


  // Retrieve the current inventory page

  let listing = supabase

    .from("admin_inventory_overview")

    .select("*", { count: "exact" });


  listing = applyScope(listing, scope);


  if (search) {

    const escaped = search.replace(

      /[\\%_]/g,

      "\\$&"

    );

    listing = listing.ilike(

      searchBy,

      `%${escaped}%`

    );

  }


  listing = listing

    .order("sku", { ascending: true })

    .order("variant_id", { ascending: true })

    .range(start, end);


  // Retrieve total counts across the catalogue

  function countScope(value) {

    return applyScope(

      supabase

        .from("admin_inventory_overview")

        .select("variant_id", {

          count: "exact",

          head: true,

        }),

      value

    );

  }


  const [

    result,

    currentResult,

    lowResult,

    outResult,

    archiveResult,

  ] = await Promise.all([

    listing,

    countScope("all"),

    countScope("low"),

    countScope("out"),

    countScope("archived"),

  ]);


  if (

    result.error?.code === "PGRST103"

    && page > 1

  ) {

    redirect(url(scope));

  }


  if (

    result.error

    || currentResult.error

    || lowResult.error

    || outResult.error

    || archiveResult.error

  ) {

    console.error("Inventory loading failed:", {

      listing: result.error?.code,

      current: currentResult.error?.code,

      low: lowResult.error?.code,

      out: outResult.error?.code,

      archived: archiveResult.error?.code,

    });


    throw new Error(
      "Unable to retrieve inventory records."
    );

  }


  const records = result.data || [];


  const count = result.count || 0;


  const totalPages = Math.max(

    1,

    Math.ceil(count / PAGE_SIZE)

  );


  if (page > totalPages) {

    redirect(url(scope));

  }


  return (

    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">

      <div className="mx-auto max-w-7xl">


        {/* PAGE NAVIGATION */}

        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-3 text-sm"
        >

          <Link
            href="/admin"
            className="font-medium text-sky-700"
          >
            Dashboard
          </Link>

          <span className="text-slate-400">/</span>

          <span className="font-semibold text-slate-800">

            Inventory

          </span>

        </nav>


        {/* PAGE HEADER */}

        <header className="my-8 flex flex-wrap items-start justify-between gap-4">

          <div>

            <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">

              Inventory management

            </h1>

            <p className="mt-2 text-slate-600">

              Manage physical stock, stock movements,
              availability and reorder thresholds.

            </p>

          </div>


          <Link
            href="/admin/products"
            className={buttonClass}
          >

            View products

          </Link>

        </header>


        {/* INVENTORY SUMMARY */}

        <p className="mb-3 text-sm font-medium text-slate-600">

          Catalogue-wide inventory summary

        </p>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">

          <SummaryCard

            label="Current SKUs"

            count={currentResult.count || 0}

            colour="text-slate-900"

          />

          <SummaryCard

            label="Low-stock SKUs"

            count={lowResult.count || 0}

            colour="text-amber-700"

          />

          <SummaryCard

            label="Out of stock"

            count={outResult.count || 0}

            colour="text-red-700"

          />

          <SummaryCard

            label="Archived SKUs"

            count={archiveResult.count || 0}

            colour="text-slate-600"

          />

        </div>


        <p className="mt-3 text-xs text-slate-500">

          Low-stock counts exclude zero-stock SKUs.
          Alerts apply to active variants, including
          variants belonging to draft products.

        </p>


        {/* SEARCH AND FILTERS */}

        <section className="my-8 space-y-5 rounded-xl border border-slate-200 bg-white p-5">

          <form
            action="/admin/inventory"
            method="get"
            className="grid items-end gap-3 sm:grid-cols-[160px_1fr_auto]"
          >

            <input
              type="hidden"
              name="scope"
              value={scope}
            />


            <div>

              <label
                htmlFor="inventory-search-by"
                className="mb-2 block text-sm font-semibold"
              >
                Search by
              </label>

              <select
                id="inventory-search-by"
                name="by"
                defaultValue={searchBy}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm"
              >

                <option value="product_name">
                  Product name
                </option>

                <option value="sku">
                  SKU
                </option>

              </select>

            </div>


            <div>

              <label
                htmlFor="inventory-search"
                className="mb-2 block text-sm font-semibold"
              >
                Find inventory
              </label>

              <input
                id="inventory-search"
                name="q"
                type="search"
                defaultValue={search}
                maxLength={80}
                placeholder="Enter product name or SKU"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm"
              />

            </div>


            <button
              type="submit"
              className="rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white"
            >

              Search

            </button>

          </form>


          <nav
            aria-label="Inventory filters"
            className="flex flex-wrap gap-2"
          >

            {filters.map(filter => (

              <Link

                key={filter.value}

                href={url(filter.value)}

                aria-current={
                  scope === filter.value
                    ? "page"
                    : undefined
                }

                className={

                  scope === filter.value

                    ? "rounded-lg bg-sky-700 px-4 py-2 text-sm font-semibold text-white"

                    : "rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:border-sky-400"

                }

              >

                {filter.label}

              </Link>

            ))}


            {search && (

              <Link

                href={`/admin/inventory?scope=${scope}`}

                className="rounded-lg px-4 py-2 text-sm font-semibold text-sky-700"

              >

                Clear search

              </Link>

            )}

          </nav>

        </section>


        {/* INVENTORY RESULTS */}

        <p className="mb-4 text-sm font-semibold text-slate-600">

          {formatNumber.format(count)} matching SKUs

        </p>


        {records.length === 0 ? (

          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">

            <h2 className="text-xl font-bold text-slate-900">

              No matching inventory records

            </h2>

            <p className="mt-3 text-sm text-slate-500">

              Try a different search or inventory filter.

            </p>

            <Link
              href="/admin/products"
              className="mt-5 inline-block font-semibold text-sky-700"
            >

              Open product catalogue

            </Link>

          </div>

        ) : (

          <section className="grid gap-4 lg:grid-cols-2">

            {records.map(row => (

              <InventoryCard

                key={row.variant_id}

                row={row}

              />

            ))}

          </section>

        )}


        {/* PAGINATION */}

        <footer className="mt-8 flex flex-wrap items-center justify-between gap-4">

          <p className="text-sm text-slate-600">

            {count === 0

              ? "No inventory records to display"

              : `Showing ${start + 1}–${Math.min(
                  end + 1,
                  count
                )} of ${count}`}

          </p>


          <nav
            aria-label="Inventory pagination"
            className="flex flex-wrap items-center gap-3"
          >

            {page > 1 && (

              <Link
                href={url(scope, page - 1)}
                className={buttonClass}
              >

                Previous

              </Link>

            )}


            <span className="text-sm text-slate-600">

              Page {page} of {totalPages}

            </span>


            {page < totalPages && (

              <Link
                href={url(scope, page + 1)}
                className={buttonClass}
              >

                Next

              </Link>

            )}

          </nav>

        </footer>

      </div>

    </main>

  );

}


export default function InventoryPage({

  searchParams,

}) {

  return (

    <Suspense

      fallback={

        <div className="p-8 text-slate-600">

          Loading inventory management...

        </div>

      }

    >

      <InventoryContent
        searchParams={searchParams}
      />

    </Suspense>

  );

}