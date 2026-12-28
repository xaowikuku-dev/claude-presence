/**
 * Perfil público (/u/<enlace>) y Top 3 de la semana para la portada. Solo lectura de la misma base.
 * Nunca salen juegos, música ni ids. Los perfiles de ejemplo (uid «ex-…») no cuentan en el podio.
 */
import { periodOf } from "../../contador/src/rank.js";

const day = (offset = 0) => new Date(Date.now() - 5 * 3600e3 + offset * 86400e3).toISOString().slice(0, 10);   // hora de Perú
const shift = (d, n) => new Date(Date.parse(d) + n * 86400e3).toISOString().slice(0, 10);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const shown = (r) => (r && r.sd && r.sd >= day(-1) ? r.streak : 0);

export async function top3(env) {
  const from = periodOf("week", day()).from;
  const r = await env.DB.prepare(
    "SELECT u.name AS name, u.avatar AS avatar, u.anon AS anon, u.streak AS streak, u.streak_day AS sd, SUM(d.n) AS m, p.slug AS slug, p.pub AS pub, p.home AS home, p.photo AS photo, p.streak AS ps, p.rank AS pr " +
    "FROM rank_users u JOIN rank_days d ON d.uid = u.uid LEFT JOIN profiles p ON p.owner = u.uid WHERE u.active = 1 AND u.uid NOT LIKE 'ex-%' AND d.day >= ? GROUP BY u.uid ORDER BY m DESC, u.uid LIMIT 3"
  ).bind(from).all();
  return (r.results || []).map((x) => {
    const open = x.pub && x.home && !x.anon;
    return {
      minutes: x.m, name: open ? x.name : null, avatar: open && x.photo ? x.avatar : null,
      streak: open && x.ps ? shown(x) : 0, slug: open ? x.slug : null,
    };
  });
}

const FLAME = (c1, c2, size, off) =>
  `<svg width="${size}" height="${size * 1.25}" viewBox="0 0 24 30" aria-hidden="true"${off ? ' style="opacity:.2;filter:grayscale(1)"' : ""}><path fill="${c1}" d="M13 1c1 5-1 7-3 10C8 13 7 12 6 10c-3 4-4 7-4 10 0 6 4.5 9 10 9s10-3 10-9c0-7-7-11-9-19z"/><path fill="${c2}" d="M12 15c-3 3-5 5-5 8 0 3 2 5 5 5s5-2 5-5c0-3-3-4-5-8z"/></svg>`;
const flameOf = (n) => (n >= 30 ? ["#b07cff", "#e8d8ff"] : n >= 14 ? ["#4ade80", "#dcfce7"] : n >= 7 ? ["#5aa9ff", "#dbeafe"] : ["#ff9f43", "#ffe8b0"]);

