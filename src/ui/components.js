import { html, useEffect, useRef, useState, Icon, go, back, beep } from './lib.js';
import { ANIM_CSS, ANIM_SVG, ANIM_RULES, ANIM_CUES } from './anim-data.js';
import { BODY_SVG } from './bodymap-svg.js';
import { mmss } from '../core/dates.js';

export function TabBar({ active, live }) {
  const tabs = [
    ['home', 'Home', 'home'],
    ['plan', 'Plan', 'plan'],
    ['start', 'Start', 'play'],
    ['planer', 'Planer', 'cal'],
    ['fortschritt', 'Fortschritt', 'chart'],
  ];
  return html`<div class="tabbar"><nav aria-label="Hauptnavigation">
    ${tabs.map(([r, label, ic]) => r === 'start'
      ? html`<a href="#/start" class=${'start' + (live ? ' live' : '') + (active === r ? ' on' : '')} aria-label=${live ? 'Laufendes Training' : 'Training starten'}><span class="circle"><${Icon} name="play" fill color="#05070B" size=${22} /></span>${live ? 'Läuft' : label}</a>`
      : html`<a href=${'#/' + r} class=${active === r ? 'on' : ''} aria-current=${active === r ? 'page' : null}><${Icon} name=${ic} />${label}</a>`)}
  </nav></div>`;
}

export function Head({ title, kicker, backTo = 'home', right }) {
  return html`<header class="stack" style="gap:2px">
    <div class="between"><button class="back" onClick=${() => back(backTo)}><${Icon} name="back" size=${20} />Zurück</button>${right || null}</div>
    ${kicker ? html`<div class="lbl">${kicker}</div>` : null}
    <h1>${title}</h1>
  </header>`;
}

export function Ring({ pct, size = 56, stroke = 7, color = 'var(--accent)', label, children }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(100, pct || 0));
  return html`<svg width=${size} height=${size} viewBox=${'0 0 ' + size + ' ' + size} role="img" aria-label=${label || Math.round(p) + ' Prozent'}>
    <circle cx=${size / 2} cy=${size / 2} r=${r} fill="none" stroke="var(--track)" stroke-width=${stroke} />
    <circle cx=${size / 2} cy=${size / 2} r=${r} fill="none" stroke=${color} stroke-width=${stroke} stroke-linecap="round" stroke-dasharray=${(c * p) / 100 + ' ' + c} transform=${'rotate(-90 ' + size / 2 + ' ' + size / 2 + ')'} />
    ${children}
  </svg>`;
}

export function Stepper({ value, onDown, onUp, label }) {
  return html`<div class="stepper"><button type="button" onClick=${onDown} aria-label=${label + ' verringern'}>−</button><b>${value}</b><button type="button" onClick=${onUp} aria-label=${label + ' erhöhen'}>+</button></div>`;
}

export function Sheet({ title, onClose, children, center, closeLabel = 'Schliessen' }) {
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);
  return html`<div class=${'sheet-bg' + (center ? ' center-bg' : '')} onClick=${(e) => { if (e.target === e.currentTarget && onClose) onClose(); }}>
    <section class="sheet" role="dialog" aria-label=${title}>
      ${title ? html`<div class="between"><h2>${title}</h2>${onClose ? html`<button class="link" onClick=${onClose}>${closeLabel}</button>` : null}</div>` : null}
      ${children}
    </section>
  </div>`;
}

// ---------- Übungsanimation ----------
let animCssDone = false;
function ensureAnimCss() {
  if (animCssDone) return;
  const st = document.createElement('style');
  st.textContent = ANIM_CSS;
  document.head.appendChild(st);
  animCssDone = true;
}
export function animKind(name) {
  const ex = String(name).toLowerCase();
  for (const [k, v] of ANIM_RULES) if (ex.indexOf(k) >= 0) return v;
  return 'squat';
}
export function Anim({ name }) {
  ensureAnimCss();
  const kind = animKind(name);
  const c = ANIM_CUES[kind];
  return html`<div class="anim-box">
    <div class="between"><span class="lbl">So geht's · ${c[0]}</span><span class="xs" style="color:var(--sky);font-weight:600">Tempo 2-0-1</span></div>
    <div class="anim-stage">
      <svg viewBox="0 0 200 150" role="img" aria-label=${'Animation: ' + c[0]} dangerouslySetInnerHTML=${{ __html: ANIM_SVG[kind] }}></svg>
      <div class="row" style="gap:8px;font-size:13px;font-weight:700">
        <span class="akp1" style="background:var(--deep);color:var(--sky);border-radius:8px;padding:5px 10px">1 · ${c[1]}</span>
        <span class="akp2" style="background:var(--deep);color:var(--sky);border-radius:8px;padding:5px 10px">2 · ${c[2]}</span>
      </div>
    </div>
    <div class="xs muted">Blasse Figur = Zielposition · blau = arbeitende Muskeln</div>
    <ol style="margin:0;padding-left:20px;display:flex;flex-direction:column;gap:4px;font-size:14px;line-height:1.4;color:var(--soft)">
      <li>${c[3]}</li><li>${c[4]}</li><li>${c[5]}</li>
    </ol>
  </div>`;
}

