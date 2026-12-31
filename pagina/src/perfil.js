/**
 * Perfil público (/u/<enlace>) y Top 3 de la semana para la portada. Solo lectura de la misma base.
 * Nunca salen juegos, música ni ids. Los perfiles de ejemplo (uid «ex-…») no cuentan en el podio.
 */
import { periodOf } from "../../contador/src/rank.js";
import { look, flame, flameFor } from "./fondo.js";
import { cardSvg } from "./card.js";
import { toPng } from "./card-png.js";
import { BADGES, LEVELS, medal, gameMedal, gameLevel, needText, gameIcon, GAME_STEPS, fanMedal, fanName, artistIcon } from "../../contador/src/badges.js";
import { earned, readExtra } from "../../contador/src/awards.js";
import { bridge, streakNow } from "../../contador/src/streak.js";

const day = (offset = 0) => new Date(Date.now() - 5 * 3600e3 + offset * 86400e3).toISOString().slice(0, 10);   // hora de Perú
const shift = (d, n) => new Date(Date.parse(d) + n * 86400e3).toISOString().slice(0, 10);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const shown = (r) => streakNow(r, day());

/* La dirección de la foto en Discord lleva el ID de la cuenta: nunca se manda al navegador. Se sirve desde /u/<enlace>/foto. */
const CDN = /^https:\/\/cdn\.discordapp\.com\/avatars\/\d+\/[a-z0-9_]+\.png(\?size=\d+)?$/i;
const fotoUrl = (slug, size) => `/u/${encodeURIComponent(slug)}/foto?s=${size}`;

export async function profilePhoto(env, slug, size) {
  const none = () => new Response("", { status: 404, headers: { "cache-control": "no-store" } });
  const p = await env.DB.prepare(
    "SELECT u.avatar AS avatar FROM profiles p JOIN rank_users u ON u.uid = p.owner WHERE p.slug = ? AND p.pub = 1 AND p.photo = 1 AND u.active = 1 AND u.anon = 0"
  ).bind(slug).first();
  if (!p || !CDN.test(p.avatar || "")) return none();
  const r = await fetch(p.avatar.split("?")[0] + "?size=" + (size === "64" ? 64 : 256), { cf: { cacheTtl: 3600 } });
  if (!r.ok) return none();
  return new Response(r.body, { headers: { "content-type": "image/png", "cache-control": "public, max-age=600", "x-content-type-options": "nosniff" } });
}

