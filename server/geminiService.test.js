const test = require("node:test");
const assert = require("node:assert/strict");
const { createGeminiBackendService } = require("./geminiService");
const { createAppServer } = require("./server");

test("missing or placeholder GEMINI_API_KEY returns MISSING_API_KEY and never exposes key", async () => {
  const svc = createGeminiBackendService({ apiKeyProvider: () => "MY_GEMINI_API_KEY" });
  assert.equal(svc.hasConfiguredKey(), false);

  const status = svc.getStatus();
  assert.equal(status.hasGeminiKey, false);
  assert.equal(status.keyExposedToBrowser, false);
  assert.equal(status.architecture, "web-backend-server");

  const res = await svc.analyzeVideo({ model: "gemini-2.5-flash", prompt: "Analisis video" });
  assert.equal(res.ok, false);
  assert.equal(res.errorCode, "MISSING_API_KEY");
});

test("configured GEMINI_API_KEY uses header only and is redacted from error responses", async () => {
  const secretKey = "AIzaSyServerSecretKey1234567890";
  let capturedUrl = "";
  let capturedHeaderKey = "";

  const svc = createGeminiBackendService({
    apiKeyProvider: () => secretKey,
    transport: async ({ endpointUrl, apiKey }) => {
      capturedUrl = endpointUrl;
      capturedHeaderKey = apiKey;
      return {
        statusCode: 403,
        body: JSON.stringify({ error: { message: `Permission denied for ?key=${secretKey}` } })
      };
    }
  });

  const statusJson = JSON.stringify(svc.getStatus());
  assert.equal(statusJson.includes(secretKey), false);

  const res = await svc.analyzeVideo({ model: "gemini-2.5-flash", prompt: "Analisis video" });
  const resJson = JSON.stringify(res);

  assert.equal(capturedUrl.includes(secretKey), false);
  assert.equal(capturedHeaderKey, secretKey);
  assert.equal(resJson.includes(secretKey), false);
  assert.equal(res.ok, false);
  assert.equal(res.errorCode, "AUTH_ERROR");
  assert.equal(res.httpStatus, 403);
});

test("HTTP 429 quota exceeded sets QUOTA_EXCEEDED and triggers local cooldown guard", async () => {
  let now = 10_000;
  let upstreamCalls = 0;

  const svc = createGeminiBackendService({
    apiKeyProvider: () => "AIzaSyValidKeyForQuotaTest99999",
    clockMs: () => now,
    sleepMs: async () => {},
    transport: async () => {
      upstreamCalls += 1;
      return {
        statusCode: 429,
        retryAfterSeconds: 25,
        body: JSON.stringify({ error: { message: "Quota exceeded" } })
      };
    }
  });

  const first = await svc.analyzeVideo({ model: "gemini-2.5-flash", prompt: "Analisis" });
  assert.equal(first.ok, false);
  assert.equal(first.errorCode, "QUOTA_EXCEEDED");
  assert.equal(first.httpStatus, 429);
  assert.equal(first.retryAfterSec, 25);
  assert.equal(upstreamCalls, 1);

  now += 5_000;
  const second = await svc.analyzeVideo({ model: "gemini-2.5-flash", prompt: "Analisis" });
  assert.equal(second.ok, false);
  assert.equal(second.errorCode, "QUOTA_COOLDOWN");
  assert.equal(upstreamCalls, 1);
});

