import { DatabaseSync } from "node:sqlite";
import { mkdirSync, readFileSync } from "node:fs";
import { realpath, stat } from "node:fs/promises";
import { createReadStream } from "node:fs";
import { dirname, extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { Readable } from "node:stream";
import { gallery, reply } from "./gallery.mjs";

const root = fileURLToPath(new URL("../public/", import.meta.url));
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp",
  ".ico": "image/x-icon", ".jpeg": "image/jpeg", ".jpg": "image/jpeg",
  ".avif": "image/avif", ".gif": "image/gif", ".woff2": "font/woff2",
  ".woff": "font/woff", ".ttf": "font/ttf", ".otf": "font/otf",
  ".zip": "application/zip", ".mp3": "audio/mpeg", ".mp4": "video/mp4",
};

export function openStorage(filename) {
  if (filename !== ":memory:") {
    filename = resolve(filename);
    if (filename.startsWith(root) || filename === root.slice(0, -1)) {
      throw new Error("GALLERY_DB must be outside public/.");
    }
    mkdirSync(dirname(filename), { recursive: true, mode: 0o700 });
  }
  const store = new DatabaseSync(filename);
  try {
    store.exec("PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; BEGIN IMMEDIATE;");
    const version = store.prepare("PRAGMA user_version").get().user_version;
    if (version === 0) {
      store.exec(readFileSync(new URL("./0000_gallery.sql", import.meta.url), "utf8"));
      store.exec("PRAGMA user_version=1");
    } else if (version !== 1) {
      throw new Error("Unknown schema version. Check GALLERY_DB.");
    }
    store.exec("COMMIT");
  } catch (err) {
    store.close();
    throw err;
  }
  return {
    query: async (sql, params = []) => store.prepare(sql).all(...params),
    close: () => store.close(),
  };
}

async function asset(request, url) {
  if (!["GET", "HEAD"].includes(request.method)) {
    return reply({ error: "不支持该操作。" }, 405, { Allow: "GET, HEAD" });
  }
  const missing = () => new Response("Not found", { status: 404 });
  try {
    const route = ["/gift","/gift/"].includes(url.pathname) ? "/gift.html" :
      decodeURIComponent(["/", "/index.html"].includes(url.pathname) ? "/studio.html" : url.pathname);
    if (route.split("/").some((segment) => segment.startsWith(".")) || route.includes("\\")) {
      return missing();
    }
    const file = await realpath(resolve(root, "." + route));
    const type = types[extname(file).toLowerCase()];
    if (!file.startsWith(root) || !type) return missing();
    const info = await stat(file);
    if (!info.isFile()) return missing();
    const etag = 'W/"' + info.size + "-" + Math.floor(info.mtimeMs) + '"';
    const headers = {
      "Content-Type": type,
      "Cache-Control": "no-cache",
      "ETag": etag,
      "Content-Security-Policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: blob:; font-src 'self' data: https://fonts.gstatic.com; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    };
    if (request.headers.get("if-none-match") === etag) {
      return new Response(null, { headers, status: 304 });
    }
    const body = request.method === "HEAD" ? null : Readable.toWeb(createReadStream(file));
    return new Response(body, { headers: { ...headers, "Content-Length": String(info.size) } });
  } catch {
    return missing();
  }
}

export function handle(request, storage, opts = {}) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/$/, "");
  if (path === "/api/gallery" || path === "/api/gallery/report") {
    return gallery(request, storage.query, { ...opts, report: path.endsWith("/report") });
  }
  return asset(request, url);
}
