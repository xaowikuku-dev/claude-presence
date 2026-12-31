/**
 * Contador online de Claude Presence: horas totales de uso de Claude de todas las instalaciones.
 *
 *   POST /hours  {"id": "<uuid anonimo>", "v": "1.0.0", "m": <minutos pendientes>}  -> contadores + added
 *   GET  /count                                                                      -> contadores
 *
 *   contadores = {"minutes": minutos totales, "hours": floor(minutes/60), "people": instalaciones distintas}
 *
 * Solo se guardan numeros. Por dia (para frenar trampas): el id anonimo (numero al azar creado por la app)
 * y una huella de la IP mezclada con una sal que cambia cada dia (no se puede volver a la IP).
 */
import { dailyAwards } from "./awards.js";
import { friendsRoute } from "./friends.js";
import { inviteRoute } from "./invite.js";
import { imagesCleanup, imagesRoute, imagesServe } from "./images.js";
export { Hub } from "./hub.js";
import { rankAdd, rankCleanup, rankExamples, rankRoute } from "./rank.js";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

function cfg(env) {
  return {
    tzOffset: Number(env.TZ_OFFSET_HOURS ?? -5),          // dia de Peru (UTC-5)
    maxPerId: Number(env.MAX_MIN_PER_ID_DAY ?? 1440),
    maxPerIp: Number(env.MAX_MIN_PER_IP_DAY ?? 4320),
    keepDays: Number(env.KEEP_DAYS ?? 7),
    maxNewPerIp: Number(env.MAX_NEW_PER_IP_DAY ?? 5),     // instalaciones nuevas por IP y día
    maxReqPerIp: Number(env.MAX_REQ_PER_IP_DAY ?? 1500),  // peticiones a /hours por IP y día
    salt: String(env.IP_SALT || ""),             // sin sal propia no se cuenta (ver hours): nunca una sal fija y pública
  };
}

function dayOf(c, offsetDays = 0) {
  const t = Date.now() + c.tzOffset * 3600e3 + offsetDays * 86400e3;
  return new Date(t).toISOString().slice(0, 10);
}

async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

async function ipHashOf(request, c) {
  if (!c.salt) throw new Error("IP_SALT no configurado");   // con una sal fija cualquiera podría deshacer la huella de la IP
  const ip = request.headers.get("cf-connecting-ip") || "0.0.0.0";
  return (await sha256(`${c.salt}|${dayOf(c)}|${ip}`)).slice(0, 32);
}

async function counters(env) {
  const rows = await env.DB.prepare("SELECT k, n FROM totals").all();
  const t = Object.fromEntries((rows.results || []).map((r) => [r.k, r.n]));
  const minutes = t.minutes || 0;
  return { minutes, hours: Math.floor(minutes / 60), people: t.people || 0 };
}

