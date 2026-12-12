// UI-Grundlagen: Preact + htm, Store-Anbindung, Router, Toast, Icons.
import { html, render, useState, useEffect, useRef, useMemo, useCallback } from '../../vendor/preact-htm.mjs';
import { createStore } from '../core/store.js';

export { html, render, useState, useEffect, useRef, useMemo, useCallback };

const KEY = 'fitapp.v1';
export const store = createStore({
  load() {
    try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; }
  },
  save(s) {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { toast('Speichern fehlgeschlagen: Speicher voll?'); }
  },
});
window.addEventListener('pagehide', () => store.flush());
document.addEventListener('visibilitychange', () => { if (document.hidden) store.flush(); });

export function useStore() {
  const [s, setS] = useState(store.get());
  useEffect(() => store.subscribe(setS), []);
  return s;
}

// ---- Router (Hash) ----
export function useRoute() {
  const get = () => (location.hash.replace(/^#\/?/, '') || 'home').split('?')[0];
  const [r, setR] = useState(get());
  useEffect(() => {
    const f = () => { window.__navCount = (window.__navCount || 1) + 1; setR(get()); window.scrollTo(0, 0); };
    addEventListener('hashchange', f);
    setR(get());
    return () => removeEventListener('hashchange', f);
  }, []);
  return r;
}
export const go = (r) => { location.hash = '#/' + r; };
export const back = (fallback = 'home') => {
  if (window.__navCount > 1) history.back();
  else go(fallback);
};

// ---- Toast ----
let toastSet = null;
export function toast(msg) { if (toastSet) toastSet(msg); }
export function Toast() {
  const [m, setM] = useState(null);
  useEffect(() => {
    toastSet = (x) => { setM(x); clearTimeout(toastSet.t); toastSet.t = setTimeout(() => setM(null), 2600); };
  }, []);
  return m ? html`<div class="toast" role="status">${m}</div>` : null;
}

// ---- Icons (Strich-SVG) ----
const P = {
  home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  plan: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
  cal: 'M4 6h16v14H4zM4 10h16M9 3v4M15 3v4',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  play: 'M8 5v14l11-7z',
  up: 'M4 17l6-6 4 4 7-8M15 7h6v6',
  back: 'M15 18l-6-6 6-6',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  check: 'M5 12l5 5L20 7',
  swap: 'M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  plus: 'M12 5v14M5 12h14',
  trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  music: 'M9 18V5l11-2v13M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM17 19a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  left: 'M15 18l-6-6 6-6',
  right: 'M9 18l6-6-6-6',
  edit: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
  share: 'M12 3v12M7 8l5-5 5 5M5 14v6h14v-6',
};
export function Icon({ name, size = 22, color = 'currentColor', fill = false, sw = 2 }) {
  return html`<svg width=${size} height=${size} viewBox="0 0 24 24" fill=${fill ? color : 'none'} stroke=${fill ? 'none' : color} stroke-width=${sw} stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${P[name]} /></svg>`;
}

/** Zahl aus einem Eingabefeld (Komma oder Punkt). */
export function num(v) {
  if (v === '' || v == null) return '';
  const n = Number(String(v).replace(',', '.'));
  return Number.isFinite(n) ? n : '';
}

/** Kurzer Ton am Ende der Pause (WebAudio). */
let actx = null;
export function unlockAudio() {
  try {
    if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
  } catch (e) { /* ignorieren */ }
}
export function beep() {
  try {
    unlockAudio();
    if (!actx) return;
    [0, 0.25, 0.5].forEach((t, i) => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.frequency.value = i === 2 ? 1320 : 880;
      g.gain.setValueAtTime(0.0001, actx.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.4, actx.currentTime + t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + t + 0.18);
      o.connect(g).connect(actx.destination);
      o.start(actx.currentTime + t); o.stop(actx.currentTime + t + 0.2);
    });
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
  } catch (e) { /* ignorieren */ }
}
