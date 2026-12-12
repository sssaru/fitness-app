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
