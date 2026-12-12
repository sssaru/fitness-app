// Körperanalyse (BIA, z. B. Unique/InBody): Felder, Bewertung, Erklärungen, Tipps, Gesundheitsauswertung.
// Quellen der Richtwerte: InBody Result Sheet Interpretation (ECW/TBW 0.36–0.39, viszerales Fett < 10,
// ICW:ECW ≈ 3:2), ACE Body-Fat-Kategorien, WHO-BMI-Klassen, FFMI nach Kouri et al. (1995).

export const RATING = ['Schlecht', 'OK', 'Gut', 'Sehr gut'];
export const RATING_COLORS = ['#FF8A65', '#FFB86B', '#93C2FF', '#4D9FFF'];

const TIP = {
  fett: ['Leichtes Kaloriendefizit (ca. 300–500 kcal) statt Crash-Diät.', 'Viel Protein (1.6–2.2 g pro kg), damit die Muskeln bleiben.', 'Krafttraining 3× pro Woche plus tägliche Schritte (8–10\'000).', 'Wenig Alkohol und zuckerhaltige Getränke.'],
  muskel: ['Progressives Krafttraining: Gewicht oder Wdh. regelmässig steigern.', 'Ca. 10–20 Sätze pro Muskelgruppe und Woche.', '1.6–2.2 g Protein pro kg Körpergewicht, verteilt auf 3–5 Mahlzeiten.', '7–9 Stunden Schlaf für die Regeneration.'],
  wasser: ['Ca. 35 ml Wasser pro kg Körpergewicht trinken, an Trainingstagen mehr.', 'Mehr Muskeln = mehr Zellwasser: Krafttraining hilft.', 'Salzreiche Fertigprodukte und viel Alkohol reduzieren.', 'Vor der Messung gleich vorgehen: nüchtern, nicht direkt nach dem Training.'],
  ecw: ['Ausreichend schlafen und Erholungstage einplanen (Entzündung senkt sich).', 'Weniger Salz, mehr Gemüse und kaliumreiche Lebensmittel.', 'Regelmässige Bewegung verbessert die Durchblutung und den Lymphfluss.', 'Werte dauerhaft über 0.39 oder Schwellungen ärztlich abklären lassen.'],
  visz: ['Ausdauertraining (z. B. 150 Min. pro Woche zügig) senkt Bauchfett nachweislich.', 'Zucker, Weissmehl und Alkohol reduzieren.', 'Genug schlafen und Stress abbauen (Cortisol fördert Bauchfett).', 'Krafttraining erhöht den Grundumsatz.'],
  balance: ['Einseitige Übungen einbauen (Kurzhantel, einbeinige Übungen).', 'Mit der schwächeren Seite beginnen und gleich viele Wdh. machen.', 'Unterschiede bis ca. 5 % sind normal (z. B. Schreibhand).'],
  bmr: ['Mehr Muskelmasse erhöht den Grundumsatz.', 'Nicht zu stark und zu lange im Defizit essen.', 'Genug Protein und Schlaf.'],
};

// type: 'in' = Eingabe, 'calc' = berechnet (Eingabe überschreibt)
export const GROUPS = [
  { id: 'basis', name: 'Grundwerte', keys: ['gewicht', 'bmi', 'kfa', 'fettKg', 'ffm', 'muskel', 'smm', 'visz', 'bmr'] },
  { id: 'wasser', name: 'Körperwasser', keys: ['wasserL', 'wasser', 'izw', 'ezw', 'ecw'] },
  { id: 'fettSeg', name: 'Fettmasse nach Segment', keys: ['fatArmR', 'fatArmL', 'fatTrunk', 'fatLegR', 'fatLegL'] },
  { id: 'magerSeg', name: 'Magermasse nach Segment', keys: ['leanArmR', 'leanArmL', 'leanTrunk', 'leanLegR', 'leanLegL'] },
  { id: 'muskelSeg', name: 'Muskeln nach Segment', keys: ['musArmR', 'musArmL', 'musTrunk', 'musLegR', 'musLegL'] },
];

const SEG = (kind, part) => ({ ArmR: 'Arm rechts', ArmL: 'Arm links', LegR: 'Bein rechts', LegL: 'Bein links', Trunk: 'Rumpf' }[part]);

