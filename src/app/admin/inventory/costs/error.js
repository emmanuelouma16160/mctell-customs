
"use client";

import Link from "next/link";

export default function ErrorBoundary({
  reset,
  unstable_retry,
}) {
  function retry() {
    if (typeof unstable_retry === "function") {
      unstable_retry();
      return;
    }

    if (typeof reset === "function") {
      reset();
      return;
    }

    window.location.reload();
  }

  return (
    <main className="mx-auto flex min-h-[55vh] max-w-3xl items-center justify-center px-4 py-10">
      <section
        role="alert"
        className="w-full rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-10"
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-2xl font-bold text-red-700">
          !
        </div>

        <h1 className="mt-5 text-2xl font-bold text-slate-900">
          Unable to load cost administration
        </h1>

        <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-600">
          The financial dashboard could not be
          loaded. Please check your connection and
          try again.
        </p>

        <p className="mt-3 text-sm text-slate-500">
          This error does not necessarily mean
          that your purchase cost records have
          been changed or lost.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={retry}
            className="rounded-lg bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-700"
          >
            Try again
          </button>

          <Link
            href="/admin/inventory"
            className="rounded-lg border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            Return to inventory
          </Link>
        </div>
      </section>
    </main>
  );
}
