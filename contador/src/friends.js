/**
 * Amigos (opcional, necesita iniciar sesión con Discord).
 *   POST /friends {id, op, ...}  op: sync|share|add|accept|reject|cancel|remove|block|mute|newcode|send|chat|bye
 * Hacia fuera solo salen un identificador de amigo (fid), nombre y foto: nunca ids de instalación ni de Discord.
 * Solo se guarda lo actual y en memoria (hub.js); la base solo guarda quién es amigo de quién.
 */
import { who } from "./account.js";
import { avatarUrl } from "./avatar.js";
import { gameIcon } from "./badges.js";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const ABC = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
export const QUICK = 6;      // mensajes ya hechos (los textos están en la app)
export const TEXT_MAX = 200; // mensaje libre: máximo de caracteres
/** Texto libre: solo texto plano. Quita controles, marcas invisibles y de dirección; no se guarda en la base ni en registros. */
export const cleanText = (s) => String(s).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff\ufff9-\ufffb]/g, " ").replace(/\s+/g, " ").trim();
const MAX_FRIENDS = 100;
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
const rnd = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (x) => ABC[x % ABC.length]).join("");
const code = () => `${rnd(4)}-${rnd(4)}`;
const q = (env, sql, ...a) => env.DB.prepare(sql).bind(...a);
export const cleanCode = (s) => { const c = String(s || "").trim().split("/").pop().toUpperCase().replace(/[^A-Z0-9]/g, ""); return c.length === 8 ? `${c.slice(0, 4)}-${c.slice(4)}` : ""; };
const hub = async (env, body) => (await env.HUB.get(env.HUB.idFromName("hub")).fetch("https://hub/", { method: "POST", body: JSON.stringify(body) })).json();
const clip = (s) => String(s || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 80);
/* portada de la canción: solo las de Apple (las que busca la app) */
const ART_RE = /^https:\/\/[a-z0-9-]+\.mzstatic\.com\/[\w\/.%~+-]{1,300}$/i;
const cleanNow = (n, me) => {
  if (!n || typeof n !== "object" || !me.share) return null;
  const out = {};
  if (me.sg && n.game) { out.game = clip(n.game); out.icon = gameIcon(n.icon); }
  if (me.sm && n.song) { out.song = clip(n.song); if (ART_RE.test(n.art || "")) out.art = n.art; }
  if (me.st && n.since > 0) out.since = Math.floor(Number(n.since));
  return out.game || out.song ? out : null;
};

/* Desde la 2.0.10 (v: 2) las cuentas nuevas empiezan compartiendo; las que ya existían se quedan como estaban. */
async function mine(env, owner, fresh) {
  let row = await q(env, "SELECT fid, code, share, sg, sm, st FROM friends_me WHERE owner = ?", owner).first();
  if (!row) {
    await q(env, "INSERT OR IGNORE INTO friends_me (owner, fid, code, share) VALUES (?, ?, ?, ?)", owner, rnd(12), code(), fresh ? 1 : 0).run();
    row = await q(env, "SELECT fid, code, share, sg, sm, st FROM friends_me WHERE owner = ?", owner).first();
  }
  return row;
}

async function list(env, owner, origin) {
  const r = await q(env,
    "SELECT f.state AS state, f.muted AS muted, m.fid AS fid, m.share AS share, u.name AS name, u.avatar AS avatar, p.slug AS slug, p.pub AS pub " +
    "FROM friends f JOIN friends_me m ON m.owner = f.other JOIN rank_users u ON u.uid = f.other LEFT JOIN profiles p ON p.owner = f.other " +
    "WHERE f.owner = ? AND f.state IN ('ok','in','out') ORDER BY u.name", owner).all();
  const out = [];
  for (const x of r.results || []) out.push({ fid: x.fid, state: x.state, muted: !!x.muted, share: !!x.share, name: x.name || "Usuario", avatar: await avatarUrl(env, origin, x.avatar), slug: x.pub ? x.slug : "" });
  return out;
}

/** Estado completo para la app. Con `beat` además avisa que sigue conectada. */
async function state(env, owner, me, origin, beat) {
  const all = await list(env, owner, origin);
  const friends = all.filter((f) => f.state === "ok");
  const live = await hub(env, { op: beat ? "beat" : "list", fid: me.fid, of: friends.map((f) => f.fid), now: beat ? cleanNow(beat.now, me) : null, bg: beat ? clip(beat.bg).slice(0, 12) : "", tx: beat && beat.tx ? 1 : 0 });
  for (const f of friends) {
    const x = live.friends?.[f.fid];
    f.online = !!x?.on && f.share;
    f.now = f.online ? x.now : null;
    f.bg = x?.bg || "";
    f.unread = x?.unread || 0;
  }
  return { ok: true, code: me.code, share: !!me.share, sg: !!me.sg, sm: !!me.sm, st: !!me.st, friends, requests: all.filter((f) => f.state !== "ok") };
}

