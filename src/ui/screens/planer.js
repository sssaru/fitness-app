import { html, useState, store, Icon } from '../lib.js';
import { TabBar, Sheet, Empty } from '../components.js';
import { todosOn } from '../../core/analytics.js';
import { addDays, dayKey, fromKey, longDate, startOfWeek, weekLabel, WD_SHORT, M_LONG, weekday } from '../../core/dates.js';
import { uid } from '../../core/store.js';

const REPEAT = { once: 'Einmalig', daily: 'Täglich', weekly: 'Wöchentlich', monthly: 'Monatlich' };
const CATS = ['Training', 'Ernährung', 'Gesundheit', 'Erholung', 'Sonstiges'];

export function Planer() {
  const s = store.get();
  const [view, setView] = useState('tag');
  const [day, setDay] = useState(dayKey());
  const [edit, setEdit] = useState(null);
  const d = fromKey(day);
  const today = dayKey();
  const trained = new Set(s.sessions.map((x) => dayKey(x.start)));

  const toggle = (t, k) => {
    const key = t.id + '|' + k;
    const done = { ...store.get().todoDone };
    if (done[key]) delete done[key]; else done[key] = true;
    store.set({ todoDone: done });
  };
  const List = ({ date }) => {
    const k = dayKey(date);
    const list = todosOn(s.todos, date);
    if (!list.length) return html`<div class="small muted" style="padding:6px 0">Keine To-dos.</div>`;
    return list.map((t) => {
      const done = !!s.todoDone[t.id + '|' + k];
      return html`<div class=${'todo-row' + (done ? ' done' : '')}>
        <button class=${'check' + (done ? ' on' : '')} onClick=${() => toggle(t, k)} aria-label=${done ? 'Als offen markieren' : 'Als erledigt markieren'}><span>${done ? '✓' : ''}</span></button>
        <button style="flex:1;min-width:0;background:none;border:0;text-align:left;padding:6px 0" onClick=${() => setEdit({ ...t })}>
          <div class="t">${t.title}</div><div class="xs muted">${[t.time, REPEAT[t.repeat], t.cat].filter(Boolean).join(' · ')}</div></button>
      </div>`;
    });
  };

  const shift = (n) => setDay(dayKey(view === 'monat' ? new Date(d.getFullYear(), d.getMonth() + n, 1) : addDays(d, view === 'woche' ? 7 * n : n)));
  let title;
  if (view === 'tag') title = longDate(d) + (day === today ? ' · heute' : '');
  else if (view === 'woche') title = weekLabel(startOfWeek(d));
  else title = M_LONG[d.getMonth()] + ' ' + d.getFullYear();

  let body;
  if (view === 'tag') {
    body = html`<section class="card" style="gap:2px">${trained.has(day) ? html`<div class="note" style="margin-bottom:6px">Training erfasst an diesem Tag ✓</div>` : null}<${List} date=${d} /></section>`;
  } else if (view === 'woche') {
    const ws = startOfWeek(d);
    body = [0, 1, 2, 3, 4, 5, 6].map((i) => {
      const x = addDays(ws, i);
      return html`<section class="card" style="gap:2px">
        <div class="between"><span style=${'font-weight:700;color:' + (dayKey(x) === today ? 'var(--accent)' : 'var(--text)')}>${WD_SHORT[i]}, ${x.getDate()}.${x.getMonth() + 1}.</span>${trained.has(dayKey(x)) ? html`<span class="xs" style="color:var(--sky);font-weight:700">Training ✓</span>` : null}</div>
        <${List} date=${x} /></section>`;
    });
  } else {
    const first = new Date(d.getFullYear(), d.getMonth(), 1);
    const len = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    const cells = [];
    for (let b = 0; b < weekday(first); b++) cells.push(null);
    for (let i = 1; i <= len; i++) cells.push(new Date(d.getFullYear(), d.getMonth(), i));
    body = html`<section class="card">
      <div class="cal">${WD_SHORT.map((w) => html`<span class="xs muted">${w}</span>`)}
        ${cells.map((c) => c ? html`<button class=${(dayKey(c) === day ? 'on ' : '') + (dayKey(c) === today ? 'today' : '')} onClick=${() => setDay(dayKey(c))}>${c.getDate()}<i style=${'visibility:' + (todosOn(s.todos, c).length || trained.has(dayKey(c)) ? 'visible' : 'hidden') + (trained.has(dayKey(c)) ? ';background:var(--accent)' : '')}></i></button>` : html`<span></span>`)}
      </div></section>
      <section class="card" style="gap:2px"><span class="lbl">${longDate(d)}</span><${List} date=${d} /></section>`;
  }

  return html`<main class="screen">
    <header class="between"><div><div class="lbl">Planer</div><h1>Kalender & To-dos</h1></div>
      <button class="mini" onClick=${() => setEdit({ id: null, title: '', repeat: 'once', date: day, time: '', cat: 'Training' })}><${Icon} name="plus" size=${16} />Neu</button></header>
    <div class="seg">${[['tag', 'Tag'], ['woche', 'Woche'], ['monat', 'Monat']].map(([v, l]) => html`<button class=${view === v ? 'on' : ''} onClick=${() => setView(v)}>${l}</button>`)}</div>
    <div class="between card" style="flex-direction:row;padding:8px">
      <button class="x" onClick=${() => shift(-1)} aria-label="Zurück"><${Icon} name="left" size=${18} /></button>
      <button style="font-weight:700;background:none;border:0" onClick=${() => setDay(today)}>${title}</button>
      <button class="x" onClick=${() => shift(1)} aria-label="Weiter"><${Icon} name="right" size=${18} /></button>
    </div>
    ${body}
    <p class="xs muted" style="line-height:1.5">Hinweis: Push-Erinnerungen und der Import aus dem iPhone-Kalender kommen mit der nativen App. Uhrzeiten dienen bis dahin als Orientierung.</p>
    ${edit ? html`<${TodoEditor} todo=${edit} onClose=${() => setEdit(null)} />` : null}
    <${TabBar} active="planer" live=${!!s.active} />
  </main>`;
}

