import { Suspense } from "react";

import { connection } from "next/server";

import {
  Settings,
  FileText,
  Globe,
} from "lucide-react";

import {
  getOwnerSolarSettings,
} from "@/lib/solar/settings";

import SolarSettingsForm from
  "./settings-form";


// ==================================================
// PAGE METADATA
// ==================================================

export const metadata = {
  title:
    "Solar Calculator Settings | Mctell Customs",

  robots: {
    index: false,

    follow: false,
  },
};


// ==================================================
// SETTINGS STATUS CARD
// ==================================================

function SettingsStatusCard({
  title,

  record,

  Icon,

  published = false,
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">

      <div className="flex items-center gap-3">

        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#B94700]">

          <Icon
            size={23}
            aria-hidden="true"
          />

        </span>


        <h2 className="font-bold text-[#10243A]">

          {title}

        </h2>

      </div>


      <div className="mt-5">

        <span
          className={[
            "inline-flex rounded-full",

            "px-3 py-1 text-xs font-bold",

            record

              ? published

                ? "bg-green-100 text-green-800"

                : "bg-amber-100 text-amber-800"

              : "bg-slate-100 text-slate-600",
          ].join(" ")}
        >

          {
            record

              ? published

                ? "Published"

                : "Saved draft"

              : "Not configured"
          }

        </span>


        <p className="mt-3 text-sm leading-6 text-slate-600">

          {
            record

              ? published

                ? "These assumptions are available to the public calculator."

                : "These assumptions are saved for owner review."

              : "No settings have been saved in this slot."
          }

        </p>

      </div>

    </div>
  );
}


// ==================================================
// PUBLISHED SETTINGS SUMMARY
// ==================================================

function PublishedSettingsSummary({
  published,
}) {
  if (!published) {

    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-6 text-amber-900">

        The public solar calculator will remain
        unavailable until valid assumptions
        have been reviewed and published.

      </div>
    );

  }


  const settings =
    published.settings;


  const formatNumber = (value) =>

    new Intl.NumberFormat("en-KE", {
      maximumFractionDigits: 8,
    }).format(value);


  const rows = [
    {
      label: "Peak sun hours",

      value:
        `${formatNumber(settings.peakSunHours)} hours`,
    },

    {
      label: "Net solar yield",

      value:
        `${formatNumber(settings.netSolarYieldFraction * 100)}%`,
    },

    {
      label: "Reference panel power",

      value:
        `${formatNumber(settings.panelWatts)} W`,
    },

    {
      label: "Usable battery capacity",

      value:
        `${formatNumber(settings.batteryUsableFraction * 100)}%`,
    },

    {
      label: "Battery delivery efficiency",

      value:
        `${formatNumber(settings.batteryDeliveryEfficiency * 100)}%`,
    },

    {
      label: "Reference battery capacity",

      value:
        settings.batteryUnitNominalKWh === null

          ? "Not configured"

          : `${formatNumber(settings.batteryUnitNominalKWh)} kWh`,
    },
  ];


  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">

      <h2 className="text-lg font-bold text-[#10243A]">

        Currently published assumptions

      </h2>


      <dl className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

        {rows.map((row) => (

          <div
            key={row.label}
            className="rounded-xl bg-slate-50 p-4"
          >

            <dt className="text-xs font-medium text-slate-600">

              {row.label}

            </dt>


            <dd className="mt-2 break-words text-lg font-bold text-[#10243A]">

              {row.value}

            </dd>

          </div>

        ))}

      </dl>

    </section>
  );
}


// ==================================================
// REQUEST-TIME OWNER SETTINGS CONTENT
// ==================================================

async function SolarSettingsContent() {
  await connection();

  const {
    draft,

    published,
  } = await getOwnerSolarSettings();

  return (
    <div className="space-y-6">

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

        <SettingsStatusCard
          title="Draft configuration"
          record={draft}
          Icon={FileText}
        />


        <SettingsStatusCard
          title="Public configuration"
          record={published}
          Icon={Globe}
          published
        />

      </div>


      <PublishedSettingsSummary
        published={published}
      />


      <SolarSettingsForm
        draft={draft}
        published={published}
      />

    </div>
  );
}


// ==================================================
// MAIN ADMINISTRATION PAGE
// ==================================================

export default function AdminSolarCalculatorPage() {
  return (
    <main className="mx-auto w-full max-w-6xl space-y-7 p-4 sm:p-6">

      <header className="flex items-start gap-4">

        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#10243A] text-[#FF934D]">

          <Settings
            size={27}
            aria-hidden="true"
          />

        </div>


        <div>

          <h1 className="text-2xl font-extrabold text-[#10243A] sm:text-3xl">

            Solar calculator settings

          </h1>


          <p className="mt-2 text-sm leading-6 text-slate-600">

            Manage the published assumptions
            used by the McTell Customs
            preliminary solar calculator.

          </p>

        </div>

      </header>


      <Suspense
        fallback={

          <div
            role="status"
            className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600"
          >

            Loading solar calculator settings...

          </div>

        }
      >

        <SolarSettingsContent />

      </Suspense>

    </main>
  );
}