export const METRICS = {
  gewicht: { label: 'Gewicht', unit: 'kg', good: 0, desc: 'Dein Körpergewicht. Allein sagt es wenig aus: wichtiger ist, wie viel davon Muskeln, Fett und Wasser sind.', tips: TIP.fett },
  bmi: { label: 'BMI', unit: '', calc: true, good: -1, desc: 'Body-Mass-Index = Gewicht ÷ Grösse². Grobe Einteilung der WHO: 18.5–24.9 Normalgewicht, 25–29.9 Übergewicht, ab 30 Adipositas. Bei viel Muskelmasse ist der BMI wenig aussagekräftig, deshalb zählt der Körperfettanteil mehr.', tips: TIP.fett },
  kfa: { label: 'Körperfett', unit: '%', good: -1, desc: 'Anteil der Fettmasse am Körpergewicht (Unterhautfett, Organfett und Fett im Muskel). Richtwerte (ACE): Männer 6–13 % Athlet, 14–17 % fit, 18–24 % durchschnittlich, ab 25 % zu hoch. Frauen 14–20 % Athletin, 21–24 % fit, 25–31 % durchschnittlich, ab 32 % zu hoch.', tips: TIP.fett },
  fettKg: { label: 'Körperfett', unit: 'kg', calc: true, good: -1, desc: 'Fettmasse in Kilogramm. Etwas Fett ist lebenswichtig (Hormone, Energiespeicher, Schutz der Organe). Bewertet wird über den Körperfettanteil.', tips: TIP.fett },
  ffm: { label: 'Fettfreie Masse', unit: 'kg', calc: true, good: 1, desc: 'Alles ausser Fett: Muskeln, Knochen, Organe und Wasser (Gewicht minus Fettmasse). Bewertet wird sie über den FFMI (fettfreie Masse ÷ Grösse²): Männer ca. 18–20 durchschnittlich, 20–22 gut, über 22 sehr gut. Frauen ca. 14–15, 15–17, über 17.', tips: TIP.muskel },
  muskel: { label: 'Muskelmasse', unit: 'kg', good: 1, desc: 'Gesamte Muskelmasse inkl. Herz- und glatter Muskulatur und des Wassers darin. Steigt sie über die Zeit, baust du Muskeln auf.', tips: TIP.muskel },
  smm: { label: 'Skelettmuskelmasse', unit: 'kg', good: 1, desc: 'Die Muskeln, die an den Knochen hängen und die du trainieren kannst. Sie schützt vor Verletzungen, stützt den Stoffwechsel und ist im Alter einer der wichtigsten Gesundheitsfaktoren. Richtwert als Anteil am Gewicht: Männer über ca. 38 %, Frauen über ca. 28 % ist gut.', tips: TIP.muskel },
  visz: { label: 'Viszerales Fett', unit: 'Level', good: -1, desc: 'Fett im Bauchraum rund um die Organe. Es ist stoffwechselaktiv und erhöht das Risiko für Diabetes, Herz-Kreislauf-Erkrankungen und Schlaganfall. InBody empfiehlt ein Level unter 10.', tips: TIP.visz },
  bmr: { label: 'Grundumsatz', unit: 'kcal', good: 1, desc: 'Kalorien, die dein Körper in völliger Ruhe pro Tag verbraucht (Atmung, Herz, Gehirn, Organe). Je mehr fettfreie Masse, desto höher.', tips: TIP.bmr },
  wasserL: { label: 'Körperwasser', unit: 'l', good: 1, desc: 'Gesamtes Wasser im Körper (Zellwasser + Wasser ausserhalb der Zellen). Muskeln bestehen zu rund 75 % aus Wasser, Fett nur zu etwa 10–20 %. Mehr Muskeln heisst also mehr Körperwasser.', tips: TIP.wasser },
  wasser: { label: 'Körperwasser', unit: '%', calc: true, good: 1, desc: 'Wasser als Anteil am Körpergewicht. Richtwerte: Männer ca. 50–65 %, Frauen ca. 45–60 %. Ein tiefer Wert hängt meist mit hohem Körperfett zusammen.', tips: TIP.wasser },
  izw: { label: 'Intrazelluläres Wasser', unit: 'l', good: 1, desc: 'Wasser IN den Körperzellen, vor allem in den Muskelzellen. Es zeigt, wie viel «aktive» Zellmasse du hast. Gesund ist ein Verhältnis von etwa 3 : 2 zum extrazellulären Wasser (ca. 60 % des Körperwassers).', tips: TIP.muskel },
  ezw: { label: 'Extrazelluläres Wasser', unit: 'l', good: 0, desc: 'Wasser AUSSERHALB der Zellen: im Blut, in der Lymphe und zwischen den Zellen. Steigt es stärker als das Zellwasser, kann das auf Wassereinlagerungen, Schwellungen oder Entzündungen hindeuten (z. B. nach hartem Training, viel Salz, zu wenig Schlaf).', tips: TIP.ecw },
  ecw: { label: 'Wasser-Verhältnis (EZW/GKW)', unit: '', calc: true, good: 0, desc: 'Extrazelluläres Wasser geteilt durch das gesamte Körperwasser. Laut InBody ist 0.360–0.390 normal, Durchschnitt etwa 0.380. Über 0.390 deutet auf Wassereinlagerungen oder Entzündungen hin.', tips: TIP.ecw },
};
for (const [kind, label, good, tips, extra] of [
  ['fat', 'Fettmasse', -1, TIP.fett, 'Fett lässt sich nicht gezielt an einer Stelle abbauen («Spot Reduction» funktioniert nicht). Es sinkt mit dem gesamten Körperfett. Der Rumpf speichert bei den meisten am meisten.'],
  ['lean', 'Magermasse', 1, TIP.balance, 'Magermasse = fettfreie Masse eines Körperteils (Muskeln, Wasser, Knochen ohne Fett). Wichtig ist, dass links und rechts ähnlich sind und die Beine den Oberkörper tragen können.'],
  ['mus', 'Muskeln', 1, TIP.balance, 'Muskelmasse eines Körperteils. Vergleiche links und rechts: Unterschiede über 5–10 % zeigen ein Ungleichgewicht, das Verletzungen begünstigen kann.'],
]) {
  for (const part of ['ArmR', 'ArmL', 'Trunk', 'LegR', 'LegL']) {
    METRICS[kind + part] = { label: label + ' ' + SEG(kind, part), short: SEG(kind, part), unit: 'kg', good, seg: kind, part, desc: extra, tips };
  }
}

