import { LOGO } from "./logo.js";
import { countDay, settle } from "./awards.js";
import { bridge, recount, streakNow } from "./streak.js";
import { avatarUrl, avatarRoute } from "./avatar.js";
import { accountRoute, deleteAccount, linkPc, who } from "./account.js";
/**
 * Top Minutos. Todos entran como anónimos (la app lo avisa); el nombre y la foto solo salen al iniciar sesión con Discord.
 * Quien apaga el contador de minutos deja de aparecer.
 *
 *   GET  /auth/start?uid=<id anonimo>&n=<nonce>   -> redirige a Discord (scope identify)
 *   GET  /auth/callback?code=&state=              -> Discord devuelve la identidad; pide el código de 6 cifras que muestra la app
 *   POST /auth/confirm  (formulario n, code)      -> si el código coincide (3 intentos), vincula la cuenta a la instalación
 *   GET  /auth/status?n=<nonce>                   -> {done, name, avatar, err}
 *   POST /rank/join  {id, auto?}                  -> entra como anónimo; con auto no cambia a quien ya está o ya salió -> {ok, joined, anon}
 *   POST /rank/me    {id, action: anon|named|pause|back|leave|delete}   (pause/back = apagó o encendió el contador; leave = salir, versiones anteriores; delete = borrar todo)
 *   GET  /rank?range=week|month|total&id=         -> {people, top[], me}
 *
 * Se necesita el secreto DISCORD_CLIENT_SECRET (wrangler secret put) y la variable DISCORD_CLIENT_ID.
 * El id anónimo de la instalación nunca sale en las respuestas.
 */
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const NONCE_RE = /^[0-9a-f]{32}$/;
const PENDING_SECONDS = 15 * 60;
const TOP = 50;

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

const page = (title, text, ok, extra = "") =>
  new Response(
    `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>FreePresence</title>
<style>
:root{--bg:#141416;--panel:#1b1b1e;--panel2:#222226;--line:#2d2d32;--line2:#3a3a40;--txt:#ececef;--mut:#8c8c95;--ok:#6fcf97;--bad:#eb7a7a;--accent:#e08a5f}
*{box-sizing:border-box;margin:0;padding:0}
.lg{display:block;background:url(${LOGO}) center/cover no-repeat}
body{min-height:100vh;display:grid;place-items:center;background:var(--bg);color:var(--txt);font:15px/1.5 "Segoe UI",system-ui,-apple-system,sans-serif;padding:24px}
.wrap{width:100%;max-width:440px;text-align:center;animation:pop .5s}
.brand{display:flex;align-items:center;justify-content:center;gap:10px;font-weight:700;font-size:16px;margin-bottom:26px}
.brand .lg{width:32px;height:32px;border-radius:22.5%}
.card{background:var(--panel);border:1px solid var(--line);border-radius:20px;padding:34px 28px 30px;box-shadow:0 18px 50px rgba(0,0,0,.45)}
.big{position:relative;width:104px;height:104px;margin:0 auto;border-radius:28px;background:linear-gradient(#2c2c31,#1c1c20);display:grid;place-items:center;box-shadow:0 14px 40px rgba(0,0,0,.5)}
.big .lg{width:72px;height:72px;border-radius:22.5%;animation:bob 2.8s ease-in-out infinite}
.st{position:absolute;right:-8px;bottom:-8px;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;border:3px solid var(--panel);background:${ok ? "var(--ok)" : "var(--bad)"};color:#141416;animation:pop .5s .2s backwards}
.st svg{width:18px;height:18px}
h1{font-size:24px;letter-spacing:-.3px;margin-top:24px;color:${ok ? "var(--ok)" : "var(--bad)"}}
p{color:var(--mut);margin-top:8px;font-size:15px}
.hint{display:inline-block;margin-top:22px;padding:9px 16px;border:1px solid var(--line2);border-radius:12px;color:var(--mut);font-size:13px;background:var(--panel2)}
.code{display:block;width:100%;margin-top:18px;padding:12px;border-radius:12px;border:1px solid var(--line2);background:var(--panel2);color:var(--txt);font:700 26px/1 "Segoe UI",system-ui,sans-serif;letter-spacing:8px;text-align:center}
.go{margin-top:14px;padding:11px 22px;border:0;border-radius:12px;background:var(--accent);color:#141416;font:600 15px "Segoe UI",system-ui,sans-serif;cursor:pointer}
.foot{margin-top:18px;color:var(--mut);font-size:12px}
@keyframes pop{from{opacity:0;transform:translateY(8px) scale(.98)}to{opacity:1;transform:none}}
@keyframes bob{50%{transform:translateY(-4px)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<body><div class="wrap">
<div class="brand"><span class="lg"></span>FreePresence</div>
<div class="card"><div class="big"><span class="lg"></span><span class="st">${
      ok
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
        : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'
    }</span></div>
<h1>${title}</h1><p>${text}</p>${extra}
${extra ? "" : `<div class="hint">${ok ? "Ya puedes cerrar esta pestaña" : "Cierra esta pestaña y vuelve a la app"}</div>`}</div>
<div class="foot">Top Minutos · FreePresence</div>
</div>`,
    { status: ok || extra ? 200 : 400, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } }
  );

