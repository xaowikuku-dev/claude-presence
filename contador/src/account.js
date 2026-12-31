/**
 * Tus PCs en una cuenta de Discord y perfil público. El id anónimo de la instalación hace de llave (nunca se publica).
 *
 *   GET  /account?id=                        -> {linked, off, pcs:[{n, me, last, minutes, games}]}
 *   POST /account/sync       {id, games}     -> guarda los juegos de esta PC (games = null los borra)
 *   POST /account/disconnect {id, n}         -> corta la sesión de la PC n (no borra sus minutos)
 *   GET  /profile?id=                        -> {linked, pub, slug, photo, rank, streak, badges, home}
 *   POST /profile            {id, ...campos}  -> cambia lo que se ve
 */
import { streakNow } from "./streak.js";
import { dropExtra, saveExtra, settle, earned, readExtra } from "./awards.js";
import { nowFor } from "./friends.js";
import { avatarUrl } from "./avatar.js";
import { periodOf } from "./rank.js";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const FLAGS = ["pub", "photo", "rank", "streak", "badges", "home"];
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
const now = () => Math.floor(Date.now() / 1000);

/** A quién se le cuentan las cosas de esta instalación. off = la desconectaron desde otra PC. */
export async function who(env, uid) {
  const pc = await env.DB.prepare("SELECT uid, did, owner, num, active FROM pcs WHERE uid = ?").bind(uid).first();
  if (!pc) return { owner: uid, off: false, pc: null };
  const w = { owner: pc.owner, off: !pc.active, pc };
  /** Con dos PCs abiertas a la vez, ese tiempo cuenta una sola vez. */
  w.credit = async (add) => {
    const t = now();
    await env.DB.prepare("UPDATE pcs SET last_ts = ? WHERE uid = ?").bind(t, uid).run();
    const many = (await env.DB.prepare("SELECT COUNT(*) AS c FROM pcs WHERE did = ? AND active = 1").bind(pc.did).first())?.c || 0;
    const clock = (await env.DB.prepare("SELECT credit_ts AS c FROM pcs WHERE uid = ?").bind(pc.owner).first())?.c ?? t - 3600;
    const ok = many > 1 ? Math.max(0, Math.min(add, Math.floor((t - clock) / 60) + 1)) : add;
    if (ok > 0) await env.DB.prepare("UPDATE pcs SET credit_ts = MIN(MAX(?, ? - 3600) + ? * 60, ? + 60) WHERE uid = ?").bind(clock, t, ok, t, pc.owner).run();
    return ok;
  };
  return w;
}

/** Cuentas que ya estaban vinculadas antes de la 2.0.6: su instalación pasa a ser la PC 1. */
async function ensurePc(env, uid) {
  const u = await env.DB.prepare("SELECT did FROM rank_users WHERE uid = ? AND did IS NOT NULL").bind(uid).first();
  if (u) await env.DB.prepare("INSERT OR IGNORE INTO pcs (uid, did, owner, num, last_ts) VALUES (?, ?, ?, 1, ?)").bind(uid, u.did, uid, now()).run();
}

