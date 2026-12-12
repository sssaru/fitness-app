import { html, useState, store, num, toast, Icon } from '../lib.js';
import { Head, Sheet, Empty } from '../components.js';
import { LineChart } from '../chart.js';
import { GROUPS, METRICS, RATING, RATING_COLORS, complete, rate, rateNote, history } from '../../core/bodycomp.js';
import { dayKey, fromKey } from '../../core/dates.js';
import { fmt, kgStr } from '../../core/calc.js';
import { getEnergy } from '../derived.js';

const dstr = (k) => k.split('-').reverse().join('.');
const val = (key, v) => (v == null || v === '' ? '–' : key === 'ecw' ? Number(v).toFixed(3) : key === 'bmr' ? fmt(v) : kgStr(v));

export function Badge({ r }) {
  if (r == null) return html`<span class="xs muted">Info</span>`;
  return html`<span class="xs" style=${'font-weight:700;padding:3px 8px;border-radius:8px;background:' + RATING_COLORS[r] + '22;color:' + RATING_COLORS[r]}>${RATING[r]}</span>`;
}

export function MetricSheet({ k, onClose }) {
  const s = store.get();
  const M = METRICS[k];
  const hist = history(s.body, s.profile);
  const m = hist[hist.length - 1] || {};
  const r = rate(k, m, s.profile);
  const note = rateNote(k, m, s.profile);
  const pts = hist.filter((h) => h[k] != null && h[k] !== '').map((h) => ({ x: +fromKey(h.date), y: Number(h[k]) }));
  return html`<${Sheet} title=${M.label} onClose=${onClose}>
    <div class="between"><span class="huge">${val(k, m[k])}<span class="small muted"> ${M.unit}</span></span><${Badge} r=${r} /></div>
    ${note ? html`<div class="small muted">${note}</div>` : null}
    <section class="card" style="background:var(--card2)"><span class="lbl">Verlauf</span><${LineChart} points=${pts} unit=${M.unit} digits=${k === 'ecw' ? 3 : 1} /></section>
    <section class="stack"><span class="lbl">Was bedeutet das?</span><p class="small soft" style="line-height:1.55">${M.desc}</p></section>
    ${r != null ? html`<div class="stack xs" style="gap:4px"><div class="row" style="gap:4px">${RATING.map((n, i) => html`<span style=${'flex:1;text-align:center;padding:6px 0;border-radius:8px;font-weight:700;background:' + (i === r ? RATING_COLORS[i] : 'var(--card2)') + ';color:' + (i === r ? '#05070B' : 'var(--muted)')}>${n}</span>`)}</div></div>` : null}
    <section class="stack"><span class="lbl">So verbesserst du den Wert</span>
      <ul style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:6px" class="small soft">${M.tips.map((t) => html`<li style="line-height:1.45">${t}</li>`)}</ul></section>
    <p class="xs muted" style="line-height:1.5">Richtwerte: InBody-Auswertung, ACE, WHO. Keine medizinische Diagnose. Für Vergleiche immer unter gleichen Bedingungen messen (morgens, nüchtern, vor dem Training).</p>
  <//>`;
}

function EntrySheet({ onClose }) {
  const s = store.get();
  const last = s.body[s.body.length - 1] || {};
  const [v, setV] = useState(() => {
    const o = { date: dayKey() };
    for (const g of GROUPS) for (const k of g.keys) o[k] = last[k] != null ? last[k] : '';
    if (!o.gewicht) o.gewicht = s.profile.weight;
    return o;
  });
  const [open, setOpen] = useState({ basis: true, wasser: true });
  const save = () => {
    const entry = { date: v.date };
    for (const g of GROUPS) for (const k of g.keys) { const n = num(v[k]); if (n !== '') entry[k] = n; }
    if (!entry.gewicht) { toast('Bitte mindestens das Gewicht eintragen.'); return; }
    // berechnete Felder nicht speichern, wenn sie nur aus anderen Werten stammen
    const body = [...store.get().body.filter((b) => b.date !== entry.date), entry].sort((a, b) => a.date.localeCompare(b.date));
    store.set({ body, profile: { ...store.get().profile, weight: body[body.length - 1].gewicht } });
    toast('Messung gespeichert · +40 XP');
    onClose();
  };
  return html`<${Sheet} title="Neue Messung" onClose=${onClose} closeLabel="Abbrechen">
    <label class="f">Datum<input type="date" class="inp" value=${v.date} onInput=${(e) => setV({ ...v, date: e.target.value })} /></label>
    <p class="xs muted" style="line-height:1.5">Werte aus deiner Unique-Messung abtippen. Die letzte Messung ist vorausgefüllt. Leere Felder werden ignoriert. BMI, Fett in kg, fettfreie Masse, Wasser in % und das Wasser-Verhältnis rechnet die App selbst aus, wenn du sie leer lässt.</p>
    ${GROUPS.map((g) => html`<section class="card" style="background:var(--card2)">
      <button class="between" style="background:none;border:0;padding:0;color:inherit" onClick=${() => setOpen({ ...open, [g.id]: !open[g.id] })}><span class="lbl">${g.name}</span><span class="muted">${open[g.id] ? '−' : '+'}</span></button>
      ${open[g.id] ? html`<div class="grid2">${g.keys.map((k) => html`<label class="f">${(METRICS[k].short || METRICS[k].label) + (METRICS[k].unit ? ' (' + METRICS[k].unit + ')' : '')}
        <input class="inp" inputmode="decimal" value=${v[k]} placeholder=${METRICS[k].calc ? 'auto' : ''} onInput=${(e) => setV({ ...v, [k]: e.target.value.replace(',', '.') })} /></label>`)}</div>` : null}
    </section>`)}
    <button class="btn" onClick=${save}>Messung speichern</button>
  <//>`;
}