const cleanName = (s) => String(s || "").replace(/[\u0000-\u001f\u007f<>]/g, "").trim().slice(0, 32);

async function body(request) {
  try { return await request.json(); } catch { return null; }
}

/** Un día cuenta para la racha con al menos 15 minutos (igual que la app). */
const STREAK_MIN = 15;

/** Minutos sumados por /hours: si la instalación está en el ranking, también cuentan ahí. La racha la calcula el servidor. */
export async function rankAdd(env, sender, day, add, dayOf) {
  const w = await who(env, sender);
  if (w.off) return;   // PC desconectada desde otra: ya no suma
  const uid = w.owner;
  if (w.pc) add = await w.credit(add);
  const u = await env.DB.prepare("SELECT streak, streak_day AS sd, shield_day AS sh FROM rank_users WHERE uid = ? AND active = 1").bind(uid).first();
  if (!u) return;
  if (add > 0) {
    await env.DB.batch([
      env.DB.prepare("INSERT INTO rank_days (day, uid, n) VALUES (?, ?, ?) ON CONFLICT(day, uid) DO UPDATE SET n = n + excluded.n").bind(day, uid, add),
      env.DB.prepare("INSERT INTO rank_total (uid, n) VALUES (?, ?) ON CONFLICT(uid) DO UPDATE SET n = n + excluded.n").bind(uid, add),
    ]);
  }
  if (u.sd === day) return;   // la racha de hoy ya está contada
  const today = (await env.DB.prepare("SELECT n FROM rank_days WHERE day = ? AND uid = ?").bind(day, uid).first())?.n || 0;
  if (today < STREAK_MIN) return;
  let streak, { ok, sh } = bridge(u.sd, u.sh, day);
  if (ok) streak = (u.streak || 0) + 1;
  else {
    // sin racha guardada de ayer: se cuentan los días seguidos que el servidor ya tiene (hasta 35)
    const rows = await env.DB.prepare("SELECT day FROM rank_days WHERE uid = ? AND n >= ? AND day >= ? ORDER BY day DESC").bind(uid, STREAK_MIN, dayOf(-35)).all();
    const have = new Set((rows.results || []).map((r) => r.day));
    const r = recount(have, day);
    streak = Math.max(1, r.n);
    sh = r.sh || u.sh;
  }
  await env.DB.prepare("UPDATE rank_users SET streak = ?, streak_day = ?, shield_day = ? WHERE uid = ?").bind(Math.min(3650, streak), day, sh || null, uid).run();
  // las insignias no deben frenar el conteo de minutos
  try { await countDay(env, uid, Math.min(3650, streak)); await settle(env, uid); } catch {}
}

/** Racha que se muestra: si falló más días de los que salva el escudo, ya se perdió. */
const streakShown = (r, dayOf) => streakNow(r, dayOf(0));

/** Racha de cada perfil de ejemplo, día a día desde el 28-12-2026 (máx. 5). Ciclos de distinto largo para que no vayan a la par. */
const EXAMPLE_STREAKS = { "ex-alphagator": [1, 2, 3, 4, 5, 0], "ex-avitus": [0, 0, 1, 2, 3, 4, 5] };

const REAL_PEOPLE_TO_RETIRE = 10;

/** Perfiles de ejemplo (uid «ex-…», no son instalaciones): suman 40–120 min al día.
 *  Una vez por día. */
