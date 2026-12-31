// Racha con escudo, igual que la app (rust/core/src/streak.rs): uno por semana (lunes a domingo), no se acumula.
// El primer día fallado de la semana no rompe la racha ni suma; el segundo la reinicia.
export const SHIELD_FROM = "2026-12-28";   // los fallos anteriores no se salvan
const shift = (d, n) => new Date(Date.parse(d) + n * 86400e3).toISOString().slice(0, 10);
const monday = (d) => shift(d, -((new Date(d).getUTCDay() + 6) % 7));
const free = (d, sh) => d >= SHIELD_FROM && !(sh && monday(sh) === monday(d));

/** ¿Sigue viva la racha entre el último día contado (sd) y hoy? sh = último día salvado. Hoy no cuenta como fallado. */
export function bridge(sd, sh, today) {
  if (!sd) return { ok: false, sh };
  for (let d = shift(sd, 1); d < today; d = shift(d, 1)) {
    if (!free(d, sh)) return { ok: false, sh };
    sh = d;
  }
  return { ok: true, sh };
}

/** Racha que se muestra: r = {streak, sd, sh}. */
export const streakNow = (r, today) => (r && r.sd && bridge(r.sd, r.sh, today).ok ? r.streak : 0);

/** Racha contada desde cero con los días guardados (have = Set de días con el mínimo), hasta 35 atrás. */
export function recount(have, today) {
  let n = 0, sh = null;
  for (let i = -35; i <= 0; i++) {
    const d = shift(today, i);
    if (have.has(d)) n++;
    else if (n && i < 0) { if (free(d, sh)) sh = d; else n = 0; }
  }
  return { n, sh };
}