export function Koerper() {
  const s = store.get();
  const [entry, setEntry] = useState(false);
  const [detail, setDetail] = useState(null);
  const hist = history(s.body, s.profile);
  const m = hist[hist.length - 1];
  const prev = hist[hist.length - 2];
  const en = getEnergy(s);

  const row = (k) => {
    if (!m || m[k] == null || m[k] === '') return null;
    const M = METRICS[k];
    const d = prev && prev[k] != null && prev[k] !== '' ? Number(m[k]) - Number(prev[k]) : null;
    const col = d == null || Math.abs(d) < 1e-9 || !M.good ? 'var(--muted)' : d * M.good > 0 ? 'var(--accent)' : 'var(--warn)';
    return html`<button class="between" style="background:none;border:0;border-top:1px solid var(--line);padding:10px 0;color:inherit;text-align:left;width:100%" onClick=${() => setDetail(k)}>
      <span class="stack" style="gap:2px;min-width:0"><span style="font-weight:600">${M.short || M.label}</span>${d != null && Math.abs(d) > 1e-9 ? html`<span class="xs" style=${'color:' + col}>${(d > 0 ? '+' : '−') + (k === 'ecw' ? Math.abs(d).toFixed(3) : kgStr(Math.round(Math.abs(d) * 10) / 10))} seit ${dstr(prev.date).slice(0, 6)}</span>` : null}</span>
      <span class="row" style="gap:10px"><span style="font-weight:700;white-space:nowrap">${val(k, m[k])} <span class="xs muted">${M.unit}</span></span><${Badge} r=${rate(k, m, s.profile)} /><span class="muted">›</span></span>
    </button>`;
  };

  return html`<main class="screen no-tab">
    <${Head} title="Körperanalyse" kicker=${s.profile.name} right=${html`<a class="link" href="#/gesundheit">Gesundheit →</a>`} />
    <button class="btn" onClick=${() => setEntry(true)}><${Icon} name="plus" size=${18} />Neue Messung eintragen</button>
    ${m ? html`<div class="small muted">Letzte Messung: ${dstr(m.date)} · Tippe auf einen Wert für Erklärung, Tipps und Verlauf.</div>` : html`<${Empty}>Noch keine Messung. Trag die Werte deiner Unique-Analyse ein, dann bekommst du Bewertungen, Erklärungen und Verlaufsdiagramme.<//>`}
    ${m ? GROUPS.map((g) => {
      const rows = g.keys.map(row).filter(Boolean);
      return rows.length ? html`<section class="card" style="gap:0"><span class="lbl" style="margin-bottom:4px">${g.name}</span>${rows}</section>` : null;
    }) : null}
    <a href="#/gesundheit" class="card press edge" style="text-decoration:none;color:inherit;flex-direction:row;align-items:center">
      <div class="icon-box"><${Icon} name="up" color="var(--accent)" size=${20} /></div>
      <div style="flex:1"><div style="font-weight:700">Gesundheits-Auswertung</div><div class="small muted">Gesundheitliches Alter, Stärken und Fokus</div></div><span class="muted">›</span>
    </a>
    <section class="card">
      <span class="lbl">Energiebedarf</span>
      <div class="stack small" style="gap:6px">
        <div class="between"><span class="muted">Grundumsatz${m && m.bmr ? ' (Messung)' : m && m.kfa ? ' (aus Körperfett)' : ' (berechnet)'}</span><b>${fmt(en.bmr)} kcal</b></div>
        <div class="between"><span class="muted">Gesamtbedarf inkl. Alltag & Training</span><b>${fmt(en.tdee)} kcal</b></div>
        <div class="between"><span class="muted">Dein Tagesziel</span><b style="color:var(--accent)">${fmt(en.target)} kcal</b></div>
        <div class="between"><span class="muted">Protein</span><b>${en.protein} g</b></div>
      </div>
    </section>
    <section class="card" style="gap:2px">
      <span class="lbl">Messungen</span>
      ${s.body.length ? s.body.slice().reverse().map((b) => html`<div class="between small" style="padding:8px 0;border-top:1px solid var(--line)">
        <span style="font-weight:600">${dstr(b.date)}</span>
        <span class="muted">${kgStr(b.gewicht)} kg${b.kfa ? ' · ' + b.kfa + ' %' : ''} · ${Object.keys(b).length - 1} Werte</span>
        <button class="x" style="width:30px;height:30px;font-size:14px" aria-label="Messung löschen" onClick=${() => { if (confirm('Messung vom ' + dstr(b.date) + ' löschen?')) store.set({ body: store.get().body.filter((x) => x !== b) }); }}>×</button>
      </div>`) : html`<div class="small muted">Noch keine.</div>`}
    </section>
    ${entry ? html`<${EntrySheet} onClose=${() => setEntry(false)} />` : null}
    ${detail ? html`<${MetricSheet} k=${detail} onClose=${() => setDetail(null)} />` : null}
  </main>`;
}

export { complete };