export async function rankExamples(env, day) {
  // con suficiente gente real los ejemplos se retiran del ranking (active = 0: sus datos quedan, se puede deshacer)
  const real = (await env.DB.prepare("SELECT COUNT(*) AS c FROM rank_users WHERE active = 1 AND uid NOT LIKE 'ex-%'").first())?.c || 0;
  if (real >= REAL_PEOPLE_TO_RETIRE) {
    await env.DB.prepare("UPDATE rank_users SET active = 0 WHERE uid LIKE 'ex-%'").run();
    return;
  }
  const list = (await env.DB.prepare("SELECT uid FROM rank_users WHERE uid LIKE 'ex-%' AND active = 1").all()).results || [];
  for (const u of list) {
    if (await env.DB.prepare("SELECT 1 AS x FROM rank_days WHERE day = ? AND uid = ?").bind(day, u.uid).first()) continue;
    const n = 40 + Math.floor(Math.random() * 81);
    const cycle = EXAMPLE_STREAKS[u.uid] || [0];
    const streak = cycle[Math.max(0, Math.round((Date.parse(day) - Date.parse("2026-12-28")) / 86400e3)) % cycle.length];
    await env.DB.batch([
      env.DB.prepare("INSERT INTO rank_days (day, uid, n) VALUES (?, ?, ?)").bind(day, u.uid, n),
      env.DB.prepare("INSERT INTO rank_total (uid, n) VALUES (?, ?) ON CONFLICT(uid) DO UPDATE SET n = n + excluded.n").bind(u.uid, n),
      env.DB.prepare("UPDATE rank_users SET streak = ?, streak_day = ? WHERE uid = ?").bind(streak, day, u.uid),
    ]);
  }
}

export async function rankCleanup(env, limitDay) {
  await env.DB.batch([
    env.DB.prepare("DELETE FROM rank_days WHERE day < ?").bind(limitDay),
    env.DB.prepare("DELETE FROM auth_pending WHERE created < ?").bind(Math.floor(Date.now() / 1000) - PENDING_SECONDS),
  ]);
}

function ready(env) {
  return env.DISCORD_CLIENT_ID && env.DISCORD_CLIENT_SECRET;
}

async function authStart(url, env) {
  if (!ready(env)) return page("Todavía no está listo", "El inicio de sesión con Discord aún no está activado.", false);
  const uid = String(url.searchParams.get("uid") || "").toLowerCase(), n = String(url.searchParams.get("n") || "");
  if (!UUID_RE.test(uid) || !NONCE_RE.test(n)) return page("Enlace no válido", "Abre el inicio de sesión desde FreePresence.", false);
  const inst = await env.DB.prepare("SELECT 1 AS x FROM installs WHERE uid = ?").bind(uid).first();
  if (!inst) return page("Enlace no válido", "Deja FreePresence abierta unos minutos y vuelve a intentarlo.", false);
  await env.DB.prepare("INSERT OR REPLACE INTO auth_pending (nonce, uid, created, did, tries) VALUES (?, ?, ?, NULL, 0)").bind(n, uid, Math.floor(Date.now() / 1000)).run();
  const redirect = `${url.origin}/auth/callback`;
  const to = `https://discord.com/oauth2/authorize?client_id=${encodeURIComponent(env.DISCORD_CLIENT_ID)}&response_type=code&scope=identify&state=${n}&redirect_uri=${encodeURIComponent(redirect)}`;
  return Response.redirect(to, 302);
}