/** Tras confirmar el código de Discord. Devuelve el uid donde quedan los minutos. */
export async function linkPc(env, row) {
  const { uid, did, name, avatar } = row;
  const main = await env.DB.prepare("SELECT uid FROM rank_users WHERE did = ?").bind(did).first();
  const owner = main?.uid || uid;
  if (main) await ensurePc(env, owner);
  const mine = await env.DB.prepare("SELECT did, owner FROM pcs WHERE uid = ?").bind(uid).first();
  if (mine && mine.did !== did) await env.DB.prepare("DELETE FROM pcs WHERE uid = ?").bind(uid).run();   // cambió de cuenta
  const known = mine && mine.did === did;
  if (!known && owner !== uid) {
    // PC nueva en la cuenta: sus minutos de antes se suman a la cuenta (una sola vez)
    await env.DB.batch([
      env.DB.prepare("INSERT INTO rank_total (uid, n) SELECT ?, MAX(COALESCE((SELECT n FROM rank_total WHERE uid = ?), 0), COALESCE((SELECT n FROM lifetime WHERE uid = ?), 0)) WHERE 1 ON CONFLICT(uid) DO UPDATE SET n = n + excluded.n").bind(owner, uid, uid),
      env.DB.prepare("INSERT INTO rank_days (day, uid, n) SELECT day, ?, n FROM ids WHERE uid = ? ON CONFLICT(day, uid) DO UPDATE SET n = n + excluded.n").bind(owner, uid),
      env.DB.prepare("DELETE FROM rank_users WHERE uid = ?").bind(uid),
      env.DB.prepare("DELETE FROM rank_days WHERE uid = ?").bind(uid),
      env.DB.prepare("DELETE FROM rank_total WHERE uid = ?").bind(uid),
    ]);
  }
  await env.DB.batch([
    env.DB.prepare("DELETE FROM rank_optout WHERE uid IN (?, ?)").bind(owner, uid),   // iniciar sesión es entrar a propósito
    env.DB.prepare(
      "INSERT INTO rank_users (uid, did, name, avatar, anon, active, joined) VALUES (?, ?, ?, ?, 0, 1, date('now')) " +
      "ON CONFLICT(uid) DO UPDATE SET did = excluded.did, name = excluded.name, avatar = excluded.avatar, anon = 0, active = 1"
    ).bind(owner, did, name, avatar),
    env.DB.prepare(
      "INSERT INTO pcs (uid, did, owner, num, last_ts) VALUES (?, ?, ?, (SELECT COALESCE(MAX(num), 0) + 1 FROM pcs WHERE did = ?), ?) " +
      "ON CONFLICT(uid) DO UPDATE SET active = 1, owner = excluded.owner, last_ts = excluded.last_ts"
    ).bind(uid, did, owner, did, now()),
  ]);
  return owner;
}

export async function deleteAccount(env, uid, w) {
  let uids = [uid];
  if (w.pc && !w.off) uids = [...new Set([uid, w.owner, ...((await env.DB.prepare("SELECT uid FROM pcs WHERE did = ?").bind(w.pc.did).all()).results || []).map((r) => r.uid)])];
  const stm = [];
  for (const id of uids) {
    for (const t of ["rank_users", "rank_days", "rank_total", "lifetime", "ids", "pcs"]) {
      if (w.off && t.startsWith("rank_")) continue;   // PC desconectada: solo lo suyo, no la cuenta
      stm.push(env.DB.prepare(`DELETE FROM ${t} WHERE uid = ?`).bind(id));
    }
    if (!w.off) {
      stm.push(env.DB.prepare("DELETE FROM profiles WHERE owner = ?").bind(id));
      stm.push(env.DB.prepare("DELETE FROM ustats WHERE owner = ?").bind(id));
      stm.push(env.DB.prepare("DELETE FROM awards WHERE owner = ?").bind(id));
      stm.push(env.DB.prepare("DELETE FROM weeks WHERE uid = ?").bind(id));
      stm.push(env.DB.prepare("DELETE FROM friends_me WHERE owner = ?").bind(id));
      stm.push(env.DB.prepare("DELETE FROM friends WHERE owner = ?1 OR other = ?1").bind(id));
      stm.push(env.DB.prepare("DELETE FROM invite_codes WHERE owner = ?").bind(id));
      stm.push(env.DB.prepare("DELETE FROM invites WHERE invitee = ?1 OR inviter = ?1").bind(id));
    }
  }
  // quien borra sus datos no vuelve a entrar al Top solo: solo se anota el id anónimo (nada más)
  for (const id of uids) stm.push(env.DB.prepare("INSERT OR IGNORE INTO rank_optout (uid) VALUES (?)").bind(id));
  await env.DB.batch(stm);
}

const cleanGames = (g) => (Array.isArray(g) ? g : []).slice(0, 60)
  .map((x) => ({ name: String(x?.name || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 60), seconds: Math.max(0, Math.min(1e8, Math.floor(Number(x?.seconds) || 0))), sessions: Math.max(0, Math.min(1e6, Math.floor(Number(x?.sessions) || 0))) }))
  .filter((x) => x.name);

async function account(env, uid) {
  await ensurePc(env, uid);
  const w = await who(env, uid);
  if (!w.pc) return json({ linked: false, pcs: [] });
  if (w.off) return json({ linked: false, off: true, pcs: [] });
  await env.DB.prepare("UPDATE pcs SET last_ts = ? WHERE uid = ?").bind(now(), uid).run();
  const r = await env.DB.prepare("SELECT p.uid AS uid, p.num AS n, p.last_ts AS last, p.games AS games, COALESCE(l.n, 0) AS minutes FROM pcs p LEFT JOIN lifetime l ON l.uid = p.uid WHERE p.did = ? AND p.active = 1 ORDER BY p.num").bind(w.pc.did).all();
  const pcs = (r.results || []).map((x) => {
    let games = null;
    try { games = JSON.parse(x.games); } catch {}
    return { n: x.n, me: x.uid === uid, last: x.last, minutes: x.minutes, games };
  });
  return json({ linked: true, pcs, time: now() });
}

