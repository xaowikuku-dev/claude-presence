/** Tarjeta 1200×630 del perfil (og:image): lo que sale al pegar el enlace en Discord. SVG → PNG. Respeta los interruptores del perfil. */
import { BADGES, medal } from "../../contador/src/badges.js";
import { flame } from "./fondo.js";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
/* La fuente de la tarjeta no tiene emojis: se quitan en vez de salir como cuadros vacíos. */
const plain = (s) => String(s ?? "").replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{1F1E6}-\u{1F1FF}]/gu, "").trim();
const BG = { classic: ["#141416", "#1b1b1e"], amber: ["#1b1513", "#43200f"], blue: ["#0a0f2e", "#14275f"], green: ["#0a171c", "#123526"], purple: ["#120a26", "#2a1250"],
  pink: ["#1f0d18", "#4a1834"], gold: ["#1a150a", "#3a2a08"], cosmic: ["#05101f", "#14245c"], galaxy: ["#07040f", "#2b0f4d"] };
const num = (n) => String(Math.floor(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
const stars = () => Array.from({ length: 36 }, (_, i) => `<circle cx="${((i * 61.803 + 7) % 97) * 12}" cy="${((i * 38.197 + 11) % 95) * 6.3}" r="${i % 5 ? 1.5 : 2.5}" fill="#fff" opacity="${0.25 + (i % 4) * 0.15}"/>`).join("");
const nest = (svg, x, y, w, h) => svg.replace(/^<svg[^>]*?viewBox="([^"]*)"[^>]*>/, `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="$1">`).replace(/ class="[^"]*"/g, "");

/** d = {name, avatar (data:), rank, streak (null = oculta), minutes (null = ocultos), flame, accent, badges: [{id, lvl}]} */
export function cardSvg(d) {
  const [a, b] = BG[d.flame] || BG.classic, name = plain(d.name) || "Usuario";
  const size = name.length > 18 ? 48 : name.length > 13 ? 60 : 76;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" font-family="Inter" fill="#ececef"><defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><clipPath id="av"><circle cx="125" cy="115" r="66"/></clipPath></defs><rect width="1200" height="630" fill="url(#bg)"/>${stars()}`;
  s += d.avatar ? `<image x="59" y="49" width="132" height="132" clip-path="url(#av)" href="${d.avatar}"/>`
    : `<circle cx="125" cy="115" r="66" fill="#5865f2"/><text x="125" y="137" font-size="62" font-weight="800" text-anchor="middle">${esc(name.charAt(0).toUpperCase())}</text>`;
  s += `<circle cx="125" cy="115" r="72" fill="none" stroke="${d.accent}" stroke-width="5"/><text x="220" y="115" font-size="${size}" font-weight="800">${esc(name)}</text>`;
  if (d.rank) s += `<text x="220" y="165" font-size="30" fill="#c9cbd6">Puesto ${d.rank} de la semana</text>`;
  s += `<text x="1140" y="80" font-size="30" font-weight="800" text-anchor="end">FreePresence</text>`;
  if (d.streak !== null) {
    s += nest(flame(d.flame, "card"), 66, 240, 150, 200);
    s += `<text x="240" y="370" font-size="140" font-weight="800" fill="${d.accent}">${d.streak}<tspan font-size="60" dx="18">${d.streak === 1 ? "día" : "días"}</tspan></text><text x="244" y="425" font-size="32" fill="#c9cbd6">Racha de presencia</text>`;
  }
  if (d.minutes !== null) s += `<text x="1140" y="345" font-size="72" font-weight="800" text-anchor="end">${num(d.minutes)}</text><text x="1140" y="395" font-size="32" fill="#c9cbd6" text-anchor="end">minutos en total</text>`;
  const got = d.badges.map((x) => ({ ...x, b: BADGES.find((y) => y.id === x.id) })).filter((x) => x.b).slice(0, 6);
  if (got.length) {
    s += `<rect x="60" y="460" width="1080" height="140" rx="26" fill="#000" fill-opacity=".28" stroke="#fff" stroke-opacity=".14"/>`;
    const step = 1080 / got.length;
    got.forEach((x, i) => {
      const cx = 60 + step * i + step / 2;
      const icon = x.id === "streak" ? nest(flame(d.flame, "bs"), cx - 30, 474, 60, 78) : nest(medal(x.b, x.lvl, 78), cx - 39, 474, 78, 78);
      s += `${icon}<text x="${cx}" y="584" font-size="24" font-weight="800" text-anchor="middle">${esc(x.b.es)}</text>`;
    });
  }
  return s + "</svg>";
}
