// Insignias: definiciones, niveles, medallas y filtro de `extra`. Lo usan el worker, la página y (copiado) la app.
export const METALS = [["#f0b080","#a85f32","#3a1d0c"],["#f2f5fa","#8d98a8","#252b34"],["#ffe58a","#d99a14","#402a02"],["#b5f3ff","#2f9fd8","#062c40"],["#ffb3e6","#7c3aed","#22093f"]];
export const LEVELS = { es: ["Bronce","Plata","Oro","Diamante","Leyenda"], en: ["Bronze","Silver","Gold","Diamond","Legend"] };
export const FLAME_IDS = ["classic","amber","blue","green","purple","pink","gold","cosmic","galaxy"];
export const FX_IDS = ["sparks","halo","aura","embers","glow"];
// steps = umbrales por nivel; key = número del que sale; app = lo manda la aplicación
export const BADGES = [
  { id: "streak", key: "best", steps: [1,3,7,14,30,60,100,200,365], es: "Racha", en: "Streak" },
  { id: "minutes", key: "minutes", steps: [1000,10000,50000,100000,250000], icon: "clock", es: "Minutos", en: "Minutes" },
  { id: "days", key: "days", steps: [7,30,100,200,365], icon: "cal", es: "Constancia", en: "Consistency" },
  { id: "podium", key: "podium", steps: [1,5,10,25,50], icon: "cup", es: "Podio", en: "Podium" },
  { id: "champ", key: "champ", steps: [1,3,10,25,50], icon: "crown", es: "Campeón", en: "Champion" },
  { id: "gamer", key: "hours", app: true, steps: [10,50,100,500,1000], icon: "pad", es: "Jugador", en: "Gamer" },
  { id: "loyal", key: "topGame", app: true, steps: [25,50,100,250,500], icon: "heart", es: "Fiel", en: "Loyal" },
  { id: "explorer", key: "games", app: true, steps: [3,10,25,50,100], icon: "map", es: "Explorador", en: "Explorer" },
  { id: "music", key: "songs", app: true, steps: [100,1000,5000,10000,25000], icon: "note", es: "Melómano", en: "Music lover" },
  { id: "artists", key: "artists", app: true, steps: [10,50,100,250,500], icon: "mic", es: "Descubridor", en: "Discoverer" },
  { id: "first", key: "first", steps: [1], icon: "one", color: ["#ffd0a8","#e08a5f","#3a1d0c"], es: "Primer paso", en: "First step" },
  { id: "founder", key: "founder", steps: [1], icon: "flag", color: ["#a5d4ff","#3b8bff","#0a1c44"], es: "Fundador", en: "Founder" },
  { id: "ny2027", key: "ny2027", steps: [1], icon: "spark", color: ["#ffe58a","#d99a14","#402a02"], es: "Año Nuevo 2027", en: "New Year 2027" },
  { id: "night", key: "night", app: true, steps: [1], icon: "moon", color: ["#cfc4ff","#5b4bd6","#150f3a"], es: "Nocturno", en: "Night owl" },
  { id: "duo", key: "duo", app: true, steps: [1], icon: "duo", color: ["#a9f5cf","#1fa866","#062b1a"], es: "Dúo", en: "Duo" },
  { id: "ambassador", key: "ambassador", steps: [1], icon: "amb", color: ["#ffb9ad","#e2382c","#3f0a08"], es: "Embajador", en: "Ambassador" },
  { id: "pcs", key: "pcs", steps: [1], icon: "pcs", color: ["#ffc2dc","#e0387f","#3d0820"], es: "Dos mundos", en: "Two worlds" },
];
/** Qué hay que hacer para ganarla. {n} = umbral del nivel. */
export const NEED = {
  es: { streak: "{n} días seguidos", minutes: "{n} minutos en total", days: "{n} días usando FreePresence", podium: "{n} semanas en el top 3", champ: "{n} semanas en el puesto 1", gamer: "{n} horas jugadas en total", loyal: "{n} horas en un mismo juego", explorer: "{n} juegos distintos", music: "{n} canciones escuchadas", artists: "{n} artistas distintos",
    first: "Activar tu presence por primera vez", founder: "Usar FreePresence desde 2026", ny2027: "Estar activo el 1 de enero de 2027", night: "Jugar entre las 3 y las 5 a. m.", duo: "Juego y música a la vez", ambassador: "Invitar a un amigo, o entrar con su enlace", pcs: "Conectar 2 PCs a tu cuenta", game: "{n} horas en este juego", fan: "{n} horas escuchando a este artista" },
  en: { streak: "{n} days in a row", minutes: "{n} minutes in total", days: "{n} days using FreePresence", podium: "{n} weeks in the top 3", champ: "{n} weeks in first place", gamer: "{n} hours played in total", loyal: "{n} hours in one game", explorer: "{n} different games", music: "{n} songs listened to", artists: "{n} different artists",
    first: "Turn on your presence for the first time", founder: "Using FreePresence since 2026", ny2027: "Be active on January 1, 2027", night: "Play between 3 and 5 a.m.", duo: "Game and music at once", ambassador: "Invite a friend, or join with their link", pcs: "Connect 2 PCs to your account", game: "{n} hours in this game", fan: "{n} hours listening to this artist" },
};
export const needText = (id, lang, n) => (NEED[lang] || NEED.es)[id].replace("{n}", Number(n || 0).toLocaleString(lang === "en" ? "en-US" : "es-PE"));

