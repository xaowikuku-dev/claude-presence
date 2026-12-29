/**
 * Invitar y ganar. POST /invite {id, op: "mine" | "use", code}
 * Solo cuentas nuevas, una vez por cuenta de Discord y nunca uno mismo. Los dos ganan la insignia Embajador.
 */
import { who } from "./account.js";
import { avatarUrl } from "./avatar.js";
import { settle } from "./awards.js";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const NEW_DAYS = 7;      // cuenta nueva = instalación y alta de los últimos 7 días
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
const q = (env, sql, ...a) => env.DB.prepare(sql).bind(...a);
const slug = (name) => String(name || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 16) || "amigo";
export const cleanInvite = (s) => String(s || "").trim().replace(/\/+$/, "").split("/").pop().toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 20);

async function myCode(env, owner, name) {
  let row = await q(env, "SELECT code FROM invite_codes WHERE owner = ?", owner).first();
  const base = slug(name);
  for (let i = 1; !row && i < 50; i++) {
    await q(env, "INSERT OR IGNORE INTO invite_codes (owner, code) VALUES (?, ?)", owner, i === 1 ? base : `${base}${i}`).run();
    row = await q(env, "SELECT code FROM invite_codes WHERE owner = ?", owner).first();
  }
  return row?.code || "";
}

export async function inviteRoute(request, env, url) {
  let b = {};
  try { b = await request.json(); } catch {}
  const id = String(b?.id || "").toLowerCase();
  if (!UUID_RE.test(id)) return json({ error: "bad id" }, 400);
  const w = await who(env, id), owner = w.owner;
  const u = w.off ? null : await q(env, "SELECT did, name, joined FROM rank_users WHERE uid = ?", owner).first();
  if (!u?.did) return json({ ok: false, err: "login" });
  if (b.op === "use") {
    const code = cleanInvite(b.code);
    const inviter = (await q(env, "SELECT owner FROM invite_codes WHERE code = ?", code).first())?.owner;
    if (!inviter) return json({ ok: false, err: "nocode" });
    if (inviter === owner) return json({ ok: false, err: "self" });
    if (await q(env, "SELECT 1 AS x FROM invites WHERE did = ?", u.did).first()) return json({ ok: false, err: "used" });
    const first = (await q(env, "SELECT first_day FROM installs WHERE uid = ?", owner).first())?.first_day;
    const since = new Date(Date.now() - NEW_DAYS * 86400e3).toISOString().slice(0, 10);
    if (!first || first < since || (u.joined || "") < since) return json({ ok: false, err: "old" });
    await q(env, "INSERT OR IGNORE INTO invites (did, invitee, inviter, ts) VALUES (?, ?, ?, ?)", u.did, owner, inviter, Math.floor(Date.now() / 1000)).run();
    await settle(env, owner);
    await settle(env, inviter);
    const from = await q(env, "SELECT name FROM rank_users WHERE uid = ?", inviter).first();
    return json({ ok: true, from: from?.name || "" });
  }
  const r = await q(env, "SELECT u.name AS name, u.avatar AS avatar, i.ts AS ts FROM invites i JOIN rank_users u ON u.uid = i.invitee WHERE i.inviter = ? ORDER BY i.ts DESC LIMIT 100", owner).all();
  const people = [];
  for (const x of r.results || []) people.push({ name: x.name || "Usuario", avatar: await avatarUrl(env, url.origin, x.avatar), ts: x.ts });
  return json({ ok: true, code: await myCode(env, owner, u.name), people });
}