async function authCallback(url, env) {
  const state = String(url.searchParams.get("state") || ""), code = String(url.searchParams.get("code") || "");
  if (!NONCE_RE.test(state)) return page("Enlace no válido", "Vuelve a intentarlo desde FreePresence.", false);
  const row = await env.DB.prepare("SELECT uid, created, done FROM auth_pending WHERE nonce = ?").bind(state).first();
  if (!row || row.done || row.created < Math.floor(Date.now() / 1000) - PENDING_SECONDS) return page("Se venció", "Vuelve a pulsar «Iniciar sesión con Discord» en FreePresence.", false);
  const fail = async (msg) => {
    await env.DB.prepare("UPDATE auth_pending SET done = 1, err = ? WHERE nonce = ?").bind(msg, state).run();
    return page("No se pudo iniciar sesión", "Vuelve a FreePresence e inténtalo otra vez.", false);
  };
  if (!code || !ready(env)) return await fail("denied");
  const tok = await fetch("https://discord.com/api/oauth2/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: env.DISCORD_CLIENT_ID, client_secret: env.DISCORD_CLIENT_SECRET, grant_type: "authorization_code",
      code, redirect_uri: `${url.origin}/auth/callback`,
    }),
  });
  if (!tok.ok) { let d = ""; try { d = String((await tok.json()).error || ""); } catch {} return await fail("token:" + tok.status + ":" + d.slice(0, 40)); }
  const t = await tok.json();
  const me = await fetch("https://discord.com/api/users/@me", { headers: { authorization: `Bearer ${t.access_token}` } });
  if (!me.ok) return await fail("user:" + me.status);
  const u = await me.json();
  const did = String(u.id || "");
  if (!/^\d{5,25}$/.test(did)) return await fail("user");
  const name = cleanName(u.global_name || u.username) || "Usuario";
  const avatar = u.avatar && /^[a-z0-9_]+$/i.test(u.avatar) ? `https://cdn.discordapp.com/avatars/${did}/${u.avatar}.png?size=64` : "";
  // No se vincula todavía: hace falta el código que solo muestra la app de quien inició el proceso
  await env.DB.prepare("UPDATE auth_pending SET did = ?, name = ?, avatar = ?, tries = 0 WHERE nonce = ?").bind(did, name, avatar, state).run();
  return page(
    "Escribe el código de la app",
    "FreePresence te muestra un código de 6 cifras. Escríbelo aquí para vincular tu cuenta. Si no ves ningún código en tu app, cierra esta página: alguien más pudo enviarte el enlace.",
    true,
    `<form method="post" action="/auth/confirm"><input type="hidden" name="n" value="${state}"><input class="code" name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="off" autofocus required><button class="go" type="submit">Vincular</button></form>`
  );
}

/** Código de 6 cifras que la app calcula igual a partir del nonce (últimas 8 cifras hex). */
const loginCode = (n) => String(parseInt(n.slice(-8), 16) % 1000000).padStart(6, "0");

async function authConfirm(request, env) {
  let n = "", code = "";
  try { const f = await request.formData(); n = String(f.get("n") || ""); code = String(f.get("code") || "").trim(); } catch {}
  if (!NONCE_RE.test(n)) return page("Enlace no válido", "Vuelve a intentarlo desde FreePresence.", false);
  const row = await env.DB.prepare("SELECT uid, did, name, avatar, created, done, tries FROM auth_pending WHERE nonce = ?").bind(n).first();
  if (!row || row.done || !row.did || row.created < Math.floor(Date.now() / 1000) - PENDING_SECONDS) return page("Se venció", "Vuelve a pulsar «Iniciar sesión con Discord» en FreePresence.", false);
  if (code !== loginCode(n)) {
    const tries = (row.tries || 0) + 1;
    if (tries >= 3) {
      await env.DB.prepare("UPDATE auth_pending SET done = 1, err = 'code', did = NULL WHERE nonce = ?").bind(n).run();
      return page("Código incorrecto", "Demasiados intentos. Vuelve a FreePresence e inténtalo otra vez.", false);
    }
    await env.DB.prepare("UPDATE auth_pending SET tries = ? WHERE nonce = ?").bind(tries, n).run();
    return page(
      "Código incorrecto", "Revisa el código que muestra tu app e inténtalo otra vez.", true,
      `<form method="post" action="/auth/confirm"><input type="hidden" name="n" value="${n}"><input class="code" name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="off" autofocus required><button class="go" type="submit">Vincular</button></form>`
    );
  }
  const owner = await linkPc(env, row);
  await env.DB.prepare("UPDATE auth_pending SET done = 1, did = NULL WHERE nonce = ?").bind(n).run();
  await seedRank(env, owner);
  return page("Listo, ya puedes volver a FreePresence", "Tu cuenta quedó vinculada al Top Minutos. Puedes cerrar esta pestaña.", true);
}

async function authStatus(url, env) {
  const n = String(url.searchParams.get("n") || "");
  if (!NONCE_RE.test(n)) return json({ error: "bad" }, 400);
  const r = await env.DB.prepare("SELECT done, name, avatar, err FROM auth_pending WHERE nonce = ?").bind(n).first();
  if (!r) return json({ done: false, gone: true });
  if (r.done && !r.err) await env.DB.prepare("DELETE FROM auth_pending WHERE nonce = ?").bind(n).run();
  return json({ done: !!r.done, name: r.name || "", avatar: await avatarUrl(env, url.origin, r.avatar), err: r.err || "" });
}

