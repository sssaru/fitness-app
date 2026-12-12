import { html, useState, store, num } from '../lib.js';
import { energy, fmt } from '../../core/calc.js';

export function Onboarding({ edit, onDone }) {
  const p0 = store.get().profile || {};
  const [s, setS] = useState({
    step: 1, name: p0.name || '', age: p0.age || '', height: p0.height || '', weight: p0.weight || '',
    sex: p0.sex || 'm', act: p0.act || 'mittel', goal: p0.goal || 'aufbau',
  });
  const set = (k) => (e) => setS({ ...s, [k]: e.target.value });
  const opts = (key, list) => html`<div class="seg">${list.map(([v, label]) => html`<button type="button" class=${s[key] === v ? 'on' : ''} onClick=${() => setS({ ...s, [key]: v })}>${label}</button>`)}</div>`;
  const valid = s.name.trim() && num(s.age) > 9 && num(s.height) > 100 && num(s.weight) > 25;
  const profile = { ...p0, name: s.name.trim(), age: num(s.age), height: num(s.height), weight: num(s.weight), sex: s.sex, act: s.act, goal: s.goal, weeklyGoal: p0.weeklyGoal || 4, stepGoal: p0.stepGoal || 10000 };
  const save = () => {
    store.set({ profile: { ...profile, createdAt: p0.createdAt || Date.now() } });
    if (onDone) onDone();
  };

  if (s.step === 1) {
    return html`<main class="screen no-tab">
      <div class="lbl">${edit ? 'Profil' : 'Willkommen'}</div>
      <h1>${edit ? 'Deine Angaben' : 'Erzähl uns kurz von dir'}</h1>
      <p class="soft" style="line-height:1.5">Damit berechnen wir deinen Kalorienbedarf und passen Tipps an dich an. Alles bleibt nur auf deinem iPhone gespeichert.</p>
      <label class="f">Name<input class="inp" value=${s.name} onInput=${set('name')} autocomplete="given-name" /></label>
      <div class="grid3">
        <label class="f">Alter<input class="inp" type="number" inputmode="numeric" value=${s.age} onInput=${set('age')} /></label>
        <label class="f">Grösse (cm)<input class="inp" type="number" inputmode="numeric" value=${s.height} onInput=${set('height')} /></label>
        <label class="f">Gewicht (kg)<input class="inp" type="text" inputmode="decimal" value=${s.weight} onInput=${set('weight')} /></label>
      </div>
      <div class="stack"><span class="lbl">Geschlecht</span>${opts('sex', [['m', 'Mann'], ['w', 'Frau']])}</div>
      <div class="stack"><span class="lbl">Wie aktiv bist du im Alltag?</span>${opts('act', [['wenig', 'Wenig'], ['mittel', 'Mittel'], ['viel', 'Viel']])}</div>
      <div class="stack"><span class="lbl">Dein Ziel</span>${opts('goal', [['ab', 'Abnehmen'], ['halten', 'Halten'], ['aufbau', 'Aufbauen']])}</div>
      <button class="btn" disabled=${!valid} onClick=${() => setS({ ...s, step: 2 })}>Analyse erstellen</button>
      ${!valid ? html`<p class="xs muted" style="text-align:center">Bitte Name, Alter, Grösse und Gewicht ausfüllen.</p>` : null}
    </main>`;
  }

  const e = energy(profile, store.get().body);
  return html`<main class="screen no-tab">
    <div class="lbl">Deine Analyse</div>
    <h1>Hallo ${profile.name}, so sieht es aus</h1>
    <section class="hero">
      <div class="small" style="font-weight:600">Empfohlene Kalorien pro Tag</div>
      <div class="t">${fmt(e.target)} kcal</div>
      <div class="small" style="font-weight:600">${e.goalNote}</div>
    </section>
    <div class="grid2">
      <div class="card"><div class="lbl">Grundumsatz</div><div class="big">${fmt(e.bmr)} kcal</div><div class="xs muted">in Ruhe</div></div>
      <div class="card"><div class="lbl">Gesamtbedarf</div><div class="big">${fmt(e.tdee)} kcal</div><div class="xs muted">mit Alltag & Sport</div></div>
      <div class="card"><div class="lbl">BMI</div><div class="big">${e.bmi.toFixed(1)}</div><div class="xs muted">${e.bmiCat}</div></div>
      <div class="card"><div class="lbl">Wasser</div><div class="big">${e.water} l</div><div class="xs muted">pro Tag</div></div>
    </div>
    <section class="card">
      <div class="lbl">Makros pro Tag</div>
      <div class="row" style="height:12px;gap:3px">
        <span style=${'height:12px;border-radius:6px;background:var(--accent);flex:' + e.protein * 4}></span>
        <span style=${'height:12px;border-radius:6px;background:var(--light);flex:' + e.carbs * 4}></span>
        <span style=${'height:12px;border-radius:6px;background:#2F6FDB;flex:' + e.fat * 9}></span>
      </div>
      <div class="between small"><span><b>${e.protein} g</b> Protein</span><span><b>${e.carbs} g</b> Kohlenh.</span><span><b>${e.fat} g</b> Fett</span></div>
    </section>
    <p class="small muted" style="line-height:1.5">Genauer wird es mit deiner Unique-Körperanalyse: Körperfett und Muskelmasse kannst du jederzeit unter «Körperanalyse» eintragen.</p>
    <div class="grid2">
      <button class="btn ghost" onClick=${() => setS({ ...s, step: 1 })}>Zurück</button>
      <button class="btn" onClick=${save}>${edit ? 'Speichern' : "Los geht's"}</button>
    </div>
  </main>`;
}
