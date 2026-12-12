import { html, useState, store, num, toast, go } from '../lib.js';
import { Head } from '../components.js';
import { Onboarding } from './onboarding.js';
import { dayKey } from '../../core/dates.js';
import { initialState } from '../../core/store.js';
import { ShortcutGuide } from './health.js';

export function Settings() {
  const s = store.get();
  const [editProfile, setEditProfile] = useState(false);
  const p = s.profile;
  if (editProfile) return html`<${Onboarding} edit onDone=${() => { setEditProfile(false); toast('Profil gespeichert'); }} />`;

  const setP = (k) => (e) => store.set({ profile: { ...store.get().profile, [k]: num(e.target.value) || '' } });

  const exportData = async () => {
    store.flush();
    const json = JSON.stringify(store.get(), null, 1);
    const name = 'fitness-backup-' + dayKey() + '.json';
    const file = new File([json], name, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'Fitness-Backup' }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  const importData = (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const data = JSON.parse(r.result);
        if (!data || !Array.isArray(data.sessions) || !data.plans) throw new Error('kein Backup');
        if (!confirm('Backup einspielen? Die aktuellen Daten auf diesem Gerät werden ersetzt.')) return;
        store.replace(data);
        toast('Backup eingespielt');
        go('home');
      } catch (err) { toast('Diese Datei ist kein gültiges Backup.'); }
    };
    r.readAsText(f);
    e.target.value = '';
  };
  const reset = () => {
    if (!confirm('Wirklich ALLE Daten löschen? Das lässt sich nicht rückgängig machen.')) return;
    store.replace(initialState());
    go('home');
  };
  const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;

  return html`<main class="screen no-tab">
    <${Head} title="Einstellungen" />
    <section class="card">
      <div class="between"><div><div style="font-weight:700">${p.name}</div><div class="xs muted">${p.age} J. · ${p.height} cm · ${p.weight} kg</div></div><button class="mini" onClick=${() => setEditProfile(true)}>Profil bearbeiten</button></div>
    </section>
    <section class="card">
      <span class="lbl">Ziele</span>
      <div class="grid2">
        <label class="f">Trainings pro Woche<input class="inp" inputmode="numeric" value=${p.weeklyGoal || ''} onInput=${setP('weeklyGoal')} /></label>
        <label class="f">Schrittziel<input class="inp" inputmode="numeric" value=${p.stepGoal || ''} onInput=${setP('stepGoal')} /></label>
      </div>
    </section>
    <${ShortcutGuide} />
    <section class="card">
      <span class="lbl">Datensicherung</span>
      <p class="small soft" style="line-height:1.5">Alle Daten sind nur auf diesem iPhone gespeichert. Mach ab und zu ein Backup (z. B. in iCloud Drive über «In Dateien sichern»), damit nichts verloren geht, wenn du Safari-Daten löschst oder das Handy wechselst.</p>
      <button class="btn" onClick=${exportData}>Backup exportieren</button>
      <label class="btn ghost" style="cursor:pointer">Backup einspielen<input type="file" accept="application/json,.json" style="display:none" onChange=${importData} /></label>
      <div class="xs muted">${s.sessions.length} Trainings · ${s.body.length} Messungen · ${Object.keys(s.life).length} Tageseinträge · ${Object.keys(s.food || {}).length} Ernährungstage</div>
    </section>
    ${!standalone ? html`<section class="ios-hint"><b>Als App installieren:</b> In Safari unten auf «Teilen» tippen, dann «Zum Home-Bildschirm». Danach startet die App im Vollbild und funktioniert auch offline.</section>` : null}
    <section class="card">
      <span class="lbl">Über die App</span>
      <p class="small soft" style="line-height:1.5">Version 1.1 · Web-App (PWA). Apple Health läuft über den Kurzbefehl oben. Automatische Synchronisation, Spotify-Steuerung, Push-Erinnerungen und Kalender-Import folgen mit der nativen Version.</p>
    </section>
    <button class="btn danger" onClick=${reset}>Alle Daten löschen</button>
  </main>`;
}
