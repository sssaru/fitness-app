// Berechnungen für Kalorien, Makros, 1RM usw. Reine Funktionen.

/** Zahl im Schweizer Format: 12'450 */
export function fmt(n, digits = 0) {
  if (n == null || Number.isNaN(Number(n))) return '–';
  const v = Number(n);
  const [int, dec] = Math.abs(v).toFixed(digits).split('.');
  const s = int.replace(/\B(?=(\d{3})+(?!\d))/g, "'");
  return (v < 0 ? '−' : '') + s + (dec ? '.' + dec : '');
}

/** Gewicht ohne unnötige Nullen: 72.5, 70 */
export function kgStr(n) {
  if (n == null || n === '') return '';
  return String(Math.round(Number(n) * 100) / 100);
}

export const ACTIVITY = { wenig: 1.375, mittel: 1.55, viel: 1.725 };
export const GOAL_ADD = { ab: -400, halten: 0, aufbau: 300 };

/** Grundumsatz nach Mifflin-St Jeor, oder Katch-McArdle, wenn der Körperfettanteil bekannt ist. */
export function bmr({ weight, height, age, sex }, kfa) {
  const w = Number(weight) || 0, h = Number(height) || 0, a = Number(age) || 0;
  if (kfa && kfa > 3 && kfa < 60) return Math.round(370 + 21.6 * w * (1 - kfa / 100));
  return Math.round(10 * w + 6.25 * h - 5 * a + (sex === 'w' ? -161 : 5));
}

export function energy(profile, body) {
  const last = body && body.length ? body[body.length - 1] : null;
  const p = { ...profile, weight: (last && last.gewicht) || profile.weight };
  const base = last && last.bmr ? Math.round(Number(last.bmr)) : bmr(p, last && Number(last.kfa));
  const tdee = Math.round(base * (ACTIVITY[profile.act] || 1.55));
  const add = GOAL_ADD[profile.goal] ?? 0;
  const target = tdee + add;
  const w = Number(p.weight) || 0;
  const h = Number(profile.height) || 0;
  const bmi = h ? w / ((h / 100) ** 2) : 0;
  const protein = Math.round(w * (profile.goal === 'halten' ? 1.6 : 2));
  const fat = Math.round((target * 0.25) / 9);
  const carbs = Math.max(0, Math.round((target - protein * 4 - fat * 9) / 4));
  return {
    bmr: base, tdee, target, add, bmi,
    bmiCat: bmi < 18.5 ? 'Untergewicht' : bmi < 25 ? 'Normalbereich' : bmi < 30 ? 'leicht erhöht' : 'erhöht',
    protein, fat, carbs, water: Math.round(w * 0.035 * 10) / 10,
    goalNote: add > 0 ? '+300 kcal Überschuss für Muskelaufbau' : add < 0 ? '−400 kcal Defizit, ca. 0.4 kg pro Woche' : 'Gewicht halten',
  };
}

/** Geschätztes 1RM nach Epley. */
export function e1rm(kg, reps) {
  kg = Number(kg) || 0; reps = Number(reps) || 0;
  if (!kg || !reps) return 0;
  if (reps === 1) return kg;
  return kg * (1 + Math.min(reps, 12) / 30);
}

export function roundTo(x, step = 2.5) {
  return Math.round(x / step) * step;
}

/** Plattenrechner: Scheiben pro Seite für eine Langhantel. */
export function plates(total, bar = 20, avail = [25, 20, 15, 10, 5, 2.5, 1.25]) {
  let side = (Number(total) - bar) / 2;
  if (!(side > 0)) return [];
  const out = [];
  for (const p of avail) {
    while (side >= p - 1e-9) { out.push(p); side -= p; }
  }
  return out;
}