const TXT = {
  es: { rank: "Puesto {n} de la semana en Top Minutos", noRank: "Usa FreePresence", streak: "Racha de presencia", days: "días", day1: "día", week: "Semana", month: "Mes", total: "Total", badges: "Insignias",
    podium: ["Podio", "Top 3 de la semana"], k10: ["10 000 minutos", "Mostrando presence"], k1: ["1000 minutos", "Mostrando presence"], green: ["Llama verde", "14 días de racha"], blue: ["Llama azul", "7 días de racha"],
    get: "Consigue FreePresence", gone: "Este perfil no está disponible", dl: ["L", "M", "X", "J", "V", "S", "D"], embed: "Puesto {n} de la semana", embedS: "Racha de {n} días" },
  en: { rank: "#{n} this week in Top Minutes", noRank: "Uses FreePresence", streak: "Presence streak", days: "days", day1: "day", week: "Week", month: "Month", total: "Total", badges: "Badges",
    podium: ["Podium", "Top 3 of the week"], k10: ["10,000 minutes", "Showing presence"], k1: ["1,000 minutes", "Showing presence"], green: ["Green flame", "14-day streak"], blue: ["Blue flame", "7-day streak"],
    get: "Get FreePresence", gone: "This profile is not available", dl: ["M", "T", "W", "T", "F", "S", "S"], embed: "#{n} this week", embedS: "{n}-day streak" },
};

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
.me{text-align:center;padding:30px 0 22px}.av{width:120px;height:120px;border-radius:50%;margin:0 auto 12px;display:grid;place-items:center;font-size:48px;font-weight:800;background:#5865f2;overflow:hidden;box-shadow:0 0 0 4px #141416,0 0 0 7px var(--c)}.av img{width:100%;height:100%}
h1{font-size:34px}.me p,small{color:#8c8c95}small{font-size:13px}h2{font-size:16px;margin:26px 0 10px}
.card{background:#1b1b1e;border:1px solid #2d2d32;border-radius:16px;padding:18px 22px}.st{display:flex;align-items:center;gap:16px;border-color:color-mix(in srgb,var(--c) 40%,#2d2d32)}.st b{display:block;font-size:32px;color:var(--c);line-height:1.1}
.wk{margin-left:auto;display:flex;gap:9px;text-align:center}.wk div{font-size:11px;color:#8c8c95}
.g3{display:grid;grid-template-columns:repeat(3,1fr);padding:0}.g3 div{padding:16px 20px}.g3 div+div{border-left:1px solid #2d2d32}.g3 b{display:block;font-size:28px}.g3 .top b{color:#f2c14e}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:12px}.g2 b{display:block}.foot{display:flex;justify-content:flex-end;margin-top:24px}.btn{background:#e08a5f;color:#141416;font-weight:700;padding:12px 22px;border-radius:12px}
@media(max-width:560px){.g2{grid-template-columns:1fr}.wk{display:none}h1{font-size:28px}}`;

const html = (lang, title, head, body, status = 200) =>
  new Response(`<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><link rel="icon" href="/img/icono.png">${head}<style>${CSS}</style></head><body><div class="w">${body}</div></body></html>`,
    { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "max-age=120" } });

export async function profilePage(request, env, slug) {
  const url = new URL(request.url);
  const lang = url.searchParams.get("l") || ((request.headers.get("accept-language") || "es").toLowerCase().startsWith("es") ? "es" : "en");
  const t = TXT[lang === "en" ? "en" : "es"], other = lang === "en" ? "es" : "en";
  const header = `<header><img src="/img/icono.png" alt="">FreePresence<a class="l" href="?l=${other}">${other.toUpperCase()}</a></header>`;
  const foot = `<div class="foot"><a class="btn" href="/">${t.get}</a></div>`;
  const p = await env.DB.prepare(
    "SELECT u.uid AS uid, u.name AS name, u.avatar AS avatar, u.anon AS anon, u.streak AS streak, u.streak_day AS sd, p.photo AS photo, p.rank AS rank, p.streak AS ps, p.badges AS badges " +
    "FROM profiles p JOIN rank_users u ON u.uid = p.owner WHERE p.slug = ? AND p.pub = 1 AND u.active = 1"
  ).bind(slug).first();
  if (!p) return html(lang, "FreePresence", "", `${header}<div class="me"><h1>${t.gone}</h1></div>${foot}`, 404);
  const today = day(), week = periodOf("week", today).from;
  const [w, m, all] = await Promise.all([place(env, p.uid, week), place(env, p.uid, periodOf("month", today).from), place(env, p.uid, null)]);
  const streak = p.ps ? shown(p) : 0, [c1, c2] = flameOf(streak);
  const name = p.anon ? "Anónimo" : p.name || "Usuario";
  const avatar = p.photo && !p.anon && /^https:\/\/cdn\.discordapp\.com\//.test(p.avatar || "") ? p.avatar.replace("size=64", "size=256") : "";
  const line = p.rank && w.rank ? t.rank.replace("{n}", w.rank) : t.noRank;
  const num = (n) => Number(n).toLocaleString(lang === "en" ? "en-US" : "es-PE");
  let body = `${header}<div class="me"><div class="av">${avatar ? `<img src="${esc(avatar)}" alt="">` : esc(name.charAt(0).toUpperCase())}</div><h1>${esc(name)}</h1><p>${esc(line)}</p></div>`;
  if (p.ps) {
    const rows = await env.DB.prepare("SELECT day FROM rank_days WHERE uid = ? AND day >= ? AND n >= 15").bind(p.uid, week).all();
    const on = new Set((rows.results || []).map((r) => r.day));
    body += `<div class="card st">${FLAME(c1, c2, 48)}<div><b>${streak} ${streak === 1 ? t.day1 : t.days}</b><small>${t.streak}</small></div><div class="wk">${t.dl.map((l, i) => `<div>${FLAME(c1, c2, 20, !on.has(shift(week, i)))}<br>${l}</div>`).join("")}</div></div>`;
  }
  if (p.rank) {
    const cell = (label, x) => `<div class="${x.rank && x.rank <= 3 ? "top" : ""}"><small>${label}</small><b>${x.rank ? "#" + x.rank : "—"}</b><small>${num(x.minutes)} min</small></div>`;
    body += `<h2>Top Minutos</h2><div class="card g3">${cell(t.week, w)}${cell(t.month, m)}${cell(t.total, all)}</div>`;
  }
  if (p.badges) {
    const list = [w.rank && w.rank <= 3 && p.rank && t.podium, all.minutes >= 10000 ? t.k10 : all.minutes >= 1000 && t.k1, streak >= 14 && t.green, streak >= 7 && t.blue].filter(Boolean);
    if (list.length) body += `<h2>${t.badges}</h2><div class="g2">${list.map((b) => `<div class="card"><b>${b[0]}</b><small>${b[1]}</small></div>`).join("")}</div>`;
  }
  const desc = [p.rank && w.rank ? t.embed.replace("{n}", w.rank) : "", streak ? t.embedS.replace("{n}", streak) : ""].filter(Boolean).join(" · ") || t.noRank;
  const head = `<meta name="theme-color" content="${c1}"><meta property="og:site_name" content="FreePresence"><meta property="og:title" content="${esc(name)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${esc(avatar || url.origin + "/img/icono.png")}"><style>:root{--c:${c1}}</style>`;
  return html(lang, `${name} · FreePresence`, head, body + foot);
}
