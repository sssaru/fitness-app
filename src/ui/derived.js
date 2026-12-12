// Abgeleitete Werte aus dem Zustand, die mehrere Bildschirme brauchen.
import { energy } from '../core/calc.js';
import { muscleLevels, strengthRating } from '../core/strength.js';
import { setsByMuscle, sessionsBetween, totalXp, levelInfo } from '../core/analytics.js';
import { addDays } from '../core/dates.js';

export function bodyweight(s) {
  const last = s.body.length ? s.body[s.body.length - 1] : null;
  return Number((last && last.gewicht) || (s.profile && s.profile.weight)) || 0;
}

export function getEnergy(s) {
  return energy(s.profile, s.body);
}

export function getLevels(s, sessions = s.sessions, now = new Date()) {
  const recent = sessionsBetween(sessions, addDays(now, -28), addDays(now, 1));
  return muscleLevels({ manual: s.oneRM, sessions, bw: bodyweight(s), sex: s.profile.sex, recentSets: setsByMuscle(recent, s.custom) });
}

export function getStrength(s) {
  return strengthRating({ manual: s.oneRM, sessions: s.sessions, bw: bodyweight(s), sex: s.profile.sex });
}

export function getLevel(s) {
  return levelInfo(totalXp(s));
}

import { dayTotals } from '../core/foods.js';

/** Tageslog inkl. Ernährungstagebuch (Kalorien, Protein, Wasser aus Getränken). */
export function dayLog(s, day) {
  const log = { ...((s.life || {})[day] || {}) };
  const entries = (s.food || {})[day];
  if (entries && entries.length) {
    const t = dayTotals(entries);
    log.kcal = t.kcal; log.protein = t.p;
    log.waterTotal = Math.round(((log.water || 0) + t.waterMl / 1000) * 100) / 100;
  } else log.waterTotal = log.water || 0;
  return log;
}
