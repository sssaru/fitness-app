import { html, useState, store, num } from '../lib.js';
import { Head, BodyMap, LevelUp } from '../components.js';
import { MUSCLES } from '../../core/exercises.js';
import { LEVELS, LEVEL_SHORT, LEVEL_COLORS, LEVEL_FILLS } from '../../core/strength.js';
import { setsByMuscle, sessionsBetween } from '../../core/analytics.js';
import { addDays, startOfWeek } from '../../core/dates.js';
import { kgStr } from '../../core/calc.js';
import { bodyweight, getLevels, getStrength } from '../derived.js';

const TIPS = {
  brust: 'Bankdrücken und Schrägbank sind die Basis. Steigere das Gewicht in kleinen Schritten.',
  schultern: '2–3 Sätze Seitheben extra bringen mehr Breite.',
  bizeps: 'Curls und Klimmzüge mit Untergriff. Sauber und ohne Schwung.',
  trizeps: 'Dips und Trizepsdrücken am Kabel. Er trainiert bei jedem Drücken mit.',
  bauch: 'Hänge 3 Sätze Beinheben oder Plank an jedes Training.',
  ruecken: 'Rudern und Klimmzüge halten den Rücken im Gleichgewicht zur Brust.',
  unten: 'Kreuzheben mit sauberer Technik, lieber leichter und kontrolliert.',
  gesaess: 'Hip Thrusts am Beintag bringen hier viel.',
  quad: 'Kniebeugen und Beinpresse. Ein zweiter Beintag hilft enorm.',
  beinbeuger: 'Beinbeuger und rumänisches Kreuzheben ergänzen jeden Beintag.',
  waden: '4 Sätze à 15 Wadenheben am Beintag.',
};

