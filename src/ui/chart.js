// Liniendiagramm (SVG) für Verläufe.
import { html, useState } from './lib.js';

const RANGES = [['3M', 92], ['6M', 183], ['1J', 366], ['Alle', 0]];

export function LineChart({ points, unit = '', color = '#4D9FFF', height = 160, digits = 1 }) {
  const [range, setRange] = useState('Alle');
  const days = RANGES.find((r) => r[0] === range)[1];
  const cutoff = days ? Date.now() - days * 86400000 : 0;
  const pts = points.filter((p) => p.y != null && !Number.isNaN(p.y) && p.x >= cutoff).sort((a, b) => a.x - b.x);
  const W = 340, H = height, pl = 8, pr = 8, pt = 18, pb = 22;
  if (pts.length === 0) return html`<div class="empty">Noch keine Werte für ein Diagramm.</div>`;
  const ys = pts.map((p) => p.y);
  let lo = Math.min(...ys), hi = Math.max(...ys);
  if (hi - lo < 1e-9) { const e = Math.abs(hi) * 0.05 || 1; lo -= e; hi += e; }
  const pad = (hi - lo) * 0.15; lo -= pad; hi += pad;
  const x0 = pts[0].x, x1 = pts[pts.length - 1].x;
  const X = (x) => (x1 === x0 ? W / 2 : pl + ((x - x0) / (x1 - x0)) * (W - pl - pr));
  const Y = (y) => pt + (1 - (y - lo) / (hi - lo)) * (H - pt - pb);
  const d = pts.map((p, i) => (i ? 'L' : 'M') + X(p.x).toFixed(1) + ',' + Y(p.y).toFixed(1)).join(' ');
  const area = d + ' L' + X(x1).toFixed(1) + ',' + (H - pb) + ' L' + X(x0).toFixed(1) + ',' + (H - pb) + ' Z';
  const f = (v) => (Math.round(v * 10 ** digits) / 10 ** digits).toString();
  const dt = (x) => { const t = new Date(x); return t.getDate() + '.' + (t.getMonth() + 1) + '.' + String(t.getFullYear()).slice(2); };
  const first = pts[0], last = pts[pts.length - 1];
  const delta = last.y - first.y;
  const gid = 'g' + Math.random().toString(36).slice(2, 7);
  return html`<div class="stack" style="gap:8px">
    <div class="between small"><span class="muted">${pts.length} ${pts.length === 1 ? 'Messung' : 'Messungen'}</span>
      ${pts.length > 1 ? html`<span style="font-weight:700">${delta >= 0 ? '+' : '−'}${f(Math.abs(delta))} ${unit} <span class="muted" style="font-weight:500">seit ${dt(first.x)}</span></span>` : null}</div>
    <svg viewBox=${'0 0 ' + W + ' ' + H} style="width:100%;height:auto;display:block" role="img" aria-label=${'Verlauf, zuletzt ' + f(last.y) + ' ' + unit}>
      <defs><linearGradient id=${gid} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color=${color} stop-opacity=".28" /><stop offset="1" stop-color=${color} stop-opacity="0" /></linearGradient></defs>
      ${[0, 0.5, 1].map((t) => html`<line x1=${pl} x2=${W - pr} y1=${pt + t * (H - pt - pb)} y2=${pt + t * (H - pt - pb)} stroke="#1E2533" stroke-width="1" />`)}
      <text x=${W - pr} y=${pt - 6} text-anchor="end" fill="#9AA0AA" font-size="10">${f(hi)}</text>
      <text x=${W - pr} y=${H - pb - 4} text-anchor="end" fill="#9AA0AA" font-size="10">${f(lo)}</text>
      ${pts.length > 1 ? html`<path d=${area} fill=${'url(#' + gid + ')'} /><path d=${d} fill="none" stroke=${color} stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />` : null}
      ${pts.map((p, i) => html`<circle cx=${X(p.x)} cy=${Y(p.y)} r=${i === pts.length - 1 ? 4.5 : 3} fill=${i === pts.length - 1 ? '#F4F5F7' : color} />`)}
      <text x=${Math.min(W - 40, Math.max(30, X(last.x)))} y=${Math.max(12, Y(last.y) - 10)} text-anchor="middle" fill="#F4F5F7" font-size="12" font-weight="700">${f(last.y)}</text>
      <text x=${pl} y=${H - 6} fill="#9AA0AA" font-size="10">${dt(first.x)}</text>
      ${pts.length > 1 ? html`<text x=${W - pr} y=${H - 6} text-anchor="end" fill="#9AA0AA" font-size="10">${dt(last.x)}</text>` : null}
    </svg>
    <div class="seg">${RANGES.map(([r]) => html`<button class=${range === r ? 'on' : ''} style="height:34px;font-size:13px" onClick=${() => setRange(r)}>${r}</button>`)}</div>
  </div>`;
}
