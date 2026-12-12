import { html, useState, store, Icon, go } from '../lib.js';
import { Ring, Tile } from '../components.js';
import { fmt } from '../../core/calc.js';
import { dayKey, longDate, startOfWeek, WD_SHORT } from '../../core/dates.js';
import { suggestion, weekStats, focusTip, dueProgressions, weekStreak, todosOn, lifeScore } from '../../core/analytics.js';
import { getEnergy, getLevel, getLevels, getStrength } from '../derived.js';
import { getExercise } from '../../core/exercises.js';
import { startWorkout } from '../../core/workout.js';

export function startPlan(planId) {
  const s = store.get();
  if (s.active) { go('workout'); return; }
  const plan = s.plans.find((p) => p.id === planId);
  if (!plan || !plan.exercises.length) { go('plan'); return; }
  store.set({ active: startWorkout(s, plan) });
  go('workout');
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
  const log = s.life[today] || {};
  const steps = Number(log.steps) || 0;
  const ws = weekStats(s.sessions, startOfWeek(now), s.custom);
  const ft = focusTip(ws);
  const tips = dueProgressions(s.plans.filter((x) => x.kind === 'split'), s.sessions, s.custom);
  const todos = todosOn(s.todos, now);
  const life = lifeScore({ log, energyTarget: en.target, protein: en.protein, weekCount: ws.count, weeklyGoal: p.weeklyGoal || 4, stepGoal: p.stepGoal || 10000, waterGoal: en.water });
  const hasLog = Object.keys(log).length > 0;
  const lastBody = s.body[s.body.length - 1];
  const sr = getStrength(s);
  const levels = getLevels(s);
  const weakM = Object.values(levels).filter((l) => l.idx === 0).length;

  const toggleTodo = (t) => {
    const k = t.id + '|' + today;
    const d = { ...s.todoDone };
    if (d[k]) delete d[k]; else d[k] = true;
    store.set({ todoDone: d });
  };

  return html`<main class="screen">
    <header class="between">
      <div><div class="small muted">${longDate(now)}</div><h1>Hallo ${p.name}</h1></div>
      <a href="#/koerper" class="avatar" aria-label="Profil und Körperanalyse">${p.name.slice(0, 1).toUpperCase()}<span>${lvl.level}</span></a>
    </header>

    ${s.active ? html`<a href="#/workout" class="card edge" style="text-decoration:none;color:inherit;flex-direction:row;align-items:center">
      <div class="icon-box"><${Icon} name="play" fill color="var(--accent)" size=${18} /></div>
      <div style="flex:1"><div style="font-weight:700">Training läuft: ${s.active.planName}</div><div class="small muted">Tippen, um weiterzumachen</div></div><span class="muted">›</span></a>` : null}

    ${chosen ? html`<section class="hero" aria-label="Trainingsvorschlag">
      <div class="between"><span class="lbl" style="color:#05070B">${sug.trainedToday ? 'Heute schon trainiert' : !pick || pick === (sug.best && sug.best.id) ? 'Vorschlag für heute' : 'Deine Wahl' + (sug.best ? ' · Vorschlag: ' + sug.best.name : '')}</span><span class="xs" style="font-weight:600">${mins} Min. · +${xpEst} XP</span></div>
      <div class="t">${chosen.name}</div>
      <div class="small" style="font-weight:600">${chosen.muscles || chosen.exercises.slice(0, 3).map((e) => getExercise(e.exId, s.custom).name).join(', ')}</div>
      <div class="why">${sug.reasonFor(chosen)}</div>
      ${opts.length > 1 ? html`<div class="opts">${opts.map((o) => html`<button type="button" class=${o.id === chosen.id ? 'on' : ''} onClick=${() => setPick(o.id)}>${o.name}</button>`)}</div>` : null}
      <button class="btn dark" style="margin-top:4px" onClick=${() => startPlan(chosen.id)}><${Icon} name="play" fill color="var(--accent)" size=${18} />${chosen.name} starten</button>
    </section>` : null}

    <section class="card">
      <div class="between" style="align-items:baseline">
        <div><span class="lbl">Level ${lvl.level}</span><div class="big" style="font-size:20px;margin-top:2px">${lvl.title}</div></div>
        <div class="small" style="color:var(--sky);font-weight:600">${streak ? streak + (streak === 1 ? ' Woche' : ' Wochen') + ' in Serie' : 'Wochenziel: ' + (p.weeklyGoal || 4) + ' Trainings'}</div>
      </div>
      <div class="bar"><i style=${'width:' + lvl.pct + '%'}></i></div>
      <div class="between small muted"><span>${fmt(lvl.xp)} / ${fmt(lvl.hi)} XP</span><span>noch ${fmt(lvl.need)} XP bis Level ${lvl.level + 1}</span></div>
    </section>

    <div class="grid2">
      <a href="#/leben" class="card press" style="text-decoration:none;color:inherit">
        <span class="lbl">Schritte</span>
        <div class="row" style="gap:10px">
          <${Ring} pct=${(steps / (p.stepGoal || 10000)) * 100} color="#F4F5F7" label="Schrittziel" />
          <div><div class="big">${steps ? fmt(steps) : '–'}</div><div class="xs muted">von ${fmt(p.stepGoal || 10000)}</div></div>
        </div>
        <div class="xs muted">${steps ? 'manuell erfasst' : 'Tippen zum Eintragen'}</div>
      </a>
      <section class="card">
        <span class="lbl">Kalorien</span>
        <div class="big">${fmt(en.target)} <span class="small muted" style="font-weight:500">kcal Ziel</span></div>
        <div class="stack xs muted" style="gap:4px">
          <div class="between"><span>Grundumsatz</span><span style="color:var(--text)">${fmt(en.bmr)}</span></div>
          <div class="between"><span>Protein</span><span style="color:var(--text)">${en.protein} g</span></div>
        </div>
      </section>
    </div>

    ${tips.length ? html`<section class="card edge" style="flex-direction:row;align-items:flex-start">
      <div class="icon-box"><${Icon} name="up" color="var(--accent)" size=${20} /></div>
      <div class="stack" style="gap:4px"><div style="font-weight:700;font-size:15px">Zeit zum Steigern: ${tips[0].name}</div><div class="small soft" style="line-height:1.45">${tips[0].text}</div>
      ${tips.length > 1 ? html`<div class="xs muted">+ ${tips.length - 1} weitere Übung${tips.length > 2 ? 'en' : ''} bereit zum Steigern</div>` : null}</div>
    </section>` : null}

    <section class="card" style="gap:4px">
      <div class="between"><span class="lbl">Heute im Planer</span><a href="#/planer" class="link">Planer →</a></div>
      ${todos.length ? todos.map((t) => {
        const done = !!s.todoDone[t.id + '|' + today];
        return html`<div class=${'todo-row' + (done ? ' done' : '')}>
          <button class=${'check' + (done ? ' on' : '')} onClick=${() => toggleTodo(t)} aria-label=${done ? 'Als offen markieren' : 'Als erledigt markieren'}><span>${done ? '✓' : ''}</span></button>
          <div style="flex:1;min-width:0"><div class="t">${t.title}</div><div class="xs muted">${[t.time, t.cat].filter(Boolean).join(' · ')}</div></div>
        </div>`;
      }) : html`<div class="small muted" style="padding:6px 0">Nichts geplant. Füge im Planer To-dos hinzu.</div>`}
    </section>

    <section class="card" style="gap:12px">
      <div class="between"><span class="lbl">Diese Woche</span><span class="row" style="gap:14px"><a href="#/jahr" class="link">Jahr</a><a href="#/fortschritt" class="link">Woche →</a></span></div>
      <div class="week7">${ws.days.map((d, i) => {
        const isToday = dayKey(d.date) === today;
        const bg = d.trained ? (d.light ? 'var(--light)' : 'var(--accent)') : 'transparent';
        return html`<div><span>${WD_SHORT[i]}</span><span class="dot" style=${'background:' + bg + ';border-color:' + (d.trained ? bg : isToday ? '#F4F5F7' : 'var(--track)')}></span></div>`;
      })}</div>
      <div class="row" style="gap:22px;align-items:flex-start">
        <div><div class="big">${ws.count} / ${p.weeklyGoal || 4}</div><div class="xs muted">Trainings</div></div>
        <div><div class="big">${fmt(ws.volume)} kg</div><div class="xs muted">bewegt</div></div>
        <div style="min-width:0"><div class="big" style=${'color:' + (ws.weak.length && ws.count ? 'var(--warn)' : 'var(--text)') + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis'}>${ws.count ? (ws.weak[0] ? ws.weak[0].name : 'Top') : '–'}</div><div class="xs muted">${ws.count && ws.weak[0] ? 'vernachlässigt' : 'Fokus'}</div></div>
      </div>
    </section>

    <a href="#/leben" class="tile" style="flex-direction:row;align-items:center;gap:14px;min-height:0">
      <${Ring} pct=${hasLog ? life.score : 0} size=${64} stroke=${8} label="Lebensqualität"><text x="32" y="38" text-anchor="middle" fill="#F4F5F7" font-size="17" class="ring-text">${hasLog ? life.score : '–'}</text><//>
      <span class="stack" style="gap:4px;flex:1"><span class="lbl">Lebensqualität</span><span class="v" style="font-size:18px">${hasLog ? life.rating : 'Noch offen'}${log.sleep ? ' · Schlaf ' + Number(log.sleep).toFixed(1) + ' Std.' : ''}</span><span class="xs muted">${Object.keys(log).length ? 'Schlaf, Schritte, Ernährung & Erholung' : 'Heute noch nichts eingetragen'}</span></span>
      <span class="muted" style="font-size:20px" aria-hidden="true">›</span>
    </a>

    <div class="grid2">
      <${Tile} href="#/koerper" label="Körperanalyse" value=${lastBody && lastBody.kfa ? lastBody.kfa + ' % KFA' : (lastBody ? lastBody.gewicht : p.weight) + ' kg'} sub=${lastBody ? 'Messung ' + lastBody.date.split('-').reverse().slice(0, 2).join('.') + '. · Werte ergänzen' : 'Unique-Werte eintragen'} />
      <${Tile} href="#/kraft" label="Kraft-Rating" value=${sr.overall ? sr.overall.level : 'Noch offen'} sub=${sr.overall ? 'stärker als ~' + sr.overall.pct + ' % · 1RM' : '1RM eintragen'} />
      <${Tile} href="#/muskeln" label="Muskel-Map" value="11 Gruppen" sub=${!s.sessions.length ? 'nach dem 1. Training' : weakM ? weakM + ' brauchen mehr Fokus' : 'alle auf Kurs'} />
      <${Tile} href="#/plan" label="Trainingsplan" value=${s.plans.filter((x) => x.kind === 'split').map((x) => x.name).slice(0, 3).join(' · ') || 'Pläne'} sub="Übungen & Sätze bearbeiten" />
    </div>

    <a href="spotify:" class="card press" style="flex-direction:row;align-items:center;padding:12px;text-decoration:none;color:inherit">
      <div style="width:44px;height:44px;flex:none;border-radius:10px;background:#1DB954;display:flex;align-items:center;justify-content:center"><${Icon} name="music" color="#05070B" size=${22} /></div>
      <div style="flex:1"><div class="xs muted">Musik fürs Training</div><div style="font-weight:600">Spotify öffnen</div></div><span class="muted">›</span>
    </a>
    <a href="#/einstellungen" class="link" style="text-align:center">Einstellungen & Datensicherung</a>
  </main>`;
}
