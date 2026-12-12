import { html, useState, store, Icon, toast } from '../lib.js';
import { Sheet, Anim, Stepper, TabBar } from '../components.js';
import { allExercises, CATEGORIES, getExercise, MUSCLES, slug } from '../../core/exercises.js';
import { uid } from '../../core/store.js';
import { startPlan } from './home.js';

const restStr = (r) => (r >= 60 ? Math.floor(r / 60) + ':' + String(r % 60).padStart(2, '0') : r + 's');

export function planMinutes(list) {
  return Math.max(1, Math.round(list.reduce((a, x) => a + x.sets * ((x.rest || 0) + (x.unit === 's' ? x.reps : x.unit === 'min' ? x.reps * 60 : 45)), 0) / 60));
}

export function Plan() {
  const s = store.get();
  const [sel, setSel] = useState(() => (s.plans.find((p) => p.kind === 'split') || s.plans[0]).id);
  const [homeSel, setHomeSel] = useState(() => (s.plans.find((p) => p.kind === 'home') || {}).id);
  const [anim, setAnim] = useState(null);
  const [lib, setLib] = useState(false);
  const [editNote, setEditNote] = useState(null);
  const [planEdit, setPlanEdit] = useState(null);

  const main = s.plans.filter((p) => p.kind !== 'home');
  const homes = s.plans.filter((p) => p.kind === 'home');
  const isHome = sel === '__home';
  const plan = s.plans.find((p) => p.id === (isHome ? homeSel : sel)) || main[0];
  const list = plan ? plan.exercises : [];

  const savePlan = (exercises) => store.set({ plans: store.get().plans.map((p) => (p.id === plan.id ? { ...p, exercises } : p)) });
  const upd = (i, k, d, min, max) => () => savePlan(list.map((x, j) => (j === i ? { ...x, [k]: Math.min(max, Math.max(min, x[k] + d)) } : x)));
  const move = (i, d) => {
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    const n = list.slice(); [n[i], n[j]] = [n[j], n[i]]; savePlan(n);
  };
  const totalSets = list.reduce((a, x) => a + x.sets, 0);

  const days = [...main.map((p) => [p.id, p.name]), ...(homes.length ? [['__home', 'Home']] : [])];

  return html`<main class="screen">
    <header class="between">
      <div><div class="lbl">Mein Programm</div><h1>Trainingsplan</h1></div>
      <button class="mini" onClick=${() => setPlanEdit({ id: null, name: '', kind: 'split' })}><${Icon} name="plus" size=${16} />Plan</button>
    </header>
    <div class="chips">${days.map(([id, label]) => html`<button class=${'chip' + (sel === id ? ' on' : '')} onClick=${() => setSel(id)}>${label}</button>`)}</div>

    ${isHome ? html`<div class="stack" style="gap:10px">
      <div class="chips">${homes.map((h) => html`<button class=${'chip' + (homeSel === h.id ? ' on white' : '')} style=${homeSel === h.id ? '' : 'background:var(--card2)'} onClick=${() => setHomeSel(h.id)}>${h.short || h.name}</button>`)}</div>
      ${plan && plan.desc ? html`<section class="card edge">
        <h3>${plan.name}</h3>
        <div class="small soft" style="line-height:1.45">${plan.desc}</div>
        <div class="row xs" style="gap:6px;flex-wrap:wrap">${[plan.time, plan.gear, plan.level].filter(Boolean).map((x) => html`<span style="background:var(--deep);color:var(--light);border-radius:8px;padding:4px 8px;font-weight:600">${x}</span>`)}</div>
        ${plan.src ? html`<div class="xs muted">Quelle: ${plan.src}</div>` : null}
      </section>` : null}
    </div>` : null}

    ${plan ? html`<div class="between small muted"><span>${list.length} Übungen · ${totalSets} Sätze</span><span class="row" style="gap:10px"><span>ca. ${planMinutes(list)} Min.</span><button class="link" style="padding:0" onClick=${() => setPlanEdit({ ...plan })}>Plan bearbeiten</button></span></div>` : null}

    ${list.map((x, i) => {
      const ex = getExercise(x.exId, s.custom);
      const note = s.notes[x.exId] || '';
      return html`<section class="ex-card">
        <div class="between" style="align-items:flex-start">
          <div class="stack" style="gap:4px;min-width:0">
            <div class="name">${ex.name}</div>
            <div class="xs muted">${ex.muscles.map((m) => MUSCLES[m]).join(' · ')}</div>
            <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:4px">
              <button class="mini" onClick=${() => setAnim(ex.name)}><${Icon} name="eye" size=${15} />Ausführung</button>
              <button class="mini" onClick=${() => setEditNote(editNote === x.exId ? null : x.exId)}>${editNote === x.exId ? 'Notiz schliessen' : note ? 'Notiz bearbeiten' : '+ Notiz'}</button>
            </div>
          </div>
          <div class="stack" style="gap:4px">
            <button class="x" onClick=${() => savePlan(list.filter((_, j) => j !== i))} aria-label="Übung entfernen">×</button>
            <button class="x" style="font-size:14px" onClick=${() => move(i, -1)} aria-label="Nach oben" disabled=${i === 0}>↑</button>
          </div>
        </div>
        ${note && editNote !== x.exId ? html`<div class="note">Notiz: ${note}</div>` : null}
        ${editNote === x.exId ? html`<label class="f">Notiz zur Übung
          <textarea class="inp" rows="2" value=${note} placeholder="z. B. Sitz Stufe 4, Griff eng, Schulter schonen" onInput=${(e) => store.set({ notes: { ...store.get().notes, [x.exId]: e.target.value } })}></textarea></label>` : null}
        <div class="ex-ctrls">
          <div><span class="lbl">Sätze</span><${Stepper} label="Sätze" value=${x.sets} onDown=${upd(i, 'sets', -1, 1, 10)} onUp=${upd(i, 'sets', 1, 1, 10)} /></div>
          <div><span class="lbl">${x.unit === 's' ? 'Dauer' : x.unit === 'min' ? 'Minuten' : 'Wdh.'}</span><${Stepper} label="Wiederholungen" value=${x.reps + (x.unit === 's' ? 's' : '')} onDown=${upd(i, 'reps', x.unit === 's' ? -5 : -1, 1, 300)} onUp=${upd(i, 'reps', x.unit === 's' ? 5 : 1, 1, 300)} /></div>
          <div><span class="lbl">Pause</span><${Stepper} label="Pause" value=${restStr(x.rest)} onDown=${upd(i, 'rest', -15, 0, 600)} onUp=${upd(i, 'rest', 15, 0, 600)} /></div>
        </div>
      </section>`;
    })}
    ${plan && !list.length ? html`<div class="empty">Noch keine Übungen. Füge welche aus der Bibliothek hinzu.</div>` : null}

    ${plan ? html`<button class="btn line" onClick=${() => setLib(true)}>+ Übung hinzufügen</button>
    <button class="btn" disabled=${!list.length} onClick=${() => startPlan(plan.id)}><${Icon} name="play" fill color="#05070B" size=${18} />Diesen Plan jetzt trainieren</button>` : null}

    ${anim ? html`<${Sheet} title=${anim} onClose=${() => setAnim(null)}><${Anim} name=${anim} /><//>` : null}
    ${lib && plan ? html`<${Library} plan=${plan} onClose=${() => setLib(false)} onAdd=${(exId) => {
      const e = getExercise(exId, store.get().custom);
      const unit = e.type === 'time' ? 's' : e.type === 'cardio' ? 'min' : 'x';
      savePlan([...list, { exId, sets: e.type === 'cardio' ? 1 : 3, reps: unit === 's' ? 30 : unit === 'min' ? 20 : 10, rest: unit === 'min' ? 0 : 90, unit }]);
      toast(e.name + ' hinzugefügt');
    }} />` : null}
    ${planEdit ? html`<${PlanEditor} plan=${planEdit} onClose=${() => setPlanEdit(null)} onSaved=${(id) => { setPlanEdit(null); if (!id) { setSel(store.get().plans[0].id); return; } const k = store.get().plans.find((p) => p.id === id).kind; if (k === 'home') { setSel('__home'); setHomeSel(id); } else setSel(id); }} />` : null}
    <${TabBar} active="plan" live=${!!s.active} />
  </main>`;
}

function Library({ plan, onClose, onAdd }) {
  const s = store.get();
  const [filter, setFilter] = useState('Alle');
  const [q, setQ] = useState('');
  const [own, setOwn] = useState(null);
  const all = allExercises(s.custom);
  const items = all.filter((e) => (filter === 'Alle' || e.cat === filter) && (!q || e.name.toLowerCase().includes(q.toLowerCase())));
  if (own) return html`<${Sheet} title="Eigene Übung" onClose=${() => setOwn(null)} closeLabel="Abbrechen">
    <label class="f">Name<input class="inp" value=${own.name} onInput=${(e) => setOwn({ ...own, name: e.target.value })} /></label>
    <label class="f">Kategorie<select class="inp" value=${own.cat} onChange=${(e) => setOwn({ ...own, cat: e.target.value })}>${CATEGORIES.map((c) => html`<option>${c}</option>`)}</select></label>
    <label class="f">Hauptmuskel<select class="inp" value=${own.m} onChange=${(e) => setOwn({ ...own, m: e.target.value })}>${Object.entries(MUSCLES).map(([k, v]) => html`<option value=${k}>${v}</option>`)}</select></label>
    <label class="f">Art<select class="inp" value=${own.type} onChange=${(e) => setOwn({ ...own, type: e.target.value })}><option value="kg">Gewicht × Wdh.</option><option value="bw">Körpergewicht</option><option value="time">Zeit (Sekunden)</option><option value="cardio">Cardio (Minuten)</option></select></label>
    <button class="btn" disabled=${!own.name.trim()} onClick=${() => {
      const id = 'eigen-' + slug(own.name) + '-' + uid().slice(-4);
      store.set({ custom: [...store.get().custom, { id, name: own.name.trim(), cat: own.cat, type: own.type, muscles: [own.m], own: true }] });
      onAdd(id); setOwn(null);
    }}>Speichern & hinzufügen</button>
  <//>`;
  return html`<${Sheet} title="Übungsbibliothek" onClose=${onClose} closeLabel="Fertig">
    <input class="inp" type="search" placeholder="Übung suchen" value=${q} onInput=${(e) => setQ(e.target.value)} />
    <div class="chips">${['Alle', ...CATEGORIES].map((f) => html`<button class=${'chip' + (filter === f ? ' on white' : '')} style=${filter === f ? '' : 'background:var(--card2)'} onClick=${() => setFilter(f)}>${f}</button>`)}</div>
    <div>${items.map((e) => {
      const has = plan.exercises.some((x) => x.exId === e.id);
      return html`<div class="lib-item">
        <div style="flex:1;min-width:0"><div style="font-weight:600">${e.name}</div><div class="xs muted">${e.muscles.map((m) => MUSCLES[m]).join(' · ')}</div></div>
        <button class=${'add' + (has ? ' has' : '')} aria-label=${has ? 'Bereits im Plan' : 'Hinzufügen'} onClick=${() => { if (!has) onAdd(e.id); }}>${has ? '✓' : '+'}</button>
      </div>`;
    })}</div>
    <button class="btn ghost" onClick=${() => setOwn({ name: q, cat: filter === 'Alle' ? 'Brust' : filter, m: 'brust', type: 'kg' })}>+ Eigene Übung erstellen</button>
  <//>`;
}

