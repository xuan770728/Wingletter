import assert from "node:assert/strict";
import test from "node:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { handle, openStorage } from "../server/node.mjs";
import { MAX_BODY } from "../server/gallery.mjs";

const example = {
  v: 1, title: "夏天", species: "raven", paper: "ivory", frame: "auto",
  damage: "rb", repair: "rose", items: [], note: "雨还在下", signature: "致夏天",
  strokes: [], ink: "coffee",
};

function setup(t) {
  const storage = openStorage(":memory:");
  const adminToken = crypto.randomUUID();
  t.after(storage.close);
  async function call(path = "", opts = {}) {
    const { method, data, raw, status = 200, headers, admin, source = "one", now = 1_800_000_000_000 } = opts;
    const response = await handle(new Request("https://example.test/api/gallery" + path, {
      method: method || (data || raw ? "POST" : "GET"),
      body: raw ?? JSON.stringify(data),
      headers: {
        "Content-Type": "application/json",
        ...(admin ? { Authorization: "Bearer " + adminToken } : {}),
        ...headers,
      },
    }), storage, { source, adminToken, now });
    assert.ok(response.headers.get("cache-control")?.includes("no-store"));
    const result = await response.json();
    assert.equal(response.status, status, result.error);
    if (status >= 400) assert.ok(typeof result.error === "string");
    return result;
  }
  const publish = (extra = {}, opts = {}) => call("", {
    status: 201, data: { author: "  馆员  ", piece: example, ...extra }, ...opts,
  });
  return { storage, call, publish };
}

test("private backs and unrecognized keys never reach the database or public responses", async (t) => {
  const { storage, call, publish } = setup(t);
  assert.deepEqual(await call(), { entries: [], next: null });
  const { entry, token } = await publish({
    piece: { ...example, hidden: "do not store", secretData: { foo: "do not store" } },
  });
  assert.equal(entry.author, "馆员");
  assert.equal(entry.piece.title, "夏天");
  assert.equal(entry.showBack, false);
  assert.equal(new Date(entry.createdAt).toISOString(), entry.createdAt);
  assert.match(token, /^[0-9a-f]{64}$/);
  for (const key of ["note", "signature", "strokes", "hidden", "secretData"]) {
    assert.equal(Object.hasOwn(entry.piece, key), false);
  }
  const [row] = await storage.query("SELECT * FROM gallery_entries");
  assert.equal(row.piece.includes("雨还在下"), false);
  assert.equal(row.piece.includes("do not store"), false);
  assert.notEqual(row.token_hash, token);
  for (const path of ["", "?id=" + entry.id]) {
    const result = await call(path);
    assert.deepEqual(result, { entries: [entry], next: null });
    assert.ok(!JSON.stringify(result).includes(token));
    assert.ok(!JSON.stringify(result).includes(row.token_hash));
  }
});

test("the public inscription requires literal opt-in", async (t) => {
  const { publish, call } = setup(t);
  const { entry } = await publish({ showBack: true });
  const again = (await call("?id=" + entry.id)).entries[0];
  assert.equal(again.showBack, true);
  assert.equal(again.piece.note, example.note);
  assert.equal(again.piece.signature, example.signature);
  const wrong = await publish({ showBack: "true" });
  assert.equal(wrong.entry.showBack, false);
  assert.equal("note" in wrong.entry.piece, false);
});

test("only the matching withdrawal token removes the public entry", async (t) => {
  const { call, publish } = setup(t);
  const { entry: { id }, token } = await publish();
  const other = await publish();
  for (const wrong of [undefined, other.token]) {
    await call("", { method: "DELETE", data: { id, token: wrong }, status: 403 });
  }
  assert.deepEqual(await call("", { method: "DELETE", data: { id, token } }), { ok: true });
  assert.deepEqual((await call("?id=" + id)).entries, []);
  assert.deepEqual((await call()).entries, [other.entry]);
});

test("an anonymous report creates a private review queue, not an automatic takedown", async (t) => {
  const { call, publish } = setup(t);
  const { entry: { id } } = await publish();
  assert.deepEqual(await call("/report", { data: { id } }), { ok: true });
  await call("?reported=1", { status: 403 });
  const regular = await call();
  assert.equal("reportedAt" in regular.entries[0], false);
  const flagged = await call("?reported=1", { admin: true });
  assert.equal(flagged.entries[0].id, id);
  assert.ok(flagged.entries[0].reportedAt);
  await call("", { method: "DELETE", data: { id }, admin: true });
  assert.equal((await call()).entries.length, 0);
  await call("/report", { data: { id }, status: 404 });
});

test("keyset pagination keeps order while newer works arrive", async (t) => {
  const { call, publish } = setup(t);
  const ids = [];
  for (let i = 0; i < 14; i++) ids.unshift((await publish()).entry.id);
  const first = await call();
  assert.ok(first.next);
  await publish();
  const second = await call("?cursor=" + first.next);
  assert.equal(second.next, null);
  assert.deepEqual([...first.entries, ...second.entries].map((e) => e.id), ids);
});

test("write quotas reset after the ten minute window and do not block other clients", async (t) => {
  const { publish } = setup(t);
  for (let i = 0; i < 15; i++) await publish();
  await publish({}, { status: 429 });
  await publish({}, { source: "two" });
  await publish({}, { now: 1_800_000_600_000 });
});