async function readBody(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

async function hours(request, env) {
  const c = cfg(env);
  if (!c.salt) return json({ error: "not configured" }, 503);   // sin el secreto IP_SALT no se cuenta nada
  const body = await readBody(request);
  const id = String(body?.id || "").toLowerCase();
  if (!UUID_RE.test(id)) return json({ error: "bad id" }, 400);
  const wanted = Math.max(1, Math.min(c.maxPerId, Math.floor(Number(body?.m) || 1)));  // minutos pendientes

  const day = dayOf(c);
  const ipHash = await ipHashOf(request, c);
  const now = Math.floor(Date.now() / 1000);

  // límite de peticiones por IP y día (las cuenta aunque se rechacen)
  const hit = await env.DB.prepare(
    "INSERT INTO ip_hits (day, ip, req, fresh) VALUES (?, ?, 1, 0) ON CONFLICT(day, ip) DO UPDATE SET req = req + 1 RETURNING req, fresh"
  ).bind(day, ipHash).first();
  if ((hit?.req || 0) > c.maxReqPerIp) return json({ error: "rate" }, 429);

  // instalacion nueva -> una persona mas (solo si de verdad se inserto); con tope de instalaciones nuevas por IP y día
  const known = await env.DB.prepare("SELECT 1 AS x FROM installs WHERE uid = ?").bind(id).first();
  if (!known) {
    if ((hit?.fresh || 0) >= c.maxNewPerIp) return json({ error: "rate" }, 429);
    await env.DB.prepare("UPDATE ip_hits SET fresh = fresh + 1 WHERE day = ? AND ip = ?").bind(day, ipHash).run();
  }
  const ins = await env.DB.prepare("INSERT OR IGNORE INTO installs (uid, first_day, last_ts) VALUES (?, ?, ?)")
    .bind(id, day, now).run();
  if ((ins.meta?.changes || 0) > 0) {
    await env.DB.prepare(
      "INSERT INTO totals (k, n) VALUES ('people', 1) ON CONFLICT(k) DO UPDATE SET n = n + 1"
    ).run();
  }

  // solo se aceptan minutos posibles: los que han pasado desde lo último que se acreditó (+1 de margen)
  const inst = await env.DB.prepare("SELECT last_ts FROM installs WHERE uid = ?").bind(id).first();
  const lastTs = inst?.last_ts ?? now - 3600;   // instalaciones anteriores a este control: hasta 1 hora de margen
  const possible = Math.max(0, Math.floor((now - lastTs) / 60) + 1);

  const idRow = await env.DB.prepare("SELECT n FROM ids WHERE day = ? AND uid = ?").bind(day, id).first();
  const ipRow = await env.DB.prepare("SELECT n FROM ips WHERE day = ? AND ip = ?").bind(day, ipHash).first();
  const add = Math.min(wanted, possible, c.maxPerId - (idRow?.n || 0), c.maxPerIp - (ipRow?.n || 0));

  if (add > 0) {
    await env.DB.batch([
      env.DB.prepare(
        "INSERT INTO totals (k, n) VALUES ('minutes', ?) ON CONFLICT(k) DO UPDATE SET n = n + excluded.n"
      ).bind(add),
      env.DB.prepare(
        "INSERT INTO ids (day, uid, n) VALUES (?, ?, ?) ON CONFLICT(day, uid) DO UPDATE SET n = n + excluded.n"
      ).bind(day, id, add),
      env.DB.prepare(
        "INSERT INTO ips (day, ip, n) VALUES (?, ?, ?) ON CONFLICT(day, ip) DO UPDATE SET n = n + excluded.n"
      ).bind(day, ipHash, add),
      env.DB.prepare(
        "INSERT INTO lifetime (uid, n) VALUES (?, ?) ON CONFLICT(uid) DO UPDATE SET n = n + excluded.n"
      ).bind(id, add),
      // el reloj de minutos acreditados avanza solo lo acreditado (nunca queda por delante de ahora + 1 minuto)
      env.DB.prepare("UPDATE installs SET last_ts = MIN(MAX(COALESCE(last_ts, ?), ? - 3600) + ? * 60, ? + 60) WHERE uid = ?")
        .bind(now - 3600, now, add, now, id),
    ]);
  }
  // Top Global: si esta instalación se unió, sus minutos también cuentan ahí; la racha la calcula el servidor
  await rankAdd(env, id, day, Math.max(0, add), (d) => dayOf(c, d));
  return json({ ...(await counters(env)), added: Math.max(0, add), mine: await mineOf(env, id) });
}

async function mineOf(env, id) {
  const r = await env.DB.prepare("SELECT n FROM lifetime WHERE uid = ?").bind(id).first();
  return r?.n || 0;
}

async function cleanup(env) {
  const c = cfg(env);
  const limit = dayOf(c, -c.keepDays);
  await env.DB.batch([
    env.DB.prepare("DELETE FROM ids WHERE day < ?").bind(limit),
    env.DB.prepare("DELETE FROM ips WHERE day < ?").bind(limit),
    env.DB.prepare("DELETE FROM ip_hits WHERE day < ?").bind(limit),
  ]);
  try { await dailyAwards(env, dayOf(c)); } catch {}
  await rankCleanup(env, dayOf(c, -70));   // el mes anterior se compara: hacen falta dos meses
  await rankExamples(env, dayOf(c));
  try { await imagesCleanup(env, dayOf(c, -2)); } catch {}
}

export default {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    try {
      const r = await rankRoute(request, env, new URL(request.url), (d) => dayOf(cfg(env), d));
      if (r) return r;
      if (pathname === "/friends" && request.method === "POST") return await friendsRoute(request, env, new URL(request.url));
      if (pathname === "/invite" && request.method === "POST") return await inviteRoute(request, env, new URL(request.url));
      if (pathname.startsWith("/uimg/") && request.method === "POST") {
        const c = cfg(env);
        return await imagesRoute(request, env, new URL(request.url), { ipHash: () => ipHashOf(request, c), day: dayOf(c) });
      }
      if (request.method === "GET" && /^\/u\/[A-Za-z0-9_-]{22}(\.\w+)?$/.test(pathname)) return await imagesServe(env, pathname.slice(3, 25));
      if (pathname === "/hours" && request.method === "POST") return await hours(request, env);
      if (pathname === "/count" && request.method === "GET") {
        const id = String(new URL(request.url).searchParams.get("id") || "").toLowerCase();
        return json(UUID_RE.test(id) ? { ...(await counters(env)), mine: await mineOf(env, id) } : await counters(env));
      }
      if (pathname === "/") return json({ ok: true, service: "claude-presence-contador" });
      return json({ error: "not found" }, 404);
    } catch (e) {
      return json({ error: "server" }, 500);
    }
  },
  async scheduled(event, env, ctx) {
    ctx.waitUntil(cleanup(env));
  },
};
