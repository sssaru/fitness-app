import { html, useState, store, num } from '../lib.js';
import { Head, Ring, Stepper } from '../components.js';
import { lifeScore, weekStats } from '../../core/analytics.js';
import { addDays, dayKey, longDate, startOfWeek, WD_SHORT, weekday } from '../../core/dates.js';
import { fmt } from '../../core/calc.js';
import { getEnergy, dayLog } from '../derived.js';
import { HealthPaste } from './health.js';

export function Leben() {
  const s = store.get();
  const [day, setDay] = useState(dayKey());
  const log = s.life[day] || {};
  const en = getEnergy(s);
  const ws = weekStats(s.sessions, startOfWeek(), s.custom);
  const p = s.profile;
  const merged = dayLog(s, day);
  const isTodayLS = day === dayKey() && new Date().getHours() < 20;
  const hasDiary = ((s.food || {})[day] || []).length > 0;
  const res = lifeScore({ partialDay: isTodayLS, log: { ...merged, water: merged.waterTotal || undefined }, energyTarget: en.target, protein: en.protein, weekCount: ws.count, weeklyGoal: p.weeklyGoal || 4, stepGoal: p.stepGoal || 10000, waterGoal: en.water });
  const set = (patch) => {
    const next = { ...log, ...patch };
    Object.keys(next).forEach((k) => { if (next[k] === '' || next[k] == null) delete next[k]; });
    const life = { ...store.get().life };
    if (Object.keys(next).length) life[day] = next; else delete life[day];
    store.set({ life });
  };
  const sleep = log.sleep != null ? Number(log.sleep) : null;
  const col = (v) => (v >= 80 ? 'var(--accent)' : v >= 60 ? 'var(--sky)' : 'var(--warn)');
  const nights = [6, 5, 4, 3, 2, 1, 0].map((i) => {
    const d = addDays(new Date(day), -i);
    const l = s.life[dayKey(d)] || {};
    return { d: WD_SHORT[weekday(d)], h: l.sleep != null ? Number(l.sleep) : null };
  });
  const isToday = day === dayKey();
  const sleepHint = res.factors.find((f) => f.key === 'sleep');

  return html`<main class="screen no-tab">
    <${Head} title="Lebensqualität" kicker=${isToday ? 'Heute' : longDate(new Date(day))} />
    ${isToday ? html`<${HealthPaste} />` : null}
    <input type="date" class="inp" value=${day} max=${dayKey()} onInput=${(e) => e.target.value && setDay(e.target.value)} aria-label="Tag wählen" />
    <section class="card" style="flex-direction:row;align-items:center;gap:16px">
      <${Ring} pct=${res.score} size=${104} stroke=${10} label="Lebensqualität-Score"><text x="52" y="60" text-anchor="middle" fill="#F4F5F7" font-size="28" class="ring-text">${res.score}</text><//>
      <div class="stack" style="gap:4px"><span class="lbl">Score</span><span class="big">${res.rating}</span>
      <span class="small soft" style="line-height:1.4">${sleepHint && sleepHint.score < 70 ? 'Zu wenig Schlaf zieht deinen Score runter. Heute früher ins Bett?' : Object.keys(log).length ? 'Schlaf, Bewegung und Ernährung im Blick.' : 'Trage unten ein paar Werte ein.'}</span></div>
    </section>

    <section class="card">
      <div class="between"><span class="lbl">Schlaf</span><span class="small" style=${'font-weight:700;color:' + (sleep == null ? 'var(--muted)' : sleep < 7 ? 'var(--warn)' : 'var(--accent)')}>${sleep == null ? 'offen' : sleep < 7 ? 'zu wenig' : sleep > 9 ? 'viel' : 'im Ziel'}</span></div>
      <div class="between"><span class="huge">${sleep == null ? '–' : sleep.toFixed(1)}<span class="small muted"> Std.</span></span>
        <${Stepper} label="Schlaf" value="" onDown=${() => set({ sleep: Math.max(0, (sleep ?? 7.5) - 0.5) })} onUp=${() => set({ sleep: Math.min(14, (sleep ?? 6.5) + 0.5) })} /></div>
      <div class="row" style="gap:6px;align-items:flex-end;height:76px">${nights.map((n, i) => html`<div class="stack" style="flex:1;align-items:center;gap:4px">
        <span style=${'width:100%;border-radius:6px;height:' + (n.h ? Math.round((n.h / 10) * 56) : 3) + 'px;background:' + (i === 6 ? 'var(--accent)' : n.h && n.h < 7 ? '#2F6FDB' : '#1E4A8C')}></span>
        <span class="xs muted">${n.d}</span></div>`)}</div>
    </section>

    <div class="grid2">
      <label class="card f">Schritte<input class="inp" inputmode="numeric" value=${log.steps || ''} placeholder=${'Ziel ' + fmt(p.stepGoal || 10000)} onInput=${(e) => set({ steps: num(e.target.value) })} /><span class="xs muted">${log.healthAt ? 'aus Apple Health' : 'oder per Kurzbefehl'}</span></label>
      <label class="card f">Ruhepuls<input class="inp" inputmode="numeric" value=${log.rhr || ''} placeholder="z. B. 58" onInput=${(e) => set({ rhr: num(e.target.value) })} /><span class="xs muted">optional</span></label>
      ${hasDiary ? html`<a href="#/ernaehrung" class="card press" style="grid-column:span 2;text-decoration:none;color:inherit;flex-direction:row;align-items:center"><div style="flex:1"><div class="lbl">Ernährung (aus Tagebuch)</div><div class="big">${fmt(merged.kcal)} / ${fmt(en.target)} kcal</div><div class="xs muted">Protein ${merged.protein} / ${en.protein} g</div></div><span class="muted">›</span></a>`
        : html`<a href="#/ernaehrung" class="card press" style="grid-column:span 2;text-decoration:none;color:inherit;flex-direction:row;align-items:center"><div style="flex:1"><div class="lbl">Ernährung</div><div class="small soft">Noch nichts eingetragen. Im Ernährungstagebuch zählen sich die Kalorien automatisch.</div></div><span class="muted">›</span></a>`}
    </div>

    <section class="card">
      <div class="between"><span class="lbl">Wasser</span><span class="small muted">Ziel ${en.water} l</span></div>
      <div class="between"><span class="huge">${(merged.waterTotal || 0).toFixed(2).replace(/0$/, '')}<span class="small muted"> l</span></span>
        <div class="row" style="gap:8px"><button class="btn ghost sm" onClick=${() => set({ water: Math.max(0, Math.round(((log.water || 0) - 0.25) * 100) / 100) })}>−</button><button class="btn sm" onClick=${() => set({ water: Math.round(((log.water || 0) + 0.25) * 100) / 100 })}>+ 0.25 l</button></div></div>
      <div class="bar"><i style=${'width:' + Math.min(100, ((merged.waterTotal || 0) / en.water) * 100) + '%'}></i></div>
      ${merged.waterTotal > (log.water || 0) ? html`<div class="xs muted">inkl. ${(merged.waterTotal - (log.water || 0)).toFixed(2).replace(/0$/, '')} l Getränke aus dem Ernährungstagebuch</div>` : null}
    </section>

    <section class="card">
      <span class="lbl">Stimmung</span>
      <div class="seg">${['Mies', 'Naja', 'Okay', 'Gut', 'Top'].map((l, i) => html`<button class=${log.mood === i + 1 ? 'on' : ''} style="font-size:13px" onClick=${() => set({ mood: log.mood === i + 1 ? '' : i + 1 })}>${l}</button>`)}</div>
    </section>

    <section class="card">
      <span class="lbl">Zusammensetzung</span>
      ${res.factors.map((f) => html`<div class="stack" style="gap:4px">
        <div class="between small"><span style="font-weight:600">${f.name}</span><span style=${'font-weight:700;color:' + col(f.score)}>${f.score}</span></div>
        <div class="bar" style="height:8px"><i style=${'width:' + f.score + '%;background:' + col(f.score)}></i></div>
        <div class="xs muted">${f.value}</div></div>`)}
    </section>
  </main>`;
}