function TodoEditor({ todo, onClose }) {
  const [t, setT] = useState(todo);
  const isNew = !todo.id;
  const save = () => {
    const todos = store.get().todos;
    const item = { ...t, title: t.title.trim(), date: t.date || dayKey() };
    store.set({ todos: isNew ? [...todos, { ...item, id: 't-' + uid() }] : todos.map((x) => (x.id === t.id ? item : x)) });
    onClose();
  };
  const del = () => {
    const done = { ...store.get().todoDone };
    Object.keys(done).forEach((k) => { if (k.startsWith(t.id + '|')) delete done[k]; });
    store.set({ todos: store.get().todos.filter((x) => x.id !== t.id), todoDone: done });
    onClose();
  };
  return html`<${Sheet} title=${isNew ? 'Neues To-do' : 'To-do bearbeiten'} onClose=${onClose} closeLabel="Abbrechen">
    <label class="f">Titel<input class="inp" value=${t.title} placeholder="z. B. Beintraining, Wasser trinken" onInput=${(e) => setT({ ...t, title: e.target.value })} /></label>
    <div class="stack"><span class="lbl">Wiederholung</span><div class="seg">${Object.entries(REPEAT).map(([v, l]) => html`<button class=${t.repeat === v ? 'on' : ''} style="font-size:12px" onClick=${() => setT({ ...t, repeat: v })}>${l}</button>`)}</div></div>
    <div class="grid2">
      <label class="f">${t.repeat === 'once' ? 'Datum' : 'Ab'}<input type="date" class="inp" value=${t.date || ''} onInput=${(e) => setT({ ...t, date: e.target.value })} /></label>
      <label class="f">Uhrzeit<input type="time" class="inp" value=${t.time || ''} onInput=${(e) => setT({ ...t, time: e.target.value })} /></label>
    </div>
    <label class="f">Kategorie<select class="inp" value=${t.cat} onChange=${(e) => setT({ ...t, cat: e.target.value })}>${CATS.map((c) => html`<option>${c}</option>`)}</select></label>
    <button class="btn" disabled=${!t.title.trim()} onClick=${save}>Speichern</button>
    ${!isNew ? html`<button class="btn danger" onClick=${del}><${Icon} name="trash" size=${18} />Löschen</button>` : null}
  <//>`;
}
