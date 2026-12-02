const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const express = require("express");
const { createGeminiBackendService } = require("./geminiService");

function resolveDefaultPublicRoot() {
  const candidates = [
    process.env.WEB_ROOT ? path.resolve(process.env.WEB_ROOT) : null,
    path.resolve(__dirname, "..", "public"),
    path.resolve(__dirname, "..", "app", "src", "main", "assets", "cliper_ai"),
    path.resolve(process.cwd(), "public"),
    path.resolve(process.cwd(), "app", "src", "main", "assets", "cliper_ai")
  ].filter(Boolean);

  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, "index.html"))) {
      return dir;
    }
  }
  return candidates[0];
}

const PUBLIC_ROOT = resolveDefaultPublicRoot();
const MAX_JSON_BODY_BYTES = "15mb";

function resolvePublicFile(urlPath, publicRoot = PUBLIC_ROOT) {
  const cleanPath = decodeURIComponent(String(urlPath || "/").split("?")[0]);
  const relative = cleanPath === "/" ? "index.html" : cleanPath.replace(/^\/+/, "");
  const resolved = path.resolve(publicRoot, relative);
  if (resolved !== publicRoot && !resolved.startsWith(publicRoot + path.sep)) {
    return null;
  }
  return resolved;
}

function createExpressApp(options = {}) {
  const geminiService = options.geminiService || createGeminiBackendService();
  const publicRoot = options.publicRoot ? path.resolve(options.publicRoot) : resolveDefaultPublicRoot();
  const allowedOrigin = options.allowedOrigin || process.env.CORS_ORIGIN || "*";

  const app = express();
  app.disable("x-powered-by");

  app.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", allowedOrigin);
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader("X-Content-Type-Options", "nosniff");
    if (req.method === "OPTIONS") {
      res.status(204).end();
      return;
    }
    next();
  });

  app.use(express.json({ limit: MAX_JSON_BODY_BYTES }));

  // Handle malformed or oversized JSON payloads gracefully
  app.use((err, _req, res, next) => {
    if (!err) {
      next();
      return;
    }
    if (err.type === "entity.too.large") {
      res.status(413).json({
        ok: false,
        errorCode: "PAYLOAD_TOO_LARGE",
        error: "Ukuran payload melebihi batas 15 MB"
      });
      return;
    }
    if (err instanceof SyntaxError && "body" in err) {
      res.status(400).json({
        ok: false,
        errorCode: "BAD_REQUEST",
        error: "Format body JSON tidak valid"
      });
      return;
    }
    next(err);
  });

  // Backend Health & AI API Routes
  app.get("/api/health", (_req, res) => {
    const indexExists = fs.existsSync(path.join(publicRoot, "index.html"));
    res.status(200).json({
      ok: true,
      service: "cliper-ai-web-backend",
      framework: "express",
      port: Number(process.env.PORT) || 8080,
      frontendReady: indexExists
    });
  });

  app.get("/api/ai/status", (_req, res) => {
    res.status(200).json(geminiService.getStatus());
  });

  app.post("/api/ai/test", async (req, res) => {
    try {
      const body = req.body && typeof req.body === "object" ? req.body : {};
      const result = await geminiService.testConnection(body.model);
      const status = result.ok ? 200 : Number(result.httpStatus || 500);
      res.status(status).json(result);
    } catch (err) {
      res.status(500).json({
        ok: false,
        verified: false,
        errorCode: "BACKEND_ERROR",
        error: err && err.message ? err.message : "Gagal menguji koneksi Gemini API"
      });
    }
  });

  app.post("/api/ai/analyze", async (req, res) => {
    try {
      const body = req.body && typeof req.body === "object" ? req.body : {};
      const result = await geminiService.analyzeVideo(body);
      const status = result.ok ? 200 : Number(result.httpStatus || 500);
      res.status(status).json(result);
    } catch (err) {
      res.status(500).json({
        ok: false,
        errorCode: "BACKEND_ERROR",
        error: err && err.message ? err.message : "Gagal menganalisis video di backend"
      });
    }
  });

  app.use("/api", (_req, res) => {
    res.status(404).json({ ok: false, errorCode: "NOT_FOUND", error: "API endpoint not found" });
  });

  // Explicit dotfile / traversal guard
  app.use((req, res, next) => {
    const cleanPath = String(req.path || "/");
    if (cleanPath.includes("..") || /\/\./.test(cleanPath)) {
      res.status(404).type("text/plain").send("Not Found");
      return;
    }
    next();
  });

  // Serve static frontend files (CSS, JS, images, index.html)
  app.use(
    express.static(publicRoot, {
      index: "index.html",
      dotfiles: "deny",
      setHeaders: (res, filePath) => {
        if (filePath.endsWith(".html")) {
          res.setHeader("Cache-Control", "no-cache");
        }
      }
    })
  );

  // Explicit root route and SPA fallback for client routes
  function sendFrontendIndex(_req, res) {
    const indexPath = path.join(publicRoot, "index.html");
    if (!fs.existsSync(indexPath)) {
      res.status(500).json({
        ok: false,
        errorCode: "FRONTEND_MISSING",
        error: "File frontend index.html tidak ditemukan pada server.",
        checkedPublicRoot: publicRoot
      });
      return;
    }
    res.setHeader("Cache-Control", "no-cache");
    res.sendFile(indexPath);
  }

  app.get("/", sendFrontendIndex);

  app.get("*", (req, res) => {
    if (path.extname(req.path)) {
      res.status(404).type("text/plain").send("Not Found");
      return;
    }
    sendFrontendIndex(req, res);
  });

  return app;
}

function createAppServer(options = {}) {
  const app = createExpressApp(options);
  return http.createServer(app);
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 8080;
  const host = process.env.HOST || "0.0.0.0";
  const publicRoot = resolveDefaultPublicRoot();
  const hasIndex = fs.existsSync(path.join(publicRoot, "index.html"));
  const server = createAppServer({ publicRoot });

  server.listen(port, host, () => {
    console.log(
      `CLIPER AI Express server listening on http://${host}:${port} | publicRoot=${publicRoot} | indexReady=${hasIndex}`
    );
  });

  const shutdown = (signal) => {
    console.log(`Received ${signal}, shutting down CLIPER AI server...`);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 5000).unref();
  };
  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

module.exports = {
  createExpressApp,
  createAppServer,
  resolveDefaultPublicRoot,
  resolvePublicFile,
  PUBLIC_ROOT
};