test("rejects invalid input without writing a record", async (t) => {
  const { call, publish } = setup(t);
  await call("?id=bad", { status: 400 });
  await call("?cursor=%2B123", { status: 400 });
  await call("", { raw: "{", status: 400 });
  await call("", { raw: "a".repeat(MAX_BODY + 1), status: 413 });
  await call("", { raw: "{}", headers: { "Content-Type": "text/plain" }, status: 415 });
  await call("", { raw: "{}", headers: { "Sec-Fetch-Site": "cross-site" }, status: 403 });
  for (const author of [" ", "\u200b", "<i>", "x".repeat(33)]) {
    await publish({ author }, { status: 400 });
  }
  await publish({ piece: [] }, { status: 400 });
  await publish({ piece: { ...example, species: "../bogus" } }, { status: 400 });
  assert.equal((await call()).entries.length, 0);
});

test("a fresh SQLite file survives reopening without replaying migrations", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "wingletter-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, "session.sqlite");
  const first = openStorage(file);
  const result = await handle(new Request("https://example.test/api/gallery", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ piece: example, author: "临时展览" }),
  }), first);
  first.close();
  assert.equal(result.status, 201);
  const second = openStorage(file);
  t.after(second.close);
  const read = await handle(new Request("https://example.test/api/gallery"), second);
  assert.equal((await read.json()).entries[0].author, "临时展览");
  for (const path of ["/server.mjs", "/data/gallery.sqlite", "/.env", "/%2e%2e%2Fserver.mjs"]) {
    assert.equal((await handle(new Request("https://example.test" + path), second)).status, 404);
  }
});

test("the self-hosted app has a working root, module MIME types and no static source access", async (t) => {
  const { storage } = setup(t);
  for (const path of ["/", "/index.html", "/studio.html"]) {
    const res = await handle(new Request("https://example.test" + path), storage);
    assert.equal(res.status, 200);
    assert.match(res.headers.get("Content-Type"), /^text\/html/);
    assert.match(await res.text(), /studio\.mjs/);
    const cached = await handle(new Request("https://example.test" + path, {
      headers: { "If-None-Match": res.headers.get("ETag") },
    }), storage);
    assert.equal(cached.status, 304);
  }
  const script = await handle(new Request("https://example.test/studio.mjs", { method: "HEAD" }), storage);
  assert.match(script.headers.get("Content-Type"), /^text\/javascript/);
  assert.equal(script.body, null);
  assert.equal((await handle(new Request("https://example.test/server/gallery.mjs"), storage)).status, 404);
});

test("a full-length drawing can be shared without publishing its hidden side", async (t) => {
  const { publish } = setup(t);
  const row = Array.from({ length: 2400 }, (_, i) => [(i / 2399), 0.17]);
  const privatePiece = { ...example, strokes: [row] };
  const hidden = await publish({ piece: privatePiece, showBack: false });
  assert.equal("strokes" in hidden.entry.piece, false);
  const shared = await publish({ piece: privatePiece, showBack: true });
  assert.equal(shared.entry.piece.strokes[0].length, 2400);
  await publish({ piece: { ...example, strokes: [...privatePiece.strokes, [[0, 0]]] } }, { status: 400 });
});

test("published pavé settings round-trip without publishing the letter",async t=>{
  const {publish,call}=setup(t);
  const setting={damage:"left",repair:"pave",paveTone:"tide",paveStyle:"veins",paveSize:"fine",paveSeed:9008};
  const {entry}=await publish({piece:{...example,...setting}});
  const {entries}=await call("?id="+entry.id);
  for(const [k,v] of Object.entries(setting))assert.equal(entries[0].piece[k],v);
  assert.ok(!("note" in entries[0].piece));
});

test("mixed manual patches preserve their geometry and order without exposing the back",async t=>{
  const {storage,publish,call}=setup(t);
  const patch=[
    ["p_foliage_8",640.2,529,32.1,87.5,977],
    ["~paper",601.3,551.6,83.3,-22,0],
    ["p_florets_13",644.7,581.3,20,-14.3,24],
    ["@violet",648.5,582,7,0,999],
    ["pearl",580,612.3,18,180,310],
  ];
  const {entry}=await publish({piece:{...example,repair:"manual",patch,strokes:[[[0.2,0.8],[0.35,0.4]]]}});
  const listed=(await call()).entries[0];
  const fetched=(await call("?id="+entry.id)).entries[0];
  const [saved]=await storage.query("SELECT piece FROM gallery_entries");
  for(const item of [entry,listed,fetched])assert.equal(item.showBack,false);
  for(const piece of [entry.piece,listed.piece,fetched.piece,JSON.parse(saved.piece)]){
    assert.equal(piece.repair,"manual");
    assert.deepEqual(piece.patch,patch);
    for(const key of ["note","signature","strokes"])assert.equal(Object.hasOwn(piece,key),false);
  }
});

test("new deep frames and inscription styles survive a public round trip without leaking the letter", async t=>{
  const {call,publish}=setup(t)
  const {studies}=await import('../public/letters.mjs')
  const {entry}=await publish({piece:{...studies.rose,caption:"plain"}})
  const {entries:[work]}=await call("?id="+entry.id)
  assert.equal(work.author,"馆员")
  assert.equal(work.piece.species,"m_blush")
  assert.equal(work.piece.frame,"noir")
  assert.equal(work.piece.caption,"plain")
  for(const k of ['note','signature','strokes'])assert.ok(!Object.hasOwn(work.piece,k))
  const {entry:open}=await publish({piece:studies.ice,showBack:true})
  const {entries:[ice]}=await call("?id="+open.id)
  assert.equal(ice.piece.frame,'alba')
  assert.equal(ice.piece.note,studies.ice.note)
})
