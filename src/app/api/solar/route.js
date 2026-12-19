import { connection } from "next/server";

import {
  calculateSolarEstimate,
} from "@/lib/solar/calculator";

import {
  solarLoadSchema,
} from "@/lib/solar/validation";

import {
  getPublishedSolarSettings,
} from "@/lib/solar/settings";

import {
  readSolarRequest,
  SolarRequestError,
} from "@/lib/solar/request";

export const runtime = "nodejs";

const RESPONSE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",

  "X-Content-Type-Options": "nosniff",
};

function jsonResponse(data, status = 200) {
  return Response.json(data, {
    status,

    headers: RESPONSE_HEADERS,
  });
}

function errorResponse(
  status,
  code,
  message
) {
  return jsonResponse(
    {
      success: false,

      error: {
        code,
        message,
      },
    },
    status
  );
}

function unavailableResponse() {
  return errorResponse(
    503,
    "SOLAR_CALCULATOR_UNAVAILABLE",
    "The solar calculator is temporarily unavailable. Please contact McTell Customs for assistance."
  );
}

function logSolarError(operation, error) {
  console.error("Solar calculator API:", {
    operation,

    errorType:
      error instanceof Error
        ? error.name
        : "UnknownError",
  });
}

/**
 * Retrieve publicly available
 * solar calculation assumptions.
 */
export async function GET() {
  await connection();

  try {
    const record =
      await getPublishedSolarSettings();

    if (!record) {
      return unavailableResponse();
    }

    return jsonResponse({
      success: true,

      data: {
        settings: record.settings,

        updatedAt: record.updatedAt,
      },
    });
  } catch (error) {
    logSolarError("get-settings", error);

    return unavailableResponse();
  }
}

/**
 * Calculate a customer's estimated
 * solar energy requirements.
 */
export async function POST(request) {
  let input;

  try {
    input = await readSolarRequest(request);
  } catch (error) {
    if (error instanceof SolarRequestError) {
      return errorResponse(
        error.status,
        error.code,
        error.message
      );
    }

    return errorResponse(
      400,
      "INVALID_REQUEST",
      "Unable to process the calculation request."
    );
  }

  const validation =
    solarLoadSchema.safeParse(input);

  if (!validation.success) {
    return errorResponse(
      400,
      "INVALID_APPLIANCES",
      "Please check your appliance quantities, power ratings and usage hours."
    );
  }

  try {
    const record =
      await getPublishedSolarSettings();

    if (!record) {
      return unavailableResponse();
    }

    const result =
      calculateSolarEstimate(
        validation.data,

        record.settings
      );

    return jsonResponse({
      success: true,

      data: result,

      settingsUpdatedAt:
        record.updatedAt,
    });
  } catch (error) {
    logSolarError("calculate", error);

    return unavailableResponse();
  }
}