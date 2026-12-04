
"use client";

import Link from "next/link";

export default function ProductsError({ reset }) {

  return (

    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">

      <section className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">

        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-2xl font-bold text-red-700">
          !
        </div>


        <h1 className="mt-6 text-2xl font-bold text-slate-900">
          Unable to load products
        </h1>


        <p className="mt-3 text-sm leading-6 text-slate-600">

          Something went wrong while retrieving the
          product management information. Please try again.

        </p>


        <div className="mt-6 flex flex-wrap justify-center gap-3">


          <button
            type="button"
            onClick={() => reset()}
            className="rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-700"
          >
            Try again
          </button>


          <Link
            href="/admin"
            className="rounded-lg border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Return to dashboard
          </Link>


        </div>

      </section>

    </main>

  );

}
