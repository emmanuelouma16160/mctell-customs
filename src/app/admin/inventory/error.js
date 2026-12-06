"use client";

import Link from "next/link";

export default function InventoryError({ reset }) {

  return (

    <main className="min-h-screen bg-slate-50 px-4 py-12">

      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">

        <h1 className="text-2xl font-bold text-slate-900">

          Unable to load inventory

        </h1>

        <p className="mt-3 text-sm text-slate-600">

          Inventory information could not be retrieved.
          Check your connection and try again.

        </p>

        <p className="mt-3 text-sm text-slate-600">

          If you were recording stock when the error occurred,
          review the movement history before submitting
          another adjustment.

        </p>

        <div className="mt-6 flex flex-wrap gap-3">

          <button
            type="button"
            onClick={() => reset()}
            className="rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white"
          >

            Try again

          </button>


          <Link
            href="/admin/products"
            className="rounded-lg border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700"
          >

            Return to products

          </Link>

        </div>

      </div>

    </main>

  );

}