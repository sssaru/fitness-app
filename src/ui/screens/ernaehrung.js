import { html, useState, store, num, toast, Icon } from '../lib.js';
import { Head, Sheet, Ring } from '../components.js';
import { LineChart } from '../chart.js';
import { FOODS, FOOD_CATS, MEALS, portionValues, dayTotals, searchFoods, fromOpenFoodFacts } from '../../core/foods.js';
import { addDays, dayKey, fromKey, longDate } from '../../core/dates.js';
import { fmt } from '../../core/calc.js';
import { uid } from '../../core/store.js';
import { getEnergy } from '../derived.js';

function defaultMeal() {
  const h = new Date().getHours();
  return h < 10 ? 'fruehstueck' : h < 14 ? 'mittag' : h < 17 ? 'snack' : 'abend';
}

/** Tagessummen inkl. Wasser für andere Bildschirme. */
export function foodDay(s, day) {
  return dayTotals((s.food || {})[day]);
}

export function Ernaehrung() {
  const s = store.get();
  const [day, setDay] = useState(dayKey());
  const [add, setAdd] = useState(null); // Mahlzeit
  const [trend, setTrend] = useState(false);
  const entries = (s.food || {})[day] || [];
  const t = dayTotals(entries);
  const en = getEnergy(s);
  const left = en.target - t.kcal;
  const del = (id) => {
    const food = { ...store.get().food };
    food[day] = (food[day] || []).filter((e) => e.id !== id);
    if (!food[day].length) delete food[day];
    store.set({ food });
  };
  const pts = Object.entries(s.food || {}).map(([k, list]) => ({ x: +fromKey(k), y: dayTotals(list).kcal }));
  const macro = (label, v, goal, color) => html`<div class="stack" style="gap:4px">
    <div class="between small"><span class="muted">${label}</span><b>${v} / ${goal} g</b></div>
    <div class="bar" style="height:8px"><i style=${'width:' + Math.min(100, (v / Math.max(1, goal)) * 100) + '%;background:' + color}></i></div></div>`;

  return html`<main class="screen no-tab">
    <${Head} title="Ernährung" kicker="Tagebuch" />
    <div class="between card" style="flex-direction:row;padding:8px">
      <button class="x" onClick=${() => setDay(dayKey(addDays(fromKey(day), -1)))} aria-label="Vorheriger Tag"><${Icon} name="left" size=${18} /></button>
      <button style="font-weight:700;background:none;border:0" onClick=${() => setDay(dayKey())}>${day === dayKey() ? 'Heute' : longDate(fromKey(day))}</button>
      <button class="x" disabled=${day >= dayKey()} onClick=${() => setDay(dayKey(addDays(fromKey(day), 1)))} aria-label="Nächster Tag"><${Icon} name="right" size=${18} /></button>
    </div>
    <section class="card" style="flex-direction:row;align-items:center;gap:16px">
      <${Ring} pct=${(t.kcal / en.target) * 100} size=${104} stroke=${10} color=${left < -150 ? 'var(--warn)' : 'var(--accent)'} label="Kalorien">
        <text x="52" y="52" text-anchor="middle" fill="#F4F5F7" font-size="22" class="ring-text">${fmt(t.kcal)}</text>
        <text x="52" y="70" text-anchor="middle" fill="#9AA0AA" font-size="11">kcal</text>
      <//>
      <div class="stack" style="gap:4px;flex:1">
        <span class="lbl">Ziel ${fmt(en.target)} kcal</span>
        <span class="big" style=${'color:' + (left < -150 ? 'var(--warn)' : 'var(--text)')}>${left >= 0 ? 'noch ' + fmt(left) : fmt(-left) + ' darüber'}</span>
        ${t.waterMl ? html`<span class="xs muted">${(t.waterMl / 1000).toFixed(2).replace(/0$/, '')} l getrunken (zählt zum Wasser)</span>` : null}
      </div>
    </section>
    <section class="card">
      <div class="stack" style="gap:10px">${macro('Protein', t.p, en.protein, 'var(--accent)')}${macro('Kohlenh.', t.c, en.carbs, 'var(--light)')}${macro('Fett', t.f, en.fat, '#2F6FDB')}</div>
    </section>
    ${MEALS.map(([id, label]) => {
      const list = entries.filter((e) => e.meal === id);
      const kcal = list.reduce((a, e) => a + e.kcal, 0);
      return html`<section class="card" style="gap:2px">
        <div class="between"><span class="lbl">${label}</span><span class="row" style="gap:10px"><span class="small muted">${kcal ? fmt(kcal) + ' kcal' : ''}</span><button class="mini" onClick=${() => setAdd(id)}><${Icon} name="plus" size=${15} />Hinzufügen</button></span></div>
        ${list.map((e) => html`<div class="between" style="padding:8px 0;border-top:1px solid var(--line)">
          <span class="stack" style="gap:2px;min-width:0"><span style="font-weight:600">${e.name}</span><span class="xs muted">${e.label || e.grams + (e.drink ? ' ml' : ' g')} · P ${Math.round(e.p)} · K ${Math.round(e.c)} · F ${Math.round(e.f)}</span></span>
          <span class="row" style="gap:8px"><b class="small">${fmt(e.kcal)}</b><button class="x" style="width:30px;height:30px;font-size:14px" aria-label="Eintrag löschen" onClick=${() => del(e.id)}>×</button></span>
        </div>`)}
      </section>`;
    })}
    <section class="card">
      <button class="between" style="background:none;border:0;padding:0;color:inherit" onClick=${() => setTrend(!trend)}><span class="lbl">Kalorien-Verlauf</span><span class="muted">${trend ? '−' : '+'}</span></button>
      ${trend ? html`<${LineChart} points=${pts} unit="kcal" digits=${0} />` : null}
    </section>
    <p class="xs muted" style="line-height:1.5">Nährwerte sind Richtwerte (Schweizer Nährwertdatenbank, USDA) bzw. aus Open Food Facts. Getränke ohne Kalorien zählen automatisch zu deinem Wasser.</p>
    ${add ? html`<${AddFood} day=${day} meal=${add} onClose=${() => setAdd(null)} />` : null}
  </main>`;
}