/** Berechnete Werte ergänzen (wenn nicht selbst eingetragen). */
export function complete(m, profile) {
  const o = { ...m };
  const n = (k) => (o[k] === '' || o[k] == null ? null : Number(o[k]));
  const h = Number(profile && profile.height) / 100;
  if (n('bmi') == null && n('gewicht') && h) o.bmi = round(n('gewicht') / (h * h), 1);
  if (n('fettKg') == null && n('gewicht') && n('kfa') != null) o.fettKg = round(n('gewicht') * n('kfa') / 100, 1);
  if (n('kfa') == null && n('gewicht') && n('fettKg') != null) o.kfa = round((n('fettKg') / n('gewicht')) * 100, 1);
  if (n('ffm') == null && n('gewicht') && n('fettKg') != null) o.ffm = round(n('gewicht') - n('fettKg'), 1);
  if (n('wasserL') == null && n('izw') != null && n('ezw') != null) o.wasserL = round(n('izw') + n('ezw'), 1);
  if (n('wasser') == null && n('wasserL') && n('gewicht')) o.wasser = round((n('wasserL') / n('gewicht')) * 100, 1);
  if (n('ecw') == null && n('ezw') && n('wasserL')) o.ecw = round(n('ezw') / n('wasserL'), 3);
  return o;
}
const round = (x, d) => Math.round(x * 10 ** d) / 10 ** d;

function band(v, edges) {
  // edges: [[max, rating], ...] aufsteigend
  for (const [max, r] of edges) if (v < max) return r;
  return edges[edges.length - 1][1];
}

