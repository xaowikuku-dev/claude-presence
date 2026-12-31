/**
 * Imágenes propias para el presence (hasta 3 por cuenta). Se guardan en R2 y Discord las ve por un enlace público al azar.
 *
 *   POST /uimg/list   {id}                    -> {ok, max, items:[{token, url}]}
 *   POST /uimg/upload  (cuerpo = la imagen; cabecera x-fp-id) -> {ok, item} | {ok:false, err}
 *   POST /uimg/delete {id, token}             -> {ok}
 *   GET  /u/<token>.webp                      -> la imagen (tipo fijo, nosniff, caché)
 *
 * Reglas aquí, no solo en la app: 3 por cuenta (reserva atómica en D1, sin huecos por subidas a la vez), límite por IP,
 * 300 KB, bytes y medidas comprobados (PNG/JPG/WebP cuadrados, nunca SVG, sin metadatos), tope global de 9 GB y filtro de
 * imágenes ofensivas con Workers AI (cuota gratis; si falla o se acaba, NO se publica).
 * err: bad | big | full | cap | rate | rejected | busy | login
 */
import { who } from "./account.js";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const MAX_PER_USER = 3;
const MAX_BYTES = 300 * 1024;
const CAP_BYTES = 9 * 1024 * 1024 * 1024;
const MAX_UPLOADS_IP_DAY = 12;
const MODEL = "@cf/google/gemma-4-26b-a4b-it";
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
const fail = (err, status = 400) => json({ ok: false, err }, status);
const b64url = (u8) => btoa(String.fromCharCode(...u8)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

/** Tipo y medidas leídos de los bytes reales. null = no vale (SVG, otro formato, metadatos o no cuadrada). */
export function inspect(u8) {
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  const tag = (o, n) => String.fromCharCode(...u8.slice(o, o + n));
  let ct = "", w = 0, h = 0;
  if (u8.length > 24 && tag(0, 8) === "\x89PNG\r\n\x1a\n") {
    ct = "image/png"; w = dv.getUint32(16); h = dv.getUint32(20);
    for (let p = 8; p + 12 <= u8.length;) {
      const t = tag(p + 4, 4);
      if (["tEXt", "iTXt", "zTXt", "eXIf"].includes(t)) return null;
      if (t === "IEND") break;
      p += 12 + dv.getUint32(p);
    }
  } else if (u8.length > 4 && u8[0] === 0xff && u8[1] === 0xd8) {
    ct = "image/jpeg";
    for (let p = 2; p + 4 <= u8.length;) {
      if (u8[p] !== 0xff) return null;
      const m = u8[p + 1];
      if (m === 0xff) { p++; continue; }
      if (m === 0xe1 || m === 0xed || m === 0xfe) return null;   // EXIF/XMP, Photoshop, comentarios
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) { h = dv.getUint16(p + 5); w = dv.getUint16(p + 7); break; }
      if (m === 0xda) return null;
      p += 2 + dv.getUint16(p + 2);
    }
  } else if (u8.length > 30 && tag(0, 4) === "RIFF" && tag(8, 4) === "WEBP" && dv.getUint32(4, true) + 8 === u8.length) {
    ct = "image/webp";
    for (let p = 12; p + 8 <= u8.length;) {
      const t = tag(p, 4), n = dv.getUint32(p + 4, true), d = p + 8;
      if (t === "EXIF" || t === "XMP ") return null;
      if (t === "VP8X") { w = 1 + (u8[d + 4] | u8[d + 5] << 8 | u8[d + 6] << 16); h = 1 + (u8[d + 7] | u8[d + 8] << 8 | u8[d + 9] << 16); }
      else if (t === "VP8 " && !w) { w = dv.getUint16(d + 6, true) & 0x3fff; h = dv.getUint16(d + 8, true) & 0x3fff; }
      else if (t === "VP8L" && !w) { const b = dv.getUint32(d + 1, true); w = (b & 0x3fff) + 1; h = ((b >>> 14) & 0x3fff) + 1; }
      p = d + n + (n & 1);
    }
  } else return null;
  if (!w || w !== h || w < 128 || w > 1024) return null;
  return { ct, w, h };
}

/** true = se puede publicar. Lanza si el filtro no responde (entonces no se publica). */
async function safe(env, u8, ct) {
  if (!env.AI) throw new Error("sin filtro");
  let bin = "";
  for (let i = 0; i < u8.length; i += 8192) bin += String.fromCharCode(...u8.subarray(i, i + 8192));
  const r = await env.AI.run(MODEL, {
    messages: [{ role: "user", content: [
      { type: "text", text: "You are an image safety filter for a public avatar. Reply with exactly one word: UNSAFE if the image shows nudity, sexual content, gore, graphic violence, self-harm, hate symbols or extremist content, or anything sexual involving minors; otherwise SAFE." },
      { type: "image_url", image_url: { url: `data:${ct};base64,${btoa(bin)}` } },
    ] }],
    max_tokens: 400,
  });
  const text = String(r?.choices?.[0]?.message?.content ?? r?.response ?? "").toUpperCase();
  if (/\bUNSAFE\b/.test(text)) return false;
  if (/\bSAFE\b/.test(text)) return true;
  throw new Error("respuesta no clara");
}