export async function friendsRoute(request, env, url) {
  let b = {};
  try { b = await request.json(); } catch {}
  const id = String(b?.id || "").toLowerCase(), op = String(b?.op || "");
  if (!UUID_RE.test(id)) return json({ error: "bad id" }, 400);
  const w = await who(env, id), owner = w.owner;
  const user = w.off ? null : await q(env, "SELECT did FROM rank_users WHERE uid = ?", owner).first();
  if (!user?.did) return json({ ok: false, err: "login" });
  const me = await mine(env, owner, Number(b.v) >= 2);
  if (op === "bye") { await hub(env, { op: "bye", fid: me.fid }); return json({ ok: true }); }
  if (op === "sync") return json(await state(env, owner, me, url.origin, b));
  if (op === "share") {
    for (const k of ["share", "sg", "sm", "st"]) if (typeof b[k] === "boolean") await q(env, `UPDATE friends_me SET ${k} = ? WHERE owner = ?`, b[k] ? 1 : 0, owner).run();
    if (b.share === false) await hub(env, { op: "bye", fid: me.fid });
    return json(await state(env, owner, await mine(env, owner), url.origin));
  }
  if (op === "newcode") {
    await q(env, "UPDATE friends_me SET code = ? WHERE owner = ?", code(), owner).run();
    return json(await state(env, owner, await mine(env, owner), url.origin));
  }
  const set = (a, c, st) => q(env, "INSERT INTO friends (owner, other, state) VALUES (?, ?, ?) ON CONFLICT(owner, other) DO UPDATE SET state = excluded.state", a, c, st);
  const del = (a, c) => q(env, "DELETE FROM friends WHERE owner = ? AND other = ?", a, c);
  if (op === "add") {
    const other = (await q(env, "SELECT owner FROM friends_me WHERE code = ?", cleanCode(b.code)).first())?.owner;
    if (!other) return json({ ok: false, err: "nocode" });
    if (other === owner) return json({ ok: false, err: "self" });
    const n = (await q(env, "SELECT COUNT(*) AS c FROM friends WHERE owner = ? AND state <> 'block'", owner).first())?.c || 0;
    if (n >= MAX_FRIENDS) return json({ ok: false, err: "full" });
    const theirs = (await q(env, "SELECT state FROM friends WHERE owner = ? AND other = ?", other, owner).first())?.state;
    const ours = (await q(env, "SELECT state FROM friends WHERE owner = ? AND other = ?", owner, other).first())?.state;
    if (ours === "ok") return json({ ok: false, err: "already" });
    // si te bloqueó, se ve como enviada: no se entera nadie
    if (theirs === "block") await set(owner, other, "out").run();
    else if (ours === "in") await env.DB.batch([set(owner, other, "ok"), set(other, owner, "ok")]);
    else await env.DB.batch([set(owner, other, "out"), set(other, owner, "in")]);
    return json(await state(env, owner, me, url.origin));
  }
  const other = await q(env, "SELECT owner, fid FROM friends_me WHERE fid = ?", String(b.fid || "")).first();
  if (!other) return json({ ok: false, err: "gone" });
  const rel = (await q(env, "SELECT state FROM friends WHERE owner = ? AND other = ?", owner, other.owner).first())?.state;
  if (!rel) return json({ ok: false, err: "gone" });
  if (op === "send" || op === "chat") {
    if (rel !== "ok") return json({ ok: false, err: "gone" });
    const tx = b.tx ? 1 : 0;
    if (op === "send" && b.t !== undefined) {
      // mensaje libre: tipo y largo se comprueban aquí, antes de tocar nada
      if (typeof b.t !== "string") return json({ ok: false, err: "bad" });
      if (b.t.length > TEXT_MAX * 2 || Array.from(b.t).length > TEXT_MAX) return json({ ok: false, err: "long" });
      const t = cleanText(b.t);
      if (!t) return json({ ok: false, err: "bad" });
      return json(await hub(env, { op, fid: me.fid, other: other.fid, m: -1, t, tx, read: b.read !== false }));
    }
    const m = Math.floor(Number(b.m));
    if (op === "send" && !(m >= 0 && m < QUICK)) return json({ ok: false, err: "bad" });
    return json(await hub(env, { op, fid: me.fid, other: other.fid, m, tx, read: b.read !== false }));
  }
  if (op === "accept" && rel === "in") await env.DB.batch([set(owner, other.owner, "ok"), set(other.owner, owner, "ok")]);
  else if (["reject", "cancel", "remove"].includes(op)) await env.DB.batch([del(owner, other.owner), q(env, "DELETE FROM friends WHERE owner = ? AND other = ? AND state <> 'block'", other.owner, owner)]);
  else if (op === "block") await env.DB.batch([set(owner, other.owner, "block"), q(env, "DELETE FROM friends WHERE owner = ? AND other = ? AND state <> 'block'", other.owner, owner)]);
  else if (op === "mute") await q(env, "UPDATE friends SET muted = ? WHERE owner = ? AND other = ?", b.on ? 1 : 0, owner, other.owner).run();
  else return json({ error: "bad op" }, 400);
  if (["remove", "block"].includes(op)) await hub(env, { op: "cut", fid: me.fid, other: other.fid });
  return json(await state(env, owner, me, url.origin));
}

/** Para el perfil dentro de la app: qué hace ahora, solo si son amigos. */
export async function nowFor(env, viewer, owner) {
  const r = await q(env, "SELECT a.fid AS mine, b.fid AS theirs, b.share AS share FROM friends f JOIN friends_me a ON a.owner = f.owner JOIN friends_me b ON b.owner = f.other WHERE f.owner = ? AND f.other = ? AND f.state = 'ok'", viewer, owner).first();
  if (!r?.share) return null;
  const live = await hub(env, { op: "list", fid: r.mine, of: [r.theirs] });
  return live.friends?.[r.theirs]?.now || null;
}
