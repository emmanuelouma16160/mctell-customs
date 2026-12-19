export const SOLAR_MAX_BODY_BYTES = 32 * 1024;

export class SolarRequestError extends Error {
  constructor(status, code, message) {
    super(message);

    this.name = "SolarRequestError";
    this.status = status;
    this.code = code;
  }
}

function payloadTooLarge() {
  return new SolarRequestError(
    413,
    "PAYLOAD_TOO_LARGE",
    "The calculation request is too large."
  );
}

function invalidJson() {
  return new SolarRequestError(
    400,
    "INVALID_JSON",
    "Please provide a valid JSON request."
  );
}

export async function readSolarRequest(request) {
  const contentType = (
    request.headers.get("content-type") ?? ""
  )
    .split(";")[0]
    .trim()
    .toLowerCase();

  if (contentType !== "application/json") {
    throw new SolarRequestError(
      415,
      "UNSUPPORTED_MEDIA_TYPE",
      "The request must use application/json."
    );
  }

  const contentLength =
    request.headers.get("content-length");

  if (contentLength !== null) {
    if (!/^\d+$/.test(contentLength)) {
      throw new SolarRequestError(
        400,
        "INVALID_CONTENT_LENGTH",
        "The request length is invalid."
      );
    }

    if (
      Number(contentLength) >
      SOLAR_MAX_BODY_BYTES
    ) {
      throw payloadTooLarge();
    }
  }

  if (!request.body) {
    throw invalidJson();
  }

  const reader = request.body.getReader();

  const decoder = new TextDecoder("utf-8", {
    fatal: true,
  });

  let totalBytes = 0;
  let body = "";

  try {
    while (true) {
      const { done, value } =
        await reader.read();

      if (done) {
        break;
      }

      totalBytes += value.byteLength;

      if (
        totalBytes > SOLAR_MAX_BODY_BYTES
      ) {
        throw payloadTooLarge();
      }

      body += decoder.decode(value, {
        stream: true,
      });
    }

    body += decoder.decode();
  } catch (error) {
    void reader.cancel().catch(() => {});

    if (error instanceof SolarRequestError) {
      throw error;
    }

    throw invalidJson();
  } finally {
    reader.releaseLock();
  }

  if (!body.trim()) {
    throw invalidJson();
  }

  try {
    return JSON.parse(body);
  } catch {
    throw invalidJson();
  }
}