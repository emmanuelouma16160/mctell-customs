
export default function StorefrontLoading() {
  return (
    <div
      className="mc-container py-10"
      role="status"
      aria-label="Loading storefront"
    >

      <span className="sr-only">
        Loading storefront...
      </span>

      <div
        aria-hidden="true"
        className="motion-safe:animate-pulse"
      >

        <div className="h-64 rounded-3xl bg-slate-200 sm:h-96" />

        <div className="mb-7 mt-12 h-7 w-48 rounded-md bg-slate-200" />

        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">

          {Array.from(
            { length: 8 },
            (_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
              >

                <div className="aspect-square bg-slate-200" />

                <div className="space-y-3 p-4">

                  <div className="h-4 w-3/4 rounded bg-slate-200" />

                  <div className="h-5 w-1/2 rounded bg-slate-200" />

                  <div className="h-10 rounded-full bg-slate-200" />

                </div>

              </div>
            )
          )}

        </div>

      </div>

    </div>
  );
}
