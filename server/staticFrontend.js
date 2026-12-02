const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { resolvePublicFile, PUBLIC_ROOT } = require("./server");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon"
};

function createFrontendOnlyServer(publicRoot = PUBLIC_ROOT) {
  return http.createServer((req, res) => {
    const pathname = String(req.url || "/").split("?")[0];
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Method Not Allowed");
      return;
    }

    let filePath;
    try {
      filePath = resolvePublicFile(pathname, publicRoot);
    } catch (_err) {
      res.writeHead(400);
      res.end("Bad Request");
      return;
    }

    if (!filePath || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      const fallbackIndex = path.join(publicRoot, "index.html");
      if (!path.extname(pathname) && fs.existsSync(fallbackIndex)) {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        fs.createReadStream(fallbackIndex).pipe(res);
        return;
      }
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not Found");
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
      "X-Content-Type-Options": "nosniff"
    });
    if (req.method === "HEAD") {
      res.end();
      return;
    }
    fs.createReadStream(filePath).pipe(res);
  });
}

if (require.main === module) {
  const port = Number(process.env.FRONTEND_PORT || 4173);
  const host = process.env.HOST || "0.0.0.0";
  const server = createFrontendOnlyServer();
  server.listen(port, host, () => {
    console.log(`CLIPER AI standalone web frontend running at http://${host}:${port}`);
  });
}

module.exports = { createFrontendOnlyServer };
