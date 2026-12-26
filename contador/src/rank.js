/**
 * Top Global (opcional). Solo aparece quien se une, con Discord (nombre y foto) o como anónimo.
 *
 *   GET  /auth/start?uid=<id anonimo>&n=<nonce>   -> redirige a Discord (scope identify)
 *   GET  /auth/callback?code=&state=              -> guarda nombre y foto; página «ya puedes volver»
 *   GET  /auth/status?n=<nonce>                   -> {done, name, avatar, err}
 *   POST /rank/join  {id}                         -> entra como anónimo
 *   POST /rank/me    {id, action: anon|named|leave|delete}   (leave = ocultarse y conservar datos; delete = borrar todo)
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

const page = (title, text, ok) =>
  new Response(
    `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>FreePresence</title>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#141416;color:#eee;font-family:system-ui,sans-serif;text-align:center">
<div style="max-width:360px;padding:24px"><h1 style="font-size:20px;margin:0 0 8px;color:${ok ? "#3ddc84" : "#eb7a7a"}">${title}</h1><p style="color:#9a9aa3;margin:0">${text}</p></div>`,
    { status: ok ? 200 : 400, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } }
  );

const cleanName = (s) => String(s || "").replace(/[\u0000-\u001f\u007f<>]/g, "").trim().slice(0, 32);

async function body(request) {
  try { return await request.json(); } catch { return null; }
}

/** Minutos sumados por /hours: si la instalación está en el ranking, también cuentan ahí. */
export async function rankAdd(env, uid, day, add, streak) {
  const u = await env.DB.prepare("SELECT 1 AS x FROM rank_users WHERE uid = ? AND active = 1").bind(uid).first();
  if (!u) return;
  const st = [];
  if (add > 0) {
    st.push(env.DB.prepare("INSERT INTO rank_days (day, uid, n) VALUES (?, ?, ?) ON CONFLICT(day, uid) DO UPDATE SET n = n + excluded.n").bind(day, uid, add));
    st.push(env.DB.prepare("INSERT INTO rank_total (uid, n) VALUES (?, ?) ON CONFLICT(uid) DO UPDATE SET n = n + excluded.n").bind(uid, add));
  }
  if (Number.isFinite(streak)) st.push(env.DB.prepare("UPDATE rank_users SET streak = ? WHERE uid = ?").bind(Math.max(0, Math.min(3650, Math.floor(streak))), uid));
  if (st.length) await env.DB.batch(st);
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
  await env.DB.prepare("INSERT OR REPLACE INTO auth_pending (nonce, uid, created) VALUES (?, ?, ?)").bind(n, uid, Math.floor(Date.now() / 1000)).run();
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
  await env.DB.batch([
    // si la misma cuenta ya estaba en otra instalación (reinstalaste), se queda la nueva
    env.DB.prepare("DELETE FROM rank_users WHERE did = ? AND uid <> ?").bind(did, row.uid),
    env.DB.prepare(
      "INSERT INTO rank_users (uid, did, name, avatar, anon, active, joined) VALUES (?, ?, ?, ?, 0, 1, date('now')) " +
      "ON CONFLICT(uid) DO UPDATE SET did = excluded.did, name = excluded.name, avatar = excluded.avatar, anon = 0, active = 1"
    ).bind(row.uid, did, name, avatar),
    env.DB.prepare("UPDATE auth_pending SET done = 1, name = ?, avatar = ? WHERE nonce = ?").bind(name, avatar, state),
  ]);
  await seedRank(env, row.uid);
  return page("Listo, ya puedes volver a FreePresence", "Tu cuenta quedó vinculada al Top Global. Puedes cerrar esta pestaña.", true);
}

async function authStatus(url, env) {
  const n = String(url.searchParams.get("n") || "");
  if (!NONCE_RE.test(n)) return json({ error: "bad" }, 400);
  const r = await env.DB.prepare("SELECT done, name, avatar, err FROM auth_pending WHERE nonce = ?").bind(n).first();
  if (!r) return json({ done: false, gone: true });
  if (r.done && !r.err) await env.DB.prepare("DELETE FROM auth_pending WHERE nonce = ?").bind(n).run();
  return json({ done: !!r.done, name: r.name || "", avatar: r.avatar || "", err: r.err || "" });
}

async function installOk(env, id) {
  if (!UUID_RE.test(id)) return false;
  return !!(await env.DB.prepare("SELECT 1 AS x FROM installs WHERE uid = ?").bind(id).first());
}

