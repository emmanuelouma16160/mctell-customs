import { z } from "zod";


// ==================================================
// MCTELL CUSTOMS
// SOLAR CALCULATOR VALIDATION
// ==================================================

export const SOLAR_LIMITS = Object.freeze({
  maximumAppliances: 50,

  maximumQuantity: 100,

  maximumApplianceWatts: 50000,

  maximumConnectedLoadWatts: 100000,

  maximumDailyHours: 24,

  maximumBackupHours: 24,

  minimumApplianceWatts: 0.1,

  minimumNonzeroHours: 0.01,

  minimumPanelWatts: 1,

  minimumBatteryUnitKWh: 0.001,
});


// ==================================================
// OPERATING HOURS VALIDATION
// ==================================================

function createOperatingHoursSchema(
  maximumHours
) {
  return z
    .number()
    .finite()
    .min(0)
    .max(maximumHours)

    .refine(
      (value) =>

        value === 0 ||

        value >= SOLAR_LIMITS.minimumNonzeroHours,

      {
        message:
          "Enter zero or at least 0.01 operating hours.",
      }
    );
}


// ==================================================
// INDIVIDUAL APPLIANCE VALIDATION
// ==================================================

export const solarApplianceSchema = z.object({

  name: z
    .string()
    .trim()
    .min(1, "Enter an appliance name.")
    .max(100),

  watts: z
    .number()
    .finite()
    .min(SOLAR_LIMITS.minimumApplianceWatts)
    .max(SOLAR_LIMITS.maximumApplianceWatts),

  quantity: z
    .number()
    .int()
    .min(1)
    .max(SOLAR_LIMITS.maximumQuantity),

  dailyHours:
    createOperatingHoursSchema(
      SOLAR_LIMITS.maximumDailyHours
    ),

  backupHours:
    createOperatingHoursSchema(
      SOLAR_LIMITS.maximumBackupHours
    ).default(0),

}).strict();


// ==================================================
// COMPLETE CUSTOMER LOAD VALIDATION
// ==================================================

export const solarLoadSchema = z.object({

  appliances: z
    .array(solarApplianceSchema)
    .min(1, "Add at least one appliance.")
    .max(SOLAR_LIMITS.maximumAppliances),

})

  .strict()

  .superRefine((input, context) => {

    const connectedLoad =
      input.appliances.reduce(

        (total, appliance) =>
          total +
          appliance.watts *
          appliance.quantity,

        0
      );


    if (
      connectedLoad >
      SOLAR_LIMITS.maximumConnectedLoadWatts
    ) {

      context.addIssue({
        code: "custom",

        path: ["appliances"],

        message:
          "This load exceeds the scope of the online calculator. Please contact our team for a detailed assessment.",
      });

    }


    const hasDailyUsage =
      input.appliances.some(
        (appliance) =>
          appliance.dailyHours > 0
      );


    if (!hasDailyUsage) {

      context.addIssue({
        code: "custom",

        path: ["appliances"],

        message:
          "Enter daily operating hours for at least one appliance.",
      });

    }

  });


// ==================================================
// OWNER-CONFIGURABLE CALCULATOR SETTINGS
// ==================================================

// These numerical boundaries protect the arithmetic
// model. They do not prescribe installation settings.

export const solarSettingsSchema = z.object({

  peakSunHours: z
    .number()
    .finite()
    .min(0.5)
    .max(12),

  netSolarYieldFraction: z
    .number()
    .finite()
    .min(0.1)
    .max(1),

  panelWatts: z
    .number()
    .finite()
    .min(SOLAR_LIMITS.minimumPanelWatts)
    .max(2000),

  batteryUsableFraction: z
    .number()
    .finite()
    .min(0.01)
    .max(1),

  batteryDeliveryEfficiency: z
    .number()
    .finite()
    .min(0.01)
    .max(1),

  batteryUnitNominalKWh: z
    .number()
    .finite()
    .min(SOLAR_LIMITS.minimumBatteryUnitKWh)
    .max(100)
    .nullable()
    .default(null),

}).strict();