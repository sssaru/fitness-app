import assert from 'node:assert/strict';
import { test } from 'node:test';
import { initialState } from '../src/core/store.js';
import { energy, plates, fmt } from '../src/core/calc.js';
import { strengthRating, muscleLevels } from '../src/core/strength.js';
import { startWorkout, finishWorkout } from '../src/core/workout.js';
import { weekStats, focusTip, suggestion, progression, levelInfo, totalXp, lifeScore, todoOn, weekStreak } from '../src/core/analytics.js';
import { startOfWeek, addDays } from '../src/core/dates.js';

const profile = { name: 'Test', age: 27, height: 180, weight: 78, sex: 'm', act: 'mittel', goal: 'aufbau', weeklyGoal: 4, stepGoal: 10000 };

test('energie', () => {
  const e = energy(profile, []);
  assert.equal(e.bmr, 1775);
  assert.equal(e.target, Math.round(1775 * 1.55) + 300);
  assert.equal(fmt(12450), "12'450");
});

test('plattenrechner', () => {
  assert.deepEqual(plates(72.5), [25, 1.25]);
  assert.deepEqual(plates(20), []);
});

test('training, progression, xp', () => {
  let st = { ...initialState(), profile };
  const push = st.plans.find((p) => p.id === 'push');
  const t0 = new Date(2026, 11, 7, 18).getTime();
  let a = startWorkout(st, push, t0);
  a.exercises[0].sets.forEach((s) => { s.kg = 70; s.reps = 8; s.done = true; });
  let { session } = finishWorkout(st, a, t0 + 3600e3);
  st = { ...st, sessions: [session] };
  const pr = progression(st.sessions, push.exercises[0], [], Infinity);
  assert.equal(pr.kg, 72.5);
  assert.ok(pr.tip.up);
  a = startWorkout(st, push, t0 + 2 * 86400e3);
  assert.equal(a.exercises[0].sets[0].kg, 72.5);
  a.exercises[0].sets.forEach((s) => { s.done = true; });
  const r = finishWorkout(st, a, t0 + 2 * 86400e3 + 3000e3);
  assert.equal(r.session.prs, 1);
  st = { ...st, sessions: [...st.sessions, r.session] };
  const ws = weekStats(st.sessions, startOfWeek(new Date(t0)));
  assert.equal(ws.count, 2);
  assert.equal(ws.volume, 70 * 8 * 4 + 72.5 * 8 * 4);
  assert.ok(focusTip(ws).focus.length);
  const xp = totalXp(st);
  assert.equal(xp, 8 * 10 + 80 + 25);
  assert.equal(levelInfo(0).level, 1);
  assert.equal(levelInfo(100).level, 2);
  const sug = suggestion(st.plans, st.sessions, new Date(t0 + 3 * 86400e3));
  assert.ok(['pull', 'beine'].includes(sug.best.id));
  const sr = strengthRating({ manual: { squat: 110 }, sessions: st.sessions, bw: 78, sex: 'm' });
  assert.ok(sr.lifts[0].kg > 90);
  assert.ok(sr.overall);
  const ml = muscleLevels({ sessions: st.sessions, bw: 78, sex: 'm', recentSets: ws.byMuscle });
  assert.equal(Object.keys(ml).length, 11);
});

test('to-dos & leben & serie', () => {
  const d = new Date(2026, 11, 10);
  assert.ok(todoOn({ repeat: 'weekly', date: '2026-12-03' }, d));
  assert.ok(!todoOn({ repeat: 'once', date: '2026-12-03' }, d));
  assert.ok(todoOn({ repeat: 'monthly', date: '2026-11-10' }, d));
  const l = lifeScore({ log: { sleep: 7, steps: 10000, water: 2.7, mood: 5 }, energyTarget: 3000, protein: 156, weekCount: 4, weeklyGoal: 4, stepGoal: 10000, waterGoal: 2.7 });
  assert.ok(l.score >= 90, String(l.score));
  assert.equal(weekStreak([], 3), 0);
});
