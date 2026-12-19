import Link from "next/link";

const CALCULATOR_BENEFITS = [
  {
    title: "Energy consumption",

    description:
      "Understand your daily and monthly electricity requirements.",
  },

  {
    title: "Solar panel capacity",

    description:
      "Estimate the solar array energy capacity your appliances may require.",
  },

  {
    title: "Battery energy capacity",

    description:
      "Estimate your energy storage requirements for backup usage.",
  },
];

export default function SolarCalculatorPromo() {
  return (
    <section
      aria-labelledby="homepage-solar-calculator-title"
      className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8"
    >
      <div className="relative isolate overflow-hidden rounded-3xl bg-[#10243A] text-white shadow-sm">

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full bg-[#FF6B00]/10 blur-3xl"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-40 left-10 h-96 w-96 rounded-full bg-[#143E65]/60 blur-3xl"
        />

        <div className="relative grid gap-8 p-6 sm:p-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:p-12">

          <div className="min-w-0">

            <p className="mb-4 text-xs font-bold uppercase tracking-widest text-[#FFB477] sm:text-sm">
              Smart solar solutions
            </p>

            <h2
              id="homepage-solar-calculator-title"
              className="max-w-2xl text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl"
            >
              Not sure which solar system
              you need?
            </h2>

            <p className="mt-5 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Understand your energy consumption
              and estimate your solar panel and
              battery energy requirements before
              making a purchase.
            </p>

            <Link
              href="/solar-calculator"
              className={[
                "mt-7 inline-flex min-h-12",
                "w-full items-center justify-center",
                "gap-3 rounded-xl bg-[#FF6B00]",
                "px-6 py-4 text-center font-bold",
                "text-[#10243A]",
                "transition-colors duration-200",
                "hover:bg-[#FF914D]",
                "focus-visible:outline",
                "focus-visible:outline-2",
                "focus-visible:outline-offset-4",
                "focus-visible:outline-white",
                "sm:w-auto",
              ].join(" ")}
            >
              Use our free solar calculator

              <span aria-hidden="true">
                →
              </span>
            </Link>

            <p className="mt-4 text-xs leading-relaxed text-slate-300">
              No account required.
              Preliminary energy estimates only.
            </p>

          </div>

          <div className="min-w-0 space-y-3">

            {CALCULATOR_BENEFITS.map(
              (benefit) => (
                <div
                  key={benefit.title}
                  className="flex min-w-0 items-start gap-4 rounded-2xl border border-white/15 bg-white/5 p-4 sm:p-5"
                >

                  <span
                    aria-hidden="true"
                    className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FF6B00]/15 text-lg font-bold text-[#FFB477]"
                  >
                    ✓
                  </span>

                  <div className="min-w-0">

                    <h3 className="font-semibold text-white">
                      {benefit.title}
                    </h3>

                    <p className="mt-1 text-sm leading-relaxed text-slate-300">
                      {benefit.description}
                    </p>

                  </div>

                </div>
              )
            )}

          </div>

        </div>

      </div>
    </section>
  );
}