/** Imagen de la tarjeta (og:image). Lo oculto en el perfil tampoco sale aquí. */
export async function profileCard(env, slug) {
  const p = await env.DB.prepare(PROFILE_SQL).bind(slug).first();
  if (!p) return new Response("", { status: 404, headers: { "cache-control": "no-store" } });
  const d = await profileData(env, p);
  let avatar = "";
  if (p.photo && !p.anon && CDN.test(p.avatar || "")) {
    const r = await fetch(p.avatar.split("?")[0] + "?size=256", { cf: { cacheTtl: 3600 } });
    if (r.ok) {
      const u8 = new Uint8Array(await r.arrayBuffer());
      let bin = "";
      for (let i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode(...u8.subarray(i, i + 0x8000));
      avatar = "data:image/png;base64," + btoa(bin);
    }
  }
  const show = (d.extra.show || []).filter((id) => d.got[id]);
  const ids = show.length ? show : Object.keys(d.got).sort((a, b) => d.got[b].lvl - d.got[a].lvl);
  const svg = cardSvg({
    name: d.name, avatar, rank: p.rank ? d.week.rank : null, streak: p.ps ? d.streak : null, minutes: p.rank ? d.all.minutes : null,
    flame: d.look.id, accent: d.look.accent, badges: p.badges ? ids.slice(0, 6).map((id) => ({ id, lvl: d.got[id].lvl })) : [],
  });
  return new Response(await toPng(svg), { headers: { "content-type": "image/png", "cache-control": "public, max-age=600" } });
}

export async function top3(env) {
  const from = periodOf("week", day()).from;
  const r = await env.DB.prepare(
    "SELECT u.name AS name, u.avatar AS avatar, u.anon AS anon, u.streak AS streak, u.streak_day AS sd, u.shield_day AS sh, SUM(d.n) AS m, p.slug AS slug, p.pub AS pub, p.home AS home, p.photo AS photo, p.streak AS ps, p.rank AS pr " +
    "FROM rank_users u JOIN rank_days d ON d.uid = u.uid LEFT JOIN profiles p ON p.owner = u.uid WHERE u.active = 1 AND u.uid NOT LIKE 'ex-%' AND d.day >= ? GROUP BY u.uid ORDER BY m DESC, u.uid LIMIT 3"
  ).bind(from).all();
  return (r.results || []).map((x) => {
    const open = x.pub && x.home && !x.anon;
    return {
      minutes: x.m, name: open ? x.name : null, avatar: open && x.photo && CDN.test(x.avatar || "") ? fotoUrl(x.slug, 64) : null,
      streak: open && x.ps ? shown(x) : 0, slug: open ? x.slug : null,
    };
  });
}

const TXT = {
  es: { rank: "Puesto {n} de la semana en Top Minutos", noRank: "Usa FreePresence", streak: "Racha de presencia", days: "días", day1: "día", week: "Semana", month: "Mes", total: "Total", badges: "Insignias",
    all: "Ver las {n}", best: "Mejor: {n} días", since: "Desde 2026",
    get: "Consigue FreePresence", gone: "Este perfil no está disponible", games: "Insignias de juegos", fans: "Insignias de artistas", most: "Más jugados", won: "Ganada el {d}", close: "Cerrar", dl: ["L", "M", "X", "J", "V", "S", "D"], embed: "Puesto {n} de la semana", embedS: "Racha de {n} días" },
  en: { rank: "#{n} this week in Top Minutes", noRank: "Uses FreePresence", streak: "Presence streak", days: "days", day1: "day", week: "Week", month: "Month", total: "Total", badges: "Badges",
    all: "See all {n}", best: "Best: {n} days", since: "Since 2026",
    get: "Get FreePresence", gone: "This profile is not available", games: "Game badges", fans: "Artist badges", most: "Most played", won: "Earned on {d}", close: "Close", dl: ["M", "T", "W", "T", "F", "S", "S"], embed: "#{n} this week", embedS: "{n}-day streak" },
};

const BADGE_CSS = `.bh{display:flex;align-items:baseline;justify-content:space-between}.bg3{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.bd{text-align:center;padding:12px 8px;font:inherit;color:inherit;cursor:pointer;width:100%}.bd small{display:block}dialog{margin:auto;background:#222226;color:#ececef;border:1px solid #3a3a40;border-radius:16px;padding:22px;max-width:300px;width:calc(100% - 40px);text-align:center}dialog::backdrop{background:#0009}dialog svg{height:84px;display:block;margin:0 auto 8px}dialog b{display:block;font-size:18px}dialog p{margin:8px 0;color:#b4b7c6}dialog button{margin-top:8px;background:none;border:1px solid #3a3a40;border-radius:10px;padding:5px 14px;color:inherit;cursor:pointer}.mj{display:flex;align-items:center;gap:10px;min-width:0}.mj img,.mj i{width:40px;height:40px;border-radius:9px;background:#33333a;display:grid;place-items:center;font-style:normal;font-weight:800}.mj b{display:block;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mj span{min-width:0}.bd svg{display:block;margin:0 auto 4px;height:54px}.bd b{display:block;font-size:14px}details summary{cursor:pointer;text-align:right;color:#b4b7c6;font-size:13px;margin:8px 0;list-style:none}@media(max-width:420px){.bg3{grid-template-columns:repeat(2,1fr)}}`;

/** Tarjeta de una insignia: al pulsarla se abre el detalle (qué es, qué hace falta y cuándo se ganó). */
const badgeCard = (icon, name, sub, need, when) =>
  `<button type="button" class="card bd" data-d="${esc(need)}" data-w="${esc(when)}">${icon}<b>${esc(name)}</b><small>${esc(sub)}</small></button>`;

const DIALOG = (t) => `<dialog id="bdD"><div id="bdI"></div><b id="bdN"></b><small id="bdS"></small><p id="bdQ"></p><small id="bdW"></small><br><button type="button">${t.close}</button></dialog>
<script>(()=>{const d=document.getElementById("bdD"),q=(i)=>document.getElementById(i);document.addEventListener("click",(e)=>{const c=e.target.closest(".bd");if(!c)return;q("bdI").innerHTML=c.querySelector("svg").outerHTML;q("bdN").textContent=c.querySelector("b").textContent;q("bdS").textContent=c.querySelector("small").textContent;q("bdQ").textContent=c.dataset.d;q("bdW").textContent=c.dataset.w;d.showModal()});d.addEventListener("click",(e)=>{if(e.target===d||e.target.tagName==="BUTTON")d.close()})})();</script>`;

/** Insignias ganadas: hasta 6 (las elegidas en la app, o las de más nivel) y «Ver todas». */
function badges(got, show, lang, t, record) {
  const have = BADGES.filter((b) => got[b.id]);
  if (!have.length) return "";
  const card = (b) => {
    const lvl = got[b.id].lvl, step = b.steps[lvl - 1];
    const icon = b.id === "streak" ? flame(flameFor(step), "bs" + lvl).replace("<svg ", '<svg width="40" height="54" ') : medal(b, lvl, 54);
    const sub = b.id === "streak" ? t.best.replace("{n}", Math.max(record, step)) : b.id === "founder" ? t.since : b.steps.length > 1 ? LEVELS[lang][lvl - 1] : "";
    const when = got[b.id].ts ? t.won.replace("{d}", new Date((got[b.id].ts - 5 * 3600) * 1000).toLocaleDateString(lang === "en" ? "en-US" : "es-PE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })) : "";
    return badgeCard(icon, b[lang], sub, needText(b.id, lang, step), when);
  };
  const chosen = (Array.isArray(show) ? show : []).map((id) => have.find((b) => b.id === id)).filter(Boolean);
  const top = chosen.length ? chosen : [...have].sort((a, b) => got[b.id].lvl - got[a.id].lvl).slice(0, 6);
  const rest = have.filter((b) => !top.includes(b));
  return `<h2>${t.badges}</h2><div class="bg3">${top.map(card).join("")}</div>` +
    (rest.length ? `<details><summary>${t.all.replace("{n}", have.length)}</summary><div class="bg3">${rest.map(card).join("")}</div></details>` : "");
}

/** Insignias por juego y más jugados (solo si lo activó en la app). */
function gamesBlock(list, lang, t) {
  const games = (Array.isArray(list) ? list : []).filter((g) => g?.n && g.h > 0).sort((a, b) => b.h - a.h);
  if (!games.length) return "";
  const won = games.filter((g) => gameLevel(g.h)).slice(0, 6);
  const cards = won.map((g) => badgeCard(gameMedal(g.h, esc(gameIcon(g.i)), 54), g.n, `${LEVELS[lang][gameLevel(g.h) - 1]} · ${g.h} h`, needText("game", lang, GAME_STEPS[gameLevel(g.h) - 1]), "")).join("");
  const most = games.slice(0, 3).map((g) => `<div class="mj">${gameIcon(g.i) ? `<img src="${esc(g.i)}" alt="">` : `<i>${esc(g.n.charAt(0).toUpperCase())}</i>`}<span><b>${esc(g.n)}</b><small>${g.h} h</small></span></div>`).join("");
  return (won.length ? `<h2>${t.games}</h2><div class="bg3">${cards}</div>` : "") + `<h2>${t.most}</h2><div class="card bg3">${most}</div>`;
}

/** Insignias por artista (solo si lo activó en la app). */
function fansBlock(list, lang, t) {
  const won = (Array.isArray(list) ? list : []).filter((a) => a?.n && gameLevel(a.h)).sort((a, b) => b.h - a.h).slice(0, 6);
  if (!won.length) return "";
  return `<h2>${t.fans}</h2><div class="bg3">${won.map((a) => badgeCard(fanMedal(a.h, esc(artistIcon(a.i)), 54), fanName(a.n, lang), `${LEVELS[lang][gameLevel(a.h) - 1]} · ${a.h} h`, needText("fan", lang, GAME_STEPS[gameLevel(a.h) - 1]), "")).join("")}</div>`;
}

/** Puesto y minutos propios en un periodo (from null = total). */
async function place(env, uid, from) {
  const q = (sql, ...a) => env.DB.prepare(sql).bind(...a).first();
  const mine = from === null ? (await q("SELECT n AS m FROM rank_total WHERE uid = ?", uid))?.m || 0 : (await q("SELECT COALESCE(SUM(n), 0) AS m FROM rank_days WHERE uid = ? AND day >= ?", uid, from))?.m || 0;
  if (!mine) return { rank: null, minutes: 0 };
  const up = from === null
    ? await q("SELECT COUNT(*) AS c FROM rank_total t JOIN rank_users u ON u.uid = t.uid WHERE u.active = 1 AND t.n > ?", mine)
    : await q("SELECT COUNT(*) AS c FROM (SELECT SUM(d.n) AS m FROM rank_days d JOIN rank_users u ON u.uid = d.uid WHERE u.active = 1 AND d.day >= ? GROUP BY d.uid HAVING m > ?)", from, mine);
  return { rank: (up?.c || 0) + 1, minutes: mine };
}

const CSS = `*{box-sizing:border-box;margin:0;padding:0}body{background:#141416;color:#ececef;font:15px/1.5 "Segoe UI",system-ui,-apple-system,sans-serif;min-height:100vh}a{color:inherit;text-decoration:none}
.w{max-width:680px;margin:0 auto;padding:26px 20px 50px}header{display:flex;align-items:center;gap:10px;font-weight:700}header img{width:30px;height:30px;border-radius:22.5%}header a.l{margin-left:auto;border:1px solid #3a3a40;border-radius:10px;padding:5px 12px;font-size:13px;color:#8c8c95}
.me{text-align:center;padding:30px 0 22px}.av{width:120px;height:120px;border-radius:50%;margin:0 auto 12px;display:grid;place-items:center;font-size:48px;font-weight:800;background:#5865f2;overflow:hidden;box-shadow:0 0 0 4px #141416,0 0 0 7px var(--acc,#ffae42)}.av img{width:100%;height:100%}
h1{font-size:34px}.me p,small{color:#8c8c95}small{font-size:13px}h2{font-size:16px;margin:26px 0 10px}
.card{background:#1b1b1e;border:1px solid #2d2d32;border-radius:16px;padding:18px 22px}.str{display:flex;align-items:center;gap:16px;border-color:color-mix(in srgb,var(--acc,#ffae42) 40%,#2d2d32)}.str b{display:block;font-size:32px;color:var(--acc,#ffae42);line-height:1.1}
.wk{margin-left:auto;display:flex;gap:9px;text-align:center}.wk div{font-size:11px;color:#8c8c95}
.g3{display:grid;grid-template-columns:repeat(3,1fr);padding:0}.g3 div{padding:16px 20px}.g3 div+div{border-left:1px solid #2d2d32}.g3 b{display:block;font-size:28px}.g3 .top b{color:#f2c14e}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:12px}.g2 b{display:block}.foot{display:flex;justify-content:flex-end;margin-top:24px}.btn{background:#e08a5f;color:#141416;font-weight:700;padding:12px 22px;border-radius:12px}
@media(max-width:560px){.g2{grid-template-columns:1fr}.wk{display:none}h1{font-size:28px}}`;

/* Fondo de la app detrás de la página: tarjetas translúcidas para que el texto se lea. */
const LOOK_CSS = `#bg{position:fixed;inset:0;z-index:0}.w{position:relative;z-index:1}#bg~.w .card{background:color-mix(in srgb,#1b1b1e 58%,transparent);border-color:#ffffff1c;backdrop-filter:blur(3px)}#bg~.w .str{border-color:color-mix(in srgb,var(--acc) 55%,transparent)}#bg~.w .g3 div+div{border-color:#ffffff1c}#bg~.w small,#bg~.w .me p,#bg~.w .wk div,#bg~.w header a.l{color:#b4b7c6}#bg~.w header a.l{border-color:#ffffff2e}
.av{box-shadow:0 0 0 4px #10131f,0 0 0 7px var(--acc),0 0 34px color-mix(in srgb,var(--fg) 55%,transparent)}.str{padding:14px 22px}.wk svg{width:19px;height:25px;display:block;margin:0 auto 2px}.wk .o{opacity:.25;filter:grayscale(1);display:block}.wk .ice .o{opacity:1;filter:none}.wk .ice svg path{fill:#6db4ff!important}
@media(prefers-reduced-motion:reduce){*,*:before,*:after{animation:none!important}}`;

export const html = (lang, title, head, body, status = 200, back = "") =>
  new Response(`<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><link rel="icon" href="/img/icono.png"><style>${CSS}</style>${head}</head><body>${back}<div class="w">${body}</div></body></html>`,
    { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "max-age=120" } });

const PROFILE_SQL =
  "SELECT u.uid AS uid, u.name AS name, u.avatar AS avatar, u.anon AS anon, u.streak AS streak, u.streak_day AS sd, u.shield_day AS sh, p.photo AS photo, p.rank AS rank, p.streak AS ps, p.badges AS badges, p.extra AS extra, p.owner AS owner " +
  "FROM profiles p JOIN rank_users u ON u.uid = p.owner WHERE p.slug = ? AND p.pub = 1 AND u.active = 1";

/** Lo que usan la página y la tarjeta. */
async function profileData(env, p) {
  const today = day(), week = periodOf("week", today).from;
  const [w, m, all] = await Promise.all([place(env, p.uid, week), place(env, p.uid, periodOf("month", today).from), place(env, p.uid, null)]);
  const extra = readExtra(p.extra), got = await earned(env, p.owner);
  if (!p.ps) delete got.streak;   // racha oculta: ni la insignia ni una llama que la delate
  const best = got.streak ? [1, 3, 7, 14, 30, 60, 100, 200, 365][got.streak.lvl - 1] : 0;
  const streak = p.ps ? shown(p) : 0, L = look(streak, p.ps ? extra.look?.flame : undefined, best);
  const name = p.anon ? "Anónimo" : p.name || "Usuario";
  return { today, weekFrom: week, week: w, month: m, all, extra, got, streak, look: L, name };
}

export async function profilePage(request, env, slug) {
  const url = new URL(request.url);
  const lang = url.searchParams.get("l") || ((request.headers.get("accept-language") || "es").toLowerCase().startsWith("es") ? "es" : "en");
  const t = TXT[lang === "en" ? "en" : "es"], other = lang === "en" ? "es" : "en";
  const header = `<header><img src="/img/icono.png" alt="">FreePresence<a class="l" href="?l=${other}">${other.toUpperCase()}</a></header>`;
  const foot = `<div class="foot"><a class="btn" href="/">${t.get}</a></div>`;
  const p = await env.DB.prepare(PROFILE_SQL).bind(slug).first();
  if (!p) return html(lang, "FreePresence", "", `${header}<div class="me"><h1>${t.gone}</h1></div>${foot}`, 404);
  const { weekFrom: week, week: w, month: m, all, extra, got, streak, look: L, name } = await profileData(env, p), c1 = L.accent;
  const avatar = p.photo && !p.anon && CDN.test(p.avatar || "") ? url.origin + fotoUrl(slug, 256) : "";
  const line = p.rank && w.rank ? t.rank.replace("{n}", w.rank) : t.noRank;
  const num = (n) => Number(n).toLocaleString(lang === "en" ? "en-US" : "es-PE");
  let body = `${header}<div class="me"><div class="av">${avatar ? `<img src="${esc(avatar)}" alt="">` : esc(name.charAt(0).toUpperCase())}</div><h1>${esc(name)}</h1><p>${esc(line)}</p></div>`;
  if (p.ps) {
    const rows = await env.DB.prepare("SELECT day FROM rank_days WHERE uid = ? AND day >= ? AND n >= 15").bind(p.uid, week).all();
    const on = new Set((rows.results || []).map((r) => r.day));
    const alive = bridge(p.sd, p.sh, day()), ice = alive.ok ? alive.sh : p.sh;   // día salvado por el escudo
    body += `<div class="card str">${L.big}<div><b>${streak} ${streak === 1 ? t.day1 : t.days}</b><small>${t.streak}</small></div><div class="wk">${t.dl.map((l, i) => `<div${shift(week, i) === ice ? ' class="ice"' : ""}>${L.small(i, !on.has(shift(week, i)))}${l}</div>`).join("")}</div></div>`;
  }
  if (p.rank) {
    const cell = (label, x) => `<div class="${x.rank && x.rank <= 3 ? "top" : ""}"><small>${label}</small><b>${x.rank ? "#" + x.rank : "—"}</b><small>${num(x.minutes)} min</small></div>`;
    body += `<h2>Top Minutos</h2><div class="card g3">${cell(t.week, w)}${cell(t.month, m)}${cell(t.total, all)}</div>`;
  }
  if (p.badges) {
    const rec = await env.DB.prepare("SELECT best FROM ustats WHERE owner = ?").bind(p.owner).first();
    body += badges(got, extra.show, lang === "en" ? "en" : "es", t, Math.max(rec?.best || 0, p.streak || 0));
  }
  body += gamesBlock(extra.top, lang === "en" ? "en" : "es", t) + fansBlock(extra.art, lang === "en" ? "en" : "es", t) + DIALOG(t);
  const desc = [p.rank && w.rank ? t.embed.replace("{n}", w.rank) : "", streak ? t.embedS.replace("{n}", streak) : ""].filter(Boolean).join(" · ") || t.noRank;
  const head = `<meta name="theme-color" content="${c1}"><meta property="og:site_name" content="FreePresence"><meta property="og:title" content="${esc(name)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${esc(`${url.origin}/u/${slug}/card.png?v=${streak}-${all.minutes >> 9}`)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><style>${L.css}${LOOK_CSS}${BADGE_CSS}</style>`;
  return html(lang, `${name} · FreePresence`, head, body + foot, 200, L.back);
}
