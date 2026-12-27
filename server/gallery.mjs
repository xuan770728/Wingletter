// The same handler runs against Cloudflare D1 and the SQLite adapter in this
// directory. Only generated SQL parameters reach the database.
import { normalize } from "../core/model.mjs";

export const MAX_BODY = 128 * 1024;
const PAGE_SIZE = 12;
const WINDOW_MS = 10 * 60 * 1000;
const encoder = new TextEncoder();
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const record = (x) => x !== null && !Array.isArray(x) && typeof x === "object";

export function reply(data, status = 200, extra = {}) {
  return Response.json(data, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
      "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff",
      "Cross-Origin-Resource-Policy": "same-origin",
      ...extra,
    },
  });
}

class ApiError extends Error {
  constructor(status, message, headers) {
    super(message);
    this.status = status;
    this.headers = headers;
  }
}

function requireId(id) {
  if (typeof id !== "string" || !uuid.test(id)) throw new ApiError(400, "作品编号无效。");
  return id;
}

async function input(request) {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") {
    throw new ApiError(403, "请直接从展厅操作。");
  }
  const contentType = request.headers.get("content-type") || "";
  if (!/^application\/json(?:\s*;|$)/i.test(contentType)) {
    throw new ApiError(415, "请使用 JSON 提交作品。");
  }
  const tooLong = () => new ApiError(413, "内容超过 128 KB，请减少笔迹或装饰。");
  if (Number(request.headers.get("content-length")) > MAX_BODY) throw tooLong();
  const reader = request.body?.getReader();
  if (!reader) throw new ApiError(400, "缺少作品数据。");
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let count = 0, buffer = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      count += value.byteLength;
      if (count > MAX_BODY) {
        reader.cancel().catch(() => {});
        throw tooLong();
      }
      buffer += decoder.decode(value, { stream: true });
    }
    const parsed = JSON.parse(buffer + decoder.decode());
    if (record(parsed)) return parsed;
  } catch (error) {
    if (error instanceof ApiError) throw error;
  } finally {
    reader.releaseLock();
  }
  throw new ApiError(400, "无法读取提交的 JSON。");
}

function hex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

async function digest(value) {
  return hex(new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(value))));
}

// Per-source write quotas. A new key is used every 10 minutes, with no raw
// client address written to either the entries or the quota table.
async function quota(db, action, source, limit, now) {
  const period = Math.floor(now / WINDOW_MS);
  const until = (period + 1) * WINDOW_MS;
  const bucket = await digest([period, action, source].join("|"));
  const [row] = await db(
    `INSERT INTO gallery_limits (bucket, expires_at, counter) VALUES (?, ?, 1)
     ON CONFLICT(bucket) DO UPDATE SET counter = counter + 1
     WHERE counter < ? RETURNING counter`,
    [bucket, until, limit],
  );
  if (!row) {
    throw new ApiError(429, "操作有点频繁，请稍后再试。", {
      "Retry-After": String(Math.ceil((until - now) / 1000)),
    });
  }
  if (row.counter === 1) {
    await db("DELETE FROM gallery_limits WHERE expires_at <= ?", [now]);
  }
}

function authorName(name) {
  if (typeof name !== "string") throw new ApiError(400, "请填写展厅署名。");
  const value = name.normalize("NFC").trim();
  if (!value.replace(/[\p{C}\p{Z}\p{M}]/gu, "") || [...value].length > 32 ||
      /[<>\p{Cc}\u2028-\u202e\u2066-\u2069]/u.test(value)) {
    throw new ApiError(400, "请填写 1 至 32 个字符的单行署名。");
  }
  return value;
}

function safePiece(value, showBack) {
  if (!record(value)) throw new ApiError(400, "缺少可识别的作品。");
  let piece;
  try {
    // normalize constructs a new allowlisted object. Never persist the raw body.
    piece = { ...normalize(value) };
  } catch {
    throw new ApiError(400, "作品格式或材料无效，请检查后再送展。");
  }
  if (!showBack) {
    delete piece.note;
    delete piece.signature;
    delete piece.strokes;
  }
  const text = JSON.stringify(piece);
  if (encoder.encode(text).length > MAX_BODY) throw new ApiError(413, "作品过大。");
  return text;
}

function present(row, reported = false) {
  const entry = {
    id: row.id, author: row.author, createdAt: row.created_at,
    piece: JSON.parse(row.piece), showBack: row.show_back === 1,
  };
  if (reported) entry.reportedAt = row.reported_at;
  return entry;
}

