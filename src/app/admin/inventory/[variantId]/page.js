import Link from "next/link";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";

import { requireStaff } from "@/lib/auth/require-staff";
import { createClient } from "@/lib/supabase/server";

import InventoryControls from "../inventory-controls";


export const metadata = {

  title: "Manage Stock | Mctells Customs Admin",

  robots: {

    index: false,

    follow: false,

  },

};


const HISTORY_PAGE_SIZE = 20;


const numberFormatter =
  new Intl.NumberFormat("en-KE");


const dateFormatter = new Intl.DateTimeFormat(

  "en-KE",

  {

    dateStyle: "medium",

    timeStyle: "short",

    timeZone: "Africa/Nairobi",

  }

);


const buttonClass =
  "rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:border-sky-400 hover:text-sky-700";


const reasonLabels = {

  opening_stock: "Opening stock",

  purchase: "Purchase / received stock",

  return: "Customer return",

  damage: "Damaged stock",

  external_sale: "External sale",

  correction: "Stocktaking correction",

};


// ==================================================
// STOCK SUMMARY CARD
// ==================================================

function StockMetric({ label, value, colour, help }) {

  return (

    <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">

      <p className="text-sm text-slate-500">

        {label}

      </p>

      <p className={`mt-3 break-all text-3xl font-bold ${colour}`}>

        {numberFormatter.format(value)}

      </p>

      <p className="mt-2 text-xs text-slate-500">

        {help}

      </p>

    </div>

  );

}


// ==================================================
// STOCK MOVEMENT HISTORY CARD
// ==================================================

function MovementCard({ movement }) {

  const positive =
    movement.quantity_delta > 0;


  const date = dateFormatter.format(

    new Date(movement.created_at)

  );


  return (

    <article className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">


      <div className="flex items-start justify-between gap-4">

        <div className="min-w-0">

          <h3 className="font-bold text-slate-900">

            {reasonLabels[movement.reason] || movement.reason}

          </h3>

          <p className="mt-1 text-xs text-slate-500">

            {date} EAT

          </p>

        </div>


        <div className="shrink-0 text-right">

          <p className={

            positive

              ? "text-xl font-bold text-green-700"

              : "text-xl font-bold text-red-700"

          }>

            {positive ? "+" : ""}

            {numberFormatter.format(
              movement.quantity_delta
            )}

          </p>

          <p className="mt-1 text-xs text-slate-500">

            units

          </p>

        </div>

      </div>


      <p className="mt-4 whitespace-pre-wrap break-words text-sm text-slate-700">

        {movement.note}

      </p>


      <div className="mt-4 rounded-lg bg-slate-50 p-3">

        <p className="text-xs text-slate-500">

          Physical stock after movement

        </p>

        <p className="mt-1 text-lg font-bold text-slate-900">

          {numberFormatter.format(
            movement.on_hand_after
          )}

        </p>

      </div>


      <details className="mt-4 text-xs text-slate-500">

        <summary className="cursor-pointer font-semibold text-sky-700">

          View audit information

        </summary>

        <p className="mt-3 break-all">

          Movement ID: {movement.id}

        </p>

        <p className="mt-2 break-all">

          Recorded by: {
            movement.performed_by
            || "Account no longer available"
          }

        </p>

      </details>

    </article>

  );

}


// ==================================================
// PROTECTED SKU INVENTORY PAGE
// ==================================================

