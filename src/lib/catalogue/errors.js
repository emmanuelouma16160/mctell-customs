
import "server-only";


// ==================================================
// MCTELL CUSTOMS
// CONTROLLED CATALOGUE ERRORS
// ==================================================

export class CatalogueQueryError extends Error {
  constructor(operation, code = null) {
    super(
      "The product catalogue is temporarily unavailable."
    );

    this.name = "CatalogueQueryError";

    this.operation = operation;

    this.code = code;
  }
}


// ==================================================
// SAFE SERVER-SIDE ERROR CLASSIFICATION
// ==================================================

function classifyDatabaseError(error) {
  const message =
    typeof error?.message === "string"
      ? error.message
      : "";

  const combinedText = [
    message,

    typeof error?.details === "string"
      ? error.details
      : "",
  ].join(" ");


  if (/ENOTFOUND|EAI_AGAIN/i.test(combinedText)) {
    return "DNS resolution failure";
  }

  if (
    /ETIMEDOUT|UND_ERR_CONNECT_TIMEOUT|timeout/i.test(
      combinedText
    )
  ) {
    return "Connection timeout";
  }

  if (/ECONNREFUSED/i.test(combinedText)) {
    return "Connection refused";
  }

  if (/ECONNRESET/i.test(combinedText)) {
    return "Connection reset";
  }

  if (
    /certificate|SELF_SIGNED_CERT|TLS/i.test(
      combinedText
    )
  ) {
    return "TLS or certificate failure";
  }

  if (
    /DYNAMIC_SERVER_USAGE|Dynamic server usage|prerender/i.test(
      combinedText
    )
  ) {
    return "Rendering or prerendering restriction";
  }

  if (/fetch failed/i.test(combinedText)) {
    return "Network fetch failed";
  }

  return "Database or request failure";
}


// ==================================================
// VERIFY DATABASE RESPONSE
// ==================================================

export function assertCatalogueResult(
  result,
  operation
) {
  if (
    !result ||
    typeof result !== "object"
  ) {
    console.error(
      "[Catalogue] Invalid database response",

      {
        operation,
      }
    );

    throw new CatalogueQueryError(
      operation
    );
  }


  if (result.error) {
    const code =
      result.error.code || null;

    console.error(
      "[Catalogue] Database operation failed",

      {
        operation,

        code,

        status: result.status ?? null,

        statusText:
          result.statusText || null,

        classification:
          classifyDatabaseError(
            result.error
          ),
      }
    );

    throw new CatalogueQueryError(
      operation,

      code
    );
  }

  return result;
}


// ==================================================
// VERIFY ARRAY RESPONSE
// ==================================================

export function requireCatalogueArray(
  result,
  operation
) {
  const response = assertCatalogueResult(
    result,
    operation
  );


  if (!Array.isArray(response.data)) {
    console.error(
      "[Catalogue] Expected array response",

      {
        operation,
      }
    );

    throw new CatalogueQueryError(
      operation
    );
  }

  return response.data;
}


// ==================================================
// VERIFY COUNT RESPONSE
// ==================================================

export function requireCatalogueCount(
  result,
  operation
) {
  const response = assertCatalogueResult(
    result,
    operation
  );


  if (
    !Number.isSafeInteger(response.count) ||
    response.count < 0
  ) {
    console.error(
      "[Catalogue] Invalid count response",

      {
        operation,
      }
    );

    throw new CatalogueQueryError(
      operation
    );
  }

  return response.count;
}
