import {
  solarLoadSchema,
  solarSettingsSchema,
} from "./validation.js";


// ==================================================
// MCTELL CUSTOMS
// SOLAR ENERGY CALCULATION ENGINE
// ==================================================


const WATT_HOURS_PER_KILOWATT_HOUR = 1000;


// ==================================================
// ENERGY UNIT CONVERSION
// ==================================================

function toKilowattHours(wattHours) {
  return (
    wattHours /
    WATT_HOURS_PER_KILOWATT_HOUR
  );
}


// ==================================================
// INDIVIDUAL APPLIANCE CALCULATION
// ==================================================

function calculateAppliance(appliance) {

  const connectedWatts =
    appliance.watts *
    appliance.quantity;


  const dailyEnergyWh =
    connectedWatts *
    appliance.dailyHours;


  const backupEnergyWh =
    connectedWatts *
    appliance.backupHours;


  return {
    name: appliance.name,

    watts: appliance.watts,

    quantity: appliance.quantity,

    dailyHours: appliance.dailyHours,

    backupHours: appliance.backupHours,

    connectedWatts,

    dailyEnergyWh,

    dailyEnergyKWh:
      toKilowattHours(dailyEnergyWh),

    backupEnergyWh,

    backupEnergyKWh:
      toKilowattHours(backupEnergyWh),
  };
}


// ==================================================
// TOTAL CUSTOMER ENERGY REQUIREMENTS
// ==================================================

function calculateLoadTotals(appliances) {

  return appliances.reduce(

    (totals, appliance) => {

      totals.connectedWatts +=
        appliance.connectedWatts;


      totals.dailyEnergyWh +=
        appliance.dailyEnergyWh;


      totals.backupEnergyWh +=
        appliance.backupEnergyWh;


      if (appliance.backupHours > 0) {

        totals.backupConnectedWatts +=
          appliance.connectedWatts;

      }


      totals.totalApplianceUnits +=
        appliance.quantity;


      return totals;
    },

    {
      connectedWatts: 0,

      dailyEnergyWh: 0,

      backupEnergyWh: 0,

      backupConnectedWatts: 0,

      totalApplianceUnits: 0,
    }
  );
}


// ==================================================
// INDICATIVE SOLAR ARRAY ESTIMATE
// ==================================================

function calculateSolarArray(
  dailyEnergyWh,
  settings
) {

  const effectiveSolarHours =
    settings.peakSunHours *
    settings.netSolarYieldFraction;


  const estimatedArrayWatts =
    dailyEnergyWh /
    effectiveSolarHours;


  const panelEnergyEquivalentCount =
    Math.ceil(
      estimatedArrayWatts /
      settings.panelWatts
    );


  const equivalentPanelCapacityWatts =
    panelEnergyEquivalentCount *
    settings.panelWatts;


  const indicativeDailyProductionWh =
    equivalentPanelCapacityWatts *
    effectiveSolarHours;


  return {
    estimatedArrayWatts,

    estimatedArrayKiloWatts:
      estimatedArrayWatts / 1000,

    panelWatts:
      settings.panelWatts,

    panelEnergyEquivalentCount,

    equivalentPanelCapacityWatts,

    equivalentPanelCapacityKiloWatts:
      equivalentPanelCapacityWatts / 1000,

    indicativeDailyProductionWh,

    indicativeDailyProductionKWh:
      toKilowattHours(
        indicativeDailyProductionWh
      ),
  };
}


// ==================================================
// INDICATIVE BATTERY ENERGY ESTIMATE
// ==================================================

function calculateBatteryEnergy(
  backupEnergyWh,
  settings
) {

  const effectiveBatteryFraction =
    settings.batteryUsableFraction *
    settings.batteryDeliveryEfficiency;


  const estimatedNominalBatteryWh =
    backupEnergyWh /
    effectiveBatteryFraction;


  const estimatedNominalBatteryKWh =
    toKilowattHours(
      estimatedNominalBatteryWh
    );


  const batteryUnitNominalKWh =
    settings.batteryUnitNominalKWh;


  const batteryEnergyEquivalentCount =
    batteryUnitNominalKWh === null

      ? null

      : Math.ceil(
          estimatedNominalBatteryKWh /
          batteryUnitNominalKWh
        );


  return {
    requiredBackupEnergyWh:
      backupEnergyWh,

    requiredBackupEnergyKWh:
      toKilowattHours(backupEnergyWh),

    estimatedNominalBatteryWh,

    estimatedNominalBatteryKWh,

    batteryUnitNominalKWh,

    batteryEnergyEquivalentCount,
  };
}


// ==================================================
// CALCULATION LIMITATIONS
// ==================================================

const CALCULATION_NOTES = Object.freeze([
  "Results are preliminary energy-planning estimates, not an electrical installation design.",

  "Solar production depends on location, weather, shading, orientation and actual system performance.",

  "The solar array estimate covers the stated daily energy demand under the supplied yield assumption. It does not separately account for recovery after prolonged battery discharge.",

  "Backup energy is calculated from appliance operating hours during one backup scenario of up to 24 hours.",

  "Connected load assumes the listed appliances operate simultaneously at their entered running wattages. It is not an inverter rating.",

  "Battery and panel counts are energy-equivalent arithmetic estimates only, not confirmed compatible equipment quantities.",

  "A qualified solar professional must confirm surge requirements, power factor, battery discharge capability, equipment compatibility and installation requirements.",
]);


// ==================================================
// MAIN SOLAR CALCULATOR
// ==================================================

export function calculateSolarEstimate(
  loadInput,

  settingsInput
) {

  // Validate every input before calculations.

  const load =
    solarLoadSchema.parse(loadInput);


  const settings =
    solarSettingsSchema.parse(
      settingsInput
    );


  // Calculate individual appliances.

  const appliances =
    load.appliances.map(
      calculateAppliance
    );


  // Calculate combined energy requirements.

  const totals =
    calculateLoadTotals(appliances);


  // Estimate solar array energy capacity.

  const solar =
    calculateSolarArray(
      totals.dailyEnergyWh,

      settings
    );


  // Estimate nominal battery energy capacity.

  const battery =
    calculateBatteryEnergy(
      totals.backupEnergyWh,

      settings
    );


  // Return structured calculation results.

  return {

    calculatorVersion: "1.0.0",

    appliances,

    summary: {

      applianceTypes:
        appliances.length,

      applianceUnits:
        totals.totalApplianceUnits,

      connectedLoadWatts:
        totals.connectedWatts,

      connectedLoadKiloWatts:
        totals.connectedWatts / 1000,

      backupConnectedLoadWatts:
        totals.backupConnectedWatts,

      dailyEnergyWh:
        totals.dailyEnergyWh,

      dailyEnergyKWh:
        toKilowattHours(
          totals.dailyEnergyWh
        ),

      monthlyEnergyKWh:
        toKilowattHours(
          totals.dailyEnergyWh * 30
        ),

      backupEnergyWh:
        totals.backupEnergyWh,

      backupEnergyKWh:
        toKilowattHours(
          totals.backupEnergyWh
        ),
    },

    solar,

    battery,

    assumptions: {
      ...settings,

      monthlyEstimateDays: 30,
    },

    notes: [
      ...CALCULATION_NOTES,
    ],

  };
}