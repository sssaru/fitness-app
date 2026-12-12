import { html, useState, store } from '../lib.js';
import { Head, Ring, Empty } from '../components.js';
import { healthReport, RATING, RATING_COLORS, FOCUS_TIPS, rate } from '../../core/bodycomp.js';
import { sessionsBetween } from '../../core/analytics.js';
import { addDays, startOfWeek } from '../../core/dates.js';
import { MetricSheet, Badge } from './koerper.js';

export function getHealth(s) {
  const ws = startOfWeek();
  const weekCounts = [1, 2, 3, 4].map((i) => sessionsBetween(s.sessions, addDays(ws, -7 * i), addDays(ws, -7 * i + 7)).length);
  return healthReport({ profile: s.profile, body: s.body, life: s.life, weekCounts });
}

export function Gesundheit() {
  const s = store.get();
  const [detail, setDetail] = useState(null);
  const h = getHealth(s);
  const diff = h.healthAge - h.age;
  const keys = ['bmi', 'kfa', 'visz', 'smm', 'ffm', 'ecw', 'wasser'];
  return html`<main class="screen no-tab">
    <${Head} title="Gesundheit" kicker="Auswertung" backTo="koerper" />
    <section class="hero" style="flex-direction:row;align-items:center;gap:16px">
      <div class="stack" style="gap:2px;flex:1">
        <span class="lbl" style="color:#05070B">Gesundheitliches Alter</span>
        <div class="t">${h.healthAge} Jahre</div>
        <div class="small" style="font-weight:600">${diff < 0 ? Math.abs(diff) + ' Jahre jünger als dein Alter (' + h.age + ')' : diff > 0 ? diff + ' Jahre älter als dein Alter (' + h.age + ')' : 'genau wie dein Alter'}</div>
      </div>
      ${h.score != null ? html`<${Ring} pct=${h.score} size=${84} stroke=${9} color="#05070B" label="Gesundheits-Score"><text x="42" y="49" text-anchor="middle" fill="#05070B" font-size="22" class="ring-text">${h.score}</text><//>` : null}
    </section>
    ${h.verdict != null ? html`<div class="card" style="flex-direction:row;align-items:center"><span style="flex:1" class="small soft">Gesamteindruck</span><${Badge} r=${h.verdict} /></div>` : null}
    ${!h.items.length ? html`<${Empty}>Trag eine Körpermessung ein und erfasse Schlaf und Schritte unter «Lebensqualität», dann erscheint hier deine Auswertung.<//>` : null}
    ${h.items.length ? html`<section class="card" style="gap:2px">
      <span class="lbl">Was dein Alter beeinflusst</span>
      ${h.items.map((x) => html`<div class="between" style="padding:9px 0;border-top:1px solid var(--line)">
        <span class="stack" style="gap:2px"><span style="font-weight:600">${x.name}</span><span class="xs muted">${x.text}</span></span>
        <span class="row" style="gap:10px"><span class="small" style=${'font-weight:700;color:' + (x.years < 0 ? 'var(--accent)' : x.years > 0 ? 'var(--warn)' : 'var(--muted)')}>${x.years > 0 ? '+' : x.years < 0 ? '−' : '±'}${Math.abs(x.years)} J.</span><${Badge} r=${x.r} /></span>
      </div>`)}
    </section>` : null}
    ${h.strengths.length ? html`<section class="card"><span class="lbl">Deine Stärken</span><div class="small soft" style="line-height:1.5">${h.strengths.join(', ')}. Weiter so!</div></section>` : null}
    ${h.focus.length ? html`<section class="card edge"><span class="lbl">Darauf solltest du achten</span>
      ${h.focus.map((f) => html`<div class="stack" style="gap:4px"><b>${f}</b><ul style="margin:0;padding-left:18px" class="small soft">${(FOCUS_TIPS[f] || []).slice(0, 3).map((t) => html`<li style="line-height:1.45">${t}</li>`)}</ul></div>`)}
    </section>` : null}
    ${h.hist.length ? html`<section class="card" style="gap:2px"><span class="lbl">Wichtige Körperwerte</span>
      ${keys.filter((k) => h.m[k] != null && h.m[k] !== '').map((k) => html`<button class="between" style="background:none;border:0;border-top:1px solid var(--line);padding:10px 0;color:inherit;width:100%" onClick=${() => setDetail(k)}>
        <span style="font-weight:600">${{ bmi: 'BMI', kfa: 'Körperfett', visz: 'Viszerales Fett', smm: 'Skelettmuskelmasse', ffm: 'Fettfreie Masse', ecw: 'Wasser-Verhältnis', wasser: 'Körperwasser' }[k]}</span>
        <span class="row" style="gap:8px"><${Badge} r=${rate(k, h.m, s.profile)} /><span class="muted">›</span></span></button>`)}
    </section>` : null}
    <p class="xs muted" style="line-height:1.5">Das gesundheitliche Alter ist eine Schätzung der App aus Körperfett, Bauchfett, Muskulatur, Wasserhaushalt, Schlaf, Schritten, Ruhepuls und Training (jeweils ± einige Jahre). Es ersetzt keine ärztliche Untersuchung. Richtwerte: InBody, ACE, WHO.</p>
    ${detail ? html`<${MetricSheet} k=${detail} onClose=${() => setDetail(null)} />` : null}
  </main>`;
}

export { RATING, RATING_COLORS };