/** Insignias por juego: mismos niveles para cualquier juego, por horas. */
export const GAME_STEPS = [10, 50, 100, 250, 500];
export const gameLevel = (hours) => levelOf({ steps: GAME_STEPS }, hours);
/* Solo logos de aplicaciones de Discord (no de personas), de Steam o de la página: nada con ID de usuario. */
const ICON_RE = /^https:\/\/(cdn\.discordapp\.com\/app-icons\/\d+\/[a-z0-9_]+\.(png|jpg|webp)(\?size=\d+)?|[a-z0-9.-]*steamstatic\.com\/[\w\/.?=-]+|claude-presence\.willig\.workers\.dev\/img\/[\w.-]+)$/i;
export const gameIcon = (u) => (ICON_RE.test(u || "") ? u : "");
/* Fotos de artistas: solo las de Deezer. */
const ART_RE = /^https:\/\/[a-z0-9-]*cdn-images\.dzcdn\.net\/images\/artist\/[a-f0-9]+\/[\w-]+\.jpg$/i;
export const artistIcon = (u) => (ART_RE.test(u || "") ? u : "");
/** Insignias por artista: mismos niveles que las de juego. */
export const fanName = (name, lang) => (lang === "en" ? `${name} fan` : `Fan de ${name}`);

export const APP_IDS = BADGES.filter((b) => b.app).map((b) => b.id);
export const levelOf = (b, n) => b.steps.filter((s) => Number(n || 0) >= s).length;   // 0 = sin ganar

const ICONS = {
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',
  cal: '<rect x="4" y="5.5" width="16" height="14" rx="2.5"/><path d="M8 3.5v3.5M16 3.5v3.5M4 10h16M9 14.7l2.2 2 3.8-3.7"/>',
  cup: '<path d="M7.5 4.5h9v5a4.5 4.5 0 0 1-9 0zM7.5 6H5c0 2.5.8 4 2.8 4.3M16.5 6H19c0 2.5-.8 4-2.8 4.3M12 14v4M8.5 19h7"/>',
  crown: '<path d="M4.5 17.5 3.8 8l4.7 3.5L12 5.5l3.5 6L20.2 8l-.7 9.5z"/>',
  pad: '<path d="M7.5 7.5h9c2.5 0 4 2.5 4 6 0 2.2-1 3.5-2.3 3.5-1.7 0-2.2-2.5-3.7-2.5h-5C8 14.500 7.5 17 5.800 17c-1.3 0-2.3-1.3-2.3-3.500 0-3.500 1.5-6 4-6zM8 10v3M6.500 11.500h3M15.5 11h.1M17 12.500h.1"/>',
  heart: '<path d="M12 19s-7-4.3-7-9.300A3.7 3.7 0 0 1 12 8a3.7 3.7 0 0 1 7 1.700c0 5-7 9.300-7 9.300z"/>',
  map: '<circle cx="12" cy="12" r="8"/><path d="m15 9-1.8 4.2L9 15l1.8-4.200z"/>',
  note: '<path d="M9 17V6l9-1.500v11"/><circle cx="7" cy="17" r="2"/><circle cx="16" cy="15.500" r="2"/>',
  mic: '<rect x="9" y="4" width="6" height="10" rx="3"/><path d="M6.5 11.500a5.500 5.500 0 0 0 11 0M12 17v3"/>',
  one: '<path d="m12 4.500 2.3 4.700 5.200.800-3.700 3.600.9 5.200-4.700-2.500-4.700 2.500.9-5.200L4.500 10l5.200-.800z"/>',
  flag: '<path d="M7 20V4.500h11l-2.500 4 2.500 4H7"/>',
  spark: '<path d="M12 3.500v5M12 15.500v5M3.500 12h5M15.500 12h5M6 6l3.500 3.500M14.500 14.500 18 18M18 6l-3.500 3.500M9.500 14.500 6 18"/>',
  moon: '<path d="M19 14.500A8 8 0 0 1 9.500 5a7.500 7.500 0 1 0 9.500 9.500z"/>',
  duo: '<rect x="3.500" y="8" width="9" height="8" rx="1"/><path d="M16 16V6.500l4.500-1V14"/><circle cx="14.500" cy="16" r="1.500"/><circle cx="19" cy="14" r="1.500"/>',
  amb: '<circle cx="10" cy="8.500" r="3.500"/><path d="M4 19.500c0-3.500 2.700-5.500 6-5.500s6 2 6 5.500M18.500 8.500v5M16 11h5"/>',
  pcs: '<rect x="3.500" y="5" width="12" height="9" rx="1.500"/><path d="M7 18h4M9 14v4"/><rect x="15" y="11" width="6" height="9" rx="1.500"/>',
};

