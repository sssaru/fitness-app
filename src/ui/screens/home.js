import { html, useState, store, Icon, go } from '../lib.js';
import { Ring, TabBar } from '../components.js';
import { fmt } from '../../core/calc.js';
import { dayKey, longDate, startOfWeek } from '../../core/dates.js';
import { suggestion, weekStats, dueProgressions, weekStreak, todosOn, lifeScore, sessionMinutes } from '../../core/analytics.js';
import { getEnergy, getLevel, getLevels, getStrength, dayLog } from '../derived.js';
import { getExercise } from '../../core/exercises.js';
import { startWorkout } from '../../core/workout.js';
import { history } from '../../core/bodycomp.js';
import { getHealth } from './gesundheit.js';
import { HealthPaste } from './health.js';

export function startPlan(planId) {
  const s = store.get();
  if (s.active) { go('workout'); return; }
  const plan = s.plans.find((p) => p.id === planId);
  if (!plan || !plan.exercises.length) { go('plan'); return; }
  store.set({ active: startWorkout(s, plan) });
  go('workout');
}

function T({ href, label, children, accent }) {
  return html`<a href=${href} class="tile" style=${(accent ? 'border:1px solid var(--edge);' : '') + 'min-height:128px;justify-content:space-between;min-width:0'}>
    <span class="between"><span class="lbl">${label}</span><span class="muted" aria-hidden="true">›</span></span>${children}</a>`;
}

