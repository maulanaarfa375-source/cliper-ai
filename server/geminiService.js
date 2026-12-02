const fs = require("node:fs");
const path = require("node:path");

const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const LEGACY_MODEL_ALIASES = {
  "gemini-2.5-flash": DEFAULT_MODEL
};
const GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models";
const MAX_FRAMES = 6;
const MAX_FRAME_BASE64_CHARS = 1_500_000;
const MAX_ATTEMPTS = 2;
const RETRY_TRANSIENT_DELAY_MS = 600;
const DEFAULT_QUOTA_COOLDOWN_SEC = 30;
const MAX_QUOTA_COOLDOWN_SEC = 60;

function readEnvFileKey(envPath) {
  try {
    if (!fs.existsSync(envPath)) return "";
    const content = fs.readFileSync(envPath, "utf8");
    const lines = content.split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const idx = trimmed.indexOf("=");
      if (idx === -1) continue;
      const k = trimmed.slice(0, idx).trim();
      if (k === "GEMINI_API_KEY") {
        return trimmed.slice(idx + 1).trim().replace(/^['"]|['"]$/g, "");
      }
    }
  } catch (_err) {
    return "";
  }
  return "";
}

function defaultKeyProvider() {
  const fromEnv = (process.env.GEMINI_API_KEY || "").trim();
  if (fromEnv) return fromEnv;
  return readEnvFileKey(path.resolve(__dirname, "..", ".env"));
}

async function defaultFetchTransport({ endpointUrl, apiKey, body, timeoutMs }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new Error("Request timeout")), timeoutMs);
  try {
    const resp = await fetch(endpointUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=UTF-8",
        "x-goog-api-key": apiKey
      },
      body: JSON.stringify(body),
      signal: controller.signal
    });
    const retryAfterHeader = resp.headers.get("retry-after");
    const retryAfterSeconds = retryAfterHeader && /^\d+$/.test(retryAfterHeader.trim())
      ? Number(retryAfterHeader.trim())
      : null;
    const text = await resp.text();
    return {
      statusCode: resp.status,
      body: text,
      retryAfterSeconds
    };
  } finally {
    clearTimeout(timer);
  }
}

