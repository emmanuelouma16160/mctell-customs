"use server";

import {
  revalidatePath,
} from "next/cache";

import {
  requireStaff,
} from "@/lib/auth/require-staff";

import {
  createClient,
} from "@/lib/supabase/server";

import {
  solarSettingsSchema,
} from "@/lib/solar/validation";

import {
  SOLAR_SETTINGS_TABLE,
  SOLAR_SETTINGS_FIELDS,
  createSolarSettingsRow,
  mapSolarSettingsRow,
} from "@/lib/solar/settings";


// ==================================================
// MCTELL CUSTOMS
// SOLAR CALCULATOR OWNER SERVER ACTIONS
// ==================================================


// ==================================================
// SAFE FORM NUMBER PARSING
// ==================================================

function readNumber(formData, field) {
  const rawValue =
    formData.get(field);

  if (
    typeof rawValue !== "string" ||
    !rawValue.trim()
  ) {
    return NaN;
  }

  const number =
    Number(rawValue);

  return Number.isFinite(number)
    ? number
    : NaN;
}


// ==================================================
// READ SOLAR SETTINGS FORM
// ==================================================

function readSettingsForm(formData) {
  const batteryCapacity =
    formData.get("batteryUnitNominalKWh");

  return {

    peakSunHours:
      readNumber(
        formData,
        "peakSunHours"
      ),

    netSolarYieldFraction:
      readNumber(
        formData,
        "netSolarYieldPercent"
      ) / 100,

    panelWatts:
      readNumber(
        formData,
        "panelWatts"
      ),

    batteryUsableFraction:
      readNumber(
        formData,
        "batteryUsablePercent"
      ) / 100,

    batteryDeliveryEfficiency:
      readNumber(
        formData,
        "batteryDeliveryPercent"
      ) / 100,

    batteryUnitNominalKWh:
      typeof batteryCapacity === "string" &&
      !batteryCapacity.trim()

        ? null

        : readNumber(
            formData,
            "batteryUnitNominalKWh"
          ),

  };
}


// ==================================================
// SAVE DRAFT SETTINGS
// ==================================================

export async function saveSolarDraft(
  previousState,

  formData
) {
  void previousState;

  // Explicitly authorize every mutation.

  await requireStaff(["owner"]);

  const validation =
    solarSettingsSchema.safeParse(
      readSettingsForm(formData)
    );

  if (!validation.success) {

    return {
      success: false,

      message:
        "Please review the settings. All required values must be valid and within the permitted calculation boundaries.",
    };

  }

  const supabase =
    await createClient();

  const row =
    createSolarSettingsRow(
      "draft",
      validation.data
    );

  const { error } =
    await supabase

      .from(SOLAR_SETTINGS_TABLE)

      .upsert(row, {
        onConflict: "id",
      });

  if (error) {
    console.error(
      "[Solar] Draft save failed:",
      error.code
    );

    return {
      success: false,

      message:
        "The solar settings draft could not be saved.",
    };
  }

  revalidatePath(
    "/admin/solar-calculator"
  );

  return {
    success: true,

    message:
      "Draft settings saved successfully. Published calculator settings remain unchanged.",
  };
}


// ==================================================
// PUBLISH THE REVIEWED SAVED DRAFT
// ==================================================

export async function publishSolarDraft(
  previousState,

  formData
) {
  void previousState;

  await requireStaff(["owner"]);

  const expectedUpdatedAt =
    formData.get("draftUpdatedAt");

  if (
    typeof expectedUpdatedAt !== "string" ||

    expectedUpdatedAt.length > 100 ||

    !Number.isFinite(
      Date.parse(expectedUpdatedAt)
    )
  ) {
    return {
      success: false,

      message:
        "A saved draft must be available before publishing.",
    };
  }

  const supabase =
    await createClient();


  // Load the exact reviewed draft snapshot.
  // Do not trust calculation values submitted
  // directly by the browser during publication.

  const {
    data: draftRow,

    error: draftError,
  } = await supabase

    .from(SOLAR_SETTINGS_TABLE)

    .select(SOLAR_SETTINGS_FIELDS)

    .eq("id", "draft")

    .eq(
      "updated_at",
      expectedUpdatedAt
    )

    .maybeSingle();

  if (draftError) {
    console.error(
      "[Solar] Draft retrieval failed:",
      draftError.code
    );

    return {
      success: false,

      message:
        "Unable to retrieve the saved draft.",
    };
  }

  if (!draftRow) {
    return {
      success: false,

      message:
        "The draft has changed or is no longer available. Refresh the page and review the latest saved settings.",
    };
  }

  let publishedRow;

  try {

    const draft =
      mapSolarSettingsRow(draftRow);

    publishedRow =
      createSolarSettingsRow(
        "published",

        draft.settings
      );

  } catch {

    return {
      success: false,

      message:
        "The saved draft contains invalid calculation settings.",
    };

  }


  // Only the published slot is changed here.

  const {
    error: publishError,
  } = await supabase

    .from(SOLAR_SETTINGS_TABLE)

    .upsert(publishedRow, {
      onConflict: "id",
    });

  if (publishError) {
    console.error(
      "[Solar] Publication failed:",
      publishError.code
    );

    return {
      success: false,

      message:
        "Unable to publish the solar calculator settings.",
    };
  }

  revalidatePath(
    "/admin/solar-calculator"
  );

  return {
    success: true,

    message:
      "The reviewed draft settings have been published successfully.",
  };
}