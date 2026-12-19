function formatValue(
  value,
  maximumFractionDigits = 3
) {
  if (
    value === null ||
    value === undefined ||
    !Number.isFinite(Number(value))
  ) {
    return "Not available";
  }

  const number = Number(value);

  if (
    number > 0 &&
    number < 10 ** -maximumFractionDigits
  ) {
    return `< ${10 ** -maximumFractionDigits}`;
  }

  return number.toLocaleString(
    "en-KE",
    {
      maximumFractionDigits,
    }
  );
}

function formatPercentage(value) {
  return `${formatValue(
    value * 100,
    2
  )}%`;
}

function formatDate(value) {
  if (!value) {
    return null;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date.toLocaleString(
    "en-KE",
    {
      timeZone: "Africa/Nairobi",

      dateStyle: "medium",

      timeStyle: "short",
    }
  );
}

function ResultItem({
  label,
  value,
  unit,
}) {
  return (
    <div className="min-w-0 rounded-xl bg-white p-4">

      <p className="text-sm leading-relaxed text-slate-600">
        {label}
      </p>

      <p className="mt-2 break-words text-2xl font-bold tabular-nums text-[#10243A]">
        {value}

        {unit && (
          <span className="ml-1 text-sm font-semibold">
            {unit}
          </span>
        )}
      </p>

    </div>
  );
}

function AssumptionRow({
  label,
  value,
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 py-3 last:border-0">

      <dt className="text-sm text-slate-600">
        {label}
      </dt>

      <dd className="text-right text-sm font-semibold text-[#10243A]">
        {value}
      </dd>

    </div>
  );
}

function buildConsultationLink(
  whatsappUrl,
  result
) {
  const {
    summary,
    solar,
    battery,
  } = result;

  const message = [
    "Hello McTell Customs.",

    "",

    "I have used your solar calculator and would like professional assistance.",

    "",

    "My preliminary energy estimates:",

    `Daily consumption: ${formatValue(summary.dailyEnergyKWh)} kWh`,

    `Connected load: ${formatValue(summary.connectedLoadWatts)} W`,

    `Estimated solar array: ${formatValue(solar.estimatedArrayWatts)} W`,

    `Backup energy: ${formatValue(summary.backupEnergyKWh)} kWh`,

    `Estimated nominal battery capacity: ${formatValue(battery.estimatedNominalBatteryKWh)} kWh`,

    "",

    "Please advise on suitable and compatible solar equipment.",

    "Thank you.",
  ].join("\n");

  const url = new URL(whatsappUrl);

  url.searchParams.set(
    "text",
    message
  );

  return url.toString();
}

export default function SolarResults({
  result,
  whatsappUrl,
}) {
  const {
    summary,
    solar,
    battery,
    assumptions,
    notes,
    settingsUpdatedAt,
  } = result;

  const settingsDate =
    formatDate(settingsUpdatedAt);

  const hasBackup =
    summary.backupEnergyWh > 0;

  const consultationLink =
    buildConsultationLink(
      whatsappUrl,
      result
    );

  return (
    <div className="min-w-0 space-y-6">

      <section
        aria-labelledby="solar-results-title"
        className="rounded-3xl bg-[#10243A] p-5 text-white shadow-sm sm:p-6"
      >

        <p className="text-sm font-semibold text-[#FFB477]">
          Calculation complete
        </p>

        <h2
          id="solar-results-title"
          className="mt-2 text-2xl font-bold"
        >
          Your solar energy estimate
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-slate-300">
          Based on your appliances and the
          current published calculation
          assumptions.
        </p>

        <div className="mt-6 rounded-2xl bg-white/10 p-5">

          <p className="text-sm text-slate-300">
            Estimated solar array capacity
          </p>

          <p className="mt-2 break-words text-4xl font-bold tabular-nums text-[#FFB477]">
            {formatValue(
              solar.estimatedArrayKiloWatts
            )}{" "}
            kW
          </p>

          <p className="mt-2 text-sm text-slate-300">
            Approximately{" "}
            {formatValue(
              solar.estimatedArrayWatts
            )}{" "}
            watts of estimated array capacity.
          </p>

        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">

          <ResultItem
            label="Equivalent solar panels"
            value={formatValue(
              solar.panelEnergyEquivalentCount,
              0
            )}
          />

          <ResultItem
            label="Reference panel rating"
            value={formatValue(
              solar.panelWatts
            )}
            unit="W"
          />

        </div>

        <p className="mt-4 text-xs leading-relaxed text-slate-300">
          Panel quantity is an energy-equivalent
          estimate based on the configured
          reference panel rating. It is not an
          approved installation configuration.
        </p>

      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

        <h2 className="text-xl font-bold text-[#10243A]">
          Battery energy requirements
        </h2>

        {hasBackup ? (
          <>
            <div className="mt-5 rounded-2xl bg-[#F8F6F2] p-5">

              <p className="text-sm text-slate-600">
                Estimated nominal battery energy
                capacity
              </p>

              <p className="mt-2 break-words text-3xl font-bold tabular-nums text-[#10243A]">
                {formatValue(
                  battery.estimatedNominalBatteryKWh
                )}{" "}
                kWh
              </p>

              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Estimated backup consumption:{" "}
                {formatValue(
                  battery.requiredBackupEnergyKWh
                )}{" "}
                kWh
              </p>

            </div>

            {battery.batteryEnergyEquivalentCount !==
              null &&
              battery.batteryEnergyEquivalentCount !==
              undefined && (
              <div className="mt-4 rounded-xl border border-slate-200 p-4">

                <p className="text-sm text-slate-600">
                  Equivalent battery units
                </p>

                <p className="mt-2 text-2xl font-bold text-[#10243A]">
                  {formatValue(
                    battery.batteryEnergyEquivalentCount,
                    0
                  )}
                </p>

                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Based on a reference unit of{" "}
                  {formatValue(
                    battery.batteryUnitNominalKWh
                  )}{" "}
                  kWh.
                </p>

              </div>
            )}

            <p className="mt-4 text-xs leading-relaxed text-slate-600">
              Battery estimates describe energy
              capacity, not compatible voltage,
              discharge power or a complete
              battery system design.
            </p>
          </>
        ) : (
          <div className="mt-4 rounded-xl bg-[#F8F6F2] p-4 text-sm leading-relaxed text-slate-600">
            No battery backup usage was entered.
            A battery requirement has therefore
            not been estimated for your backup
            scenario.
          </div>
        )}

      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

        <h2 className="text-xl font-bold text-[#10243A]">
          Consumption summary
        </h2>

        <dl className="mt-3">

          <AssumptionRow
            label="Daily energy"
            value={`${formatValue(
              summary.dailyEnergyKWh
            )} kWh`}
          />

          <AssumptionRow
            label="Monthly energy estimate"
            value={`${formatValue(
              summary.monthlyEnergyKWh
            )} kWh`}
          />

          <AssumptionRow
            label="Connected appliance load"
            value={`${formatValue(
              summary.connectedLoadWatts
            )} W`}
          />

          <AssumptionRow
            label="Backup energy"
            value={`${formatValue(
              summary.backupEnergyKWh
            )} kWh`}
          />

        </dl>

        <p className="mt-3 text-xs leading-relaxed text-slate-600">
          Connected appliance load is not
          an inverter size recommendation.
        </p>

      </section>

      {Array.isArray(result.appliances) &&
        result.appliances.length > 0 && (
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

          <h2 className="text-xl font-bold text-[#10243A]">
            Energy by appliance
          </h2>

          <ul className="mt-4 space-y-4">

            {result.appliances.map(
              (item, index) => {
                const percentage =
                  summary.dailyEnergyWh > 0
                    ? (
                        item.dailyEnergyWh /
                        summary.dailyEnergyWh
                      ) * 100
                    : 0;

                return (
                  <li
                    key={index}
                    className="min-w-0"
                  >

                    <div className="mb-2 flex flex-wrap justify-between gap-2">

                      <span className="min-w-0 break-words text-sm font-medium text-[#10243A]">
                        {item.name}
                      </span>

                      <span className="text-sm tabular-nums text-slate-600">
                        {formatValue(
                          item.dailyEnergyWh
                        )}{" "}
                        Wh
                      </span>

                    </div>

                    <div
                      aria-hidden="true"
                      className="h-2 overflow-hidden rounded-full bg-slate-100"
                    >
                      <div
                        className="h-full rounded-full bg-[#FF6B00]"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.max(
                              0,
                              percentage
                            )
                          )}%`,
                        }}
                      />
                    </div>

                  </li>
                );
              }
            )}

          </ul>

        </section>
      )}

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

        <details>

          <summary className="cursor-pointer rounded-lg text-lg font-bold text-[#10243A] focus-visible:outline focus-visible:outline-2">
            Calculation assumptions
          </summary>

          <dl className="mt-4">

            <AssumptionRow
              label="Peak sun hours"
              value={`${formatValue(
                assumptions.peakSunHours
              )} hours`}
            />

            <AssumptionRow
              label="Net solar yield"
              value={formatPercentage(
                assumptions.netSolarYieldFraction
              )}
            />

            <AssumptionRow
              label="Reference panel rating"
              value={`${formatValue(
                assumptions.panelWatts
              )} W`}
            />

            <AssumptionRow
              label="Battery usable capacity"
              value={formatPercentage(
                assumptions.batteryUsableFraction
              )}
            />

            <AssumptionRow
              label="Battery delivery efficiency"
              value={formatPercentage(
                assumptions.batteryDeliveryEfficiency
              )}
            />

            <AssumptionRow
              label="Reference battery capacity"
              value={
                assumptions.batteryUnitNominalKWh
                  == null
                  ? "Not configured"
                  : `${formatValue(
                      assumptions.batteryUnitNominalKWh
                    )} kWh`
              }
            />

          </dl>

          {settingsDate && (
            <p className="mt-4 text-xs text-slate-500">
              Assumptions updated:{" "}
              {settingsDate} EAT
            </p>
          )}

        </details>

      </section>

      {Array.isArray(notes) &&
        notes.length > 0 && (
        <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5">

          <details>

            <summary className="cursor-pointer font-bold text-amber-950">
              Estimate limitations
            </summary>

            <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-relaxed text-amber-950">

              {notes.map(
                (note, index) =>
                  typeof note === "string" && (
                    <li key={index}>
                      {note}
                    </li>
                  )
              )}

            </ul>

          </details>

        </section>
      )}

      <section className="rounded-3xl border border-green-200 bg-green-50 p-5 sm:p-6">

        <h2 className="text-xl font-bold text-[#10243A]">
          Need professional guidance?
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-slate-700">
          Talk to McTell Customs about suitable
          solar panels, batteries and compatible
          equipment for your energy requirements.
        </p>

        <a
          href={consultationLink}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 flex min-h-12 items-center justify-center rounded-xl bg-[#166534] px-4 py-3 text-center font-bold text-white transition-colors hover:bg-[#14532D] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#166534]"
        >
          Consult us on WhatsApp
        </a>

        <p className="mt-3 text-xs leading-relaxed text-slate-600">
          Opens WhatsApp with a prepared summary.
          You can review or edit the message
          before sending it.
        </p>

      </section>

    </div>
  );
}