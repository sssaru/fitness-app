import { html, useState, store, Icon } from '../lib.js';
import { TabBar, Tile, Empty } from '../components.js';
import { weekStats, focusTip, sessionVolume, sessionMinutes, sessionXp } from '../../core/analytics.js';
import { addDays, startOfWeek, weekLabel, hm, WD_SHORT, weekday } from '../../core/dates.js';
import { fmt } from '../../core/calc.js';
import { getLevel, getStrength, getLevels } from '../derived.js';

export function Progress() {
  const s = store.get();
  const [off, setOff] = useState(0);
  const ws0 = addDays(startOfWeek(new Date()), off * 7);
  const w = weekStats(s.sessions, ws0, s.custom);
  const prev = weekStats(s.sessions, addDays(ws0, -7), s.custom);
  const ft = focusTip(w);
  const delta = prev.volume ? Math.round(((w.volume - prev.volume) / prev.volume) * 100) : null;
  const lvl = getLevel(s);
  const sr = getStrength(s);
  const weak = Object.values(getLevels(s)).filter((l) => l.idx === 0).length;
  const max = Math.max(25, ...w.groups.map((g) => g.sets));

  return html`<main class="screen">
    <div><div class="lbl">Fortschritt</div><h1>Wochenanalyse</h1></div>
    <div class="between card" style="flex-direction:row;padding:8px">
      <button class="x" onClick=${() => setOff(off - 1)} aria-label="Vorherige Woche"><${Icon} name="left" size=${18} /></button>
      <div style="font-weight:700">${weekLabel(ws0)}</div>
      <button class="x" onClick=${() => setOff(Math.min(0, off + 1))} disabled=${off === 0} aria-label="Nächste Woche"><${Icon} name="right" size=${18} /></button>
    </div>
    <section class="hero">
      <span class="lbl" style="color:#05070B">Gesamt bewegt</span>
      <div class="t">${fmt(w.volume)} kg</div>
      <div class="small" style="font-weight:600">${delta == null ? 'Kein Vergleich zur Vorwoche' : (delta >= 0 ? '+' : '−') + Math.abs(delta) + ' % gegenüber Vorwoche'}</div>
    </section>
    <div class="grid2">
      <div class="card"><span class="lbl">Trainings</span><span class="big">${w.count} / ${s.profile.weeklyGoal || 4}</span></div>
      <div class="card"><span class="lbl">Zeit</span><span class="big">${hm(w.minutes)}</span><span class="xs muted">Ø ${w.avg} Min.</span></div>
      <div class="card"><span class="lbl">XP verdient</span><span class="big">+${fmt(w.xp)}</span></div>
      <div class="card"><span class="lbl">Fokus nächste Woche</span><span class="big" style="font-size:17px;color:${w.weak.length ? 'var(--warn)' : 'var(--text)'}">${ft.focus}</span></div>
    </div>
    <section class="card">
      <div class="between"><span class="lbl">Sätze pro Muskelgruppe</span><span class="xs muted">Ziel ≥ 10</span></div>
      ${w.groups.map((g) => html`<div class="stack" style="gap:4px">
        <div class="between small"><span style="font-weight:600">${g.name}</span><span class="muted">${g.sets} Sätze</span></div>
        <div class="bar" style="position:relative"><i style=${'width:' + Math.min(100, (g.sets / max) * 100) + '%;background:' + (g.sets >= 10 ? 'var(--accent)' : 'var(--warn)')}></i><span style=${'position:absolute;top:0;bottom:0;width:2px;background:#F4F5F7;opacity:.4;left:' + (10 / max) * 100 + '%'}></span></div>
      </div>`)}
      <div class="small soft" style="line-height:1.45">${ft.tip}</div>
    </section>
    <section class="card" style="gap:2px">
      <span class="lbl">Trainings dieser Woche</span>
      ${w.sessions.length ? w.sessions.sort((a, b) => a.start - b.start).map((x) => html`<div class="between" style="padding:10px 0;border-top:1px solid var(--line)">
        <div><div style="font-weight:600">${WD_SHORT[weekday(x.start)]} · ${x.planName}</div><div class="xs muted">${sessionMinutes(x)} Min. · ${fmt(sessionVolume(x))} kg</div></div>
        <span class="small" style="color:var(--sky);font-weight:700">+${sessionXp(x)} XP</span></div>`) : html`<${Empty}>Keine Trainings in dieser Woche.<//>`}
    </section>
    <div class="grid2">
      <${Tile} href="#/muskeln" label="Muskel-Map" value=${'Level ' + lvl.level} sub=${weak ? weak + ' Gruppen brauchen Fokus' : 'alle auf Kurs'} />
      <${Tile} href="#/kraft" label="Kraft-Rating" value=${sr.overall ? sr.overall.level : 'Noch offen'} sub="1RM & Vergleich" />
      <${Tile} href="#/jahr" label="Jahresübersicht" value=${s.sessions.filter((x) => new Date(x.start).getFullYear() === new Date().getFullYear()).length + ' Trainings'} sub="Kalender aller Gym-Tage" />
      <${Tile} href="#/koerper" label="Körperanalyse" value=${s.body.length + ' Messungen'} sub="Gewicht, KFA, Muskeln" />
    </div>
    <${TabBar} active="fortschritt" live=${!!s.active} />
  </main>`;
}
