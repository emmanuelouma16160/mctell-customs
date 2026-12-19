import Link from "next/link";

import {
  getWhatsAppLink,
} from "@/lib/storefront/contact-links";

import SolarCalculator
  from "./_components/solar-calculator";

export const metadata = {
  title: "Solar Calculator | McTell Customs",

  description:
    "Estimate your daily energy consumption, solar panel requirements and battery energy capacity with the McTell Customs solar calculator.",

  alternates: {
    canonical: "/solar-calculator",
  },
};

export default function SolarCalculatorPage() {
  return (
    <div className="bg-[#F8F6F2] text-[#18212B]">

      <section className="bg-[#10243A] text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">

          <nav
            aria-label="Breadcrumb"
            className="mb-8 flex flex-wrap items-center gap-2 text-sm text-slate-300"
          >
            <Link
              href="/"
              className="transition-colors hover:text-white focus-visible:outline focus-visible:outline-2"
            >
              Home
            </Link>

            <span aria-hidden="true">/</span>

            <span
              aria-current="page"
              className="text-white"
            >
              Solar calculator
            </span>
          </nav>

          <div className="grid items-center gap-10 lg:grid-cols-[1.3fr_0.7fr]">

            <div>
              <p className="mb-4 text-sm font-bold uppercase tracking-widest text-[#FFB477]">
                McTell Customs
              </p>

              <h1 className="max-w-3xl text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
                Plan your solar energy needs.
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Understand your electricity
                consumption and estimate the
                solar energy and battery capacity
                your appliances may require.
              </p>
            </div>

            <div className="rounded-3xl border border-white/15 bg-white/5 p-6 sm:p-8">

              <h2 className="text-xl font-semibold">
                How it works
              </h2>

              <ol className="mt-5 space-y-4 text-sm leading-relaxed text-slate-200">

                {[
                  "Enter the appliances you use.",
                  "Specify their power and operating hours.",
                  "Calculate your estimated energy requirements.",
                  "Discuss suitable equipment with our team.",
                ].map((step, index) => (
                  <li
                    key={step}
                    className="flex items-start gap-3"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FF6B00] font-bold text-[#10243A]">
                      {index + 1}
                    </span>

                    <span className="pt-1">
                      {step}
                    </span>
                  </li>
                ))}

              </ol>
            </div>

          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">

        <SolarCalculator
          whatsappUrl={getWhatsAppLink()}
        />

        <aside className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">

          <h2 className="font-bold text-[#10243A]">
            Important information
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            This calculator provides preliminary
            energy estimates. It does not replace a
            professional solar site assessment,
            equipment compatibility assessment or
            electrical installation design. Always
            confirm your requirements with a qualified
            solar professional before purchasing or
            installing equipment.
          </p>

        </aside>

      </section>
    </div>
  );
}