test("HTTP 503 transient failure retries once then returns 5+ clip JSON", async () => {
  let calls = 0;
  const svc = createGeminiBackendService({
    apiKeyProvider: () => "AIzaSyValidKeyForRetryTest88888",
    sleepMs: async () => {},
    transport: async () => {
      calls += 1;
      if (calls === 1) {
        return { statusCode: 503, body: JSON.stringify({ error: { message: "Temporarily unavailable" } }) };
      }
      return {
        statusCode: 200,
        body: JSON.stringify({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      summary: "Ringkasan video",
                      clips: [
                        { title: "Klip 1", description: "Hook", startSec: 0, endSec: 10, score: 94, platform: "TikTok" },
                        { title: "Klip 2", description: "Inti", startSec: 10, endSec: 20, score: 90, platform: "Reels" },
                        { title: "Klip 3", description: "Bukti", startSec: 20, endSec: 30, score: 87, platform: "Shorts" },
                        { title: "Klip 4", description: "Demo", startSec: 30, endSec: 40, score: 84, platform: "TikTok" },
                        { title: "Klip 5", description: "CTA", startSec: 40, endSec: 50, score: 80, platform: "Reels" }
                      ]
                    })
                  }
                ]
              }
            }
          ]
        })
      };
    }
  });

  const res = await svc.analyzeVideo({
    model: "gemini-2.5-flash",
    prompt: "Temukan 5 klip",
    frames: ["f1", "f2", "f3", "f4", "f5"]
  });
  assert.equal(res.ok, true);
  assert.equal(calls, 2);
  assert.equal(res.framesSent, 5);
  const parsedText = JSON.parse(res.text);
  assert.equal(parsedText.clips.length, 5);
});

test("HTTP server serves frontend HTML, isolates .env files, and proxies /api/ai/* without leaking keys", async () => {
  const secretKey = "AIzaSyHttpServerSecret123456";
  const geminiService = createGeminiBackendService({
    apiKeyProvider: () => secretKey,
    transport: async () => ({
      statusCode: 200,
      body: JSON.stringify({
        candidates: [{ content: { parts: [{ text: '{"status":"ok"}' }] } }]
      })
    })
  });

  const server = createAppServer({ geminiService });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));

  try {
    const { port } = server.address();
    const baseUrl = `http://127.0.0.1:${port}`;

    // 1. Serves web frontend HTML at / and static assets
    const indexResp = await fetch(`${baseUrl}/`);
    assert.equal(indexResp.status, 200);
    const html = await indexResp.text();
    assert.ok(html.includes("CLIPER AI"));

    const cssResp = await fetch(`${baseUrl}/css/styles.css`);
    assert.equal(cssResp.status, 200);
    const jsResp = await fetch(`${baseUrl}/js/app.js`);
    assert.equal(jsResp.status, 200);

    // 2. /api/health confirms Express + frontendReady
    const healthResp = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthResp.status, 200);
    const healthJson = await healthResp.json();
    assert.equal(healthJson.ok, true);
    assert.equal(healthJson.framework, "express");
    assert.equal(healthJson.frontendReady, true);

    // 3. Blocks traversal / .env access
    const envResp = await fetch(`${baseUrl}/../../../../.env.example`);
    assert.equal(envResp.status, 404);
    const dotEnvResp = await fetch(`${baseUrl}/.env`);
    assert.equal(dotEnvResp.status, 404);

    // 4. /api/ai/status never leaks key
    const statusResp = await fetch(`${baseUrl}/api/ai/status`);
    assert.equal(statusResp.status, 200);
    const statusBody = await statusResp.text();
    assert.equal(statusBody.includes(secretKey), false);
    const statusJson = JSON.parse(statusBody);
    assert.equal(statusJson.hasGeminiKey, true);
    assert.equal(statusJson.keyExposedToBrowser, false);

    // 5. /api/ai/test verifies backend connection cleanly
    const testResp = await fetch(`${baseUrl}/api/ai/test`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: "gemini-3.5-flash-lite" })
    });
    assert.equal(testResp.status, 200);
    const testJson = await testResp.json();
    assert.equal(testJson.verified, true);
    assert.equal(testJson.model, "gemini-3.5-flash-lite");

    // 6. Legacy model alias maps cleanly to gemini-3.5-flash-lite
    const legacyResp = await fetch(`${baseUrl}/api/ai/test`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: "gemini-2.5-flash" })
    });
    assert.equal(legacyResp.status, 200);
    const legacyJson = await legacyResp.json();
    assert.equal(legacyJson.model, "gemini-3.5-flash-lite");

    // 7. Unknown API route returns JSON 404
    const missingApiResp = await fetch(`${baseUrl}/api/does-not-exist`);
    assert.equal(missingApiResp.status, 404);
    const missingApiJson = await missingApiResp.json();
    assert.equal(missingApiJson.ok, false);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
