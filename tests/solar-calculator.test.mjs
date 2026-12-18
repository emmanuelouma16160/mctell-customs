import test from "node:test";

import assert from "node:assert/strict";

import {
  calculateSolarEstimate,
} from "../src/lib/solar/calculator.js";


// ==================================================
// ILLUSTRATIVE TEST FIXTURES
// ==================================================

// These assumptions are for deterministic
// automated tests only. They are not
// recommended installation settings.

const settings = {
  peakSunHours: 4,

  netSolarYieldFraction: 0.5,

  panelWatts: 250,

  batteryUsableFraction: 0.5,

  batteryDeliveryEfficiency: 0.8,

  batteryUnitNominalKWh: 0.5,
};

const load = {
  appliances: [
    {
      name: "Test appliance",

      watts: 100,

      quantity: 2,

      dailyHours: 5,

      backupHours: 2,
    },
  ],
};


// ==================================================
// DAILY ENERGY CALCULATION
// ==================================================

test("calculates daily energy correctly", () => {

  const result =
    calculateSolarEstimate(
      load,
      settings
    );

  assert.equal(
    result.summary.dailyEnergyWh,
    1000
  );

  assert.equal(
    result.summary.dailyEnergyKWh,
    1
  );

});


// ==================================================
// CONNECTED LOAD
// ==================================================

test("calculates connected running load", () => {

  const result =
    calculateSolarEstimate(
      load,
      settings
    );

  assert.equal(
    result.summary.connectedLoadWatts,
    200
  );

});


// ==================================================
// MONTHLY ENERGY
// ==================================================

test("uses a 30-day monthly energy estimate", () => {

  const result =
    calculateSolarEstimate(
      load,
      settings
    );

  assert.equal(
    result.summary.monthlyEnergyKWh,
    30
  );

});


// ==================================================
// SOLAR ARRAY ESTIMATE
// ==================================================

test("calculates indicative solar array power", () => {

  const result =
    calculateSolarEstimate(
      load,
      settings
    );

  assert.equal(
    result.solar.estimatedArrayWatts,
    500
  );

  assert.equal(
    result.solar.panelEnergyEquivalentCount,
    2
  );

});


// ==================================================
// BATTERY ENERGY ESTIMATE
// ==================================================

test("calculates nominal battery energy", () => {

  const result =
    calculateSolarEstimate(
      load,
      settings
    );

  assert.equal(
    result.battery.requiredBackupEnergyWh,
    400
  );

  assert.equal(
    result.battery.estimatedNominalBatteryKWh,
    1
  );

  assert.equal(
    result.battery.batteryEnergyEquivalentCount,
    2
  );

});


// ==================================================
// NO BACKUP REQUIREMENT
// ==================================================

test("handles zero backup operating hours", () => {

  const result =
    calculateSolarEstimate(
      {
        appliances: [
          {
            ...load.appliances[0],

            backupHours: 0,
          },
        ],
      },
      settings
    );

  assert.equal(
    result.battery.estimatedNominalBatteryWh,
    0
  );

});


// ==================================================
// OPTIONAL BATTERY UNIT CAPACITY
// ==================================================

test("handles unspecified battery unit capacity", () => {

  const result =
    calculateSolarEstimate(
      load,
      {
        ...settings,

        batteryUnitNominalKWh: null,
      }
    );

  assert.equal(
    result.battery.batteryEnergyEquivalentCount,
    null
  );

});


// ==================================================
// INVALID APPLIANCE WATTAGE
// ==================================================

test("rejects negative appliance wattage", () => {

  assert.throws(() => {

    calculateSolarEstimate(
      {
        appliances: [
          {
            ...load.appliances[0],

            watts: -100,
          },
        ],
      },
      settings
    );

  });

});


// ==================================================
// INVALID OPERATING HOURS
// ==================================================

test("rejects operating hours above 24", () => {

  assert.throws(() => {

    calculateSolarEstimate(
      {
        appliances: [
          {
            ...load.appliances[0],

            dailyHours: 25,
          },
        ],
      },
      settings
    );

  });

});


// ==================================================
// INVALID SOLAR ASSUMPTIONS
// ==================================================

test("rejects zero peak sun hours", () => {

  assert.throws(() => {

    calculateSolarEstimate(
      load,
      {
        ...settings,

        peakSunHours: 0,
      }
    );

  });

});


// ==================================================
// EMPTY APPLIANCE LIST
// ==================================================

test("rejects an empty appliance list", () => {

  assert.throws(() => {

    calculateSolarEstimate(
      {
        appliances: [],
      },
      settings
    );

  });

});


// ==================================================
// PRESERVE CALCULATION ASSUMPTIONS
// ==================================================

test("includes calculation assumptions and limitations", () => {

  const result =
    calculateSolarEstimate(
      load,
      settings
    );

  assert.equal(
    result.assumptions.peakSunHours,
    settings.peakSunHours
  );

  assert.ok(
    result.notes.length > 0
  );

});