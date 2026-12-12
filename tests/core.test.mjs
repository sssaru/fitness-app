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

import { complete, rate, healthReport, METRICS, GROUPS } from '../src/core/bodycomp.js';
import { FOODS, portionValues, dayTotals, searchFoods, fromOpenFoodFacts } from '../src/core/foods.js';
import { parseHealth, applyHealth } from '../src/core/healthimport.js';

test('körperanalyse', () => {
  const m = complete({ gewicht: 80, kfa: 15, izw: 28, ezw: 17.4, smm: 37, visz: 6 }, profile);
  assert.equal(m.bmi, 24.7);
  assert.equal(m.fettKg, 12);
  assert.equal(m.ffm, 68);
  assert.equal(m.wasserL, 45.4);
  assert.equal(m.ecw, 0.383);
  assert.equal(rate('kfa', m, profile), 2);
  assert.equal(rate('ecw', m, profile), 3);
  assert.equal(rate('visz', m, profile), 2);
  assert.equal(rate('leanArmR', { leanArmR: 4, leanArmL: 3.5 }, profile), 0);
  for (const g of GROUPS) for (const k of g.keys) assert.ok(METRICS[k], k);
  const h = healthReport({ profile, body: [{ date: '2026-12-10', ...m }], life: {}, weekCounts: [3, 3, 4, 2] });
  assert.ok(h.healthAge < 27, String(h.healthAge));
  assert.ok(h.score > 50);
});

test('ernährung', () => {
  const hf = searchFoods('hafer', FOODS)[0];
  assert.equal(hf.name, 'Haferflocken');
  assert.equal(portionValues(hf, 50).kcal, 186);
  const w = FOODS.find((f) => f.name === 'Wasser');
  const t = dayTotals([{ ...portionValues(hf, 50), grams: 50 }, { ...portionValues(w, 500), grams: 500, drink: true }]);
  assert.equal(t.kcal, 186);
  assert.equal(t.waterMl, 500);
  const off = fromOpenFoodFacts({ products: [{ code: '1', product_name: 'Test', brands: 'X', nutriments: { 'energy-kcal_100g': 100, proteins_100g: 5 } }] });
  assert.equal(off[0].kcal, 100);
});

test('health-import', () => {
  const v = parseHealth('FITAPP;steps=8432;weight=78,1 kg;sleep=432');
  assert.deepEqual(v, { steps: 8432, weight: 78.1, sleep: 7.2 });
  assert.equal(parseHealth('hallo'), null);
  const st = { ...initialState(), profile };
  const patch = applyHealth(st, v, '2026-12-12');
  assert.equal(patch.life['2026-12-12'].steps, 8432);
  assert.equal(patch.body[0].gewicht, 78.1);
});
