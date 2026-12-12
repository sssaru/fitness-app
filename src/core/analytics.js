// Auswertungen: Wochenanalyse, Vorschlag, Progression, XP/Level, Lebensqualität, To-dos.
import { getExercise, GROUPS, MUSCLES } from './exercises.js';
import { addDays, dayKey, daysBetween, fromKey, startOfWeek, weekday } from './dates.js';
import { roundTo } from './calc.js';

export const doneSets = (ex) => ex.sets.filter((s) => s.done);

export function sessionVolume(s) {
  let v = 0;
  for (const ex of s.exercises) {
    if (ex.unit && ex.unit !== 'x') continue;
    for (const st of doneSets(ex)) v += (Number(st.kg) || 0) * (Number(st.reps) || 0);
  }
  return v;
}

export function sessionSetCount(s) {
  return s.exercises.reduce((a, ex) => a + doneSets(ex).length, 0);
}

export function sessionMinutes(s) {
  return s.end && s.start ? Math.max(1, Math.round((s.end - s.start) / 60000)) : 0;
}

/** Sätze pro Muskel: Hauptmuskel zählt 1, Nebenmuskeln 0.5. */
export function setsByMuscle(sessions, custom = []) {
  const out = Object.fromEntries(Object.keys(MUSCLES).map((m) => [m, 0]));
  for (const s of sessions) {
    for (const ex of s.exercises) {
      const n = doneSets(ex).length;
      if (!n) continue;
      const m = getExercise(ex.exId, custom).muscles;
      m.forEach((k, i) => { out[k] = (out[k] || 0) + n * (i === 0 ? 1 : 0.5); });
    }
  }
  return out;
}

/** Sätze pro Gruppe: pro Satz zählt die Gruppe des Hauptmuskels 1, andere berührte Gruppen 0.5. */
export function groupSets(sessions, custom = []) {
  const gOf = {};
  for (const [g, ms] of Object.entries(GROUPS)) ms.forEach((m) => { gOf[m] = g; });
  const out = Object.fromEntries(Object.keys(GROUPS).map((g) => [g, 0]));
  for (const s of sessions) {
    for (const ex of s.exercises) {
      const n = doneSets(ex).length;
      if (!n) continue;
      const m = getExercise(ex.exId, custom).muscles;
      const touched = {};
      m.forEach((k, i) => { const g = gOf[k]; if (g) touched[g] = Math.max(touched[g] || 0, i === 0 ? 1 : 0.5); });
      for (const [g, w] of Object.entries(touched)) out[g] += n * w;
    }
  }
  return Object.entries(out).map(([name, sets]) => ({ name, sets: Math.round(sets) }));
}

export function sessionsBetween(sessions, from, to) {
  return sessions.filter((s) => s.start >= +from && s.start < +to);
}

export function isLightSession(s) {
  return s.kind === 'cardio' || s.kind === 'home';
}

export function weekStats(sessions, weekStart, custom = []) {
  const ws = sessionsBetween(sessions, weekStart, addDays(weekStart, 7));
  const byM = setsByMuscle(ws, custom);
  const groups = groupSets(ws, custom);
  const minutes = ws.reduce((a, s) => a + sessionMinutes(s), 0);
  const weak = groups.filter((g) => g.sets < 10).sort((a, b) => a.sets - b.sets);
  return {
    sessions: ws,
    count: ws.length,
    volume: ws.reduce((a, s) => a + sessionVolume(s), 0),
    minutes,
    avg: ws.length ? Math.round(minutes / ws.length) : 0,
    xp: ws.reduce((a, s) => a + sessionXp(s), 0),
    groups,
    byMuscle: byM,
    weak,
    days: [0, 1, 2, 3, 4, 5, 6].map((i) => {
      const d = addDays(weekStart, i);
      const list = ws.filter((s) => dayKey(s.start) === dayKey(d));
      return { date: d, trained: list.length > 0, light: list.length > 0 && list.every(isLightSession) };
    }),
  };
}

