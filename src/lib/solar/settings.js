import "server-only";

import {
  createClient,
} from "@/lib/supabase/server";

import {
  createPublicCatalogueClient,
} from "@/lib/supabase/public-catalogue";

import {
  requireStaff,
} from "@/lib/auth/require-staff";

import {
  solarSettingsSchema,
} from "./validation.js";


// ==================================================
// MCTELL CUSTOMS
// SOLAR CALCULATOR SETTINGS QUERIES
// ==================================================

export const SOLAR_SETTINGS_TABLE =
  "solar_calculator_settings";


export const SOLAR_SETTINGS_FIELDS = [
  "id",

  "peak_sun_hours",

  "net_solar_yield_fraction",

  "panel_watts",

  "battery_usable_fraction",

  "battery_delivery_efficiency",

  "battery_unit_nominal_kwh",

  "updated_at",
].join(",");


// ==================================================
// DATABASE NUMBER NORMALIZATION
// ==================================================

function normalizeDatabaseNumber(value) {
  if (
    typeof value !== "number" &&
    typeof value !== "string"
  ) {
    return NaN;
  }

  if (
    typeof value === "string" &&
    !value.trim()
  ) {
    return NaN;
  }

  const number = Number(value);

  return Number.isFinite(number)
    ? number
    : NaN;
}


// ==================================================
// MAP DATABASE SETTINGS
// ==================================================

export function mapSolarSettingsRow(row) {
  if (!row) {
    return null;
  }

  if (
    row.id !== "draft" &&
    row.id !== "published"
  ) {
    throw new Error(
      "Invalid solar settings record."
    );
  }

  if (
    typeof row.updated_at !== "string" ||
    !Number.isFinite(Date.parse(row.updated_at))
  ) {
    throw new Error(
      "Invalid solar settings timestamp."
    );
  }

  const settings =
    solarSettingsSchema.parse({

      peakSunHours:
        normalizeDatabaseNumber(
          row.peak_sun_hours
        ),

      netSolarYieldFraction:
        normalizeDatabaseNumber(
          row.net_solar_yield_fraction
        ),

      panelWatts:
        normalizeDatabaseNumber(
          row.panel_watts
        ),

      batteryUsableFraction:
        normalizeDatabaseNumber(
          row.battery_usable_fraction
        ),

      batteryDeliveryEfficiency:
        normalizeDatabaseNumber(
          row.battery_delivery_efficiency
        ),

      batteryUnitNominalKWh:
        row.battery_unit_nominal_kwh === null

          ? null

          : normalizeDatabaseNumber(
              row.battery_unit_nominal_kwh
            ),

    });

  return {
    id: row.id,

    settings,

    updatedAt: row.updated_at,
  };
}


// ==================================================
// MAP VALIDATED SETTINGS TO DATABASE
// ==================================================

export function createSolarSettingsRow(
  id,

  input
) {
  if (
    id !== "draft" &&
    id !== "published"
  ) {
    throw new Error(
      "Invalid solar settings identity."
    );
  }

  const settings =
    solarSettingsSchema.parse(input);

  return {
    id,

    peak_sun_hours:
      settings.peakSunHours,

    net_solar_yield_fraction:
      settings.netSolarYieldFraction,

    panel_watts:
      settings.panelWatts,

    battery_usable_fraction:
      settings.batteryUsableFraction,

    battery_delivery_efficiency:
      settings.batteryDeliveryEfficiency,

    battery_unit_nominal_kwh:
      settings.batteryUnitNominalKWh,
  };
}


// ==================================================
// PUBLIC PUBLISHED SETTINGS
// ==================================================

export async function getPublishedSolarSettings() {
  const supabase =
    createPublicCatalogueClient();

  const { data, error } =
    await supabase

      .from(SOLAR_SETTINGS_TABLE)

      .select(SOLAR_SETTINGS_FIELDS)

      .eq("id", "published")

      .maybeSingle();

  if (error) {
    console.error(
      "[Solar] Published settings query failed:",
      error.code
    );

    throw new Error(
      "Unable to retrieve solar calculator settings."
    );
  }

  return mapSolarSettingsRow(data);
}


// ==================================================
// OWNER SETTINGS MANAGEMENT
// ==================================================

export async function getOwnerSolarSettings() {

  await requireStaff(["owner"]);

  const supabase =
    await createClient();

  const { data, error } =
    await supabase

      .from(SOLAR_SETTINGS_TABLE)

      .select(SOLAR_SETTINGS_FIELDS)

      .in("id", [
        "draft",
        "published",
      ]);

  if (error) {
    console.error(
      "[Solar] Owner settings query failed:",
      error.code
    );

    throw new Error(
      "Unable to retrieve administrative solar settings."
    );
  }

  const records = (data ?? []).map(
    mapSolarSettingsRow
  );

  return {
    draft:
      records.find(
        (record) => record.id === "draft"
      ) ?? null,

    published:
      records.find(
        (record) => record.id === "published"
      ) ?? null,
  };
}