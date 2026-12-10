
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[65vh] items-center justify-center bg-slate-50 px-4 py-10">
      <section className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-10">
        <div
          aria-hidden="true"
          className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 text-2xl font-bold text-slate-600"
        >
          404
        </div>

        <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-slate-500">
          Mctell Customs Administration
        </p>

        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Product variant not found
        </h1>

        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-slate-600">
          The requested product variant could
          not be located, or its financial
          information is unavailable.
        </p>

        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500">
          Return to the cost administration
          dashboard and select an existing
          product variant.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/admin/inventory/costs"
            className="rounded-lg bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            Return to cost dashboard
          </Link>

          <Link
            href="/admin/inventory"
            className="rounded-lg border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            View inventory
          </Link>
        </div>

        <div className="mt-8 border-t border-slate-200 pt-5">
          <Link
            href="/admin"
            className="text-sm font-medium text-slate-600 underline-offset-4 hover:underline"
          >
            Return to administration
          </Link>
        </div>
      </section>
    </main>
  );
}