/** Al unirse se cuentan los minutos que ya tenía esta instalación (últimos 7 días por día + total de por vida). Idempotente. */
async function seedRank(env, uid) {
  await env.DB.batch([
    env.DB.prepare("INSERT INTO rank_days (day, uid, n) SELECT day, uid, n FROM ids WHERE uid = ? AND true ON CONFLICT(day, uid) DO UPDATE SET n = MAX(rank_days.n, excluded.n)").bind(uid),
    env.DB.prepare("INSERT INTO rank_total (uid, n) SELECT uid, n FROM lifetime WHERE uid = ? AND true ON CONFLICT(uid) DO UPDATE SET n = MAX(rank_total.n, excluded.n)").bind(uid),
  ]);
}

async function rankJoin(request, env) {
  const b = await body(request), id = String(b?.id || "").toLowerCase();
  if (!(await installOk(env, id))) return json({ error: "bad id" }, 400);
  await env.DB.prepare(
    "INSERT INTO rank_users (uid, did, name, avatar, anon, active, joined) VALUES (?, NULL, NULL, NULL, 1, 1, date('now')) ON CONFLICT(uid) DO UPDATE SET anon = 1, active = 1"
  ).bind(id).run();
  await seedRank(env, id);
  return json({ ok: true, anon: true });
}

async function rankMe(request, env) {
  const b = await body(request), id = String(b?.id || "").toLowerCase(), action = String(b?.action || "");
  if (!UUID_RE.test(id)) return json({ error: "bad id" }, 400);
  if (action === "leave") {
    // salir = dejar de aparecer; los minutos y la racha se conservan por si vuelves
    await env.DB.prepare("UPDATE rank_users SET active = 0 WHERE uid = ?").bind(id).run();
    return json({ ok: true });
  }
  if (action === "delete") {
    await env.DB.batch([
      env.DB.prepare("DELETE FROM rank_users WHERE uid = ?").bind(id),
      env.DB.prepare("DELETE FROM rank_days WHERE uid = ?").bind(id),
      env.DB.prepare("DELETE FROM rank_total WHERE uid = ?").bind(id),
    ]);
    return json({ ok: true });
  }
  if (action === "anon") await env.DB.prepare("UPDATE rank_users SET anon = 1 WHERE uid = ?").bind(id).run();
  else if (action === "named") await env.DB.prepare("UPDATE rank_users SET anon = 0 WHERE uid = ? AND did IS NOT NULL").bind(id).run();
  else return json({ error: "bad action" }, 400);
  return json({ ok: true });
}