/** Mi puesto en la semana pasada (lunes a domingo, hora de Perú), para el resumen de los lunes. */
async function lastWeek(env, uid) {
  const owner = (await who(env, uid)).owner;
  const today = new Date(Date.now() - 5 * 3600e3);
  const monday = Date.parse(today.toISOString().slice(0, 10)) - ((today.getUTCDay() + 6) % 7) * 86400e3;
  const day = (n) => new Date(monday + n * 86400e3).toISOString().slice(0, 10);
  const week = async (from, to) => (await env.DB.prepare("SELECT d.uid AS uid, SUM(d.n) AS m FROM rank_days d JOIN rank_users u ON u.uid = d.uid WHERE u.active = 1 AND d.day BETWEEN ? AND ? GROUP BY d.uid ORDER BY m DESC, d.uid").bind(from, to).all()).results || [];
  const last = await week(day(-7), day(-1)), i = last.findIndex((r) => r.uid === owner);
  if (i < 0) return json({ rank: null });
  const before = await week(day(-14), day(-8)), j = before.findIndex((r) => r.uid === owner);
  return json({ rank: i + 1, prevRank: j < 0 ? null : j + 1, toFirst: i ? last[0].m - last[i].m : 0 });
}

/** El perfil de alguien dentro de la app (por su enlace público). Respeta los mismos interruptores que la web. */
async function view(env, viewerId, slug, origin) {
  // «-me»: tu propio perfil dentro de la app, aunque no lo tengas público
  const self = slug === "-me" && UUID_RE.test(viewerId) ? (await who(env, viewerId)).owner : "";
  const p = self ? await env.DB.prepare(
    "SELECT u.uid AS uid, u.name AS name, u.avatar AS avatar, 0 AS anon, u.streak AS streak, u.streak_day AS sd, u.shield_day AS sh, 1 AS photo, 1 AS rank, 1 AS ps, 1 AS badges, p.extra AS extra, u.uid AS owner " +
    "FROM rank_users u LEFT JOIN profiles p ON p.owner = u.uid WHERE u.uid = ?").bind(self).first() : await env.DB.prepare(
    "SELECT u.uid AS uid, u.name AS name, u.avatar AS avatar, u.anon AS anon, u.streak AS streak, u.streak_day AS sd, u.shield_day AS sh, p.photo AS photo, p.rank AS rank, p.streak AS ps, p.badges AS badges, p.extra AS extra, p.owner AS owner " +
    "FROM profiles p JOIN rank_users u ON u.uid = p.owner WHERE p.slug = ? AND p.pub = 1 AND u.active = 1").bind(slug).first();
  if (!p || p.anon) return json({ ok: false });
  const today = new Date(Date.now() - 5 * 3600e3).toISOString().slice(0, 10);
  const place = async (from) => {
    const q = (sql, ...a) => env.DB.prepare(sql).bind(...a).first();
    const m = from === null ? (await q("SELECT n AS m FROM rank_total WHERE uid = ?", p.uid))?.m || 0 : (await q("SELECT COALESCE(SUM(n), 0) AS m FROM rank_days WHERE uid = ? AND day >= ?", p.uid, from))?.m || 0;
    if (!m) return { rank: null, minutes: 0 };
    const up = from === null ? await q("SELECT COUNT(*) AS c FROM rank_total t JOIN rank_users u ON u.uid = t.uid WHERE u.active = 1 AND t.n > ?", m)
      : await q("SELECT COUNT(*) AS c FROM (SELECT SUM(d.n) AS m FROM rank_days d JOIN rank_users u ON u.uid = d.uid WHERE u.active = 1 AND d.day >= ? GROUP BY d.uid HAVING m > ?)", from, m);
    return { rank: (up?.c || 0) + 1, minutes: m };
  };
  const extra = readExtra(p.extra), got = p.badges ? await earned(env, p.owner) : {};
  if (!p.ps) delete got.streak;
  const viewer = UUID_RE.test(viewerId) ? (await who(env, viewerId)).owner : "";
  return json({
    ok: true, name: p.name || "Usuario", avatar: p.photo ? await avatarUrl(env, origin, p.avatar) : "",
    streak: p.ps ? streakNow(p, today) : null,
    flame: p.ps ? extra.look?.flame || "" : "",
    theme: extra.look?.flame || "", frame: extra.look?.frame !== false,
    places: p.rank ? { week: await place(periodOf("week", today).from), month: await place(periodOf("month", today).from), total: await place(null) } : null,
    badges: got, show: extra.show || [], games: extra.top || [], artists: extra.art || [], now: viewer ? await nowFor(env, viewer, p.owner) : null,
  });
}

