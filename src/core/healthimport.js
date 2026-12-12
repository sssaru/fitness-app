// Werte aus Apple Health übernehmen, die ein iOS-Kurzbefehl als Text liefert.
// Format (Zwischenablage oder URL): FITAPP;steps=8432;sleep=7.2;weight=78.1;active=512;rhr=58
const KEYS = { steps: 'steps', schritte: 'steps', sleep: 'sleep', schlaf: 'sleep', weight: 'weight', gewicht: 'weight', active: 'active', aktiv: 'active', rhr: 'rhr', ruhepuls: 'rhr' };

export function parseHealth(text) {
  if (!text) return null;
  const s = String(text).trim();
  if (!/^FITAPP/i.test(s) && !/(steps|schritte)=/i.test(s)) return null;
  const out = {};
  for (const part of s.split(/[;&\n?]/)) {
    const m = part.match(/^\s*([a-zäöü]+)\s*=\s*([\d'.,]+)/i);
    if (!m) continue;
    const k = KEYS[m[1].toLowerCase()];
    if (!k) continue;
    const v = Number(m[2].replace(/'/g, '').replace(',', '.'));
    if (!Number.isFinite(v) || v < 0) continue;
    out[k] = k === 'steps' || k === 'active' || k === 'rhr' ? Math.round(v) : Math.round(v * 10) / 10;
  }
  if (out.sleep > 24) out.sleep = Math.round((out.sleep / 60) * 10) / 10; // Minuten → Stunden
  return Object.keys(out).length ? out : null;
}

/** Werte in den Zustand übernehmen. Gibt die Zustandsänderung zurück. */
export function applyHealth(state, vals, day) {
  const life = { ...state.life };
  const log = { ...(life[day] || {}) };
  if (vals.steps != null) log.steps = vals.steps;
  if (vals.sleep != null && vals.sleep > 0) log.sleep = vals.sleep;
  if (vals.rhr) log.rhr = vals.rhr;
  if (vals.active != null) log.active = vals.active;
  log.healthAt = Date.now();
  life[day] = log;
  const patch = { life };
  if (vals.weight > 25) {
    const body = state.body.slice();
    const i = body.findIndex((b) => b.date === day);
    if (i >= 0) body[i] = { ...body[i], gewicht: vals.weight };
    else body.push({ date: day, gewicht: vals.weight });
    body.sort((a, b) => a.date.localeCompare(b.date));
    patch.body = body;
    patch.profile = { ...state.profile, weight: body[body.length - 1].gewicht };
  }
  return patch;
}