async function installOk(env, id) {
  if (!UUID_RE.test(id)) return false;
  return !!(await env.DB.prepare("SELECT 1 AS x FROM installs WHERE uid = ?").bind(id).first());
}

/** Al unirse se cuentan los minutos que ya tenía esta instalación (últimos 7 días por día + total de por vida). Idempotente.
 *  Solo escribe si la instalación está en el ranking (así puede ir en el mismo lote que las lecturas). */
function seedStatements(env, uid) {
  const member = "EXISTS (SELECT 1 FROM rank_users WHERE uid = ? AND active = 1)";
  return [
    env.DB.prepare(`INSERT INTO rank_days (day, uid, n) SELECT day, uid, n FROM ids WHERE uid = ? AND ${member} ON CONFLICT(day, uid) DO UPDATE SET n = MAX(rank_days.n, excluded.n)`).bind(uid, uid),
    env.DB.prepare(`INSERT INTO rank_total (uid, n) SELECT uid, n FROM lifetime WHERE uid = ? AND ${member} ON CONFLICT(uid) DO UPDATE SET n = MAX(rank_total.n, excluded.n)`).bind(uid, uid),
  ];
}

async function seedRank(env, uid) {
  await env.DB.batch(seedStatements(env, uid));
}

async function rankJoin(request, env) {
  const b = await body(request), sent = String(b?.id || "").toLowerCase();
  if (!(await installOk(env, sent))) return json({ error: "bad id" }, 400);
  const w = await who(env, sent), id = w.owner;
  if (b?.auto === true) {
    if (w.off) return json({ ok: true, joined: false });
    // quien borró sus datos no vuelve a entrar solo (solo entra a propósito)
    if (await env.DB.prepare("SELECT 1 AS x FROM rank_optout WHERE uid IN (?, ?)").bind(sent, id).first()) return json({ ok: true, joined: false, optout: true });
    // entrada automática: si ya hay fila (con nombre, anónimo o fuera del ranking) se respeta tal cual
    await env.DB.prepare(
      "INSERT OR IGNORE INTO rank_users (uid, did, name, avatar, anon, active, joined) VALUES (?, NULL, NULL, NULL, 1, 1, date('now'))"
    ).bind(id).run();
    const u = await env.DB.prepare("SELECT anon, active FROM rank_users WHERE uid = ?").bind(id).first();
    if (!u?.active) return json({ ok: true, joined: false });
    await seedRank(env, id);
    return json({ ok: true, joined: true, anon: !!u.anon });
  }
  await env.DB.prepare("DELETE FROM rank_optout WHERE uid IN (?, ?)").bind(sent, id).run();   // entrar a propósito
  await env.DB.prepare(
    "INSERT INTO rank_users (uid, did, name, avatar, anon, active, joined) VALUES (?, NULL, NULL, NULL, 1, 1, date('now')) ON CONFLICT(uid) DO UPDATE SET anon = 1, active = 1"
  ).bind(id).run();
  await seedRank(env, id);
  return json({ ok: true, anon: true });
}

async function rankMe(request, env) {
  const b = await body(request), id = String(b?.id || "").toLowerCase(), action = String(b?.action || "");
  if (!UUID_RE.test(id)) return json({ error: "bad id" }, 400);
  const w = await who(env, id), owner = w.owner;
  if (action === "delete") {
    await deleteAccount(env, id, w);   // si la cuenta tiene varias PCs, se borra todo
    return json({ ok: true });
  }
  if (w.off) return json({ ok: true });
  if (action === "back") {
    await env.DB.prepare("UPDATE rank_users SET active = 1 WHERE uid = ?").bind(owner).run();
    await seedRank(env, owner);
    return json({ ok: true });
  }
  if (action === "leave" || action === "pause") {
    // salir (o apagar el contador) = dejar de aparecer; los minutos y la racha se conservan por si vuelves
    await env.DB.prepare("UPDATE rank_users SET active = 0 WHERE uid = ?").bind(owner).run();
    return json({ ok: true });
  }
  if (action === "anon") await env.DB.prepare("UPDATE rank_users SET anon = 1 WHERE uid = ?").bind(owner).run();
  else if (action === "named") await env.DB.prepare("UPDATE rank_users SET anon = 0 WHERE uid = ? AND did IS NOT NULL").bind(owner).run();
  else return json({ error: "bad action" }, 400);
  return json({ ok: true });
}