export function focusTip(stats) {
  const w = stats.weak.filter((g) => g.name !== 'Bauch' || stats.weak.length === 1);
  if (!stats.count) return { focus: '–', tip: 'Diese Woche noch kein Training erfasst. Starte mit dem Vorschlag auf dem Dashboard.' };
  if (!stats.weak.length) return { focus: 'Alles im Ziel', tip: 'Jede Muskelgruppe hat mindestens 10 Sätze. Stark!' };
  const names = stats.weak.slice(0, 2).map((g) => g.name);
  const parts = stats.weak.slice(0, 2).map((g) => g.name + ' ' + g.sets + (g.sets === 1 ? ' Satz' : ' Sätze'));
  return {
    focus: names.join(' & '),
    tip: parts.join(', ') + '. Ziel sind etwa 10 Sätze pro Muskelgruppe und Woche.' + (w.some((g) => g.name === 'Beine') ? ' Hol einen Beintag nach.' : ''),
  };
}

/** Trainingsvorschlag: der Split-Tag, dessen Muskeln am längsten geruht haben. */
export function suggestion(plans, sessions, now = new Date()) {
  const split = plans.filter((p) => p.kind === 'split' && p.exercises.length);
  const last = (planId) => {
    const s = sessions.filter((x) => x.planId === planId).sort((a, b) => b.start - a.start)[0];
    return s ? daysBetween(s.start, now) : null;
  };
  const trainedToday = sessions.some((s) => dayKey(s.start) === dayKey(now));
  let best = null;
  for (const p of split) {
    const d = last(p.id);
    const score = d == null ? 999 : d;
    if (!best || score > best.score) best = { plan: p, score, days: d };
  }
  const why = (p, d) => {
    if (d == null) return p.name + ' hast du hier noch nie trainiert. Ein guter Start!';
    if (d === 0) return 'Heute schon trainiert. Gönn diesen Muskeln Erholung.';
    if (d === 1) return 'Zuletzt gestern trainiert. Besser noch einen Tag Pause.';
    return 'Letztes ' + p.name + '-Training vor ' + d + ' Tagen. Gut erholt.';
  };
  return {
    best: best && best.plan,
    trainedToday,
    reasonFor: (p) => (p.kind === 'cardio' ? 'Lockere 30 Minuten halten das Herz fit und stören die Erholung kaum.' : why(p, last(p.id))),
  };
}

/** Letzte Ausführung einer Übung (vor der aktuellen Einheit). */
export function lastPerformance(sessions, exId, beforeTs = Infinity) {
  const list = sessions.filter((s) => s.start < beforeTs).sort((a, b) => b.start - a.start);
  for (const s of list) {
    const ex = s.exercises.find((e) => e.exId === exId && doneSets(e).length);
    if (ex) return { session: s, ex };
  }
  return null;
}

function step(exId, custom) {
  const ex = getExercise(exId, custom);
  if (['kniebeugen', 'kreuzheben', 'beinpresse', 'rumaenisches-kreuzheben', 'hip-thrust'].includes(exId)) return 5;
  if (ex.cat === 'Arme' || exId === 'seitheben' || exId === 'face-pulls') return 1;
  return 2.5;
}

/**
 * Doppelte Progression: Alle Sätze mit Ziel-Wdh. geschafft → Gewicht erhöhen.
 * Liefert vorgeschlagenes Gewicht und einen Tipp.
 */
