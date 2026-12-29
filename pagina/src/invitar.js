/** /invitar/<código> (Invitar y ganar) y /amigo/<código> (añadir amigos). El instalador lleva el código en el nombre. */
import { medal, BADGES } from "../../contador/src/badges.js";
import { html } from "./perfil.js";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const CSS = `<style>.c{text-align:center;padding:36px 0}.av{width:110px;height:110px;border-radius:50%;margin:0 auto 16px;display:grid;place-items:center;font-size:46px;font-weight:800;background:#5865f2}.c h1{font-size:32px;line-height:1.2}.c p{color:#8c8c95;margin:12px auto;max-width:400px}.dl{display:inline-block;background:#f4f4f5;color:#141416;font-weight:700;padding:13px 28px;border-radius:12px;margin-top:8px}.box{display:flex;align-items:center;gap:14px;text-align:left;margin-top:30px}.code{font:700 28px/1 Consolas,monospace;letter-spacing:3px}</style>`;
const TXT = {
  es: { inv: "{n} te invita a FreePresence", someone: "Alguien", d: "Muestra en Discord a qué juegas y qué escuchas. Gratis para Windows.", dl: "Descargar para Windows", both: "Los dos ganan la insignia «Embajador»", in: "El código <b>{c}</b> ya va en tu descarga.",
    friend: "Te quieren añadir como amigo", fd: "En FreePresence, en Inicio, pulsa «+ Añadir» y escribe este código:", gone: "Este enlace no es válido" },
  en: { inv: "{n} invites you to FreePresence", someone: "Someone", d: "Show on Discord what you play and listen to. Free for Windows.", dl: "Download for Windows", both: "You both earn the “Ambassador” badge", in: "The code <b>{c}</b> comes with your download.",
    friend: "Someone wants to add you as a friend", fd: "In FreePresence, on Home, press “+ Add” and type this code:", gone: "This link is not valid" },
};

async function nameOf(env, code) {
  const r = await env.DB.prepare("SELECT u.name AS name, u.anon AS anon FROM invite_codes c JOIN rank_users u ON u.uid = c.owner WHERE c.code = ?").bind(code).first();
  return r ? { name: r.anon ? "" : r.name || "" } : null;
}

function shell(request, title, body, status = 200) {
  const url = new URL(request.url);
  const lang = url.searchParams.get("l") || ((request.headers.get("accept-language") || "es").toLowerCase().startsWith("es") ? "es" : "en");
  const other = lang === "en" ? "es" : "en", t = TXT[lang === "en" ? "en" : "es"];
  const header = `<header><img src="/img/icono.png" alt="">FreePresence<a class="l" href="?l=${other}">${other.toUpperCase()}</a></header>`;
  return html(lang === "en" ? "en" : "es", title(t), CSS, header + `<div class="c">${body(t)}</div>`, status);
}

export async function invitePage(request, env, code) {
  const who = await nameOf(env, code);
  if (!who) return shell(request, (t) => "FreePresence", (t) => `<h1>${t.gone}</h1><p><a class="dl" href="/">FreePresence</a></p>`, 404);
  const name = (t) => who.name || t.someone, badge = medal(BADGES.find((b) => b.id === "ambassador"), 1, 60);
  return shell(request, (t) => t.inv.replace("{n}", name(t)), (t) =>
    `<div class="av">${esc(name(t).charAt(0).toUpperCase())}</div><h1>${esc(t.inv.replace("{n}", name(t)))}</h1><p>${t.d}</p><a class="dl" href="/invitar/${code}/descargar">${t.dl}</a><div class="card box">${badge}<div><b>${t.both}</b><br><small>${t.in.replace("{c}", code)}</small></div></div>`);
}

export function friendPage(request, code) {
  const c = `${code.slice(0, 4)}-${code.slice(4)}`;
  return shell(request, (t) => t.friend, (t) => `<h1>${t.friend}</h1><p>${t.fd}</p><div class="card code">${c}</div><p><a class="dl" href="/">${t.dl}</a></p>`);
}

/** El mismo instalador de GitHub, con el código en el nombre del archivo (el instalador lo lee). */
export async function inviteDownload(env, code, url) {
  if (!(await nameOf(env, code))) return Response.redirect(url, 302);
  const r = await fetch(url, { redirect: "follow" });
  if (!r.ok) return Response.redirect(url, 302);
  const h = new Headers({ "content-type": "application/octet-stream", "content-disposition": `attachment; filename="FreePresence-Setup_inv-${code}.exe"`, "cache-control": "no-store" });
  if (r.headers.get("content-length")) h.set("content-length", r.headers.get("content-length"));
  return new Response(r.body, { headers: h });
}
