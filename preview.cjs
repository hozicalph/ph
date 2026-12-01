"use strict";

const http = require("node:http");
const path = require("node:path");
const fs = require("node:fs");
const fsp = require("node:fs/promises");

const root = path.resolve(__dirname);
const port = Number(process.env.PORT || 4174);
const mime = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".m4a": "audio/mp4",
  ".mp3": "audio/mpeg",
  ".mp4": "video/mp4",
  ".ogg": "audio/ogg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".ttf": "font/ttf",
  ".webm": "video/webm",
  ".wav": "audio/wav",
  ".woff2": "font/woff2",
  ".webp": "image/webp",
};

function reply(res, status, message, headers = {}) {
  res.writeHead(status, { "Content-Type": "text/plain; charset=utf-8", ...headers });
  res.end(message);
}

const server = http.createServer(async (req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    return reply(res, 405, "Method not allowed", { Allow: "GET, HEAD" });
  }

  try {
    let pathname;
    try { pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname); }
    catch { return reply(res, 400, "Bad request"); }

    if (pathname.split(/[\\/]/).some(part => part.startsWith("."))) {
      return reply(res, 404, "Not found");
    }

    const requested = path.resolve(root, `.${pathname}`);
    const withinRoot = candidate => {
      const relative = path.relative(root, candidate);
      return relative === "" || (!relative.startsWith(`..${path.sep}`) && relative !== ".." && !path.isAbsolute(relative));
    };
    if (!withinRoot(requested)) return reply(res, 403, "Forbidden");

    let filePath = requested;
    let info = await fsp.stat(filePath);
    if (info.isDirectory()) {
      filePath = path.join(filePath, "index.html");
      info = await fsp.stat(filePath);
    }
    if (!info.isFile()) return reply(res, 404, "Not found");

    // Resolve symlinks too, so an in-root link cannot serve files outside this folder.
    const realPath = await fsp.realpath(filePath);
    if (!withinRoot(realPath)) return reply(res, 403, "Forbidden");
    const size = info.size;
    const headers = {
      "Accept-Ranges": "bytes",
      "Cache-Control": "no-cache",
      "Content-Length": size,
      "Content-Type": mime[path.extname(filePath).toLowerCase()] || "application/octet-stream",
      "Last-Modified": info.mtime.toUTCString(),
      "X-Content-Type-Options": "nosniff",
    };

    const range = req.headers.range;
    if (range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
      if (!match || (!match[1] && !match[2]) || size === 0) {
        return reply(res, 416, "Range not satisfiable", { "Accept-Ranges": "bytes", "Content-Range": `bytes */${size}` });
      }
      let start, end;
      if (!match[1]) {
        const suffix = Number(match[2]);
        if (!suffix) return reply(res, 416, "Range not satisfiable", { "Accept-Ranges": "bytes", "Content-Range": `bytes */${size}` });
        start = Math.max(0, size - suffix); end = size - 1;
      } else {
        start = Number(match[1]); end = match[2] ? Number(match[2]) : size - 1;
      }
      if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start >= size || start > end) {
        return reply(res, 416, "Range not satisfiable", { "Accept-Ranges": "bytes", "Content-Range": `bytes */${size}` });
      }
      end = Math.min(end, size - 1);
      headers["Content-Range"] = `bytes ${start}-${end}/${size}`;
      headers["Content-Length"] = end - start + 1;
      res.writeHead(206, headers);
      if (req.method === "HEAD") return res.end();
      const stream = fs.createReadStream(realPath, { start, end });
      stream.on("error", error => { if (!res.headersSent) reply(res, 500, "Server error"); else res.destroy(error); });
      stream.pipe(res);
      return;
    }

    res.writeHead(200, headers);
    if (req.method === "HEAD") return res.end();
    const stream = fs.createReadStream(realPath);
    stream.on("error", error => { if (!res.headersSent) reply(res, 500, "Server error"); else res.destroy(error); });
    stream.pipe(res);
  } catch (error) {
    if (!res.headersSent) reply(res, error.code === "ENOENT" || error.code === "ENOTDIR" ? 404 : 500, error.code === "ENOENT" || error.code === "ENOTDIR" ? "Not found" : "Server error");
    else res.destroy(error);
  }
});

if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("PORT must be an integer from 1 to 65535");
server.listen(port, "127.0.0.1", () => {
  console.log(`Preview server: http://127.0.0.1:${port}`);
  console.log("Press Ctrl+C to stop.");
});