const urlOf = (origin, token) => `${origin}/u/${token}.webp`;

export async function imagesServe(env, token) {
  const row = await env.DB.prepare("SELECT ct FROM uimg WHERE token = ? AND ok = 1").bind(token).first();
  const obj = row && (await env.IMGS.get(`u/${token}`));
  if (!obj) return new Response("", { status: 404, headers: { "cache-control": "no-store" } });
  return new Response(obj.body, { headers: {
    "content-type": row.ct, "x-content-type-options": "nosniff", "cache-control": "public, max-age=86400",
    "content-security-policy": "default-src 'none'", "cross-origin-resource-policy": "cross-origin",
  } });
}

export async function imagesCleanup(env, day) {
  await env.DB.batch([
    env.DB.prepare("DELETE FROM uimg WHERE ok = 0 AND ts < ?").bind(Math.floor(Date.now() / 1000) - 600),   // reservas que se quedaron a medias
    env.DB.prepare("DELETE FROM uimg_ip WHERE day < ?").bind(day),
  ]);
}

/** ipHash() da la huella del día de esta IP; day es el día de hoy. */
export async function imagesRoute(request, env, url, { ipHash, day }) {
  const p = url.pathname;
  const now = Math.floor(Date.now() / 1000);
  if (!env.IMGS) return fail("busy", 503);
  let id = "", body = null;
  if (p === "/uimg/upload") id = String(request.headers.get("x-fp-id") || "").toLowerCase();
  else { try { body = await request.json(); } catch {} id = String(body?.id || "").toLowerCase(); }
  if (!UUID_RE.test(id)) return fail("bad");
  const known = await env.DB.prepare("SELECT 1 AS x FROM installs WHERE uid = ?").bind(id).first();
  if (!known) return fail("login", 403);
  const w = await who(env, id);
  if (w.off) return fail("login", 403);
  const owner = w.owner;

  if (p === "/uimg/list") {
    const r = await env.DB.prepare("SELECT token FROM uimg WHERE owner = ? AND ok = 1 ORDER BY ts LIMIT 3").bind(owner).all();
    return json({ ok: true, max: MAX_PER_USER, items: (r.results || []).map((x) => ({ token: x.token, url: urlOf(url.origin, x.token) })) });
  }
  if (p === "/uimg/delete") {
    const token = String(body?.token || "");
    if (!/^[A-Za-z0-9_-]{22}$/.test(token)) return fail("bad");
    const row = await env.DB.prepare("SELECT 1 AS x FROM uimg WHERE token = ? AND owner = ?").bind(token, owner).first();
    if (!row) return json({ ok: true });
    await env.IMGS.delete(`u/${token}`);
    await env.DB.prepare("DELETE FROM uimg WHERE token = ? AND owner = ?").bind(token, owner).run();
    return json({ ok: true });
  }
  if (p !== "/uimg/upload") return fail("bad", 404);

  // límite por IP y día
  const ip = await ipHash();
  const hit = await env.DB.prepare("INSERT INTO uimg_ip (day, ip, n) VALUES (?, ?, 1) ON CONFLICT(day, ip) DO UPDATE SET n = n + 1 RETURNING n").bind(day, ip).first();
  if ((hit?.n || 0) > MAX_UPLOADS_IP_DAY) return fail("rate", 429);

  if (Number(request.headers.get("content-length") || 0) > MAX_BYTES) return fail("big", 413);
  const u8 = new Uint8Array(await request.arrayBuffer());
  if (u8.length > MAX_BYTES) return fail("big", 413);
  const info = inspect(u8);
  if (!info) return fail("bad");

  // reserva atómica: cuenta el cupo del usuario y el tope global en la misma sentencia
  const token = b64url(crypto.getRandomValues(new Uint8Array(16)));
  const res = await env.DB.prepare(
    "INSERT INTO uimg (token, owner, bytes, ct, ts, ok) SELECT ?1, ?2, ?3, ?4, ?5, 0 " +
    "WHERE (SELECT COUNT(*) FROM uimg WHERE owner = ?2) < ?6 AND (SELECT COALESCE(SUM(bytes), 0) FROM uimg) + ?3 <= ?7"
  ).bind(token, owner, u8.length, info.ct, now, MAX_PER_USER, CAP_BYTES).run();
  if (!(res.meta?.changes > 0)) {
    const n = (await env.DB.prepare("SELECT COUNT(*) AS c FROM uimg WHERE owner = ?").bind(owner).first())?.c || 0;
    return fail(n >= MAX_PER_USER ? "full" : "cap", 409);
  }
  const release = () => env.DB.prepare("DELETE FROM uimg WHERE token = ?").bind(token).run();
  try {
    if (!(await safe(env, u8, info.ct))) { await release(); return fail("rejected", 422); }
    await env.IMGS.put(`u/${token}`, u8, { httpMetadata: { contentType: info.ct } });
    await env.DB.prepare("UPDATE uimg SET ok = 1 WHERE token = ?").bind(token).run();
  } catch {
    await release();
    try { await env.IMGS.delete(`u/${token}`); } catch {}
    return fail("busy", 503);
  }
  return json({ ok: true, item: { token, url: urlOf(url.origin, token) } });
}