const slugOf = (name) => String(name || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 24) || "usuario";

async function profile(env, uid, patch) {
  await ensurePc(env, uid);
  const w = await who(env, uid);
  if (!w.pc || w.off) return json({ linked: false });
  let row = await env.DB.prepare("SELECT slug, pub, photo, rank, streak, badges, home FROM profiles WHERE owner = ?").bind(w.owner).first();
  if (patch) {
    if (!row) {
      const u = await env.DB.prepare("SELECT name FROM rank_users WHERE uid = ?").bind(w.owner).first();
      const base = slugOf(u?.name);
      for (let i = 1; i < 50; i++) {
        const slug = i === 1 ? base : `${base}-${i}`;
        const ins = await env.DB.prepare("INSERT OR IGNORE INTO profiles (owner, slug) VALUES (?, ?)").bind(w.owner, slug).run();
        if (ins.meta?.changes) break;
      }
    }
    for (const k of FLAGS) {
      if (typeof patch[k] === "boolean") await env.DB.prepare(`UPDATE profiles SET ${k} = ? WHERE owner = ?`).bind(patch[k] ? 1 : 0, w.owner).run();
    }
    if (patch.pub === false) await dropExtra(env, w.owner);
    row = await env.DB.prepare("SELECT slug, pub, photo, rank, streak, badges, home FROM profiles WHERE owner = ?").bind(w.owner).first();
  }
  const out = { linked: true, slug: row?.slug || "" };
  for (const k of FLAGS) out[k] = row ? !!row[k] : k !== "pub";
  return json(out);
}

export async function accountRoute(request, env, url) {
  const p = url.pathname, post = request.method === "POST";
  let b = {};
  if (post) { try { b = await request.json(); } catch {} }
  const id = String((post ? b?.id : url.searchParams.get("id")) || "").toLowerCase();
  if (!UUID_RE.test(id)) return json({ error: "bad id" }, 400);
  if (p === "/account" && !post) return await account(env, id);
  if (p === "/account/week" && !post) return await lastWeek(env, id);
  if (p === "/profile/view" && !post) return await view(env, id, String(url.searchParams.get("slug") || "").slice(0, 32), url.origin);
  if (p === "/profile") return await profile(env, id, post ? b : null);
  if (p === "/profile/extra" && post) {
    const w = await who(env, id);
    return json({ ok: !!w.pc && !w.off && (await saveExtra(env, w.owner, b.extra)) });
  }
  if (p === "/badges" && !post) {
    const w = await who(env, id);
    const u = w.off ? null : await env.DB.prepare("SELECT 1 AS x FROM rank_users WHERE uid = ? AND active = 1").bind(w.owner).first();
    if (!u) return json({ joined: false });
    const stats = await settle(env, w.owner);
    return json({ joined: true, stats, earned: await earned(env, w.owner) });
  }
  if (p === "/account/sync" && post) {
    const w = await who(env, id);
    if (!w.pc || w.off) return json({ ok: false });
    const games = b.games === null ? null : JSON.stringify(cleanGames(b.games));
    await env.DB.prepare("UPDATE pcs SET games = ?, last_ts = ? WHERE uid = ?").bind(games, now(), id).run();
    return json({ ok: true });
  }
  if (p === "/account/disconnect" && post) {
    const w = await who(env, id);
    if (!w.pc || w.off) return json({ ok: false });
    await env.DB.prepare("UPDATE pcs SET active = 0, games = NULL WHERE did = ? AND num = ? AND uid <> ?").bind(w.pc.did, Math.floor(Number(b.n) || 0), id).run();
    return json({ ok: true });
  }
  return json({ error: "not found" }, 404);
}