function PlanEditor({ plan, onClose, onSaved }) {
  const [name, setName] = useState(plan.name || '');
  const [kind, setKind] = useState(plan.kind || 'split');
  const isNew = !plan.id;
  const save = () => {
    const plans = store.get().plans;
    if (isNew) {
      const id = 'p-' + uid();
      store.set({ plans: [...plans, { id, name: name.trim(), kind, exercises: [] }] });
      onSaved(id);
    } else {
      store.set({ plans: plans.map((p) => (p.id === plan.id ? { ...p, name: name.trim(), kind } : p)) });
      onSaved(plan.id);
    }
  };
  const del = () => {
    const plans = store.get().plans.filter((p) => p.id !== plan.id);
    if (!plans.length) { toast('Mindestens ein Plan muss bleiben.'); return; }
    store.set({ plans });
    onSaved(null);
  };
  return html`<${Sheet} title=${isNew ? 'Neuer Plan' : 'Plan bearbeiten'} onClose=${onClose} closeLabel="Abbrechen">
    <label class="f">Name<input class="inp" value=${name} placeholder="z. B. Oberkörper" onInput=${(e) => setName(e.target.value)} /></label>
    <div class="stack"><span class="lbl">Art</span><div class="seg">${[['split', 'Gym-Tag'], ['home', 'Home'], ['cardio', 'Cardio']].map(([v, l]) => html`<button class=${kind === v ? 'on' : ''} onClick=${() => setKind(v)}>${l}</button>`)}</div>
    <div class="xs muted">Gym-Tage erscheinen im Trainingsvorschlag auf dem Dashboard.</div></div>
    <button class="btn" disabled=${!name.trim()} onClick=${save}>Speichern</button>
    ${!isNew ? html`<button class="btn danger" onClick=${() => { if (confirm('Plan «' + plan.name + '» wirklich löschen? Vergangene Trainings bleiben erhalten.')) del(); }}><${Icon} name="trash" size=${18} />Plan löschen</button>` : null}
  <//>`;
}