function createGeminiBackendService(options = {}) {
  const apiKeyProvider = options.apiKeyProvider || defaultKeyProvider;
  const transport = options.transport || defaultFetchTransport;
  const clockMs = options.clockMs || (() => Date.now());
  const sleepMs = options.sleepMs || ((ms) => new Promise((resolve) => setTimeout(resolve, ms)));

  let cooldownUntilMs = 0;

  function getTrimmedKey() {
    return String(apiKeyProvider() || "").trim();
  }

  function hasConfiguredKey() {
    const key = getTrimmedKey();
    return Boolean(
      key &&
      key !== "MY_GEMINI_API_KEY" &&
      key.toLowerCase() !== "null"
    );
  }

  function sanitizeModel(rawModel) {
    const cleaned = String(rawModel || "").trim().replace(/[^a-zA-Z0-9._-]/g, "");
    if (!cleaned) return DEFAULT_MODEL;
    return LEGACY_MODEL_ALIASES[cleaned] || cleaned;
  }

  function sanitizeMessage(raw) {
    if (!raw) return "";
    let cleaned = String(raw);
    const key = getTrimmedKey();
    if (key && key !== "MY_GEMINI_API_KEY") {
      cleaned = cleaned.split(key).join("[REDACTED]");
    }
    cleaned = cleaned
      .replace(/AIza[0-9A-Za-z_-]{10,}/g, "[REDACTED_KEY]")
      .replace(/([?&]key=)[^&\s"']+/gi, "$1[REDACTED]");
    return cleaned.slice(0, 280);
  }

  function getStatus() {
    return {
      ok: true,
      architecture: "web-backend-server",
      hasGeminiKey: hasConfiguredKey(),
      keyExposedToBrowser: false,
      source: "process.env.GEMINI_API_KEY (Server Secrets)"
    };
  }

  function extractGeminiErrorMessage(rawBody) {
    if (!rawBody) return "";
    try {
      const parsed = JSON.parse(rawBody);
      if (parsed && parsed.error && parsed.error.message) {
        return String(parsed.error.message);
      }
    } catch (_err) {
      // fallback to raw text
    }
    return String(rawBody);
  }

  function parseSuccessResponse(rawBody, model, framesSent, httpStatus) {
    let parsed;
    try {
      parsed = JSON.parse(rawBody);
    } catch (_err) {
      return {
        ok: false,
        errorCode: "INVALID_RESPONSE",
        httpStatus,
        error: "Respon Gemini API bukan JSON yang valid."
      };
    }

    const blockReason = parsed && parsed.promptFeedback && parsed.promptFeedback.blockReason
      ? String(parsed.promptFeedback.blockReason)
      : "";
    const text = parsed &&
      Array.isArray(parsed.candidates) &&
      parsed.candidates[0] &&
      parsed.candidates[0].content &&
      Array.isArray(parsed.candidates[0].content.parts) &&
      parsed.candidates[0].content.parts[0] &&
      typeof parsed.candidates[0].content.parts[0].text === "string"
      ? parsed.candidates[0].content.parts[0].text.trim()
      : "";

    if (!text) {
      return {
        ok: false,
        errorCode: blockReason ? "CONTENT_BLOCKED" : "EMPTY_RESPONSE",
        httpStatus,
        error: blockReason
          ? `Konten diblokir oleh kebijakan keamanan Gemini (${blockReason}).`
          : "Gemini API mengembalikan respon kosong."
      };
    }

    return {
      ok: true,
      text,
      model,
      framesSent,
      httpStatus
    };
  }

  async function executeGenerateContent({ model, requestBody, framesSent, timeoutMs }) {
    if (!hasConfiguredKey()) {
      return {
        ok: false,
        errorCode: "MISSING_API_KEY",
        httpStatus: 503,
        error: "GEMINI_API_KEY belum tersedia di environment/Secrets backend server."
      };
    }

    const now = clockMs();
    if (now < cooldownUntilMs) {
      const remainingSec = Math.max(1, Math.ceil((cooldownUntilMs - now) / 1000));
      return {
        ok: false,
        errorCode: "QUOTA_COOLDOWN",
        httpStatus: 429,
        retryAfterSec: remainingSec,
        error: `Batas kuota Gemini API masih dalam masa jeda. Coba lagi dalam ${remainingSec} detik.`
      };
    }

    const apiKey = getTrimmedKey();
    const endpointUrl = `${GEMINI_BASE_URL}/${model}:generateContent`;

    let attempt = 0;
    while (attempt < MAX_ATTEMPTS) {
      attempt += 1;
      let exchange;
      try {
        exchange = await transport({
          endpointUrl,
          apiKey,
          body: requestBody,
          timeoutMs
        });
      } catch (err) {
        const msg = String((err && err.message) || err || "");
        const isAbort = (err && err.name === "AbortError") || /timeout|aborted/i.test(msg);
        if (isAbort) {
          return {
            ok: false,
            errorCode: "NETWORK_TIMEOUT",
            httpStatus: 504,
            error: "Koneksi backend server ke Gemini API melebihi batas waktu (timeout).",
            details: sanitizeMessage(msg)
          };
        }
        return {
          ok: false,
          errorCode: "NETWORK_ERROR",
          httpStatus: 502,
          error: "Backend server gagal menjangkau Gemini API.",
          details: sanitizeMessage(msg)
        };
      }

      const code = Number(exchange.statusCode || 0);
      if (code >= 200 && code < 300) {
        return parseSuccessResponse(exchange.body, model, framesSent, code);
      }

      const upstreamMessage = extractGeminiErrorMessage(exchange.body);
      if (code === 429) {
        const rawRetry = exchange.retryAfterSeconds != null
          ? Number(exchange.retryAfterSeconds)
          : DEFAULT_QUOTA_COOLDOWN_SEC;
        const retrySec = Math.min(MAX_QUOTA_COOLDOWN_SEC, Math.max(1, rawRetry));
        if (attempt < MAX_ATTEMPTS && exchange.retryAfterSeconds != null && retrySec <= 2) {
          await sleepMs(retrySec * 1000);
          continue;
        }
        cooldownUntilMs = clockMs() + retrySec * 1000;
        return {
          ok: false,
          errorCode: "QUOTA_EXCEEDED",
          httpStatus: 429,
          retryAfterSec: retrySec,
          error: `Batas kuota / rate limit Gemini API tercapai (HTTP 429). Tunggu ${retrySec} detik sebelum mencoba lagi.`,
          details: sanitizeMessage(upstreamMessage)
        };
      }

      if (code === 401 || code === 403) {
        return {
          ok: false,
          errorCode: "AUTH_ERROR",
          httpStatus: code,
          error: `Autentikasi Gemini API ditolak (HTTP ${code}). Periksa GEMINI_API_KEY di Secrets server.`,
          details: sanitizeMessage(upstreamMessage)
        };
      }

      if (code === 500 || code === 502 || code === 503 || code === 504) {
        if (attempt < MAX_ATTEMPTS) {
          await sleepMs(RETRY_TRANSIENT_DELAY_MS);
          continue;
        }
        return {
          ok: false,
          errorCode: "SERVER_UNAVAILABLE",
          httpStatus: code,
          error: `Server Gemini API mengalami gangguan sementara (HTTP ${code}). Silakan coba lagi.`,
          details: sanitizeMessage(upstreamMessage)
        };
      }

      return {
        ok: false,
        errorCode: "INVALID_REQUEST",
        httpStatus: code || 400,
        error: `Permintaan Gemini API ditolak (HTTP ${code || 400}).`,
        details: sanitizeMessage(upstreamMessage)
      };
    }

    return {
      ok: false,
      errorCode: "BACKEND_ERROR",
      httpStatus: 500,
      error: "Gagal menyelesaikan permintaan Gemini API."
    };
  }

  async function testConnection(modelInput) {
    const safeModel = sanitizeModel(modelInput);
    const started = clockMs();
    const requestBody = {
      contents: [
        {
          parts: [
            {
              text: 'Balas tepat dengan JSON valid: {"status":"ok","service":"cliper-ai"}'
            }
          ]
        }
      ],
      generationConfig: {
        temperature: 0,
        maxOutputTokens: 48,
        responseMimeType: "application/json"
      }
    };
    const res = await executeGenerateContent({
      model: safeModel,
      requestBody,
      framesSent: 0,
      timeoutMs: 15000
    });
    const latencyMs = Math.max(0, clockMs() - started);
    return {
      ...res,
      verified: Boolean(res.ok),
      latencyMs,
      message: res.ok
        ? `Koneksi backend server ke Gemini API (${safeModel}) terverifikasi berhasil.`
        : res.error
    };
  }

  async function analyzeVideo(payload) {
    if (!payload || typeof payload !== "object") {
      return {
        ok: false,
        errorCode: "INVALID_PAYLOAD",
        httpStatus: 400,
        error: "Payload analisis video tidak valid."
      };
    }

    const safeModel = sanitizeModel(payload.model);
    const promptText = String(payload.prompt || "").trim();
    if (!promptText) {
      return {
        ok: false,
        errorCode: "INVALID_PAYLOAD",
        httpStatus: 400,
        error: "Prompt analisis video tidak boleh kosong."
      };
    }

    const rawFrames = Array.isArray(payload.frames) ? payload.frames : [];
    const parts = [{ text: promptText }];
    let framesSent = 0;

    for (let i = 0; i < Math.min(rawFrames.length, MAX_FRAMES); i += 1) {
      const b64 = String(rawFrames[i] || "").trim();
      if (b64 && b64.length <= MAX_FRAME_BASE64_CHARS) {
        parts.push({
          inlineData: {
            mimeType: "image/jpeg",
            data: b64
          }
        });
        framesSent += 1;
      }
    }

    const requestBody = {
      contents: [{ parts }],
      generationConfig: {
        temperature: 0.4,
        responseMimeType: "application/json"
      }
    };

    return executeGenerateContent({
      model: safeModel,
      requestBody,
      framesSent,
      timeoutMs: 45000
    });
  }

  return {
    hasConfiguredKey,
    sanitizeMessage,
    getStatus,
    testConnection,
    analyzeVideo
  };
}

module.exports = {
  createGeminiBackendService,
  DEFAULT_MODEL,
  MAX_FRAMES
};
