import test from "node:test";

import assert from "node:assert/strict";

import {
  readSolarRequest,
  SolarRequestError,
  SOLAR_MAX_BODY_BYTES,
} from "../src/lib/solar/request.js";

function makeRequest(
  body,
  contentType = "application/json",
  headers = {}
) {
  return new Request(
    "http://localhost/api/solar",
    {
      method: "POST",

      headers: {
        "content-type": contentType,

        ...headers,
      },

      body,
    }
  );
}

async function expectError(
  request,
  status,
  code
) {
  await assert.rejects(
    () => readSolarRequest(request),

    (error) => {
      assert.ok(
        error instanceof SolarRequestError
      );

      assert.equal(error.status, status);

      assert.equal(error.code, code);

      return true;
    }
  );
}

test("accepts valid JSON requests", async () => {
  const input = {
    appliances: [
      {
        name: "Television",
        watts: 100,
        quantity: 1,
        dailyHours: 4,
        backupHours: 2,
      },
    ],
  };

  const result = await readSolarRequest(
    makeRequest(JSON.stringify(input))
  );

  assert.deepEqual(result, input);
});

test("accepts JSON with charset", async () => {
  const result = await readSolarRequest(
    makeRequest(
      '{"appliances":[]}',

      "application/json; charset=utf-8"
    )
  );

  assert.deepEqual(result, {
    appliances: [],
  });
});

test("rejects malformed JSON", async () => {
  await expectError(
    makeRequest('{"appliances":'),

    400,

    "INVALID_JSON"
  );
});

test("rejects empty requests", async () => {
  await expectError(
    makeRequest(""),

    400,

    "INVALID_JSON"
  );
});

test("rejects unsupported content types", async () => {
  await expectError(
    makeRequest(
      '{"appliances":[]}',

      "text/plain"
    ),

    415,

    "UNSUPPORTED_MEDIA_TYPE"
  );
});

test("rejects missing content type", async () => {
  const request = new Request(
    "http://localhost/api/solar",
    {
      method: "POST",

      body: new TextEncoder().encode("{}"),
    }
  );

  await expectError(
    request,

    415,

    "UNSUPPORTED_MEDIA_TYPE"
  );
});

test("rejects oversized request bodies", async () => {
  const body = JSON.stringify({
    value: "a".repeat(
      SOLAR_MAX_BODY_BYTES
    ),
  });

  await expectError(
    makeRequest(body),

    413,

    "PAYLOAD_TOO_LARGE"
  );
});

test("rejects oversized declared request length", async () => {
  await expectError(
    makeRequest(
      "{}",

      "application/json",

      {
        "content-length": String(
          SOLAR_MAX_BODY_BYTES + 1
        ),
      }
    ),

    413,

    "PAYLOAD_TOO_LARGE"
  );
});

test("rejects invalid declared length", async () => {
  await expectError(
    makeRequest(
      "{}",

      "application/json",

      {
        "content-length": "invalid",
      }
    ),

    400,

    "INVALID_CONTENT_LENGTH"
  );
});

test("enforces actual body limit despite small declared length", async () => {
  const body = JSON.stringify({
    value: "a".repeat(
      SOLAR_MAX_BODY_BYTES
    ),
  });

  await expectError(
    makeRequest(
      body,

      "application/json",

      {
        "content-length": "2",
      }
    ),

    413,

    "PAYLOAD_TOO_LARGE"
  );
});

test("rejects invalid UTF-8 encoding", async () => {
  const request = new Request(
    "http://localhost/api/solar",
    {
      method: "POST",

      headers: {
        "content-type":
          "application/json",
      },

      body: new Uint8Array([
        0xc3,
        0x28,
      ]),
    }
  );

  await expectError(
    request,

    400,

    "INVALID_JSON"
  );
});

test("accepts valid JSON containing Unicode text", async () => {
  const input = {
    name: "Éclairage – LED",
  };

  const result = await readSolarRequest(
    makeRequest(JSON.stringify(input))
  );

  assert.deepEqual(result, input);
});