export function progression(sessions, planEx, custom = [], beforeTs = Infinity) {
  const lp = lastPerformance(sessions, planEx.exId, beforeTs);
  if (!lp) return { kg: null, tip: null, prev: [] };
  const sets = doneSets(lp.ex);
  const prev = lp.ex.sets.map((s) => (s.done ? s : null));
  if (planEx.unit && planEx.unit !== 'x') {
    const all = sets.every((s) => Number(s.reps) >= planEx.reps);
    return { kg: null, prev, tip: all ? { up: true, text: 'Letztes Mal alles geschafft. Probier ' + (planEx.unit === 's' ? '5 s' : '5 Min.') + ' länger.' } : null };
  }
  const top = Math.max(...sets.map((s) => Number(s.kg) || 0));
  if (!top) {
    const all = sets.length >= planEx.sets && sets.every((s) => Number(s.reps) >= planEx.reps);
    return { kg: null, prev, tip: all ? { up: true, text: 'Alle Sätze geschafft. Nimm eine schwerere Variante oder 2 Wdh. mehr.' } : null };
  }
  const work = sets.filter((s) => Number(s.kg) === top);
  const hit = work.length >= planEx.sets && work.every((s) => Number(s.reps) >= planEx.reps);
  const st = step(planEx.exId, custom);
  if (hit) {
    const next = roundTo(top + st, st === 1 ? 1 : 1.25);
    return { kg: next, prev, tip: { up: true, text: 'Letztes Mal ' + planEx.sets + ' × ' + planEx.reps + ' mit ' + top + ' kg geschafft. Heute ' + next + ' kg probieren. Schaffst du weniger Wdh., bleib dabei, bis ' + planEx.reps + ' klappen.' } };
  }
  // Zweimal in Folge deutlich verfehlt → leichter Deload
  const lp2 = lastPerformance(sessions, planEx.exId, lp.session.start);
  const missBy = (exs) => planEx.reps - Math.min(...doneSets(exs).map((s) => Number(s.reps) || 0));
  if (lp2 && missBy(lp.ex) >= 3 && missBy(lp2.ex) >= 3) {
    const d = roundTo(top * 0.9, 2.5);
    return { kg: d, prev, tip: { up: false, text: 'Zweimal in Folge deutlich unter dem Ziel. Geh auf ' + d + ' kg zurück und baue sauber wieder auf.' } };
  }
  return { kg: top, prev, tip: { up: false, text: 'Bleib bei ' + top + ' kg, bis du ' + planEx.sets + ' × ' + planEx.reps + ' schaffst.' } };
}

/** Übungen, bei denen eine Steigerung fällig ist (für das Dashboard). */
export function dueProgressions(plans, sessions, custom = []) {
  const out = [];
  for (const p of plans) {
    for (const pe of p.exercises) {
      if (pe.unit && pe.unit !== 'x') continue;
      const r = progression(sessions, pe, custom);
      if (r.tip && r.tip.up && r.kg) out.push({ name: getExercise(pe.exId, custom).name, text: r.tip.text, kg: r.kg });
    }
  }
  return out;
}

// ---------- XP & Level ----------
export const XP = { set: 10, workout: 40, pr: 25, measurement: 40, todo: 5, life: 10 };

export function sessionXp(s) {
  return sessionSetCount(s) * XP.set + XP.workout + (s.prs || 0) * XP.pr;
}

export function totalXp(state) {
  let xp = 0;
  for (const s of state.sessions) xp += sessionXp(s);
  xp += (state.body || []).length * XP.measurement;
  xp += Object.keys(state.todoDone || {}).length * XP.todo;
  xp += Object.keys(state.life || {}).length * XP.life;
  return xp;
}

const TITLES = ['Neuling', 'Rookie', 'Anpacker', 'Durchzieher', 'Gewichtheber', 'Kraftpaket', 'Eisenbeisser', 'Stahlkoloss', 'Titan', 'Gigant', 'Legende'];

/** XP, die man insgesamt für Level L braucht (Level 1 = 0). */
export function xpForLevel(L) {
  return 50 * (L - 1) * L;
}

export function levelInfo(xp) {
  let L = 1;
  while (xp >= xpForLevel(L + 1)) L++;
  const lo = xpForLevel(L), hi = xpForLevel(L + 1);
  return { level: L, title: TITLES[Math.min(TITLES.length - 1, L - 1)], xp, lo, hi, into: xp - lo, need: hi - xp, pct: Math.round(((xp - lo) / (hi - lo)) * 100) };
}

