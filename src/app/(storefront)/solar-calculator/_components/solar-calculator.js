"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  solarLoadSchema,
} from "@/lib/solar/validation";

import SolarResults from "./solar-results";

const MAX_APPLIANCES = 50;

const INPUT_CLASS = [
  "mt-2 block w-full min-w-0",
  "rounded-xl border border-slate-300",
  "bg-white px-3 py-3 text-base",
  "text-[#18212B]",
  "outline-none transition-colors",
  "focus:border-[#143E65]",
  "focus:ring-2 focus:ring-[#143E65]/20",
  "disabled:cursor-not-allowed",
  "disabled:bg-slate-100",
].join(" ");

function createAppliance(id) {
  return {
    id,
    name: "",
    watts: "",
    quantity: "1",
    dailyHours: "",
    backupHours: "0",
  };
}

function readNumber(value) {
  if (
    typeof value !== "string" ||
    !value.trim()
  ) {
    return Number.NaN;
  }

  return Number(value);
}

function prepareLoad(appliances) {
  return {
    appliances: appliances.map((item) => ({
      name: item.name.trim(),

      watts: readNumber(item.watts),

      quantity: readNumber(item.quantity),

      dailyHours:
        readNumber(item.dailyHours),

      backupHours:
        readNumber(item.backupHours),
    })),
  };
}

function formatValue(value) {
  return Number(value).toLocaleString(
    "en-KE",
    {
      maximumFractionDigits: 4,
    }
  );
}

function getEnergyPreview(validation) {
  if (!validation.success) {
    return null;
  }

  const totals =
    validation.data.appliances.reduce(
      (summary, item) => {
        const connected =
          item.watts * item.quantity;

        return {
          connectedWatts:
            summary.connectedWatts +
            connected,

          dailyWh:
            summary.dailyWh +
            connected * item.dailyHours,

          backupWh:
            summary.backupWh +
            connected * item.backupHours,
        };
      },
      {
        connectedWatts: 0,
        dailyWh: 0,
        backupWh: 0,
      }
    );

  return {
    connectedWatts:
      totals.connectedWatts,

    dailyKWh:
      totals.dailyWh / 1000,

    monthlyKWh:
      (totals.dailyWh / 1000) * 30,

    backupKWh:
      totals.backupWh / 1000,
  };
}

function NumberField({
  id,
  label,
  value,
  onChange,
  min,
  max,
  step = "any",
}) {
  return (
    <div className="min-w-0">

      <label
        htmlFor={id}
        className="text-sm font-semibold text-[#10243A]"
      >
        {label}
      </label>

      <input
        id={id}
        type="number"
        inputMode={
          step === 1
            ? "numeric"
            : "decimal"
        }
        min={min}
        max={max}
        step={step}
        required
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
        className={INPUT_CLASS}
      />

    </div>
  );
}

function PreviewCard({
  label,
  value,
  unit,
}) {
  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-[#F8F6F2] p-4">

      <p className="text-xs font-medium leading-relaxed text-slate-600">
        {label}
      </p>

      <p className="mt-2 break-words text-xl font-bold tabular-nums text-[#10243A]">
        {value} {unit}
      </p>

    </div>
  );
}