async function VariantInventoryContent({

  params,

  searchParams,

}) {

  await requireStaff(["owner"]);


  const { variantId } = await params;


  const query = await searchParams;


  if (!z.string().uuid().safeParse(variantId).success) {

    notFound();

  }


  const requestedPage = Number(

    typeof query?.page === "string"

      ? query.page

      : 1

  );


  const page =

    Number.isSafeInteger(requestedPage)

    && requestedPage >= 1

    && requestedPage <= 10000

      ? requestedPage

      : 1;


  const start =

    (page - 1) * HISTORY_PAGE_SIZE;


  const end =

    start + HISTORY_PAGE_SIZE - 1;


  const supabase = await createClient();


  const [

    inventoryResult,

    historyResult,

  ] = await Promise.all([


    supabase

      .from("admin_inventory_overview")

      .select("*")

      .eq("variant_id", variantId)

      .maybeSingle(),


    supabase

      .from("stock_movements")

      .select(

        `

          id,

          variant_id,

          quantity_delta,

          reason,

          note,

          on_hand_after,

          performed_by,

          created_at

        `,

        { count: "exact" }

      )

      .eq("variant_id", variantId)

      .order("created_at", {
        ascending: false,
      })

      .order("id", {
        ascending: false,
      })

      .range(start, end),

  ]);


  if (inventoryResult.error) {

    console.error(

      "Inventory retrieval failed:",

      inventoryResult.error.code

    );


    throw new Error(
      "Unable to retrieve this inventory record."
    );

  }


  if (!inventoryResult.data) {

    notFound();

  }


  if (

    historyResult.error?.code === "PGRST103"

    && page > 1

  ) {

    redirect(

      `/admin/inventory/${variantId}#history`

    );

  }


  if (historyResult.error) {

    console.error(

      "Movement history retrieval failed:",

      historyResult.error.code

    );


    throw new Error(
      "Unable to retrieve stock movement history."
    );

  }


  const inventory = inventoryResult.data;


  const movements = historyResult.data || [];


  const totalMovements = historyResult.count || 0;


  const totalPages = Math.max(

    1,

    Math.ceil(
      totalMovements / HISTORY_PAGE_SIZE
    )

  );


  if (page > totalPages) {

    redirect(

      `/admin/inventory/${variantId}#history`

    );

  }


  const archived =
    Boolean(inventory.archived_at);


  let status = "In stock";

  let statusColour =
    "bg-green-100 text-green-800";


  if (archived) {

    status = "Archived";

    statusColour =
      "bg-slate-200 text-slate-700";

  } else if (!inventory.variant_is_active) {

    status = "Inactive variant";

    statusColour =
      "bg-slate-200 text-slate-700";

  } else if (inventory.available === 0) {

    status = "Out of stock";

    statusColour =
      "bg-red-100 text-red-800";

  } else if (inventory.is_low_stock) {

    status = "Low stock";

    statusColour =
      "bg-amber-100 text-amber-800";

  }


  return (

    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">

      <div className="mx-auto max-w-6xl">


        {/* BREADCRUMB NAVIGATION */}

        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-sm"
        >

          <Link
            href="/admin"
            className="text-sky-700"
          >
            Dashboard
          </Link>

          <span>/</span>

          <Link
            href="/admin/inventory"
            className="text-sky-700"
          >
            Inventory
          </Link>

          <span>/</span>

          <span className="font-semibold text-slate-800">
            Manage stock
          </span>

        </nav>


        {/* PRODUCT AND SKU INFORMATION */}

        <header className="my-8 flex flex-wrap items-start justify-between gap-4">

          <div className="min-w-0">

            <h1 className="break-words text-3xl font-bold text-slate-900 sm:text-4xl">

              {inventory.product_name}

            </h1>

            <p className="mt-3 text-lg font-medium text-slate-700">

              {inventory.variant_name}

            </p>

            <p className="mt-2 break-all text-sm text-slate-500">

              SKU: {inventory.sku}

            </p>


            <div className="mt-4 flex flex-wrap gap-2">

              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusColour}`}>

                {status}

              </span>

              <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-700">

                {

                  archived

                    ? "Archived product"

                    : inventory.product_is_active

                      ? "Published product"

                      : "Draft product"

                }

              </span>

            </div>

          </div>


          <Link

            href={

              archived

                ? "/admin/products?archived=1"

                : `/admin/products/${inventory.product_id}`

            }

            className={buttonClass}

          >

            {archived

              ? "Archived products"

              : "View product"}

          </Link>

        </header>


        {/* STOCK SUMMARY */}

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">

          <StockMetric

            label="Physical stock"

            value={inventory.on_hand}

            colour="text-slate-900"

            help="Units physically in inventory"

          />


          <StockMetric

            label="Reserved stock"

            value={inventory.reserved}

            colour="text-amber-700"

            help="Units reserved for orders"

          />


          <StockMetric

            label="Available stock"

            value={inventory.available}

            colour={

              inventory.available === 0

                ? "text-red-700"

                : "text-green-700"

            }

            help="Units available for sale"

          />


          <StockMetric

            label="Low-stock threshold"

            value={inventory.low_stock_threshold}

            colour="text-sky-700"

            help="Reorder warning level"

          />

        </div>


        {/* STOCK WARNINGS */}

        {!archived && inventory.variant_is_active && (

          inventory.available === 0

            ? (

              <p className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-800">

                This SKU is out of stock.

              </p>

            )

            : inventory.is_low_stock

              ? (

                <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-900">

                  Available stock has reached the reorder
                  threshold. Consider replenishing this SKU.

                </p>

              )

              : null

        )}


        {archived && (

          <p className="mt-5 rounded-xl bg-slate-200 p-4 text-sm text-slate-700">

            Archived inventory is read-only. Stock and
            movement history remain available for audit.

          </p>

        )}


        {/* QUICK NAVIGATION */}

        <div className="my-6 flex flex-wrap gap-3">

          <a href="#stock-controls" className={buttonClass}>

            Stock adjustments

          </a>

          <a href="#history" className={buttonClass}>

            Movement history

          </a>

        </div>


        {/* INVENTORY CONTROLS */}

        <section
          id="stock-controls"
          className="scroll-mt-6"
        >

          <InventoryControls

            key={variantId}

            inventory={inventory}

            hasMovements={totalMovements > 0}

          />

        </section>


        {/* AUDIT HISTORY */}

        <section
          id="history"
          className="mt-10 scroll-mt-6"
        >

          <div className="mb-6">

            <h2 className="text-2xl font-bold text-slate-900">

              Stock movement history

            </h2>

            <p className="mt-2 text-sm text-slate-500">

              {numberFormatter.format(totalMovements)}
              {" "}recorded movements.

              Stock movements are retained for auditing.
              Use a correction instead of deleting history.

            </p>

          </div>


          {movements.length === 0 ? (

            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">

              No stock movements have been recorded yet.

            </div>

          ) : (

            <div className="grid gap-4 md:grid-cols-2">

              {movements.map(movement => (

                <MovementCard

                  key={movement.id}

                  movement={movement}

                />

              ))}

            </div>

          )}


          <nav
            aria-label="Movement history pagination"
            className="mt-6 flex flex-wrap items-center justify-between gap-3"
          >

            <p className="text-sm text-slate-600">

              Page {page} of {totalPages}

            </p>


            <div className="flex gap-3">

              {page > 1 && (

                <Link

                  href={`/admin/inventory/${variantId}?page=${page - 1}#history`}

                  className={buttonClass}

                >

                  Previous

                </Link>

              )}


              {page < totalPages && (

                <Link

                  href={`/admin/inventory/${variantId}?page=${page + 1}#history`}

                  className={buttonClass}

                >

                  Next

                </Link>

              )}

            </div>

          </nav>

        </section>


        <footer className="mt-10 border-t border-slate-200 pt-6">

          <Link
            href="/admin/inventory"
            className={buttonClass}
          >

            Back to inventory

          </Link>

        </footer>

      </div>

    </main>

  );

}


export default function VariantInventoryPage({

  params,

  searchParams,

}) {

  return (

    <Suspense

      fallback={

        <div className="p-8 text-slate-600">

          Loading stock management...

        </div>

      }

    >

      <VariantInventoryContent

        params={params}

        searchParams={searchParams}

      />

    </Suspense>

  );

}