/** Bewertung 0–3 oder null (keine allgemeine Norm). */
export function rate(key, m, profile) {
  const v = m[key];
  if (v === '' || v == null || Number.isNaN(Number(v))) return null;
  const x = Number(v);
  const w = profile && profile.sex === 'w';
  const h = Number(profile && profile.height) / 100;
  switch (key) {
    case 'bmi': return band(x, [[17, 0], [18.5, 1], [20, 2], [25, 3], [30, 1], [Infinity, 0]]);
    case 'kfa': case 'fettKg': {
      const p = key === 'kfa' ? x : m.kfa != null ? Number(m.kfa) : null;
      if (p == null) return null;
      return w ? band(p, [[14, 1], [21, 3], [25, 2], [32, 1], [Infinity, 0]]) : band(p, [[6, 1], [14, 3], [18, 2], [25, 1], [Infinity, 0]]);
    }
    case 'ffm': {
      if (!h) return null;
      const f = x / (h * h);
      return w ? band(f, [[13, 0], [15, 1], [17, 2], [Infinity, 3]]) : band(f, [[17, 0], [19, 1], [22, 2], [Infinity, 3]]);
    }
    case 'smm': {
      if (!m.gewicht) return null;
      const p = (x / m.gewicht) * 100;
      return w ? band(p, [[24, 0], [28, 1], [32, 2], [Infinity, 3]]) : band(p, [[33, 0], [38, 1], [43, 2], [Infinity, 3]]);
    }
    case 'visz': return band(x, [[6, 3], [10, 2], [15, 1], [Infinity, 0]]);
    case 'wasser': return w ? band(x, [[40, 0], [45, 1], [50, 2], [60, 3], [Infinity, 2]]) : band(x, [[45, 0], [50, 1], [55, 2], [65, 3], [Infinity, 2]]);
    case 'ecw': return band(x, [[0.36, 2], [0.385, 3], [0.39, 2], [0.4, 1], [Infinity, 0]]);
    case 'ezw': case 'izw': {
      const r = m.ecw != null ? Number(m.ecw) : null;
      return r == null ? null : rate('ecw', { ecw: r }, profile);
    }
    default: {
      const M = METRICS[key];
      if (M && (M.seg === 'lean' || M.seg === 'mus') && M.part !== 'Trunk') {
        const other = key.endsWith('R') ? key.slice(0, -1) + 'L' : key.slice(0, -1) + 'R';
        const o = Number(m[other]);
        if (!o) return null;
        const diff = (Math.abs(x - o) / Math.max(x, o)) * 100;
        return band(diff, [[3, 3], [6, 2], [10, 1], [Infinity, 0]]);
      }
      return null;
    }
  }
}

/** Kurztext zur Bewertung. */
export function rateNote(key, m, profile) {
  const M = METRICS[key];
  const h = Number(profile && profile.height) / 100;
  if (key === 'ffm' && h && m.ffm) return 'FFMI ' + (m.ffm / (h * h)).toFixed(1);
  if (key === 'smm' && m.gewicht && m.smm) return ((m.smm / m.gewicht) * 100).toFixed(0) + ' % vom Gewicht';
  if (M && M.seg && M.part !== 'Trunk' && (M.seg === 'lean' || M.seg === 'mus')) {
    const other = key.endsWith('R') ? key.slice(0, -1) + 'L' : key.slice(0, -1) + 'R';
    if (m[other]) return 'Unterschied L/R ' + ((Math.abs(m[key] - m[other]) / Math.max(m[key], m[other])) * 100).toFixed(1) + ' %';
  }
  return '';
}

/** Alle Messungen ergänzt, sortiert. */
export function history(body, profile) {
  return body.map((b) => complete(b, profile)).sort((a, b) => a.date.localeCompare(b.date));
}

