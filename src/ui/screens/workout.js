import { html, useState, useEffect, store, Icon, go, num, unlockAudio, toast } from '../lib.js';
import { Anim, RestTimer, Sheet, TabBar } from '../components.js';
import { alternatives, getExercise, MUSCLES } from '../../core/exercises.js';
import { finishWorkout, buildExercise } from '../../core/workout.js';
import { lastPerformance, sessionVolume, sessionSetCount, sessionXp, suggestion } from '../../core/analytics.js';
import { fmt, kgStr, plates, roundTo } from '../../core/calc.js';
import { mmss, shortDate } from '../../core/dates.js';
import { LEVELS } from '../../core/strength.js';
import { getLevels } from '../derived.js';
import { startPlan } from './home.js';
import { planMinutes } from './plan.js';

function Elapsed({ start }) {
  const [, t] = useState(0);
  useEffect(() => { const id = setInterval(() => t((x) => x + 1), 1000); return () => clearInterval(id); }, []);
  return html`<span>${mmss((Date.now() - start) / 1000)}</span>`;
}

/** Start-Tab: laufendes Training oder Plan auswählen. */
export function Start() {
  const s = store.get();
  useEffect(() => { if (s.active) go('workout'); }, []);
  const sug = suggestion(s.plans, s.sessions);
  const plans = s.plans.filter((p) => p.exercises.length);
  const order = sug.best ? [sug.best, ...plans.filter((p) => p.id !== sug.best.id)] : plans;
  return html`<main class="screen">
    <div><div class="lbl">Training starten</div><h1>Was trainierst du?</h1></div>
    ${order.map((p, i) => html`<button class="card press" style="border:0;text-align:left;color:inherit;flex-direction:row;align-items:center" onClick=${() => startPlan(p.id)}>
      <div class="icon-box" style=${i === 0 && sug.best ? 'background:var(--accent)' : ''}><${Icon} name="play" fill color=${i === 0 && sug.best ? '#05070B' : 'var(--accent)'} size=${18} /></div>
      <div style="flex:1;min-width:0"><div style="font-weight:700">${p.name}${i === 0 && sug.best ? html` <span class="xs" style="color:var(--sky)">· Vorschlag</span>` : null}</div>
      <div class="xs muted">${p.exercises.length} Übungen · ca. ${planMinutes(p.exercises)} Min.${p.kind === 'home' ? ' · Home' : ''}</div></div>
      <span class="muted">›</span>
    </button>`)}
    <${TabBar} active="start" live=${false} />
  </main>`;
}