/** Medalla SVG (la estrella del logo, con más puntas en cada nivel). lvl 1..5; las especiales usan su color. */
export function medal(b, lvl, size = 58, img = "", full = false) {
  const i = Math.max(0, lvl - 1), [a, z, d] = b.color || METALS[i], n = b.color ? 10 : [6,8,10,12,16][i], u = `md-${b.id}-${i}`, r0 = full ? 32.5 : 27;
  let p = "";
  for (let k = 0; k <= n * 12; k++) { const t = (k / (n * 12)) * 2 * Math.PI, r = 43 + 4.2 * Math.cos(n * t); p += (k ? "L" : "M") + (50 + r * Math.sin(t)).toFixed(2) + " " + (50 - r * Math.cos(t)).toFixed(2); }
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="${u}" x1=".2" y1="0" x2=".8" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${z}"/></linearGradient></defs><path d="${p}z" fill="url(#${u})"/><circle cx="50" cy="50" r="34" fill="${d}" stroke="${a}" stroke-opacity=".55" stroke-width="1.5"/>${img
    ? `<clipPath id="${u}-c"><circle cx="50" cy="50" r="${r0}"/></clipPath><image href="${img}" x="${50 - r0}" y="${50 - r0}" width="${r0 * 2}" height="${r0 * 2}" clip-path="url(#${u}-c)" preserveAspectRatio="xMidYMid slice"/>`
    : `<g transform="translate(26 26) scale(2)" fill="none" stroke="${a}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICONS[b.icon] || ""}</g>`}</svg>`;
}

/** Medalla de un juego: el borde dice el nivel (gris si aún no llega a Bronce) y el centro lleva su logo. */
export function gameMedal(hours, img, size = 58) {
  const l = gameLevel(hours);
  return medal({ id: "game", icon: "pad", ...(l ? {} : { color: ["#6b6b73", "#3a3a40", "#222226"] }) }, l, size, img);
}

/** Medalla de un artista: como la de un juego, con su foto llenando el centro. */
export function fanMedal(hours, img, size = 58) {
  const l = gameLevel(hours);
  return medal({ id: "fan", icon: "mic", ...(l ? {} : { color: ["#6b6b73", "#3a3a40", "#222226"] }) }, l, size, img, true);
}

const LIMITS = { hours: 200000, topGame: 200000, games: 5000, songs: 10000000, artists: 100000 };
/** Lo que se acepta de la app: solo campos, ids y rangos conocidos. Nada de texto libre. `app: null` = borrar esos datos. */
export function cleanExtra(x) {
  const out = { v: 1 };
  if (!x || typeof x !== "object") return out;
  const look = {};
  if (FLAME_IDS.includes(x.look?.flame)) look.flame = x.look.flame;
  if (FX_IDS.includes(x.look?.effect)) look.effect = x.look.effect;
  if (x.look?.frame === false) look.frame = false;
  if (Object.keys(look).length) out.look = look;
  if (x.app === null) out.app = null;
  else if (x.app && typeof x.app === "object") {
    out.app = {};
    for (const [k, max] of Object.entries(LIMITS)) out.app[k] = Math.max(0, Math.min(max, Math.floor(Number(x.app[k]) || 0)));
    for (const k of ["night", "duo"]) out.app[k] = x.app[k] === true;
  }
  if (x.top === null) out.top = null;
  else if (Array.isArray(x.top)) {
    out.top = x.top.slice(0, 8).map((g) => ({ n: String(g?.n || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 60), h: Math.max(0, Math.min(LIMITS.hours, Math.floor(Number(g?.h) || 0))), i: gameIcon(g?.i) })).filter((g) => g.n);
  }
  if (x.art === null) out.art = null;
  else if (Array.isArray(x.art)) {
    out.art = x.art.slice(0, 8).map((a) => ({ n: String(a?.n || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 60), h: Math.max(0, Math.min(LIMITS.hours, Math.floor(Number(a?.h) || 0))), i: artistIcon(a?.i) })).filter((a) => a.n);
  }
  if (Array.isArray(x.show)) out.show = [...new Set(x.show.map((id) => String(id).replace(/[\u0000-\u001f<>]/g, "").slice(0, 62)).filter((id) => /^[ga]:./.test(id) || BADGES.some((b) => b.id === id)))].slice(0, 6);
  return out;
}

/** Une lo guardado con lo nuevo. Con dos PCs no se suma: gana el número más alto. */
export function mergeExtra(old, neu) {
  const out = { ...(old || {}), ...neu, v: 1 };
  if (neu.top === null) delete out.top;
  if (neu.art === null) delete out.art;
  if (neu.app === null) delete out.app;
  else if (neu.app) {
    out.app = { ...neu.app };
    for (const [k, v] of Object.entries(old?.app || {})) out.app[k] = typeof v === "boolean" ? v || !!out.app[k] : Math.max(v, out.app[k] || 0);
  }
  return out;
}