// ---------- Gesundheitsauswertung ----------
export function healthReport({ profile, body, life, weekCounts, now = new Date() }) {
  const ageDays = profile.createdAt ? (now - profile.createdAt) / 86400000 : 999;
  const hist = history(body, profile);
  const m = hist[hist.length - 1] || complete({ gewicht: profile.weight }, profile);
  const age = Number(profile.age) || 30;
  const items = [];
  const add = (name, r, years, text) => items.push({ name, r, years, text });
  const R = (k) => rate(k, m, profile);
  const adj = (r, map) => (r == null ? null : map[r]);

  const kfa = R('kfa');
  if (kfa != null) add('Körperfett', kfa, adj(kfa, [5, 2, -1, -3]), m.kfa + ' %');
  else { const b = R('bmi'); if (b != null) add('BMI', b, adj(b, [4, 2, 0, -1]), m.bmi + ''); }
  const vz = R('visz');
  if (vz != null) add('Viszerales Fett', vz, adj(vz, [6, 3, 0, -2]), 'Level ' + m.visz);
  const mus = R('smm') != null ? R('smm') : R('ffm');
  if (mus != null) add('Muskulatur', mus, adj(mus, [3, 1, -1, -3]), rateNote(R('smm') != null ? 'smm' : 'ffm', m, profile));
  const ec = R('ecw');
  if (ec != null) add('Wasserhaushalt', ec, adj(ec, [4, 2, 0, -1]), 'EZW/GKW ' + m.ecw);

  // Lebensstil (letzte 7 Tage)
  const days = [];
  for (let i = 0; i < 7; i++) { const d = new Date(now); d.setDate(d.getDate() - i); days.push(life[keyOf(d)] || {}); }
  const avg = (k) => { const v = days.map((d) => Number(d[k])).filter((x) => x > 0); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
  const sleep = avg('sleep');
  if (sleep != null) { const r = sleep >= 7 && sleep <= 9 ? 3 : sleep >= 6.5 ? 2 : sleep >= 6 ? 1 : 0; add('Schlaf', r, [2, 1, 0, -1][r], sleep.toFixed(1) + ' Std. im Schnitt'); }
  const steps = avg('steps');
  if (steps != null) { const r = steps >= 10000 ? 3 : steps >= 7500 ? 2 : steps >= 5000 ? 1 : 0; add('Schritte', r, [2, 1, 0, -1][r], Math.round(steps) + ' pro Tag'); }
  const rhr = avg('rhr');
  if (rhr != null) { const r = rhr < 60 ? 3 : rhr < 70 ? 2 : rhr < 80 ? 1 : 0; add('Ruhepuls', r, [3, 1, 0, -2][r], Math.round(rhr) + ' Schläge/Min.'); }
  if (weekCounts && (weekCounts.some((x) => x > 0) || ageDays >= 28)) {
    const t = weekCounts.reduce((a, b) => a + b, 0) / weekCounts.length;
    const r = t >= 3 ? 3 : t >= 2 ? 2 : t >= 1 ? 1 : 0;
    add('Training', r, [3, 1, -1, -2][r], t.toFixed(1) + ' × pro Woche (4 Wochen)');
  }
  const years = items.reduce((a, x) => a + (x.years || 0), 0);
  const healthAge = Math.max(18, Math.round(age + years));
  const rated = items.filter((x) => x.r != null);
  const score = rated.length ? Math.round((rated.reduce((a, x) => a + x.r, 0) / (rated.length * 3)) * 100) : null;
  return {
    m, hist, items, healthAge, age, score,
    verdict: score == null ? null : score >= 85 ? 3 : score >= 65 ? 2 : score >= 45 ? 1 : 0,
    strengths: rated.filter((x) => x.r >= 2).map((x) => x.name),
    focus: rated.filter((x) => x.r <= 1).map((x) => x.name),
  };
}
function keyOf(d) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

export const FOCUS_TIPS = {
  'Körperfett': TIP.fett, BMI: TIP.fett, 'Viszerales Fett': TIP.visz, Muskulatur: TIP.muskel, Wasserhaushalt: TIP.ecw,
  Schlaf: ['Feste Schlafenszeiten, auch am Wochenende.', 'Eine Stunde vor dem Schlafen keine Bildschirme.', 'Kein Koffein nach 14 Uhr.'],
  Schritte: ['Kurze Spaziergänge nach dem Essen (10 Min.).', 'Treppe statt Lift, eine Haltestelle früher aussteigen.'],
  Ruhepuls: ['Regelmässiges Ausdauertraining (Zone 2) senkt den Ruhepuls.', 'Genug Schlaf, wenig Alkohol, Stress abbauen.'],
  Training: ['Plane feste Trainingstage im Planer ein.', 'Lieber 3 kürzere Einheiten als eine lange.'],
};
