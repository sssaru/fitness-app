// Kraft-Rating: 1RM im Verhältnis zum Körpergewicht, eingeteilt in 5 Stufen.
import { e1rm } from './calc.js';

export const LEVELS = ['Anfänger', 'Einsteiger', 'Fortgeschritten', 'Profi', 'Elite'];
export const LEVEL_SHORT = ['Anf.', 'Einst.', 'Fortg.', 'Profi', 'Elite'];
export const LEVEL_COLORS = ['#9AA0AA', '#6FA0E8', '#5FA3FF', '#93C2FF', '#BFDBFE'];
export const LEVEL_FILLS = ['#2A3346', '#1E4A8C', '#2F6FDB', '#5FA3FF', '#BFDBFE'];
// ungefährer Anteil Trainierender, die man auf dieser Stufe übertrifft
const PCTS = [5, 20, 50, 80, 95];

// Schwellen (1RM / Körpergewicht) für Männer; Frauen ca. 65 %
export const LIFTS = [
  { key: 'bank', exId: 'bankdruecken', name: 'Bankdrücken', t: [0.5, 0.75, 1.0, 1.5, 2.0] },
  { key: 'squat', exId: 'kniebeugen', name: 'Kniebeugen', t: [0.75, 1.25, 1.5, 2.25, 2.75] },
  { key: 'dead', exId: 'kreuzheben', name: 'Kreuzheben', t: [1.0, 1.5, 2.0, 2.5, 3.0] },
  { key: 'ohp', exId: 'schulterdruecken', name: 'Schulterdrücken', t: [0.35, 0.55, 0.75, 1.0, 1.4] },
  { key: 'row', exId: 'langhantelrudern', name: 'Langhantelrudern', t: [0.5, 0.75, 1.0, 1.5, 1.75] },
];

// Zusätzliche Übungen, die nur für die Muskel-Map zählen
const EXTRA = [
  { key: 'hip', exId: 'hip-thrust', name: 'Hip Thrust', t: [0.75, 1.25, 1.75, 2.5, 3.0] },
  { key: 'curl', exId: 'bizepscurls', name: 'Bizepscurls', t: [0.2, 0.4, 0.6, 0.85, 1.1] },
  { key: 'legcurl', exId: 'beinbeuger', name: 'Beinbeuger', t: [0.3, 0.5, 0.7, 1.0, 1.3] },
  { key: 'calf', exId: 'wadenheben', name: 'Wadenheben', t: [0.5, 1.0, 1.5, 2.0, 2.5] },
  { key: 'triceps', exId: 'trizepsdruecken-kabel', name: 'Trizepsdrücken', t: [0.2, 0.35, 0.5, 0.7, 0.9] },
];

const MUSCLE_LIFT = {
  brust: 'bank', schultern: 'ohp', ruecken: 'row', unten: 'dead', quad: 'squat',
  gesaess: 'hip', bizeps: 'curl', beinbeuger: 'legcurl', waden: 'calf', trizeps: 'triceps',
};

/** Position 0–5 auf der Skala. */
export function score(ratio, t) {
  if (!(ratio > 0)) return 0;
  let p;
  if (ratio <= t[0]) p = (ratio / t[0]) * 0.5;
  else if (ratio >= t[4]) p = 4.5 + Math.min(0.49, (ratio - t[4]) / t[4]);
  else { let i = 0; while (ratio > t[i + 1]) i++; p = i + 0.5 + (ratio - t[i]) / (t[i + 1] - t[i]); }
  return Math.min(4.99, p);
}

function scaled(t, sex) {
  return sex === 'w' ? t.map((x) => x * 0.65) : t;
}

/** Bestes geschätztes 1RM pro Übung aus allen Trainings. */
export function bestE1rm(sessions) {
  const best = {};
  for (const s of sessions) {
    for (const ex of s.exercises) {
      if (ex.unit && ex.unit !== 'x') continue;
      for (const st of ex.sets) {
        if (!st.done) continue;
        const v = e1rm(st.kg, st.reps);
        if (v > (best[ex.exId] || 0)) best[ex.exId] = v;
      }
    }
  }
  return best;
}

export function rateLift(def, kg, bw, sex) {
  const t = scaled(def.t, sex);
  const r = bw ? kg / bw : 0;
  const p = score(r, t);
  const idx = Math.min(4, Math.floor(p));
  const nextIdx = idx + 1;
  let next = 'Top-Niveau';
  if (nextIdx <= 4 && r < t[nextIdx]) next = 'noch ' + Math.max(2.5, Math.ceil((t[nextIdx] * bw - kg) / 2.5) * 2.5) + ' kg bis ' + LEVELS[nextIdx];
  return { p, idx, level: LEVELS[idx], color: LEVEL_COLORS[idx], ratio: r, next, pos: Math.round((p / 5) * 100) };
}

/** Kraft-Rating aller Hauptübungen. manual: { bank: kg, ... } */
export function strengthRating({ manual = {}, sessions = [], bw, sex }) {
  const est = bestE1rm(sessions);
  const lifts = LIFTS.map((d) => {
    const m = Number(manual[d.key]) || 0;
    const e = Math.round((est[d.exId] || 0) * 2) / 2;
    const kg = Math.max(m, e);
    return { ...d, manual: m, est: e, kg, ...rateLift(d, kg, bw, sex) };
  });
  const rated = lifts.filter((l) => l.kg > 0);
  if (!rated.length) return { lifts, overall: null };
  const avg = rated.reduce((a, l) => a + l.p, 0) / rated.length;
  const oi = Math.min(4, Math.floor(avg));
  const lo = PCTS[oi], hi = oi < 4 ? PCTS[oi + 1] : 99;
  return {
    lifts,
    overall: { level: LEVELS[oi], idx: oi, pct: Math.round(lo + (hi - lo) * (avg - oi)), score: Math.round(avg * 20) },
  };
}

/**
 * Level jeder Muskelgruppe (0–4). Basis: Kraft der passenden Übung, sonst Trainingsvolumen
 * der letzten 4 Wochen (Sätze).
 */
export function muscleLevels({ manual = {}, sessions = [], bw, sex, recentSets = {} }) {
  const est = bestE1rm(sessions);
  const defs = Object.fromEntries([...LIFTS, ...EXTRA].map((d) => [d.key, d]));
  const out = {};
  for (const [m, key] of Object.entries(MUSCLE_LIFT)) {
    const d = defs[key];
    const kg = Math.max(Number(manual[key]) || 0, est[d.exId] || 0);
    if (kg > 0 && bw) {
      const r = rateLift(d, kg, bw, sex);
      out[m] = { idx: r.idx, p: r.p, basis: d.name + ' ' + (kg / bw).toFixed(2) + ' × KG', byStrength: true };
    } else {
      const n = recentSets[m] || 0; // Sätze in 4 Wochen
      const idx = n >= 100 ? 4 : n >= 60 ? 3 : n >= 30 ? 2 : n >= 10 ? 1 : 0;
      out[m] = { idx, p: idx, basis: Math.round(n) + ' Sätze in 4 Wochen', byStrength: false };
    }
  }
  // Bauch hat keine Kraftübung
  const nb = recentSets.bauch || 0;
  const ib = nb >= 100 ? 4 : nb >= 60 ? 3 : nb >= 30 ? 2 : nb >= 10 ? 1 : 0;
  out.bauch = { idx: ib, p: ib, basis: Math.round(nb) + ' Sätze in 4 Wochen', byStrength: false };
  return out;
}
