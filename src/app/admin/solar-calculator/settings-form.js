"use client";

import { useActionState } from "react";

import {
  Save,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import {
  saveSolarDraft,
  publishSolarDraft,
} from "./actions";


const INITIAL_STATE = {
  success: null,

  message: "",
};


// ==================================================
// PERCENTAGE DISPLAY
// ==================================================

function toPercentage(value) {
  if (
    typeof value !== "number"
  ) {
    return "";
  }

  return Number(
    (value * 100).toFixed(8)
  );
}


// ==================================================
// ACTION FEEDBACK
// ==================================================

function ActionFeedback({ state }) {
  if (!state.message) {
    return null;
  }

  const Icon =
    state.success

      ? CheckCircle2

      : AlertCircle;

  return (
    <div
      role={
        state.success
          ? "status"
          : "alert"
      }
      className={[
        "flex items-start gap-3 rounded-xl",

        "border p-4 text-sm",

        state.success

          ? "border-green-200 bg-green-50 text-green-800"

          : "border-red-200 bg-red-50 text-red-800",
      ].join(" ")}
    >

      <Icon
        size={20}
        aria-hidden="true"
        className="mt-0.5 shrink-0"
      />


      <span>

        {state.message}

      </span>

    </div>
  );
}


// ==================================================
// REUSABLE NUMERIC SETTINGS FIELD
// ==================================================

function SettingsField({
  name,

  label,

  description,

  min,

  max,

  defaultValue = "",

  required = true,
}) {
  return (
    <div className="min-w-0">

      <label
        htmlFor={name}
        className="block text-sm font-bold text-slate-800"
      >

        {label}

      </label>


      <input
        id={name}
        name={name}
        type="number"
        step="any"
        min={min}
        max={max}
        required={required}
        defaultValue={defaultValue}
        aria-describedby={`${name}-description`}
        className={[
          "mt-2 w-full min-h-12",

          "rounded-xl border border-slate-300",

          "bg-white px-4 py-3",

          "text-base text-slate-900",

          "focus:border-orange-500",

          "focus:outline-2 focus:outline-orange-500",
        ].join(" ")}
      />


      <p
        id={`${name}-description`}
        className="mt-2 text-xs leading-5 text-slate-600"
      >

        {description}

      </p>

    </div>
  );
}


// ==================================================
// MAIN OWNER SETTINGS FORM
// ==================================================

export default function SolarSettingsForm({
  draft,

  published,
}) {
  const [
    saveState,

    saveAction,

    savePending,
  ] = useActionState(
    saveSolarDraft,

    INITIAL_STATE
  );

  const [
    publishState,

    publishAction,

    publishPending,
  ] = useActionState(
    publishSolarDraft,

    INITIAL_STATE
  );


  const settings =
    draft?.settings ??
    published?.settings ??
    {};


  const busy =
    savePending ||
    publishPending;


  return (
    <div className="space-y-6">

      {/* Save draft configuration */}

      <form
        action={saveAction}
        className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8"
      >

        <h2 className="text-xl font-bold text-[#10243A]">

          Draft calculation settings

        </h2>


        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">

          Enter assessed solar resource
          assumptions and equipment reference
          values. These are used for preliminary
          energy-planning estimates only.

        </p>


        <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2">

          <SettingsField
            name="peakSunHours"
            label="Peak sun hours"
            description="Use an assessed solar resource value appropriate to the intended calculation assumptions."
            min={0.5}
            max={12}
            defaultValue={
              settings.peakSunHours ?? ""
            }
          />


          <SettingsField
            name="netSolarYieldPercent"
            label="Net solar yield (%)"
            description="Expected net production fraction expressed as a percentage."
            min={10}
            max={100}
            defaultValue={
              toPercentage(
                settings.netSolarYieldFraction
              )
            }
          />


          <SettingsField
            name="panelWatts"
            label="Reference solar panel power (W)"
            description="Rated power of the reference panel used for energy-equivalent arithmetic."
            min={1}
            max={2000}
            defaultValue={
              settings.panelWatts ?? ""
            }
          />


          <SettingsField
            name="batteryUsablePercent"
            label="Usable battery capacity (%)"
            description="Use a supported usable-capacity assumption for the intended battery model."
            min={1}
            max={100}
            defaultValue={
              toPercentage(
                settings.batteryUsableFraction
              )
            }
          />


          <SettingsField
            name="batteryDeliveryPercent"
            label="Battery delivery efficiency (%)"
            description="Estimated one-way energy delivery efficiency from the battery to the load."
            min={1}
            max={100}
            defaultValue={
              toPercentage(
                settings.batteryDeliveryEfficiency
              )
            }
          />


          <SettingsField
            name="batteryUnitNominalKWh"
            label="Reference battery nominal capacity (kWh)"
            description="Optional reference capacity. Leave blank if battery quantities should not be estimated."
            min={0.001}
            max={100}
            required={false}
            defaultValue={
              settings.batteryUnitNominalKWh ?? ""
            }
          />

        </div>


        <div className="mt-6">

          <ActionFeedback
            state={saveState}
          />

        </div>


        <button
          type="submit"
          disabled={busy}
          className={[
            "mt-6 inline-flex min-h-12",

            "items-center justify-center gap-2",

            "rounded-xl bg-[#10243A]",

            "px-6 py-3 text-sm font-bold text-white",

            "hover:bg-[#143E65]",

            "disabled:cursor-not-allowed",

            "disabled:opacity-60",
          ].join(" ")}
        >

          <Save
            size={19}
            aria-hidden="true"
          />


          {
            savePending

              ? "Saving draft..."

              : "Save draft settings"
          }

        </button>

      </form>


      {/* Separate publication action */}

      <form
        action={publishAction}
        className="rounded-2xl border border-orange-200 bg-[#FFF5E9] p-5 sm:p-8"
      >

        <h2 className="text-xl font-bold text-[#10243A]">

          Publish reviewed settings

        </h2>


        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-700">

          Publishing replaces the currently
          published calculator assumptions with
          the saved draft values. Unsaved changes
          in the form above will not be published.

        </p>


        <input
          type="hidden"
          name="draftUpdatedAt"
          value={
            draft?.updatedAt ?? ""
          }
        />


        {!draft && (

          <p className="mt-4 text-sm font-semibold text-[#B94700]">

            Save your initial draft before publishing.

          </p>

        )}


        <div className="mt-5">

          <ActionFeedback
            state={publishState}
          />

        </div>


        <button
          type="submit"
          disabled={
            busy || !draft
          }
          className={[
            "mt-5 inline-flex min-h-12",

            "items-center justify-center gap-2",

            "rounded-xl bg-[#FF934D]",

            "px-6 py-3 text-sm font-bold text-[#10243A]",

            "hover:bg-orange-300",

            "disabled:cursor-not-allowed",

            "disabled:opacity-60",
          ].join(" ")}
        >

          <CheckCircle2
            size={19}
            aria-hidden="true"
          />


          {
            publishPending

              ? "Publishing..."

              : "Publish saved draft"
          }

        </button>

      </form>

    </div>
  );
}