async function read(url, db, admin) {
  const params = url.searchParams;
  const reported = params.get("reported") === "1";
  if (reported && !admin) throw new ApiError(403, "此入口仅供展厅管理员使用。");
  const cols = "seq, id, author, created_at, piece, show_back, reported_at";
  if (params.has("id")) {
    const id = requireId(params.get("id"));
    const rows = await db(`SELECT ${cols} FROM gallery_entries WHERE id = ?`, [id]);
    return reply({ entries: rows.map((row) => present(row, reported)), next: null });
  }
  const cursor = params.get("cursor");
  if (cursor && (!/^[1-9]\d{0,15}$/.test(cursor) || !Number.isSafeInteger(Number(cursor)))) {
    throw new ApiError(400, "翻页位置已失效，请刷新展厅。");
  }
  const rows = await db(
    `SELECT ${cols} FROM gallery_entries WHERE seq < ?
     ${reported ? "AND reported_at IS NOT NULL" : ""}
     ORDER BY seq DESC LIMIT ?`,
    [cursor ? Number(cursor) : Number.MAX_SAFE_INTEGER, PAGE_SIZE + 1],
  );
  const next = rows.length > PAGE_SIZE ? String(rows[PAGE_SIZE - 1].seq) : null;
  return reply({ entries: rows.slice(0, PAGE_SIZE).map((r) => present(r, reported)), next });
}

async function isAdmin(request, secret) {
  const auth = request.headers.get("authorization");
  if (!auth || typeof secret !== "string" || secret.length < 32) return false;
  const [a, b] = await Promise.all([digest(auth), digest("Bearer " + secret)]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/**
 * @param {Request} request
 * @param {(sql: string, args: (string | number)[]) => Promise<Record<string, any>[]>} db
 * @param {{source?:string, adminToken?:string, now?:number, report?:boolean}} options
 */
export async function gallery(request, db, {
  source = "shared", adminToken, now = Date.now(), report = false,
} = {}) {
  try {
    const method = request.method;
    const admin = await isAdmin(request, adminToken);
    if (!report && method === "GET") return await read(new URL(request.url), db, admin);
    if (method !== "POST" && (report || method !== "DELETE")) {
      return reply({ error: "不支持该操作。" }, 405, { Allow: report ? "POST" : "GET, POST, DELETE" });
    }
    const data = await input(request);
    const stamp = new Date(now).toISOString();
    if (report) {
      const id = requireId(data.id);
      await quota(db, "report", source, 20, now);
      const rows = await db(
        "UPDATE gallery_entries SET reported_at = COALESCE(reported_at, ?) WHERE id = ? RETURNING id",
        [stamp, id],
      );
      if (!rows.length) throw new ApiError(404, "这件作品已不在展厅。");
      return reply({ ok: true });
    }
    if (method === "DELETE") {
      const id = requireId(data.id);
      if (!admin) {
        if (typeof data.token !== "string" || !/^[0-9a-f]{64}$/.test(data.token)) {
          throw new ApiError(403, "缺少有效的撤展密钥。");
        }
        await quota(db, "withdraw", source, 45, now);
      }
      const removed = await db(
        "DELETE FROM gallery_entries WHERE id = ?" + (admin ? "" : " AND token_hash = ?") + " RETURNING id",
        admin ? [id] : [id, await digest(data.token)],
      );
      if (!removed.length) throw new ApiError(403, "撤展密钥不匹配，或作品已经撤展。");
      return reply({ ok: true });
    }
    const author = authorName(data.author);
    const showBack = data.showBack === true;
    const piece = safePiece(data.piece, showBack);
    await quota(db, "publish", source, 15, now);
    const id = crypto.randomUUID();
    const token = hex(crypto.getRandomValues(new Uint8Array(32)));
    await db(
      `INSERT INTO gallery_entries (id, author, created_at, piece, show_back, token_hash)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id, author, stamp, piece, showBack ? 1 : 0, await digest(token)],
    );
    return reply({ entry: { id, author, createdAt: stamp, showBack, piece: JSON.parse(piece) }, token }, 201);
  } catch (error) {
    if (error instanceof ApiError) return reply({ error: error.message }, error.status, error.headers);
    return reply({ error: "展厅暂时无法连接，请稍后重试。" }, 503);
  }
}