async function rankGet(url, env, dayOf) {
  const range = ["week", "month", "total"].includes(url.searchParams.get("range")) ? url.searchParams.get("range") : "week";
  const id = String(url.searchParams.get("id") || "").toLowerCase();
  const from = range === "week" ? dayOf(-6) : dayOf(-29);
  if (UUID_RE.test(id) && (await env.DB.prepare("SELECT 1 AS x FROM rank_users WHERE uid = ? AND active = 1").bind(id).first())) {
    await seedRank(env, id);   // por si te uniste antes de que el ranking recogiera tus minutos guardados
  }
  const people = (await env.DB.prepare("SELECT COUNT(*) AS c FROM rank_users WHERE active = 1").first())?.c || 0;
  const sel = "u.uid AS uid, u.name AS name, u.avatar AS avatar, u.anon AS anon, u.streak AS streak";
  const topRows = range === "total"
    ? await env.DB.prepare(`SELECT ${sel}, t.n AS m FROM rank_users u JOIN rank_total t ON t.uid = u.uid WHERE u.active = 1 AND t.n > 0 ORDER BY t.n DESC, u.uid LIMIT ?`).bind(TOP).all()
    : await env.DB.prepare(`SELECT ${sel}, SUM(d.n) AS m FROM rank_users u JOIN rank_days d ON d.uid = u.uid WHERE u.active = 1 AND d.day >= ? GROUP BY u.uid ORDER BY m DESC, u.uid LIMIT ?`).bind(from, TOP).all();
  const sumAll = range === "total"
    ? (await env.DB.prepare("SELECT COALESCE(SUM(t.n), 0) AS s FROM rank_total t JOIN rank_users u ON u.uid = t.uid WHERE u.active = 1").first())?.s || 0
    : (await env.DB.prepare("SELECT COALESCE(SUM(d.n), 0) AS s FROM rank_days d JOIN rank_users u ON u.uid = d.uid WHERE u.active = 1 AND d.day >= ?").bind(from).first())?.s || 0;
  const list = topRows.results || [];
  const top = list.map((r, i) => ({
    rank: i + 1, name: r.anon ? null : r.name, avatar: r.anon ? null : r.avatar, minutes: r.m, streak: r.streak, me: !!id && r.uid === id,
  }));
  let me = null;
  if (UUID_RE.test(id)) {
    const u = await env.DB.prepare("SELECT name, avatar, anon, streak FROM rank_users WHERE uid = ? AND active = 1").bind(id).first();
    if (u) {
      const mine = range === "total"
        ? (await env.DB.prepare("SELECT n AS m FROM rank_total WHERE uid = ?").bind(id).first())?.m || 0
        : (await env.DB.prepare("SELECT COALESCE(SUM(n), 0) AS m FROM rank_days WHERE uid = ? AND day >= ?").bind(id, from).first())?.m || 0;
      const better = range === "total"
        ? (await env.DB.prepare("SELECT COUNT(*) AS c FROM rank_total t JOIN rank_users u ON u.uid = t.uid WHERE u.active = 1 AND t.n > ?").bind(mine).first())?.c || 0
        : (await env.DB.prepare("SELECT COUNT(*) AS c FROM (SELECT d.uid, SUM(d.n) AS m FROM rank_days d JOIN rank_users u ON u.uid = d.uid WHERE u.active = 1 AND d.day >= ? GROUP BY d.uid HAVING m > ?)").bind(from, mine).first())?.c || 0;
      // semana/mes anterior (para la flecha de subir/bajar) y minutos que faltan para pasar al de arriba
      let prevRank = null, gap = null;
      if (mine > 0) {
        if (range === "total") {
          const up = (await env.DB.prepare("SELECT MIN(n) AS m FROM rank_total t JOIN rank_users u ON u.uid = t.uid WHERE u.active = 1 AND t.n > ?").bind(mine).first())?.m;
          gap = up ? up - mine : null;
        } else {
          const len = range === "week" ? 7 : 30, pFrom = dayOf(-(len * 2 - 1)), pTo = dayOf(-len);
          const pm = (await env.DB.prepare("SELECT COALESCE(SUM(n), 0) AS m FROM rank_days WHERE uid = ? AND day BETWEEN ? AND ?").bind(id, pFrom, pTo).first())?.m || 0;
          if (pm > 0) {
            const pb = (await env.DB.prepare("SELECT COUNT(*) AS c FROM (SELECT d.uid, SUM(d.n) AS m FROM rank_days d JOIN rank_users u ON u.uid = d.uid WHERE u.active = 1 AND d.day BETWEEN ? AND ? GROUP BY d.uid HAVING m > ?)").bind(pFrom, pTo, pm).first())?.c || 0;
            prevRank = pb + 1;
          }
          const up = (await env.DB.prepare("SELECT MIN(m) AS m FROM (SELECT SUM(d.n) AS m FROM rank_days d JOIN rank_users u ON u.uid = d.uid WHERE u.active = 1 AND d.day >= ? GROUP BY d.uid HAVING m > ?)").bind(from, mine).first())?.m;
          gap = up ? up - mine : null;
        }
      }
      me = {
        prevRank, gap,
        rank: mine > 0 ? better + 1 : null, name: u.name, avatar: u.avatar, anon: !!u.anon, streak: u.streak, minutes: mine,
        pct: sumAll > 0 ? Math.round((mine / sumAll) * 1000) / 10 : 0,
      };
    }
  }
  return json({ range, people, top, me });
}

/** Devuelve una Response si la ruta es del ranking; null si no. */
export async function rankRoute(request, env, url, dayOf) {
  const p = url.pathname, m = request.method;
  if (p === "/auth/start" && m === "GET") return await authStart(url, env);
  if (p === "/auth/callback" && m === "GET") return await authCallback(url, env);
  if (p === "/auth/status" && m === "GET") return await authStatus(url, env);
  if (p === "/rank/join" && m === "POST") return await rankJoin(request, env);
  if (p === "/rank/me" && m === "POST") return await rankMe(request, env);
  if (p === "/rank" && m === "GET") return await rankGet(url, env, dayOf);
  return null;
}