/** Periodos del ranking (hora de Perú). Semana: de lunes a domingo. Mes: hasta el 01-02-2027 cuenta todo desde el inicio
 *  (igual que Total) y desde ahí se reinicia el lunes siguiente al último domingo de cada mes, junto con la semana. prevFrom/prevTo = periodo anterior (vacío si no hay). */
const MONTH_FIRST_RESET = "2027-02-01";
const shift = (day, n) => new Date(Date.parse(day) + n * 86400e3).toISOString().slice(0, 10);
const resetOf = (y, m) => { const last = new Date(Date.UTC(y, m + 1, 0)); return shift(last.toISOString().slice(0, 10), 1 - last.getUTCDay()); };   // lunes tras el último domingo del mes m
export function periodOf(range, today) {
  if (range === "week") {
    const from = shift(today, -((new Date(today).getUTCDay() + 6) % 7));
    return { from, prevFrom: shift(from, -7), prevTo: shift(from, -1) };
  }
  const none = { prevFrom: "1", prevTo: "0" };
  if (today < MONTH_FIRST_RESET) return { from: null, ...none };   // null = desde el inicio
  const d = new Date(today), y = d.getUTCFullYear();
  let m = d.getUTCMonth();
  while (today < resetOf(y, m)) m -= 1;
  const from = resetOf(y, m), before = resetOf(y, m - 1);
  return before < MONTH_FIRST_RESET ? { from, ...none } : { from, prevFrom: before, prevTo: shift(from, -1) };
}

