import { html, render, useStore, useRoute, Toast, store } from './lib.js';
import { LevelUp } from './components.js';
import { Onboarding } from './screens/onboarding.js';
import { Home } from './screens/home.js';
import { Plan } from './screens/plan.js';
import { Start, Workout } from './screens/workout.js';
import { Progress } from './screens/progress.js';
import { Jahr } from './screens/jahr.js';
import { Muskeln, Kraft } from './screens/body.js';
import { Koerper } from './screens/koerper.js';
import { Gesundheit } from './screens/gesundheit.js';
import { Ernaehrung } from './screens/ernaehrung.js';
import { Import } from './screens/health.js';
import { Planer } from './screens/planer.js';
import { Leben } from './screens/leben.js';
import { Settings } from './screens/settings.js';

const ROUTES = {
  home: Home, plan: Plan, start: Start, workout: Workout, fortschritt: Progress, woche: Progress,
  jahr: Jahr, muskeln: Muskeln, kraft: Kraft, koerper: Koerper, planer: Planer, leben: Leben, einstellungen: Settings,
  gesundheit: Gesundheit, ernaehrung: Ernaehrung, import: Import,
};

function App() {
  const s = useStore();
  const route = useRoute();
  if (!s.profile) return html`<${Onboarding} /><${Toast} />`;
  const Screen = ROUTES[route] || Home;
  const ups = s.pendingLevelUps || [];
  return html`<${Screen} key=${route} />
    ${ups.length ? html`<${LevelUp} ups=${ups} onClose=${() => store.set({ pendingLevelUps: [] })} />` : null}
    <${Toast} />`;
}

render(html`<${App} />`, document.getElementById('app'));

// Offline-Unterstützung
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
// Browser bitten, die Daten nicht automatisch zu löschen
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
