
export default function Loading() {
  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <section
          role="status"
          aria-live="polite"
          aria-busy="true"
          className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm"
        >
          <div className="flex flex-col items-center justify-center gap-5 py-12">
            <div
              aria-hidden="true"
              className="h-12 w-12 rounded-full border-4 border-slate-200 border-t-slate-900 motion-safe:animate-spin"
            />

            <h1 className="text-center text-xl font-bold text-slate-900">
              Loading product cost information
            </h1>

            <p className="max-w-md text-center text-sm leading-6 text-slate-600">
              Retrieving purchase costs, inventory
              information, profitability and cost
              history.
            </p>

            <p className="text-center text-xs font-medium text-slate-500">
              Mctell Customs Administration
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