export function Home() {
  const s = store.get();
  const p = s.profile;
  const now = new Date();
  const today = dayKey(now);
  const sug = suggestion(s.plans, s.sessions, now);
  const opts = [...s.plans.filter((x) => x.kind === 'split'), ...s.plans.filter((x) => x.kind === 'cardio')].filter((x) => x.exercises.length).slice(0, 4);
  const [pick, setPick] = useState(null);
  const chosen = opts.find((o) => o.id === pick) || sug.best || opts[0];
  const mins = chosen ? Math.max(5, Math.round(chosen.exercises.reduce((a, x) => a + x.sets * ((x.rest || 0) + (x.unit === 's' ? x.reps : x.unit === 'min' ? x.reps * 60 : 45)), 0) / 60)) : 0;
  const xpEst = chosen ? chosen.exercises.reduce((a, x) => a + x.sets * 10, 0) + 40 : 0;

  const lvl = getLevel(s);
  const streak = weekStreak(s.sessions, p.weeklyGoal || 4, now);
  const en = getEnergy(s);
  const log = dayLog(s, today);
  const steps = Number(log.steps) || 0;
  const ws = weekStats(s.sessions, startOfWeek(now), s.custom);
  const tips = dueProgressions(s.plans.filter((x) => x.kind === 'split'), s.sessions, s.custom);
  const todos = todosOn(s.todos, now);
  const open = todos.filter((t) => !s.todoDone[t.id + '|' + today]);
  const life = lifeScore({ partialDay: new Date().getHours() < 20, log: { ...log, water: log.waterTotal || undefined }, energyTarget: en.target, protein: en.protein, weekCount: ws.count, weeklyGoal: p.weeklyGoal || 4, stepGoal: p.stepGoal || 10000, waterGoal: en.water });
  const foodToday = (s.food || {})[today] || [];
  const hasLog = Object.keys((s.life || {})[today] || {}).length > 0 || foodToday.length > 0;
  const eaten = log.kcal || 0;
  const todaySessions = s.sessions.filter((x) => dayKey(x.start) === today);
  const burned = Math.round(en.bmr + (log.active != null ? log.active : steps * 0.04) + todaySessions.reduce((a, x) => a + sessionMinutes(x) * 6, 0));
  const hist = history(s.body, p);
  const lastBody = hist[hist.length - 1];
  const health = getHealth(s);
  const sr = getStrength(s);
  const levels = getLevels(s);
  const weakM = Object.values(levels).filter((l) => l.idx === 0).length;
  const splitNames = s.plans.filter((x) => x.kind === 'split').map((x) => x.name);

  const toggleTodo = (e, t) => {
    e.preventDefault(); e.stopPropagation();
    const k = t.id + '|' + today;
    const d = { ...s.todoDone };
    if (d[k]) delete d[k]; else d[k] = true;
    store.set({ todoDone: d });
  };

  return html`<main class="screen">
    <header class="between">
      <div><div class="small muted">${longDate(now)}</div><h1>Hallo ${p.name}</h1></div>
      <a href="#/einstellungen" class="avatar" aria-label="Einstellungen und Profil">${p.name.slice(0, 1).toUpperCase()}<span>${lvl.level}</span></a>
    </header>

    ${s.active ? html`<a href="#/workout" class="card edge" style="text-decoration:none;color:inherit;flex-direction:row;align-items:center">
      <div class="icon-box"><${Icon} name="play" fill color="var(--accent)" size=${18} /></div>
      <div style="flex:1"><div style="font-weight:700">Training läuft: ${s.active.planName}</div><div class="small muted">Tippen, um weiterzumachen</div></div><span class="muted">›</span></a>` : null}

    ${chosen ? html`<section class="hero" aria-label="Trainingsvorschlag">
      <div class="between"><span class="lbl" style="color:#05070B">${sug.trainedToday ? 'Heute schon trainiert' : !pick || pick === (sug.best && sug.best.id) ? 'Trainingsvorschlag' : 'Deine Wahl'}</span><span class="xs" style="font-weight:600">${mins} Min. · +${xpEst} XP</span></div>
      <div class="t">${chosen.name}</div>
      <div class="small" style="font-weight:600">${chosen.muscles || chosen.exercises.slice(0, 3).map((e) => getExercise(e.exId, s.custom).name).join(', ')}</div>
      <div class="why">${sug.reasonFor(chosen)}</div>
      ${opts.length > 1 ? html`<div class="opts">${opts.map((o) => html`<button type="button" class=${o.id === chosen.id ? 'on' : ''} onClick=${() => setPick(o.id)}>${o.name}</button>`)}</div>` : null}
      <button class="btn dark" style="margin-top:4px" onClick=${() => startPlan(chosen.id)}><${Icon} name="play" fill color="var(--accent)" size=${18} />${chosen.name} starten</button>
    </section>` : null}

    <div class="grid2">
      <${T} href="#/fortschritt" label=${'Level ' + lvl.level}>
        <span class="v">${lvl.title}</span>
        <span class="stack" style="gap:6px"><span class="bar" style="height:8px"><i style=${'width:' + lvl.pct + '%'}></i></span>
        <span class="xs muted">${fmt(lvl.xp)} / ${fmt(lvl.hi)} XP${streak ? ' · ' + streak + ' W. Serie' : ''}</span></span>
      <//>
      <${T} href="#/ernaehrung" label="Total Kalorien">
        <span class="row" style="gap:10px"><${Ring} pct=${(eaten / en.target) * 100} size=${52} stroke=${6} color=${eaten > en.target + 150 ? 'var(--warn)' : 'var(--accent)'} label="Kalorien gegessen" />
        <span class="stack" style="gap:0"><span class="v">${fmt(eaten)}</span><span class="xs muted">von ${fmt(en.target)}</span></span></span>
        <span class="xs muted">verbrannt ca. ${fmt(burned)} kcal</span>
      <//>
      <${T} href="#/ernaehrung" label="Ernährung">
        <span class="stack" style="gap:6px">${[['Protein', log.protein || 0, en.protein, 'var(--accent)'], ['Wasser', log.waterTotal || 0, en.water, 'var(--light)']].map(([l, v, g, c]) => html`<span class="stack" style="gap:3px"><span class="between xs"><span class="muted">${l}</span><b>${l === 'Wasser' ? Number(v).toFixed(1) + ' / ' + g + ' l' : Math.round(v) + ' / ' + g + ' g'}</b></span><span class="bar" style="height:6px"><i style=${'width:' + Math.min(100, (v / g) * 100) + '%;background:' + c}></i></span></span>`)}</span>
        <span class="xs muted">${foodToday.length ? foodToday.length + ' Einträge heute' : 'Essen & Trinken eintragen'}</span>
      <//>
      <${T} href="#/leben" label="Lebensqualität">
        <span class="row" style="gap:10px"><${Ring} pct=${hasLog ? life.score : 0} size=${52} stroke=${6} label="Lebensqualität"><text x="26" y="31" text-anchor="middle" fill="#F4F5F7" font-size="14" class="ring-text">${hasLog ? life.score : '–'}</text><//>
        <span class="v" style="font-size:16px">${hasLog ? life.rating : 'Noch offen'}</span></span>
        <span class="xs muted">${steps ? fmt(steps) + ' Schritte' : 'Schlaf, Schritte, Stimmung'}${log.sleep ? ' · ' + Number(log.sleep).toFixed(1) + ' h Schlaf' : ''}</span>
      <//>
      <${T} href="#/plan" label="Trainingsplan">
        <span class="v" style="font-size:16px">${splitNames.slice(0, 3).join(' · ') || 'Pläne'}</span>
        <span class="xs" style=${'color:' + (tips.length ? 'var(--sky)' : 'var(--muted)')}>${tips.length ? 'Steigern fällig: ' + tips[0].name + (tips.length > 1 ? ' +' + (tips.length - 1) : '') : 'Übungen & Sätze bearbeiten'}</span>
      <//>
      <${T} href="#/planer" label="To-dos">
        ${todos.length ? html`<span class="stack" style="gap:2px;min-width:0">${todos.slice(0, 2).map((t) => {
          const done = !!s.todoDone[t.id + '|' + today];
          return html`<span class="row" style="gap:6px;min-width:0"><button class=${'check' + (done ? ' on' : '')} style="width:28px;height:28px" onClick=${(e) => toggleTodo(e, t)} aria-label=${done ? 'Als offen markieren' : 'Als erledigt markieren'}><span style="width:18px;height:18px;border-radius:6px;font-size:11px;line-height:14px">${done ? '✓' : ''}</span></button><span class="small" style=${'font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;' + (done ? 'text-decoration:line-through;color:var(--muted)' : '')}>${t.title}</span></span>`;
        })}</span>` : null}
        <span class="xs muted">${todos.length ? open.length + ' von ' + todos.length + ' offen' : 'Heute nichts geplant'}</span>
      <//>
      <${T} href="#/gesundheit" label="Gesundheit" accent>
        <span class="stack" style="gap:0"><span class="v">${health.items.length ? health.healthAge + ' Jahre' : 'Noch offen'}</span><span class="xs muted">gesundheitliches Alter</span></span>
        <span class="xs" style=${'color:' + (health.healthAge <= health.age ? 'var(--sky)' : 'var(--warn)')}>${health.items.length ? (health.healthAge <= health.age ? (health.age - health.healthAge) + ' J. jünger als du' : (health.healthAge - health.age) + ' J. älter als du') : 'Körperwerte eintragen'}</span>
      <//>
      <${T} href="#/koerper" label="Körperanalyse">
        <span class="v">${lastBody && lastBody.kfa ? lastBody.kfa + ' % KFA' : (lastBody ? lastBody.gewicht : p.weight) + ' kg'}</span>
        <span class="xs muted">${lastBody ? 'Messung ' + lastBody.date.split('-').reverse().slice(0, 2).join('.') + '. · ' + lastBody.gewicht + ' kg' : 'Unique-Werte eintragen'}</span>
      <//>
      <${T} href="#/fortschritt" label="Diese Woche">
        <span class="v">${ws.count} / ${p.weeklyGoal || 4} Trainings</span>
        <span class="xs muted">${fmt(ws.volume)} kg bewegt${ws.count && ws.weak[0] ? ' · Fokus ' + ws.weak[0].name : ''}</span>
      <//>
      <${T} href="#/kraft" label="Kraft & Muskeln">
        <span class="v" style="font-size:16px">${sr.overall ? sr.overall.level : 'Kraft offen'}</span>
        <span class="xs muted">${!s.sessions.length ? 'Muskel-Map nach dem 1. Training' : weakM ? weakM + ' Muskelgruppen brauchen Fokus' : 'alle Muskeln auf Kurs'}</span>
      <//>
    </div>

    ${s.healthSetup ? html`<${HealthPaste} compact />` : null}

    <div class="grid2">
      <a href="#/muskeln" class="btn ghost sm">Muskel-Map</a>
      <a href="#/jahr" class="btn ghost sm">Jahresübersicht</a>
    </div>
    <a href="spotify:" class="card press" style="flex-direction:row;align-items:center;padding:12px;text-decoration:none;color:inherit">
      <div style="width:40px;height:40px;flex:none;border-radius:10px;background:#1DB954;display:flex;align-items:center;justify-content:center"><${Icon} name="music" color="#05070B" size=${20} /></div>
      <div style="flex:1;font-weight:600">Spotify öffnen</div><span class="muted">›</span>
    </a>
    <a href="#/einstellungen" class="link" style="text-align:center">Einstellungen, Apple Health & Datensicherung</a>
    <${TabBar} active="home" live=${!!s.active} />
  </main>`;
}
