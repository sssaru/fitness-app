import { html, useState, store, num, toast } from '../lib.js';
import { Head, BodyMap, LevelUp, Empty } from '../components.js';
import { MUSCLES } from '../../core/exercises.js';
import { LEVELS, LEVEL_SHORT, LEVEL_COLORS, LEVEL_FILLS } from '../../core/strength.js';
import { setsByMuscle, sessionsBetween } from '../../core/analytics.js';
import { addDays, startOfWeek, dayKey } from '../../core/dates.js';
import { fmt, kgStr } from '../../core/calc.js';
import { bodyweight, getEnergy, getLevels, getStrength } from '../derived.js';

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

const FIELDS = [['gewicht', 'Gewicht (kg)', -1], ['kfa', 'Körperfett (%)', -1], ['muskel', 'Muskelmasse (kg)', 1], ['visz', 'Viszerales Fett', -1], ['wasser', 'Körperwasser (%)', 1], ['bmr', 'Grundumsatz (kcal)', 1]];

export function Koerper() {
  const s = store.get();
  const last = s.body[s.body.length - 1];
  const prev = s.body[s.body.length - 2];
  const [v, setV] = useState(() => {
    const o = { date: dayKey() };
    FIELDS.forEach(([k]) => { o[k] = last && last[k] != null ? last[k] : k === 'gewicht' ? s.profile.weight : ''; });
    return o;
  });
  const en = getEnergy(s);
  const save = () => {
    const entry = { date: v.date };
    FIELDS.forEach(([k]) => { const n = num(v[k]); if (n !== '') entry[k] = n; });
    if (!entry.gewicht) { toast('Bitte mindestens das Gewicht eintragen.'); return; }
    const body = [...store.get().body.filter((b) => b.date !== entry.date), entry].sort((a, b) => a.date.localeCompare(b.date));
    store.set({ body, profile: { ...store.get().profile, weight: body[body.length - 1].gewicht } });
    toast('Messung gespeichert · +40 XP');
  };
  const ref = last && last.date === v.date ? prev : last;
  const w = Number(v.gewicht) || 0;
  return html`<main class="screen no-tab">
    <${Head} title="Körperanalyse" kicker=${s.profile.name} right=${html`<a class="link" href="#/einstellungen">Profil</a>`} />
    <section class="card">
      <div class="between"><span class="lbl">Neue Messung</span><input type="date" class="inp" style="width:auto;height:40px;font-size:14px" value=${v.date} onInput=${(e) => setV({ ...v, date: e.target.value })} /></div>
      <p class="xs muted">Werte aus deiner Unique-Messung im Gym abtippen. Leere Felder werden ignoriert.</p>
      <div class="grid2">${FIELDS.map(([k, label, good]) => {
        const d = ref && ref[k] != null && v[k] !== '' ? Number(v[k]) - Number(ref[k]) : null;
        const col = d == null || d === 0 ? 'var(--muted)' : d * good > 0 ? 'var(--accent)' : 'var(--warn)';
        return html`<label class="f">${label}<input class="inp" inputmode="decimal" value=${v[k]} onInput=${(e) => setV({ ...v, [k]: e.target.value.replace(',', '.') })} />
          <span class="xs" style=${'color:' + col}>${d == null ? ' ' : d === 0 ? 'unverändert' : (d > 0 ? '+' : '−') + Math.abs(d).toFixed(k === 'bmr' || k === 'visz' ? 0 : 1) + ' seit ' + ref.date.split('-').reverse().slice(0, 2).join('.') + '.'}</span></label>`;
      })}</div>
      <button class="btn" onClick=${save}>Messung speichern</button>
    </section>
    <section class="card">
      <span class="lbl">Energiebedarf</span>
      <div class="stack small" style="gap:6px">
        <div class="between"><span class="muted">Grundumsatz${last && last.bmr ? ' (Messung)' : last && last.kfa ? ' (aus KFA)' : ' (berechnet)'}</span><b>${fmt(en.bmr)} kcal</b></div>
        <div class="between"><span class="muted">Gesamtbedarf inkl. Alltag & Training</span><b>${fmt(en.tdee)} kcal</b></div>
        <div class="between"><span class="muted">Dein Tagesziel (${s.profile.goal === 'ab' ? 'Abnehmen' : s.profile.goal === 'halten' ? 'Halten' : 'Aufbau'})</span><b style="color:var(--accent)">${fmt(en.target)} kcal</b></div>
        <div class="between"><span class="muted">Protein</span><b>${en.protein} g</b></div>
        ${v.kfa ? html`<div class="between"><span class="muted">Fettfreie Masse</span><b>${(w * (1 - Number(v.kfa) / 100)).toFixed(1)} kg</b></div>` : null}
      </div>
    </section>
    <section class="card" style="gap:2px">
      <span class="lbl">Verlauf</span>
      ${s.body.length ? s.body.slice().reverse().map((b) => html`<div class="between small" style="padding:8px 0;border-top:1px solid var(--line)">
        <span style="font-weight:600">${b.date.split('-').reverse().join('.')}</span>
        <span class="muted">${kgStr(b.gewicht)} kg${b.kfa ? ' · ' + b.kfa + ' %' : ''}${b.muskel ? ' · ' + b.muskel + ' kg Muskeln' : ''}</span>
        <button class="x" style="width:30px;height:30px;font-size:14px" aria-label="Messung löschen" onClick=${() => { if (confirm('Messung vom ' + b.date + ' löschen?')) store.set({ body: store.get().body.filter((x) => x !== b) }); }}>×</button>
      </div>`) : html`<${Empty}>Noch keine Messungen gespeichert.<//>`}
    </section>
    <section class="card">
      <span class="lbl">Verbindungen</span>
      <div class="small soft" style="line-height:1.5"><b>Unique (Gym):</b> keine offene Schnittstelle bekannt, deshalb manuelle Eingabe.<br/><b>Apple Health & Spotify:</b> folgen mit der nativen App-Version. Schritte und Schlaf trägst du bis dahin unter «Lebensqualität» ein.</div>
    </section>
  </main>`;
}