function AddFood({ day, meal, onClose }) {
  const s = store.get();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState(meal === 'getraenke' ? 'Getränke' : 'Alle');
  const [pick, setPick] = useState(null);
  const [online, setOnline] = useState({ state: 'idle', items: [] });
  const [manual, setManual] = useState(null);
  const mine = s.myFoods || [];
  const recentIds = [];
  Object.keys(s.food || {}).sort().reverse().slice(0, 14).forEach((k) => s.food[k].forEach((e) => { if (e.foodId && !recentIds.includes(e.foodId)) recentIds.push(e.foodId); }));
  const all = [...mine, ...FOODS];
  const byId = Object.fromEntries(all.map((f) => [f.id, f]));
  const recent = recentIds.map((id) => byId[id]).filter(Boolean).slice(0, 8);
  let list = searchFoods(q, all.filter((f) => cat === 'Alle' || f.cat === cat || (cat === 'Eigene' && f.own)));
  if (!q && cat === 'Alle') list = [...recent, ...list.filter((f) => !recentIds.includes(f.id))];

  const searchOnline = async () => {
    if (!q.trim()) return;
    setOnline({ state: 'loading', items: [] });
    try {
      const url = 'https://world.openfoodfacts.org/cgi/search.pl?search_terms=' + encodeURIComponent(q) + '&search_simple=1&action=process&json=1&page_size=25&fields=code,product_name,product_name_de,brands,nutriments,serving_quantity,serving_size,categories&lc=de&cc=ch';
      const r = await fetch(url);
      const items = fromOpenFoodFacts(await r.json());
      setOnline({ state: 'done', items });
    } catch (e) {
      setOnline({ state: 'error', items: [] });
    }
  };

  if (manual) return html`<${Sheet} title="Eigenes Lebensmittel" onClose=${() => setManual(null)} closeLabel="Zurück">
    <label class="f">Name<input class="inp" value=${manual.name} onInput=${(e) => setManual({ ...manual, name: e.target.value })} /></label>
    <p class="xs muted">Nährwerte pro 100 g / 100 ml (steht auf der Verpackung).</p>
    <div class="grid2">${[['kcal', 'Kalorien (kcal)'], ['p', 'Protein (g)'], ['c', 'Kohlenhydrate (g)'], ['f', 'Fett (g)'], ['portion', 'Portion (g/ml)']].map(([k, l]) => html`<label class="f">${l}<input class="inp" inputmode="decimal" value=${manual[k]} onInput=${(e) => setManual({ ...manual, [k]: e.target.value.replace(',', '.') })} /></label>`)}
      <label class="f">Art<select class="inp" value=${manual.drink ? '1' : ''} onChange=${(e) => setManual({ ...manual, drink: !!e.target.value })}><option value="">Essen</option><option value="1">Getränk</option></select></label></div>
    <button class="btn" disabled=${!manual.name.trim() || num(manual.kcal) === ''} onClick=${() => {
      const f = { id: 'my-' + uid(), name: manual.name.trim(), cat: manual.drink ? 'Getränke' : 'Eigene', own: true, kcal: num(manual.kcal) || 0, p: num(manual.p) || 0, c: num(manual.c) || 0, f: num(manual.f) || 0, portion: num(manual.portion) || 100, portionName: 'Portion', drink: !!manual.drink };
      store.set({ myFoods: [...(store.get().myFoods || []), f] });
      setManual(null); setPick(f);
    }}>Speichern</button>
  <//>`;

  if (pick) return html`<${Amount} food=${pick} day=${day} meal=${meal} onBack=${() => setPick(null)} onDone=${onClose} />`;

  return html`<${Sheet} title=${MEALS.find((m) => m[0] === meal)[1] + ' hinzufügen'} onClose=${onClose} closeLabel="Fertig">
    <input class="inp" type="search" placeholder="Suchen, z. B. Haferflocken, Pizza, Cola" value=${q} onInput=${(e) => { setQ(e.target.value); setOnline({ state: 'idle', items: [] }); }} />
    <div class="chips">${['Alle', ...(mine.length ? ['Eigene'] : []), ...FOOD_CATS].map((c) => html`<button class=${'chip' + (cat === c ? ' on white' : '')} style=${cat === c ? '' : 'background:var(--card2)'} onClick=${() => setCat(c)}>${c}</button>`)}</div>
    <div>${list.slice(0, 60).map((f) => html`<button class="lib-item" style="width:100%;background:none;border:0;border-top:1px solid var(--line);color:inherit;text-align:left" onClick=${() => setPick(f)}>
      <div style="flex:1;min-width:0"><div style="font-weight:600">${f.name}${recentIds.includes(f.id) && !q ? html` <span class="xs" style="color:var(--sky)">· zuletzt</span>` : null}</div><div class="xs muted">${f.kcal} kcal / 100 ${f.drink ? 'ml' : 'g'} · ${f.portionName} ${f.portion} ${f.drink ? 'ml' : 'g'}</div></div>
      <span class="add" style="width:36px;height:36px;border-radius:12px;background:var(--accent);color:#05070B;display:flex;align-items:center;justify-content:center;font-weight:700">+</span></button>`)}
      ${!list.length ? html`<div class="small muted" style="padding:8px 0">Nichts in der eingebauten Liste gefunden.</div>` : null}
    </div>
    ${q.trim() ? html`<button class="btn ghost" onClick=${searchOnline} disabled=${online.state === 'loading'}>${online.state === 'loading' ? 'Suche läuft …' : 'Online suchen (Open Food Facts, Markenprodukte)'}</button>` : null}
    ${online.state === 'error' ? html`<div class="small" style="color:var(--warn)">Online-Suche nicht möglich. Bist du mit dem Internet verbunden?</div>` : null}
    ${online.state === 'done' ? html`<div>${online.items.length ? online.items.map((f) => html`<button class="lib-item" style="width:100%;background:none;border:0;border-top:1px solid var(--line);color:inherit;text-align:left" onClick=${() => {
      const exists = (store.get().myFoods || []).some((x) => x.id === f.id);
      if (!exists) store.set({ myFoods: [...(store.get().myFoods || []), { ...f, own: true }] });
      setPick(f);
    }}><div style="flex:1;min-width:0"><div style="font-weight:600">${f.name}</div><div class="xs muted">${f.kcal} kcal / 100 g · P ${f.p} · K ${f.c} · F ${f.f}</div></div><span class="xs" style="color:var(--sky)">online</span></button>`) : html`<div class="small muted">Keine Treffer online.</div>`}</div>` : null}
    <button class="btn line" onClick=${() => setManual({ name: q, kcal: '', p: '', c: '', f: '', portion: 100, drink: meal === 'getraenke' })}>+ Eigenes Lebensmittel erfassen</button>
  <//>`;
}