export function Workout() {
  const s = store.get();
  const a = s.active;
  const [swap, setSwap] = useState(false);
  const [how, setHow] = useState(false);
  const [finish, setFinish] = useState(false);
  useEffect(() => { if (!a) go('start'); }, [a]);
  if (!a) return null;

  const setA = (patch) => store.set({ active: { ...store.get().active, ...patch } });
  const cur = Math.min(a.cur, a.exercises.length - 1);
  const ex = a.exercises[cur];
  const meta = getExercise(ex.exId, s.custom);
  const unit = ex.unit || 'x';
  const isKg = unit === 'x' && meta.type !== 'time';
  const updEx = (fn) => setA({ exercises: store.get().active.exercises.map((e, i) => (i === cur ? fn(e) : e)) });
  const updSet = (j, patch) => updEx((e) => ({ ...e, sets: e.sets.map((x, k) => (k === j ? { ...x, ...patch } : x)) }));
  const toggle = (j) => {
    unlockAudio();
    const was = ex.sets[j].done;
    updSet(j, { done: !was });
    if (!was && ex.target.rest) setA({ restEnd: Date.now() + ex.target.rest * 1000, restTotal: ex.target.rest });
    // Gewicht in folgende, noch offene Sätze übernehmen
    if (!was && ex.sets[j].kg !== '') {
      updEx((e) => ({ ...e, sets: e.sets.map((x, k) => (k > j && !x.done && (x.kg === '' || x.kg == null) ? { ...x, kg: ex.sets[j].kg } : x)) }));
    }
  };
  const addSet = () => updEx((e) => ({ ...e, sets: [...e.sets, { ...(e.sets[e.sets.length - 1] || { kg: '', reps: e.target.reps }), done: false }] }));
  const delSet = () => updEx((e) => (e.sets.length > 1 ? { ...e, sets: e.sets.slice(0, -1) } : e));
  const doSwap = (id) => {
    const pe = { exId: id, sets: ex.target.sets, reps: ex.target.reps, rest: ex.target.rest, unit: ex.unit };
    updEx(() => buildExercise(store.get(), pe));
    setSwap(false);
  };
  const doneCount = a.exercises.reduce((n, e) => n + e.sets.filter((x) => x.done).length, 0);
  const xp = doneCount * 10 + 40;
  const last = lastPerformance(s.sessions, ex.exId, a.start);
  const lastNote = last && last.ex.note;
  const topKg = Math.max(0, ...ex.sets.map((x) => Number(x.kg) || 0));
  const pl = meta.bar && topKg > 20 ? plates(topKg) : [];
  const allDone = ex.sets.every((x) => x.done);
  const unitLbl = unit === 's' ? 'Sek.' : unit === 'min' ? 'Min.' : 'Wdh.';

  return html`<main class="screen no-tab">
    <header class="wo-head">
      <button class="back" onClick=${() => setFinish(true)}>Beenden</button>
      <div style="text-align:center"><div class="xs muted">${a.planName} · seit ${new Date(a.start).toTimeString().slice(0, 5)}</div><div class="big" style="font-size:20px"><${Elapsed} start=${a.start} /></div></div>
      <div class="small" style="color:var(--sky);font-weight:700;min-width:64px;text-align:right">+${xp} XP</div>
    </header>
    <div class="segs" aria-hidden="true">${a.exercises.map((e, i) => html`<i class=${i === cur ? 'cur' : e.sets.every((x) => x.done) ? 'done' : ''}></i>`)}</div>

    <section class="stack" style="gap:6px">
      <div class="lbl">Übung ${cur + 1} von ${a.exercises.length} · ${meta.muscles.slice(0, 2).map((m) => MUSCLES[m]).join(', ')}</div>
      <h1>${meta.name}</h1>
      <div class="row" style="gap:6px;flex-wrap:wrap">
        <button class="mini" onClick=${() => setSwap(!swap)}><${Icon} name="swap" size=${15} />Gerät besetzt? Tauschen</button>
        <button class="mini" onClick=${() => setHow(!how)}><${Icon} name="eye" size=${15} />${how ? 'Animation aus' : 'Ausführung'}</button>
      </div>
      ${swap ? html`<div class="card" style="gap:6px"><div class="xs muted">Alternativen mit denselben Muskeln:</div>
        ${alternatives(ex.exId, s.custom).map((alt) => html`<button class="btn ghost sm" style="justify-content:flex-start" onClick=${() => doSwap(alt.id)}>${alt.name}</button>`)}</div>` : null}
    </section>
    ${how ? html`<${Anim} name=${meta.name} />` : null}

    ${ex.tip ? html`<section class="card edge" style="flex-direction:row;align-items:flex-start">
      <div class="icon-box"><${Icon} name="up" color=${ex.tip.up ? 'var(--accent)' : 'var(--muted)'} size=${20} /></div>
      <div class="small soft" style="line-height:1.45"><b style="color:var(--text)">${ex.tip.up ? 'Steigern!' : 'Dranbleiben.'}</b> ${ex.tip.text}</div>
    </section>` : null}

    <section class="card set-table">
      <div class="set-row head"><span>Satz</span><span>Vorher</span><span style="text-align:center">${isKg ? 'kg' : unit === 'x' ? '+kg' : ''}</span><span style="text-align:center">${unitLbl}</span><span></span></div>
      ${isKg && topKg >= 20 ? html`<div class="set-row" style="opacity:.7"><b style="color:var(--sky)">W</b><span class="xs muted">Aufwärmen (50 %)</span><span style="text-align:center;font-weight:600">${kgStr(roundTo(topKg * 0.5, 2.5))}</span><span style="text-align:center;font-weight:600">12</span><span></span></div>` : null}
      ${ex.sets.map((st, j) => {
        const pv = ex.prev && ex.prev[j];
        return html`<div class=${'set-row' + (st.done ? ' done' : '')}>
          <b>${j + 1}</b>
          <span class="xs muted">${pv ? (pv.kg ? kgStr(pv.kg) + ' kg × ' : '') + pv.reps : '—'}</span>
          ${unit === 'x' ? html`<input inputmode="decimal" aria-label=${'Gewicht Satz ' + (j + 1)} value=${st.kg} placeholder=${isKg ? 'kg' : '0'} onInput=${(e) => updSet(j, { kg: num(e.target.value) === '' ? '' : e.target.value.replace(',', '.') })} />` : html`<span></span>`}
          <input inputmode="numeric" aria-label=${unitLbl + ' Satz ' + (j + 1)} value=${st.reps} onInput=${(e) => updSet(j, { reps: num(e.target.value) })} />
          <button class=${'ok' + (st.done ? ' on' : '')} onClick=${() => toggle(j)} aria-label=${st.done ? 'Satz erledigt, rückgängig' : 'Satz abhaken'}><${Icon} name="check" size=${20} sw=${3} /></button>
        </div>`;
      })}
      <div class="row" style="gap:8px;margin-top:4px"><button class="mini" onClick=${addSet}>+ Satz</button>${ex.sets.length > 1 ? html`<button class="mini" onClick=${delSet}>− Satz</button>` : null}</div>
    </section>

    ${pl.length ? html`<section class="card" style="flex-direction:row;align-items:center">
      <span class="plates" aria-hidden="true">${pl.map((p) => html`<i style=${'height:' + (14 + p * 1.4) + 'px'}></i>`)}</span>
      <span class="small soft"><b style="color:var(--text)">Plattenrechner:</b> 20-kg-Stange + pro Seite ${pl.map(kgStr).join(' + ')} kg</span>
    </section>` : null}

    <${RestTimer} end=${a.restEnd} total=${a.restTotal} onAdd=${(d) => setA({ restEnd: (store.get().active.restEnd || Date.now()) + d * 1000, restTotal: Math.max(1, (a.restTotal || 0) + d) })} onSkip=${() => setA({ restEnd: null })} />

    <section class="card">
      <div class="lbl">Notizen</div>
      ${s.notes[ex.exId] ? html`<div class="note">Plan-Notiz: ${s.notes[ex.exId]}</div>` : null}
      ${lastNote ? html`<div class="small soft">Letztes Mal (${shortDate(last.session.start)}): ${lastNote}</div>` : null}
      <textarea class="inp" rows="2" aria-label="Notiz zu dieser Übung heute" value=${ex.note} placeholder="Wie lief's? z. B. linke Schulter zwickt, nächstes Mal mehr" onInput=${(e) => updEx((x) => ({ ...x, note: e.target.value }))}></textarea>
      <div class="xs muted">Wird automatisch mit dem Training gespeichert.</div>
    </section>

    <div class="grid2">
      <button class="btn ghost" disabled=${cur === 0} onClick=${() => { setA({ cur: cur - 1 }); setSwap(false); window.scrollTo(0, 0); }}>← Vorherige</button>
      ${cur < a.exercises.length - 1
        ? html`<button class=${'btn' + (allDone ? '' : ' ghost')} onClick=${() => { setA({ cur: cur + 1 }); setSwap(false); window.scrollTo(0, 0); }}>Nächste →</button>`
        : html`<button class="btn" onClick=${() => setFinish(true)}>Abschliessen</button>`}
    </div>

    ${a.exercises.length > 1 ? html`<section class="card" style="gap:2px">
      <div class="lbl">Alle Übungen</div>
      ${a.exercises.map((e, i) => {
        const m = getExercise(e.exId, s.custom);
        const d = e.sets.filter((x) => x.done).length;
        return html`<button class="between" style=${'background:none;border:0;padding:10px 0;border-top:1px solid var(--line);text-align:left;color:' + (i === cur ? 'var(--accent)' : 'inherit')} onClick=${() => { setA({ cur: i }); window.scrollTo(0, 0); }}>
          <span style="font-weight:600">${m.name}</span><span class="xs muted">${d}/${e.sets.length} Sätze</span></button>`;
      })}
    </section>` : null}

    ${finish ? html`<${FinishSheet} onClose=${() => setFinish(false)} />` : null}
  </main>`;
}