export default function SolarCalculator({
  whatsappUrl,
}) {
  const [appliances, setAppliances] =
    useState(() => [
      createAppliance(1),
    ]);

  const nextId = useRef(2);

  const [settingsState, setSettingsState] =
    useState({
      status: "loading",
      data: null,
    });

  const [retryKey, setRetryKey] =
    useState(0);

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] =
    useState("");

  const [result, setResult] =
    useState(null);

  const requestRef = useRef(null);

  const resultsRef = useRef(null);

  const validation =
    solarLoadSchema.safeParse(
      prepareLoad(appliances)
    );

  const preview =
    getEnergyPreview(validation);

  useEffect(() => {
    const controller =
      new AbortController();

    async function loadSettings() {
      try {
        const response = await fetch(
          "/api/solar",
          {
            method: "GET",

            cache: "no-store",

            signal: controller.signal,
          }
        );

        const body =
          await response.json();

        if (
          !response.ok ||
          !body.success ||
          !body.data?.settings
        ) {
          throw new Error(
            "Settings unavailable."
          );
        }

        if (!controller.signal.aborted) {
          setSettingsState({
            status: "ready",
            data: body.data,
          });
        }
      } catch {
        if (!controller.signal.aborted) {
          setSettingsState({
            status: "unavailable",
            data: null,
          });
        }
      }
    }

    void loadSettings();

    return () => {
      controller.abort();
    };
  }, [retryKey]);

  useEffect(() => {
    return () => {
      requestRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (result) {
      resultsRef.current?.focus();
    }
  }, [result]);

  function retrySettings() {
    setSettingsState({
      status: "loading",
      data: null,
    });

    setRetryKey((current) => current + 1);

    setError("");
  }

  function clearFeedback() {
    setResult(null);
    setError("");
  }

  function updateAppliance(
    id,
    field,
    value
  ) {
    if (submitting) {
      return;
    }

    setAppliances((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              [field]: value,
            }
          : item
      )
    );

    clearFeedback();
  }

  function addAppliance() {
    if (
      submitting ||
      appliances.length >= MAX_APPLIANCES
    ) {
      return;
    }

    const appliance =
      createAppliance(nextId.current);

    nextId.current += 1;

    setAppliances((current) =>
      current.length < MAX_APPLIANCES
        ? [...current, appliance]
        : current
    );

    clearFeedback();
  }

  function removeAppliance(id) {
    if (
      submitting ||
      appliances.length <= 1
    ) {
      return;
    }

    setAppliances((current) =>
      current.length > 1
        ? current.filter(
            (item) => item.id !== id
          )
        : current
    );

    clearFeedback();
  }

  function resetCalculator() {
    if (submitting) {
      return;
    }

    const appliance =
      createAppliance(nextId.current);

    nextId.current += 1;

    setAppliances([appliance]);

    clearFeedback();
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (
      submitting ||
      requestRef.current ||
      settingsState.status !== "ready"
    ) {
      return;
    }

    setError("");
    setResult(null);

    const parsed =
      solarLoadSchema.safeParse(
        prepareLoad(appliances)
      );

    if (!parsed.success) {
      const issue =
        parsed.error.issues[0];

      const rowIndex =
        issue?.path?.[1];

      const prefix =
        Number.isInteger(rowIndex)
          ? `Appliance ${rowIndex + 1}: `
          : "";

      setError(
        prefix +
        (
          issue?.message ||
          "Please check your appliance information."
        )
      );

      return;
    }

    const controller =
      new AbortController();

    requestRef.current = controller;

    setSubmitting(true);

    try {
      const response = await fetch(
        "/api/solar",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          cache: "no-store",

          signal: controller.signal,

          body: JSON.stringify(
            parsed.data
          ),
        }
      );

      const body =
        await response.json();

      if (controller.signal.aborted) {
        return;
      }

      if (!response.ok || !body.success) {
        if (response.status === 503) {
          setSettingsState({
            status: "unavailable",
            data: null,
          });
        }

        setError(
          body.error?.message ||
          "Unable to calculate your requirements. Please try again."
        );

        return;
      }

      if (
        !body.data?.summary ||
        !body.data?.solar ||
        !body.data?.battery ||
        !body.data?.assumptions
      ) {
        throw new Error(
          "Invalid calculation response."
        );
      }

      setResult({
        ...body.data,

        settingsUpdatedAt:
          body.settingsUpdatedAt ?? null,
      });

      setSettingsState({
        status: "ready",

        data: {
          settings: body.data.assumptions,

          updatedAt:
            body.settingsUpdatedAt ?? null,
        },
      });
    } catch {
      if (!controller.signal.aborted) {
        setError(
          "Unable to connect to the solar calculator. Please try again."
        );
      }
    } finally {
      requestRef.current = null;

      if (!controller.signal.aborted) {
        setSubmitting(false);
      }
    }
  }

  return (
    <div className="grid min-w-0 items-start gap-6 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">

      <section className="min-w-0 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-7">

        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">

          <div>
            <h2 className="text-2xl font-bold text-[#10243A]">
              Your appliances
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Enter the rated power and estimated
              operating hours of each appliance.
            </p>
          </div>

          <button
            type="button"
            onClick={resetCalculator}
            disabled={submitting}
            className="min-h-11 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-[#143E65] hover:bg-slate-50 disabled:opacity-50"
          >
            Reset
          </button>

        </div>

        <div
          role="status"
          aria-live="polite"
          className="mb-5"
        >
          {settingsState.status ===
            "loading" && (
            <p className="rounded-xl bg-slate-100 p-4 text-sm text-slate-700">
              Loading solar calculator settings...
            </p>
          )}

          {settingsState.status ===
            "unavailable" && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">

              <p className="text-sm leading-relaxed text-amber-950">
                Solar capacity estimates are
                temporarily unavailable. You can
                still enter your appliances and
                view your energy consumption.
              </p>

              <button
                type="button"
                onClick={retrySettings}
                className="mt-3 min-h-11 rounded-lg border border-amber-300 px-4 text-sm font-bold text-amber-950 hover:bg-amber-100"
              >
                Try again
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-3 inline-block py-2 text-sm font-semibold text-[#143E65] underline"
              >
                Contact us
              </a>

            </div>
          )}
        </div>

        <form onSubmit={handleSubmit}>

          <fieldset
            disabled={submitting}
            className="min-w-0 space-y-4"
          >
            <legend className="sr-only">
              Appliance details
            </legend>

            {appliances.map(
              (item, index) => (
                <div
                  key={item.id}
                  role="group"
                  aria-labelledby={`appliance-${item.id}`}
                  className="min-w-0 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5"
                >

                  <div className="mb-4 flex items-center justify-between gap-3">

                    <h3
                      id={`appliance-${item.id}`}
                      className="font-bold text-[#10243A]"
                    >
                      Appliance {index + 1}
                    </h3>

                    <button
                      type="button"
                      disabled={
                        appliances.length <= 1
                      }
                      onClick={() =>
                        removeAppliance(item.id)
                      }
                      aria-label={`Remove appliance ${index + 1}`}
                      className="min-h-11 rounded-lg px-3 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-40"
                    >
                      Remove
                    </button>

                  </div>

                  <div>
                    <label
                      htmlFor={`name-${item.id}`}
                      className="text-sm font-semibold text-[#10243A]"
                    >
                      Appliance name
                    </label>

                    <input
                      id={`name-${item.id}`}
                      type="text"
                      maxLength={100}
                      required
                      value={item.name}
                      placeholder="e.g. LED bulbs"
                      onChange={(event) =>
                        updateAppliance(
                          item.id,
                          "name",
                          event.target.value
                        )
                      }
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4">

                    <NumberField
                      id={`watts-${item.id}`}
                      label="Power (W)"
                      value={item.watts}
                      min={0.1}
                      max={50000}
                      onChange={(value) =>
                        updateAppliance(
                          item.id,
                          "watts",
                          value
                        )
                      }
                    />

                    <NumberField
                      id={`quantity-${item.id}`}
                      label="Quantity"
                      value={item.quantity}
                      min={1}
                      max={100}
                      step={1}
                      onChange={(value) =>
                        updateAppliance(
                          item.id,
                          "quantity",
                          value
                        )
                      }
                    />

                    <NumberField
                      id={`daily-${item.id}`}
                      label="Daily usage (hours)"
                      value={item.dailyHours}
                      min={0}
                      max={24}
                      onChange={(value) =>
                        updateAppliance(
                          item.id,
                          "dailyHours",
                          value
                        )
                      }
                    />

                    <NumberField
                      id={`backup-${item.id}`}
                      label="Backup usage (hours)"
                      value={item.backupHours}
                      min={0}
                      max={24}
                      onChange={(value) =>
                        updateAppliance(
                          item.id,
                          "backupHours",
                          value
                        )
                      }
                    />

                  </div>

                </div>
              )
            )}

            <p className="text-xs leading-relaxed text-slate-600">
              Backup usage means the hours you
              expect an appliance to operate
              from stored energy during your
              selected backup period.
              Enter zero if backup is not required.
            </p>

            <button
              type="button"
              onClick={addAppliance}
              disabled={
                appliances.length >= MAX_APPLIANCES
              }
              className="min-h-12 w-full rounded-xl border-2 border-dashed border-[#143E65]/40 px-4 py-3 font-semibold text-[#143E65] transition-colors hover:bg-[#143E65]/5 disabled:opacity-40"
            >
              + Add another appliance
            </button>

            <p className="text-right text-xs text-slate-500">
              {appliances.length} of{" "}
              {MAX_APPLIANCES} appliances
            </p>

          </fieldset>

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={
              submitting ||
              settingsState.status !== "ready"
            }
            className="mt-6 min-h-14 w-full rounded-xl bg-[#FF6B00] px-5 py-4 text-base font-bold text-[#10243A] transition-colors hover:bg-[#F78A3B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#10243A] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting
              ? "Calculating requirements..."
              : "Calculate my solar requirements"}
          </button>

          <p className="mt-3 text-center text-xs leading-relaxed text-slate-500">
            No account required.
            These calculations do not create
            an order.
          </p>

        </form>

      </section>

      <div className="min-w-0 space-y-6">

        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

          <h2 className="text-xl font-bold text-[#10243A]">
            Energy overview
          </h2>

          <p className="mt-2 text-sm text-slate-600">
            Your energy consumption updates as
            you enter appliance details.
          </p>

          {preview ? (
            <div className="mt-5 grid grid-cols-2 gap-3">

              <PreviewCard
                label="Daily consumption"
                value={formatValue(
                  preview.dailyKWh
                )}
                unit="kWh"
              />

              <PreviewCard
                label="Monthly estimate"
                value={formatValue(
                  preview.monthlyKWh
                )}
                unit="kWh"
              />

              <PreviewCard
                label="Connected load"
                value={formatValue(
                  preview.connectedWatts
                )}
                unit="W"
              />

              <PreviewCard
                label="Backup energy"
                value={formatValue(
                  preview.backupKWh
                )}
                unit="kWh"
              />

            </div>
          ) : (
            <div className="mt-5 rounded-xl bg-[#F8F6F2] p-5 text-sm leading-relaxed text-slate-600">
              Complete valid appliance information
              to see your estimated consumption.
            </div>
          )}

        </section>

        {submitting && (
          <div
            role="status"
            className="rounded-2xl border border-slate-200 bg-white p-5"
          >
            <div className="flex items-center gap-3">

              <span
                aria-hidden="true"
                className="h-6 w-6 rounded-full border-2 border-slate-200 border-t-[#FF6B00] motion-safe:animate-spin"
              />

              <p className="text-sm text-slate-700">
                Preparing your solar estimates...
              </p>

            </div>
          </div>
        )}

        {result ? (
          <div
            ref={resultsRef}
            tabIndex={-1}
            className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#143E65]"
          >
            <SolarResults
              result={result}
              whatsappUrl={whatsappUrl}
            />
          </div>
        ) : !submitting && (
          <section className="rounded-3xl bg-[#10243A] p-6 text-white">

            <h2 className="text-xl font-bold">
              Your solar estimate
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Calculate your requirements to view
              estimated solar panel capacity and
              battery energy capacity.
            </p>

          </section>
        )}

      </div>

    </div>
  );
}