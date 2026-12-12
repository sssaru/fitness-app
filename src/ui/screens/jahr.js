import { html, useState, store, Icon } from '../lib.js';
import { Head, Empty } from '../components.js';
import { dayKey, M_SHORT, M_LONG, WD_LONG, weekday } from '../../core/dates.js';
import { isLightSession, sessionVolume, sessionMinutes, sessionXp, doneSets, weekStreak } from '../../core/analytics.js';
import { getExercise } from '../../core/exercises.js';
import { fmt, kgStr } from '../../core/calc.js';

export function Jahr() {
  const s = store.get();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [sel, setSel] = useState(dayKey(now));
  const byDay = {};
  for (const x of s.sessions) (byDay[dayKey(x.start)] = byDay[dayKey(x.start)] || []).push(x);
  const today = dayKey(now);
  const inYear = s.sessions.filter((x) => new Date(x.start).getFullYear() === year);
  const daysTrained = new Set(inYear.map((x) => dayKey(x.start))).size;
  const pastDays = year < now.getFullYear() ? 365 : year > now.getFullYear() ? 0 : Math.ceil((now - new Date(year, 0, 1)) / 86400000);

  const months = M_SHORT.map((name, m) => {
    const first = new Date(year, m, 1);
    const len = new Date(year, m + 1, 0).getDate();
    const cells = [];
    for (let b = 0; b < weekday(first); b++) cells.push(null);
    let count = 0;
    for (let d = 1; d <= len; d++) {
      const k = dayKey(new Date(year, m, d));
      const list = byDay[k];
      if (list) count++;
      cells.push({ k, d, list, future: k > today });
    }
    return { name, m, cells, count };
  });
  const color = (c) => (c.future ? '#161B25' : !c.list ? '#2E374A' : c.list.every(isLightSession) ? 'var(--light)' : 'var(--accent)');
  const selList = byDay[sel] || [];
  const [sy, sm, sdd] = sel.split('-').map(Number);

  return html`<main class="screen no-tab">
    <${Head} title="Jahresübersicht" kicker="Gym-Tage" backTo="fortschritt" />
    <div class="between card" style="flex-direction:row;padding:8px">
      <button class="x" onClick=${() => setYear(year - 1)} aria-label="Vorheriges Jahr"><${Icon} name="left" size=${18} /></button>
      <div class="big">${year}</div>
      <button class="x" onClick=${() => setYear(year + 1)} disabled=${year >= now.getFullYear()} aria-label="Nächstes Jahr"><${Icon} name="right" size=${18} /></button>
    </div>
    <div class="grid3">
      <div class="card"><span class="lbl">Gym-Tage</span><span class="big">${daysTrained}</span></div>
      <div class="card"><span class="lbl">Pro Woche</span><span class="big">${pastDays ? (daysTrained / (pastDays / 7)).toFixed(1) : '–'}</span></div>
      <div class="card"><span class="lbl">Serie</span><span class="big">${weekStreak(s.sessions, s.profile.weeklyGoal || 4)} W.</span></div>
    </div>
    <section class="card">
      <div class="months">${months.map((mo) => html`<div class="stack" style="gap:4px">
        <div class="between xs"><b>${mo.name}</b><span class="muted">${mo.count || ''}</span></div>
        <div class="mgrid">${mo.cells.map((c) => c ? html`<button style=${'background:' + color(c) + (c.k === sel ? ';box-shadow:0 0 0 2px #F4F5F7' : c.k === today ? ';box-shadow:0 0 0 1px #9AA0AA' : '')} aria-label=${c.d + '. ' + M_LONG[mo.m] + (c.list ? ', ' + c.list.map((x) => x.planName).join(', ') : '')} onClick=${() => setSel(c.k)}></button>` : html`<span></span>`)}</div>
      </div>`)}</div>
      <div class="row xs muted" style="gap:14px;flex-wrap:wrap">
        <span class="row" style="gap:6px"><i style="width:10px;height:10px;border-radius:2px;background:var(--accent)"></i>Kraft</span>
        <span class="row" style="gap:6px"><i style="width:10px;height:10px;border-radius:2px;background:var(--light)"></i>Cardio / Home</span>
        <span class="row" style="gap:6px"><i style="width:10px;height:10px;border-radius:2px;background:#2E374A"></i>Ruhetag</span>
      </div>
    </section>
    <section class="card edge">
      <div class="between"><h3>${WD_LONG[weekday(new Date(sy, sm - 1, sdd))]}, ${sdd}. ${M_LONG[sm - 1]}${sel === today ? ' (heute)' : ''}</h3><span class="small" style="font-weight:700;color:var(--sky)">${selList.length ? selList.map((x) => x.planName).join(' + ') : sel > today ? 'geplant' : 'Ruhetag'}</span></div>
      ${selList.length ? selList.map((x) => html`<div class="stack">
        <div class="grid3 small"><span><b>${fmt(sessionVolume(x))}</b> kg</span><span><b>${sessionMinutes(x)}</b> Min.</span><span style="color:var(--sky)"><b>+${sessionXp(x)}</b> XP</span></div>
        ${x.exercises.map((e) => {
          const d = doneSets(e);
          const top = d.reduce((m, st) => Math.max(m, Number(st.kg) || 0), 0);
          const u = e.unit === 's' ? ' s' : e.unit === 'min' ? ' Min.' : '';
          return html`<div class="stack" style="gap:2px;border-top:1px solid var(--line);padding-top:8px">
            <div class="between"><span style="font-weight:600">${getExercise(e.exId, s.custom).name}</span><span class="small muted">${d.length} × ${d[0] ? d[0].reps + u : '–'}${top ? ' · ' + kgStr(top) + ' kg' : ''}</span></div>
            ${e.note ? html`<div class="note">${e.note}</div>` : null}
          </div>`;
        })}
      </div>`) : html`<${Empty}>${sel > today ? 'Dieser Tag liegt noch vor dir.' : 'Kein Training an diesem Tag. Erholung gehört dazu!'}<//>`}
    </section>
  </main>`;
}