export function Muskeln() {
  const s = store.get();
  const [sel, setSel] = useState(null);
  const [lvlUp, setLvlUp] = useState(false);
  const levels = getLevels(s);
  const week = setsByMuscle(sessionsBetween(s.sessions, startOfWeek(), addDays(startOfWeek(), 7)), s.custom);
  const fills = Object.fromEntries(Object.entries(levels).map(([k, l]) => [k, LEVEL_FILLS[l.idx]]));
  const order = Object.keys(MUSCLES).sort((a, b) => levels[a].p - levels[b].p);
  const pick = sel || order[0];
  const L = levels[pick];
  const progress = Math.round((L.p - L.idx) * 100);
  return html`<main class="screen no-tab">
    <${Head} title="Muskel-Map" kicker="Dein Körper" backTo="fortschritt" />
    <section class="card">
      <${BodyMap} fills=${fills} selected=${pick} onPick=${setSel} />
      <div class="row xs muted" style="gap:8px;flex-wrap:wrap;justify-content:center">${LEVELS.map((n, i) => html`<span class="row" style="gap:4px"><i style=${'width:10px;height:10px;border-radius:3px;background:' + LEVEL_FILLS[i]}></i>${n}</span>`)}</div>
    </section>
    <section class="card edge" style=${'border-color:' + LEVEL_COLORS[L.idx]}>
      <div class="between"><h2>${MUSCLES[pick]}</h2><span style=${'font-weight:700;color:' + LEVEL_COLORS[L.idx]}>Lvl ${L.idx + 1} · ${LEVELS[L.idx]}</span></div>
      <div class="bar"><i style=${'width:' + progress + '%'}></i></div>
      <div class="between xs muted"><span>${L.basis}</span><span>${L.idx < 4 ? progress + ' % bis ' + LEVELS[L.idx + 1] : 'Maximum'}</span></div>
      <div class="small soft">${Math.round(week[pick])} Sätze diese Woche${L.byStrength ? '' : ' · Level nach Trainingsvolumen, mit 1RM-Werten wird es genauer'}</div>
      <div class="note">${L.idx <= 1 ? 'Ausbaufähig. ' : ''}${TIPS[pick]}</div>
      <button class="btn ghost sm" onClick=${() => setLvlUp(true)}>Level-up-Animation ansehen</button>
    </section>
    <section class="stack" style="gap:6px">
      <span class="lbl">Alle Gruppen (schwächste zuerst)</span>
      ${order.map((k) => html`<button class=${'mrow' + (k === pick ? ' on' : '')} onClick=${() => { setSel(k); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
        <span style="font-weight:600">${MUSCLES[k]}</span>
        <span class="bar" style="height:8px"><i style=${'width:' + (levels[k].idx + 1) * 20 + '%;background:' + LEVEL_FILLS[Math.max(1, levels[k].idx)]}></i></span>
        <span class="xs" style=${'text-align:right;font-weight:700;color:' + LEVEL_COLORS[levels[k].idx]}>${LEVEL_SHORT[levels[k].idx]}</span>
      </button>`)}
    </section>
    ${lvlUp ? html`<${LevelUp} ups=${[{ muscle: MUSCLES[pick], from: LEVELS[Math.max(0, L.idx - 1)], to: LEVELS[L.idx], level: L.idx + 1 }]} onClose=${() => setLvlUp(false)} />` : null}
  </main>`;
}

export function Kraft() {
  const s = store.get();
  const sr = getStrength(s);
  const bw = bodyweight(s);
  const set = (k) => (e) => store.set({ oneRM: { ...store.get().oneRM, [k]: num(e.target.value) } });
  return html`<main class="screen no-tab">
    <${Head} title="Kraft-Rating" kicker="Vergleich mit anderen" />
    <section class="hero">
      <span class="lbl" style="color:#05070B">Gesamt</span>
      <div class="t">${sr.overall ? sr.overall.level : 'Noch keine Werte'}</div>
      <div class="small" style="font-weight:600">${sr.overall ? 'Stärker als ca. ' + sr.overall.pct + ' % der Trainierenden · Score ' + sr.overall.score + '/100' : 'Trage dein 1RM ein oder trainiere die Übungen, dann schätzen wir es.'}</div>
    </section>
    <p class="small muted" style="line-height:1.5">1RM = das Gewicht, das du genau einmal schaffst. Gewertet im Verhältnis zu deinem Körpergewicht (${kgStr(bw)} kg). Aus deinen Trainings wird es automatisch geschätzt (Epley-Formel); der höhere Wert zählt.</p>
    ${sr.lifts.map((l) => html`<section class="card">
      <div class="between"><h3>${l.name}</h3><span style=${'font-weight:700;color:' + (l.kg ? l.color : 'var(--muted)')}>${l.kg ? l.level : '–'}</span></div>
      <div class="row">
        <label class="f" style="flex:1">1RM (kg)<input class="inp" inputmode="decimal" value=${l.manual || ''} placeholder=${l.est ? 'geschätzt ' + kgStr(l.est) : 'z. B. 80'} onInput=${set(l.key)} /></label>
        <div class="stack" style="gap:2px;text-align:right"><span class="xs muted">× Körpergewicht</span><span class="big">${l.kg ? l.ratio.toFixed(2) : '–'}</span></div>
      </div>
      ${l.est ? html`<div class="xs muted">Aus Training geschätzt: ${kgStr(l.est)} kg</div>` : null}
      <div style="position:relative;height:22px">
        <div class="row" style="gap:3px;position:absolute;left:0;right:0;top:7px">${LEVELS.map((_, i) => html`<span style=${'flex:1;height:8px;border-radius:4px;background:' + LEVEL_FILLS[i]}></span>`)}</div>
        ${l.kg ? html`<span style=${'position:absolute;top:0;width:4px;height:22px;border-radius:2px;background:#F4F5F7;left:calc(' + l.pos + '% - 2px)'}></span>` : null}
      </div>
      <div class="between xs muted"><span>Anfänger</span><span>${l.kg ? l.next : ''}</span><span>Elite</span></div>
    </section>`)}
    <p class="xs muted" style="line-height:1.5">Stufen sind grobe Richtwerte aus verbreiteten Kraftstandards (z. B. Symmetric Strength, ExRx). Für Frauen werden die Schwellen um ca. 35 % gesenkt.</p>
  </main>`;
}

