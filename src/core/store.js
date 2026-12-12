// Zentraler Zustand der App. Speicher-Adapter ist austauschbar
// (Web: localStorage, später nativ: AsyncStorage / SQLite).
import { DEFAULT_PLANS, HOME_PROGRAMS, DEFAULT_TODOS } from './programs.js';

export const SCHEMA_VERSION = 1;

export function initialState() {
  return {
    version: SCHEMA_VERSION,
    profile: null, // { name, age, height, weight, sex, act, goal, weeklyGoal, stepGoal }
    plans: [...DEFAULT_PLANS, ...HOME_PROGRAMS].map((p) => JSON.parse(JSON.stringify(p))),
    notes: {}, // exId -> dauerhafte Notiz
    custom: [], // eigene Übungen
    sessions: [], // abgeschlossene Trainings
    active: null, // laufendes Training
    oneRM: {}, // manuell eingetragene 1RM (bank, squat, dead, ohp, row)
    body: [], // Körpermessungen
    todos: DEFAULT_TODOS.map((t) => ({ ...t })),
    todoDone: {}, // 'todoId|JJJJ-MM-TT' -> true
    life: {}, // 'JJJJ-MM-TT' -> { sleep, steps, water, mood, kcal, protein, rhr }
    seenLevels: {}, // Muskel -> zuletzt gesehenes Level (für Level-up)
    food: {}, // 'JJJJ-MM-TT' -> [{ name, meal, grams, kcal, p, c, f, drink }]
    myFoods: [], // eigene Lebensmittel
    healthSetup: false, // Kurzbefehl schon einmal genutzt
  };
}

/** Ältere Stände auf das aktuelle Schema bringen. */
export function migrate(s) {
  const base = initialState();
  const out = { ...base, ...s };
  for (const k of Object.keys(base)) if (out[k] == null && base[k] != null && k !== 'profile' && k !== 'active') out[k] = base[k];
  out.version = SCHEMA_VERSION;
  return out;
}

export function createStore(adapter) {
  let state = migrate(adapter.load() || {});
  const subs = new Set();
  let timer = null;
  const persist = () => {
    clearTimeout(timer);
    timer = setTimeout(() => adapter.save(state), 150);
  };
  return {
    get: () => state,
    set(update) {
      const next = typeof update === 'function' ? update(state) : update;
      state = { ...state, ...next };
      persist();
      subs.forEach((f) => f(state));
    },
    replace(newState) {
      state = migrate(newState);
      adapter.save(state);
      subs.forEach((f) => f(state));
    },
    flush: () => { clearTimeout(timer); adapter.save(state); },
    subscribe(f) { subs.add(f); return () => subs.delete(f); },
  };
}

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