function FinishSheet({ onClose }) {
  const s = store.get();
  const a = s.active;
  const { session, prList } = finishWorkout(s, a);
  const sets = sessionSetCount(session);
  const save = () => {
    const st = store.get();
    const before = getLevels(st);
    const sessions = [...st.sessions, session];
    const after = getLevels({ ...st, sessions });
    const ups = [];
    for (const [m, l] of Object.entries(after)) {
      if (l.idx > before[m].idx) ups.push({ muscle: MUSCLES[m], from: LEVELS[before[m].idx], to: LEVELS[l.idx], level: l.idx + 1 });
    }
    store.set({ sessions, active: null, pendingLevelUps: ups });
    toast('Training gespeichert · +' + sessionXp(session) + ' XP');
    go('home');
  };
  const discard = () => {
    if (!confirm('Training verwerfen? Die erfassten Sätze gehen verloren.')) return;
    store.set({ active: null });
    go('home');
  };
  return html`<${Sheet} title="Training abschliessen" onClose=${onClose} closeLabel="Weiter trainieren">
    <div class="grid3">
      <div class="card" style="background:var(--card2)"><div class="lbl">Dauer</div><div class="big">${Math.max(1, Math.round((Date.now() - a.start) / 60000))} Min.</div></div>
      <div class="card" style="background:var(--card2)"><div class="lbl">Sätze</div><div class="big">${sets}</div></div>
      <div class="card" style="background:var(--card2)"><div class="lbl">Volumen</div><div class="big">${fmt(sessionVolume(session))}</div></div>
    </div>
    <div class="ios-hint">+${sessionXp(session)} XP${prList.length ? ' · Neue Bestleistung: ' + prList.map((id) => getExercise(id, s.custom).name).join(', ') : ''}</div>
    ${!sets ? html`<p class="small muted">Noch kein Satz abgehakt. Hake erledigte Sätze mit ✓ ab, damit sie zählen.</p>` : null}
    <button class="btn" disabled=${!sets} onClick=${save}>Speichern</button>
    <button class="btn danger" onClick=${discard}>Verwerfen</button>
  <//>`;
}
