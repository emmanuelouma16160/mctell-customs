
export default function Loading() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading cost administration dashboard"
      className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8"
    >
      <p role="status" className="sr-only">
        Loading cost administration dashboard.
      </p>

      <div
        aria-hidden="true"
        className="space-y-3 motion-safe:animate-pulse"
      >
        <div className="h-4 w-44 rounded bg-slate-200" />
        <div className="h-9 w-64 max-w-full rounded bg-slate-200" />
        <div className="h-4 w-96 max-w-full rounded bg-slate-100" />
      </div>

      <div
        aria-hidden="true"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {Array.from(
          { length: 4 },
          (_, index) => (
            <div
              key={index}
              className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 motion-safe:animate-pulse"
            >
              <div className="h-4 w-28 rounded bg-slate-200" />
              <div className="h-8 w-40 max-w-full rounded bg-slate-200" />
              <div className="h-3 w-full rounded bg-slate-100" />
            </div>
          )
        )}
      </div>

      <div
        aria-hidden="true"
        className="rounded-2xl border border-slate-200 bg-white p-5 motion-safe:animate-pulse"
      >
        <div className="h-5 w-44 rounded bg-slate-200" />

        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
          {Array.from(
            { length: 3 },
            (_, index) => (
              <div
                key={index}
                className="h-12 rounded-lg bg-slate-100"
              />
            )
          )}
        </div>
      </div>

      <div
        aria-hidden="true"
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 motion-safe:animate-pulse"
      >
        <div className="h-6 w-48 rounded bg-slate-200" />

        {Array.from(
          { length: 6 },
          (_, index) => (
            <div
              key={index}
              className="flex items-center gap-4 border-b border-slate-100 pb-4"
            >
              <div className="h-12 w-12 shrink-0 rounded-lg bg-slate-200" />

              <div className="flex-1 space-y-2">
                <div className="h-4 w-40 max-w-full rounded bg-slate-200" />

                <div className="h-3 w-24 rounded bg-slate-100" />
              </div>

              <div className="h-5 w-20 rounded bg-slate-200" />
            </div>
          )
        )}
      </div>
    </main>
  );
}
