// Insignias ganadas: se calculan con lo que hay y se guardan para siempre con su fecha.
import { BADGES, APP_IDS, levelOf, cleanExtra, mergeExtra } from "./badges.js";

const now = () => Math.floor(Date.now() / 1000);
const q = (env, sql, ...a) => env.DB.prepare(sql).bind(...a);
const shift = (d, n) => new Date(Date.parse(d) + n * 86400e3).toISOString().slice(0, 10);
export const readExtra = (text) => { try { return JSON.parse(text) || {}; } catch { return {}; } };

/** Un día más con presence (se llama una vez por día, junto con la racha). */
export async function countDay(env, uid, streak) {
  await q(env,
    "INSERT INTO ustats (owner, days, best) VALUES (?, (SELECT COUNT(*) FROM rank_days WHERE uid = ? AND n >= 15), ?) " +
    "ON CONFLICT(owner) DO UPDATE SET days = days + 1, best = MAX(best, excluded.best)", uid, uid, streak).run();
}

/** Guarda lo que ya se ganó. Devuelve los números actuales. */
export async function settle(env, owner) {
  const one = async (sql, ...a) => (await q(env, sql, ...a).first()) || {};
  const u = await one("SELECT streak, joined FROM rank_users WHERE uid = ?", owner);
  const s = await one("SELECT days, best FROM ustats WHERE owner = ?", owner);
  const minutes = (await one("SELECT n FROM rank_total WHERE uid = ?", owner)).n || 0;
  const days = s.days ?? ((await one("SELECT COUNT(*) AS c FROM rank_days WHERE uid = ? AND n >= 15", owner)).c || 0);
  const w = await one("SELECT COUNT(*) AS podium, COALESCE(SUM(pos = 1), 0) AS champ FROM weeks WHERE uid = ?", owner);
  const inst = await one("SELECT first_day FROM installs WHERE uid = ?", owner);
  const ny = await one("SELECT n FROM rank_days WHERE uid = ? AND day = '2027-01-01'", owner);
  const pcs = (await one("SELECT COUNT(*) AS c FROM pcs WHERE owner = ? AND active = 1", owner)).c || 0;
  const inv = (await one("SELECT COUNT(*) AS c FROM invites WHERE inviter = ?1 OR invitee = ?1", owner)).c || 0;
  const extra = readExtra((await one("SELECT extra FROM profiles WHERE owner = ?", owner)).extra);
  const since = [u.joined, inst.first_day].filter(Boolean).sort()[0] || "9999";
  const nums = {
    minutes, days, best: Math.max(s.best || 0, u.streak || 0), podium: w.podium || 0, champ: w.champ || 0,
    first: minutes > 0 ? 1 : 0, founder: minutes > 0 && since < "2027" ? 1 : 0, ny2027: ny.n > 0 ? 1 : 0, pcs: pcs >= 2 ? 1 : 0, ambassador: inv ? 1 : 0,
    ...Object.fromEntries(Object.entries(extra.app || {}).map(([k, v]) => [k, Number(v)])),
  };
  const stm = [];
  for (const b of BADGES) {
    for (let lvl = 1; lvl <= levelOf(b, nums[b.key]); lvl++) stm.push(q(env, "INSERT OR IGNORE INTO awards (owner, id, lvl, ts) VALUES (?, ?, ?, ?)", owner, b.id, lvl, now()));
  }
  if (stm.length) await env.DB.batch(stm);
  return nums;
}

/** Nivel más alto de cada insignia ganada: {id: {lvl, ts}}. */
export async function earned(env, owner) {
  const r = await q(env, "SELECT id, MAX(lvl) AS lvl, MAX(ts) AS ts FROM awards WHERE owner = ? GROUP BY id", owner).all();
  return Object.fromEntries((r.results || []).map((x) => [x.id, { lvl: x.lvl, ts: x.ts }]));
}

/** Al cerrar la semana (lunes a domingo) se guarda el top 3 entre personas reales. Una sola vez por semana. */
export async function closeWeek(env, today) {
  const monday = shift(today, -((new Date(today).getUTCDay() + 6) % 7)), week = shift(monday, -7);
  if (await q(env, "SELECT 1 AS x FROM weeks WHERE week = ? AND uid = ''", week).first()) return;
  const top = (await q(env,
    "SELECT d.uid AS uid, SUM(d.n) AS m FROM rank_days d JOIN rank_users u ON u.uid = d.uid WHERE u.active = 1 AND d.uid NOT LIKE 'ex-%' AND d.day BETWEEN ? AND ? GROUP BY d.uid ORDER BY m DESC, d.uid LIMIT 3",
    week, shift(monday, -1)).all()).results || [];
  await env.DB.batch([
    q(env, "INSERT OR IGNORE INTO weeks (week, uid, pos) VALUES (?, '', 0)", week),
    ...top.map((r, i) => q(env, "INSERT OR IGNORE INTO weeks (week, uid, pos) VALUES (?, ?, ?)", week, r.uid, i + 1)),
  ]);
}

/** Limpieza diaria: cierra la semana y anota las insignias de quien está en el ranking. */
export async function dailyAwards(env, today) {
  await closeWeek(env, today);
  const list = (await q(env, "SELECT uid FROM rank_users WHERE active = 1 AND uid NOT LIKE 'ex-%'").all()).results || [];
  for (const u of list) await settle(env, u.uid);
}

const dropApp = (env, owner) => q(env, `DELETE FROM awards WHERE owner = ? AND id IN (${APP_IDS.map(() => "?").join(",")})`, owner, ...APP_IDS);

/** Perfil apagado: se borra lo que mandó la app y las insignias que salieron de eso. */
export async function dropExtra(env, owner) {
  await env.DB.batch([q(env, "UPDATE profiles SET extra = NULL WHERE owner = ?", owner), dropApp(env, owner)]);
}

/** Datos que manda la app (solo con el perfil público activado). */
export async function saveExtra(env, owner, raw) {
  const row = await q(env, "SELECT pub, extra FROM profiles WHERE owner = ?", owner).first();
  if (!row?.pub || JSON.stringify(raw ?? {}).length > 4096) return false;
  const clean = cleanExtra(raw), merged = mergeExtra(readExtra(row.extra), clean);
  await q(env, "UPDATE profiles SET extra = ? WHERE owner = ?", JSON.stringify(merged), owner).run();
  if (clean.app === null) await dropApp(env, owner).run();
  await settle(env, owner);
  return true;
}