// ---------- Muskel-Map ----------
export function BodyMap({ fills, selected, onPick }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.querySelectorAll('.m').forEach((p) => {
      const k = p.getAttribute('data-m');
      p.setAttribute('fill', fills[k] || '#2A3346');
      p.setAttribute('stroke', k === selected ? '#FFFFFF' : '#11151D');
    });
  }, [fills, selected]);
  const click = (e) => {
    const k = e.target && e.target.getAttribute && e.target.getAttribute('data-m');
    if (k && onPick) onPick(k);
  };
  return html`<div ref=${ref} onClick=${click} dangerouslySetInnerHTML=${{ __html: BODY_SVG }}></div>`;
}

// ---------- Level-up ----------
/** ups: [{ muscle, from, to, level }] – zeigt das grösste Level-up gross, weitere als Liste. */
export function LevelUp({ ups, onClose }) {
  const [main, ...rest] = ups.slice().sort((x, y) => y.level - x.level);
  return html`<${Sheet} center onClose=${onClose}>
    <div class="stack lvlup" style="gap:14px;padding:16px 4px;border-radius:20px">
      <div class="lbl" style="color:var(--sky)">Level-up!</div>
      <div class="badge">${main.level}</div>
      <h2>${main.muscle}</h2>
      <div class="soft">${main.from} → <b style="color:var(--light)">${main.to}</b></div>
      ${rest.length ? html`<div class="stack small" style="gap:4px;width:100%">${rest.map((u) => html`<div class="between" style="background:rgba(17,21,29,.7);border-radius:10px;padding:8px 12px"><b>${u.muscle}</b><span style="color:var(--light)">→ ${u.to}</span></div>`)}</div>`
        : html`<p class="small muted" style="max-width:280px">Starke Arbeit! Diese Muskelgruppe hat ein neues Level erreicht.</p>`}
      <button class="btn" style="width:100%" onClick=${onClose}>Weiter</button>
    </div>
  <//>`;
}

// ---------- Pausen-Timer (rendert sich selbst jede Sekunde) ----------
export function RestTimer({ end, total, onAdd, onSkip }) {
  const [, tick] = useState(0);
  const beeped = useRef(null);
  useEffect(() => {
    if (!end) return;
    const id = setInterval(() => {
      tick((x) => x + 1);
      if (Date.now() >= end && beeped.current !== end) { beeped.current = end; beep(); }
    }, 250);
    return () => clearInterval(id);
  }, [end]);
  const left = end ? Math.max(0, Math.ceil((end - Date.now()) / 1000)) : 0;
  const live = left > 0;
  const pct = live && total ? (left / total) * 100 : 0;
  return html`<section class=${'timer' + (live ? ' live' : '')} aria-live="polite">
    <${Ring} pct=${pct} size=${76} stroke=${7} label="Pause">
      <text x="38" y="44" text-anchor="middle" fill="#F4F5F7" font-size="17" class="ring-text">${live ? mmss(left) : '–'}</text>
    <//>
    <div style="flex:1" class="stack">
      <div class="lbl">Pause</div>
      <div class="small soft">${live ? 'Atme durch. Nächster Satz gleich.' : end ? 'Pause vorbei. Los geht\'s!' : 'Startet automatisch, wenn du einen Satz abhakst.'}</div>
      ${live ? html`<div class="row" style="gap:8px"><button class="mini" onClick=${() => onAdd(15)}>+15 s</button><button class="mini" onClick=${() => onAdd(-15)}>−15 s</button><button class="mini" onClick=${onSkip}>Überspringen</button></div>` : null}
    </div>
  </section>`;
}

export function Empty({ children }) {
  return html`<div class="empty">${children}</div>`;
}

export function Tile({ href, label, value, sub }) {
  return html`<a href=${href} class="tile"><span class="lbl">${label}</span><span class="v">${value}</span><span class="xs muted">${sub}</span></a>`;
}

export { go };
