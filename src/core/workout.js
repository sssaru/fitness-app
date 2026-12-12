// Ablauf eines Trainings: starten, Sätze erfassen, abschliessen.
import { progression, doneSets } from './analytics.js';
import { bestE1rm } from './strength.js';
import { e1rm } from './calc.js';
import { uid } from './store.js';

export function startWorkout(state, plan, now = Date.now()) {
  const exercises = plan.exercises.map((pe) => buildExercise(state, pe, now));
  return {
    id: uid(), planId: plan.id, planName: plan.name, kind: plan.kind, start: now,
    cur: 0, restEnd: null, restTotal: 0, exercises,
  };
}

export function buildExercise(state, pe, now = Date.now()) {
  const pr = progression(state.sessions, pe, state.custom, now);
  const sets = [];
  for (let i = 0; i < pe.sets; i++) {
    const prev = pr.prev[i] || pr.prev.filter(Boolean).slice(-1)[0];
    sets.push({
      kg: pr.kg != null ? pr.kg : prev ? prev.kg : '',
      reps: pe.reps,
      done: false,
    });
  }
  return {
    exId: pe.exId, unit: pe.unit || 'x', target: { sets: pe.sets, reps: pe.reps, rest: pe.rest },
    sets, note: '', tip: pr.tip, prev: pr.prev.map((p) => (p ? { kg: p.kg, reps: p.reps } : null)),
  };
}

/** Training abschliessen: nur erledigte Sätze zählen, Bestleistungen markieren. */
export function finishWorkout(state, active, now = Date.now()) {
  const before = bestE1rm(state.sessions);
  const exercises = active.exercises
    .map((ex) => ({ exId: ex.exId, unit: ex.unit, target: ex.target, sets: ex.sets.map((s) => ({ kg: s.kg === '' ? 0 : Number(s.kg), reps: Number(s.reps) || 0, done: !!s.done })), note: ex.note || '' }))
    .filter((ex) => doneSets(ex).length || ex.note);
  let prs = 0;
  const prList = [];
  for (const ex of exercises) {
    if (ex.unit !== 'x') continue;
    const best = Math.max(0, ...doneSets(ex).map((s) => e1rm(s.kg, s.reps)));
    if (best > 0 && before[ex.exId] && best > before[ex.exId] + 0.01) { prs++; prList.push(ex.exId); }
  }
  return {
    session: { id: active.id, planId: active.planId, planName: active.planName, kind: active.kind, start: active.start, end: now, exercises, prs },
    prList,
  };
}
