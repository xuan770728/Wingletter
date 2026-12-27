// Run with Node.js >=22.13. No npm install or build is required.
import { createServer } from "node:http";
import { Readable } from "node:stream";
import { fileURLToPath } from "node:url";
import { openStorage, handle } from "./server/node.mjs";

const {
  HOST = "127.0.0.1", PORT = "3000", GALLERY_ADMIN_TOKEN, TRUST_PROXY,
  GALLERY_DB = fileURLToPath(new URL("./data/gallery.sqlite", import.meta.url)),
} = process.env;
process.umask(0o077);
const storage = openStorage(GALLERY_DB);

const server = createServer(async (req, res) => {
  try {
    // Use a fixed authority for routing. No incoming host is used to generate URLs.
    const method = req.method ?? "GET";
    const request = new Request("http://localhost" + req.url, {
      method,
      headers: req.headers,
      ...(["GET", "HEAD"].includes(method) ? {} : { body: Readable.toWeb(req), duplex: "half" }),
    });
    // Enable only behind a trusted proxy that always overwrites X-Real-IP.
    const proxied = TRUST_PROXY === "1" && req.headers["x-real-ip"];
    const response = await handle(request, storage, {
      source: proxied || req.socket.remoteAddress || "shared",
      adminToken: GALLERY_ADMIN_TOKEN,
    });
    res.writeHead(response.status, Object.fromEntries(response.headers));
    if (response.body && method !== "HEAD") {
      const stream = Readable.fromWeb(response.body);
      stream.on("error", () => res.destroy());
      res.on("close", () => stream.destroy());
      stream.pipe(res);
    } else {
      res.end();
    }
  } catch {
    if (!res.headersSent) res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
    res.end('{"error":"请求无效。"}');
  }
});
server.requestTimeout = 20000;
server.headersTimeout = 10000;
server.listen(Number(PORT), HOST, () => {
  const hostname = HOST.includes(":") ? "[" + HOST + "]" : HOST;
  console.log("Wingletter  http://" + hostname + ":" + server.address().port);
});
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, () => server.close(() => storage.close()));
}
