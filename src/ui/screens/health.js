// Apple Health über einen iOS-Kurzbefehl: Werte landen in der Zwischenablage und werden hier eingefügt.
import { html, useState, useEffect, store, toast, go } from '../lib.js';
import { parseHealth, applyHealth } from '../../core/healthimport.js';
import { dayKey } from '../../core/dates.js';
import { fmt } from '../../core/calc.js';

function apply(vals) {
  const st = store.get();
  store.set({ ...applyHealth(st, vals, dayKey()), healthSetup: true });
  const parts = [];
  if (vals.steps != null) parts.push(fmt(vals.steps) + ' Schritte');
  if (vals.sleep) parts.push(vals.sleep + ' Std. Schlaf');
  if (vals.weight) parts.push(vals.weight + ' kg');
  if (vals.rhr) parts.push('Ruhepuls ' + vals.rhr);
  if (vals.active) parts.push(vals.active + ' aktive kcal');
  toast('Aus Apple Health: ' + parts.join(', '));
}

/** Knopf «Apple-Health-Werte einfügen». */
export function HealthPaste({ compact }) {
  const [manual, setManual] = useState(false);
  const [txt, setTxt] = useState('');
  const s = store.get();
  const log = (s.life || {})[dayKey()] || {};
  const paste = async () => {
    try {
      const t = await navigator.clipboard.readText();
      const v = parseHealth(t);
      if (v) { apply(v); return; }
      toast('In der Zwischenablage sind keine Health-Werte. Zuerst den Kurzbefehl ausführen.');
    } catch (e) {
      setManual(true);
    }
  };
  if (manual) return html`<section class="card edge">
    <span class="lbl">Health-Werte einfügen</span>
    <textarea class="inp" rows="2" placeholder="Hier lange tippen → Einsetzen" value=${txt} onInput=${(e) => setTxt(e.target.value)}></textarea>
    <div class="grid2"><button class="btn ghost sm" onClick=${() => setManual(false)}>Abbrechen</button>
    <button class="btn sm" onClick=${() => { const v = parseHealth(txt); if (v) { apply(v); setManual(false); } else toast('Kein gültiger Health-Text.'); }}>Übernehmen</button></div>
  </section>`;
  return html`<button class=${'card press' + (compact ? '' : ' edge')} style="border-width:1px;text-align:left;color:inherit;flex-direction:row;align-items:center" onClick=${paste}>
    <div class="icon-box" style="background:#3A1020"><svg width="20" height="20" viewBox="0 0 24 24" fill="#FF375F" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.3C1 8.4 3 5 6.4 5c2 0 3.6 1.1 4.6 2.6l1 1.5 1-1.5C14 6.1 15.6 5 17.6 5 21 5 23 8.4 21.6 11.7 19.5 16.4 12 21 12 21z"/></svg></div>
    <div style="flex:1"><div style="font-weight:700">Apple-Health-Werte einfügen</div><div class="xs muted">${log.healthAt ? 'Zuletzt heute ' + new Date(log.healthAt).toTimeString().slice(0, 5) + ' übernommen' : 'Nach dem Kurzbefehl hier tippen'}</div></div>
  </button>`;
}

/** Route #/import?steps=…: Werte aus der URL übernehmen (falls in Safari geöffnet). */
export function Import() {
  useEffect(() => {
    const q = location.hash.split('?')[1] || '';
    const v = parseHealth('FITAPP;' + q.replace(/&/g, ';'));
    if (v) apply(v); else toast('Keine Health-Werte im Link gefunden.');
    go('home');
  }, []);
  return null;
}

const TEMPLATE = 'FITAPP;steps=[Statistik];weight=[Gewicht]';

export function ShortcutGuide() {
  const [open, setOpen] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(TEMPLATE); toast('Vorlage kopiert'); } catch (e) { toast('Kopieren nicht möglich'); }
  };
  return html`<section class="card">
    <button class="between" style="background:none;border:0;padding:0;color:inherit" onClick=${() => setOpen(!open)}><span class="lbl">Apple Health verbinden (Kurzbefehl)</span><span class="muted">${open ? '−' : '+'}</span></button>
    <p class="small soft" style="line-height:1.5">Web-Apps dürfen Health nicht direkt lesen. Ein Kurzbefehl holt deine Schritte (und optional Gewicht) aus Health und kopiert sie. In der App tippst du dann auf «Apple-Health-Werte einfügen».</p>
    ${open ? html`<ol style="margin:0;padding-left:20px;display:flex;flex-direction:column;gap:10px" class="small soft">
      <li style="line-height:1.5">App <b>Kurzbefehle</b> öffnen → oben rechts <b>+</b>. Namen oben antippen und <b>Fitness Health</b> nennen.</li>
      <li style="line-height:1.5">Aktion <b>Health-Messungen suchen</b> (engl. «Find Health Samples») hinzufügen. Typ: <b>Schritte</b>, Filter: <b>Startdatum ist heute</b>. Beim ersten Ausführen fragt iOS nach der Health-Berechtigung: erlauben.</li>
      <li style="line-height:1.5">Aktion <b>Statistik berechnen</b> («Calculate Statistics») → <b>Summe</b> von «Health-Messungen».</li>
      <li style="line-height:1.5"><i>Optional Gewicht:</i> nochmals <b>Health-Messungen suchen</b> mit Typ <b>Gewicht</b>, sortiert nach <b>Startdatum, Neueste zuerst</b>, <b>Limit 1</b>.</li>
      <li style="line-height:1.5">Aktion <b>Text</b> mit genau diesem Inhalt; die Teile in eckigen Klammern ersetzt du durch die blauen Variablen (antippen → «Variable auswählen»):<br/>
        <code style="display:block;margin-top:6px;background:#0B0E14;border-radius:10px;padding:8px 10px;color:var(--light);font-size:13px;word-break:break-all">${TEMPLATE}</code>
        <button class="mini" style="margin-top:6px" onClick=${copy}>Vorlage kopieren</button><br/>
        Ohne Gewicht einfach <code>;weight=…</code> weglassen. Weitere Felder, falls du willst: <code>;rhr=</code> (Ruhepuls), <code>;active=</code> (aktive Kalorien), <code>;sleep=</code> (Stunden).</li>
      <li style="line-height:1.5">Aktion <b>In Zwischenablage kopieren</b> und danach <b>Mitteilung anzeigen</b> («Health-Werte kopiert») hinzufügen. Fertig.</li>
      <li style="line-height:1.5">Kurzbefehl ausführen, diese App öffnen und auf <b>Apple-Health-Werte einfügen</b> tippen (Dashboard oder Lebensqualität). iOS fragt einmal, ob die App einsetzen darf: <b>Einsetzen erlauben</b>.</li>
      <li style="line-height:1.5"><i>Automatisch:</i> In Kurzbefehle → <b>Automation</b> → <b>Neue Automation</b> → <b>Tageszeit</b> (z. B. 21:00, täglich) → <b>Sofort ausführen</b> → Kurzbefehl «Fitness Health». Du kannst ihn auch als Widget auf den Home-Bildschirm legen.</li>
    </ol>` : null}
  </section>`;
}