/** El ranking agrupa sus consultas en lotes: cada viaje a la base cuesta, y con una por una la app se rendía esperando. */
async function rankGet(url, env, dayOf) {
  const range = ["week", "month", "total"].includes(url.searchParams.get("range")) ? url.searchParams.get("range") : "week";
  const sent = String(url.searchParams.get("id") || "").toLowerCase();
  const w = UUID_RE.test(sent) ? await who(env, sent) : null;
  const id = w && !w.off ? w.owner : "";
  const { from, prevFrom: pFrom, prevTo: pTo } = periodOf(range === "total" ? "month" : range, dayOf(0));
  const valid = UUID_RE.test(id), total = range === "total" || from === null;   // el mes «desde el inicio» se lee como el total
  const q = (sql, ...args) => env.DB.prepare(sql).bind(...args);
  const rows = (r) => r?.results || [];
  const one = (r) => rows(r)[0];
  const sel = "(SELECT slug FROM profiles WHERE owner = u.uid AND pub = 1) AS slug, u.uid AS uid, u.name AS name, u.avatar AS avatar, u.anon AS anon, u.streak AS streak, u.streak_day AS sd, u.shield_day AS sh";

  const first = [
    q("SELECT COUNT(*) AS c FROM rank_users WHERE active = 1"),
    total
      ? q(`SELECT ${sel}, t.n AS m FROM rank_users u JOIN rank_total t ON t.uid = u.uid WHERE u.active = 1 AND t.n > 0 ORDER BY t.n DESC, u.uid LIMIT ?`, TOP)
      : q(`SELECT ${sel}, SUM(d.n) AS m FROM rank_users u JOIN rank_days d ON d.uid = u.uid WHERE u.active = 1 AND d.day >= ? GROUP BY u.uid ORDER BY m DESC, u.uid LIMIT ?`, from, TOP),
    total
      ? q("SELECT COALESCE(SUM(t.n), 0) AS s FROM rank_total t JOIN rank_users u ON u.uid = t.uid WHERE u.active = 1")
      : q("SELECT COALESCE(SUM(d.n), 0) AS s FROM rank_days d JOIN rank_users u ON u.uid = d.uid WHERE u.active = 1 AND d.day >= ?", from),
  ];
  if (valid) {
    first.push(
      q("SELECT name, avatar, anon, streak, streak_day AS sd, shield_day AS sh FROM rank_users WHERE uid = ? AND active = 1", id),
      total ? q("SELECT n AS m FROM rank_total WHERE uid = ?", id) : q("SELECT COALESCE(SUM(n), 0) AS m FROM rank_days WHERE uid = ? AND day >= ?", id, from),
    );
  }
  // por si te uniste antes de que el ranking recogiera tus minutos guardados (va en el mismo lote, delante de las lecturas)
  const seed = valid ? seedStatements(env, id) : [];
  const res = (await env.DB.batch([...seed, ...first])).slice(seed.length);

  const people = one(res[0])?.c || 0;
  const sumAll = one(res[2])?.s || 0;
  const top = rows(res[1]).map((r, i) => ({
    rank: i + 1, name: r.anon ? null : r.name, avatar: r.anon ? null : r.avatar, minutes: r.m, streak: streakShown(r, dayOf), slug: r.anon ? null : r.slug || null, me: !!id && r.uid === id,
  }));
  let me = null;
  const u = valid ? one(res[3]) : null;
  if (u) {
    const mine = one(res[4])?.m || 0;
    // puesto, semana/mes anterior (para la flecha de subir/bajar) y minutos que faltan para pasar al de arriba
    let rank = null, prevRank = null, gap = null;
    if (mine > 0) {
      let second;
      if (total) {
        second = [
          q("SELECT COUNT(*) AS c FROM rank_total t JOIN rank_users u ON u.uid = t.uid WHERE u.active = 1 AND t.n > ?", mine),
          q("SELECT MIN(n) AS m FROM rank_total t JOIN rank_users u ON u.uid = t.uid WHERE u.active = 1 AND t.n > ?", mine),
        ];
      } else {
        second = [
          q("SELECT COUNT(*) AS c FROM (SELECT d.uid, SUM(d.n) AS m FROM rank_days d JOIN rank_users u ON u.uid = d.uid WHERE u.active = 1 AND d.day >= ? GROUP BY d.uid HAVING m > ?)", from, mine),
          q("SELECT MIN(m) AS m FROM (SELECT SUM(d.n) AS m FROM rank_days d JOIN rank_users u ON u.uid = d.uid WHERE u.active = 1 AND d.day >= ? GROUP BY d.uid HAVING m > ?)", from, mine),
          q("SELECT COALESCE(SUM(n), 0) AS m FROM rank_days WHERE uid = ? AND day BETWEEN ? AND ?", id, pFrom, pTo),
          q("SELECT COUNT(*) AS c FROM (SELECT d.uid, SUM(d.n) AS m FROM rank_days d JOIN rank_users u ON u.uid = d.uid WHERE u.active = 1 AND d.day BETWEEN ? AND ? GROUP BY d.uid HAVING m > (SELECT COALESCE(SUM(n), 0) FROM rank_days WHERE uid = ? AND day BETWEEN ? AND ?))", pFrom, pTo, id, pFrom, pTo),
        ];
      }
      const r2 = await env.DB.batch(second);
      rank = (one(r2[0])?.c || 0) + 1;
      const up = one(r2[1])?.m;
      gap = up ? up - mine : null;
      if (!total && (one(r2[2])?.m || 0) > 0) prevRank = (one(r2[3])?.c || 0) + 1;
    }
    me = {
      prevRank, gap,
      rank, name: u.name, avatar: u.avatar, anon: !!u.anon, streak: streakShown(u, dayOf), minutes: mine,
      pct: sumAll > 0 ? Math.round((mine / sumAll) * 1000) / 10 : 0,
    };
  }
  // hacia la app nunca sale la dirección de Discord (lleva el ID)
  for (const x of [...top, me]) if (x && x.avatar) x.avatar = await avatarUrl(env, url.origin, x.avatar);
  return json({ range, people, top, me });
}

/** Devuelve una Response si la ruta es del ranking; null si no. */
export async function rankRoute(request, env, url, dayOf) {
  const p = url.pathname, m = request.method;
  if (p.startsWith("/avatar/") && m === "GET") return await avatarRoute(env, p.slice(8));
  if (p === "/auth/start" && m === "GET") return await authStart(url, env);
  if (p === "/auth/callback" && m === "GET") return await authCallback(url, env);
  if (p === "/auth/confirm" && m === "POST") return await authConfirm(request, env);
  if (p === "/auth/status" && m === "GET") return await authStatus(url, env);
  if (p === "/rank/join" && m === "POST") return await rankJoin(request, env);
  if (p === "/rank/me" && m === "POST") return await rankMe(request, env);
  if (p === "/rank" && m === "GET") return await rankGet(url, env, dayOf);
  if (p.startsWith("/account") || p.startsWith("/profile") || p === "/badges") return await accountRoute(request, env, url);
  return null;
}