/** Wochen in Serie mit erreichtem Wochenziel. */
export function weekStreak(sessions, goal, now = new Date()) {
  let ws = startOfWeek(now);
  let n = 0;
  const count = (w) => sessionsBetween(sessions, w, addDays(w, 7)).length;
  if (count(ws) >= goal) n++;
  ws = addDays(ws, -7);
  while (count(ws) >= goal) { n++; ws = addDays(ws, -7); }
  return n;
}

// ---------- Lebensqualität ----------
const clamp = (x) => Math.max(0, Math.min(100, Math.round(x)));

export function lifeScore({ partialDay = false, log = {}, energyTarget, protein, weekCount, weeklyGoal, stepGoal, waterGoal }) {
  const f = [];
  if (log.sleep != null && log.sleep !== '') {
    const sl = Number(log.sleep);
    f.push({ key: 'sleep', name: 'Schlaf', value: sl.toFixed(1) + ' Std. · Ziel 7–9', score: clamp(sl >= 7 && sl <= 9 ? 90 + (sl - 7) * 5 : sl < 7 ? 90 - (7 - sl) * 18 : 90 - (sl - 9) * 10), w: 0.25 });
  }
  if (log.steps) f.push({ key: 'steps', name: 'Bewegung', value: fmtInt(log.steps) + ' Schritte · Ziel ' + fmtInt(stepGoal), score: clamp((log.steps / stepGoal) * 100), w: 0.2 });
  if (log.kcal && !(partialDay && log.kcal < energyTarget * 1.05)) {
    const dev = Math.abs(log.kcal - energyTarget) / energyTarget;
    let sc = clamp(100 - dev * 250);
    if (log.protein) sc = clamp(sc * 0.6 + Math.min(100, (log.protein / protein) * 100) * 0.4);
    f.push({ key: 'food', name: 'Ernährung', value: fmtInt(log.kcal) + ' / ' + fmtInt(energyTarget) + ' kcal' + (log.protein ? ' · Protein ' + log.protein + ' / ' + protein + ' g' : ''), score: sc, w: 0.2 });
  }
  f.push({ key: 'train', name: 'Training', value: weekCount + ' von ' + weeklyGoal + ' Einheiten diese Woche', score: clamp((weekCount / weeklyGoal) * 100), w: 0.15 });
  if (log.rhr) f.push({ key: 'rec', name: 'Erholung', value: 'Ruhepuls ' + log.rhr, score: clamp(100 - Math.max(0, log.rhr - 50) * 2), w: 0.1 });
  if (log.water != null || log.mood) {
    const ws = clamp(((log.water || 0) / waterGoal) * 100);
    const ms = (log.mood || 3) * 20;
    f.push({ key: 'wm', name: 'Wasser & Stimmung', value: (log.water || 0) + ' l' + (log.mood ? ' · Stimmung ' + log.mood + '/5' : ''), score: Math.round((ws + ms) / 2), w: 0.1 });
  }
  const W = f.reduce((a, x) => a + x.w, 0);
  const score = W ? clamp(f.reduce((a, x) => a + x.score * x.w, 0) / W) : 0;
  return { score, factors: f, rating: score >= 85 ? 'Ausgezeichnet' : score >= 70 ? 'Gut' : score >= 55 ? 'Okay' : 'Ausbaufähig' };
}

function fmtInt(n) {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "'");
}

// ---------- To-dos ----------
/** Kommt das To-do an diesem Tag vor? */
export function todoOn(todo, date) {
  const k = dayKey(date);
  const start = todo.date || '2000-01-01';
  if (k < start) return false;
  if (todo.until && k > todo.until) return false;
  switch (todo.repeat) {
    case 'daily': return true;
    case 'weekly': return weekday(date) === weekday(fromKey(start));
    case 'monthly': return new Date(date).getDate() === fromKey(start).getDate();
    default: return k === start;
  }
}

export function todosOn(todos, date) {
  return todos.filter((t) => todoOn(t, date)).sort((a, b) => (a.time || '99').localeCompare(b.time || '99'));
}