function Amount({ food, day, meal, onBack, onDone }) {
  const [mode, setMode] = useState(food.portion !== 100 ? 'portion' : 'gramm');
  const [n, setN] = useState(mode === 'portion' ? '1' : String(food.portion || 100));
  const grams = mode === 'portion' ? (num(n) || 0) * food.portion : num(n) || 0;
  const v = portionValues(food, grams);
  const unit = food.drink ? 'ml' : 'g';
  const save = () => {
    const st = store.get();
    const food2 = { ...(st.food || {}) };
    const label = mode === 'portion' ? n + ' × ' + food.portionName : grams + ' ' + unit;
    food2[day] = [...(food2[day] || []), { id: uid(), foodId: food.id, name: food.name, meal, grams, label, drink: food.drink, ...v }];
    store.set({ food: food2 });
    toast(food.name + ' · ' + v.kcal + ' kcal eingetragen');
    onDone();
  };
  return html`<${Sheet} title=${food.name} onClose=${onBack} closeLabel="Zurück">
    <div class="seg"><button class=${mode === 'portion' ? 'on' : ''} onClick=${() => { setMode('portion'); setN('1'); }}>${food.portionName}</button><button class=${mode === 'gramm' ? 'on' : ''} onClick=${() => { setMode('gramm'); setN(String(food.portion)); }}>${unit === 'ml' ? 'Milliliter' : 'Gramm'}</button></div>
    <div class="row">
      <button class="btn ghost sm" onClick=${() => setN(String(Math.max(0, (num(n) || 0) - (mode === 'portion' ? 0.5 : 10))))}>−</button>
      <input class="inp" style="text-align:center;font-size:22px" inputmode="decimal" value=${n} onInput=${(e) => setN(e.target.value.replace(',', '.'))} />
      <button class="btn ghost sm" onClick=${() => setN(String((num(n) || 0) + (mode === 'portion' ? 0.5 : 10)))}>+</button>
    </div>
    <div class="small muted" style="text-align:center">${mode === 'portion' ? '= ' + Math.round(grams) + ' ' + unit : food.portionName + ' = ' + food.portion + ' ' + unit}</div>
    <div class="grid2">
      <div class="card" style="background:var(--card2)"><span class="lbl">Kalorien</span><span class="big">${v.kcal} kcal</span></div>
      <div class="card" style="background:var(--card2)"><span class="lbl">Protein</span><span class="big">${v.p} g</span></div>
      <div class="card" style="background:var(--card2)"><span class="lbl">Kohlenhydrate</span><span class="big">${v.c} g</span></div>
      <div class="card" style="background:var(--card2)"><span class="lbl">Fett</span><span class="big">${v.f} g</span></div>
    </div>
    <button class="btn" disabled=${!grams} onClick=${save}>Eintragen</button>
  <//>`;
}
