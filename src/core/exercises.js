// Übungsbibliothek. Reine Daten, ohne Browser-Abhängigkeiten (auch für die spätere native App).
// type: 'kg' = Gewicht × Wdh., 'bw' = Körpergewicht (Wdh., optional Zusatzgewicht),
//       'time' = Sekunden halten/Intervall, 'cardio' = Minuten
// muscles: [primär, ...sekundär]; bar: Langhantel (Plattenrechner)

export const MUSCLES = {
  brust: 'Brust',
  schultern: 'Schultern',
  bizeps: 'Bizeps',
  trizeps: 'Trizeps',
  bauch: 'Bauch',
  ruecken: 'Rücken',
  unten: 'Unterer Rücken',
  gesaess: 'Gesäss',
  quad: 'Quadrizeps',
  beinbeuger: 'Beinbeuger',
  waden: 'Waden',
};

// Gruppen für die Wochenanalyse
export const GROUPS = {
  Brust: ['brust'],
  Rücken: ['ruecken', 'unten'],
  Beine: ['quad', 'beinbeuger', 'gesaess', 'waden'],
  Schultern: ['schultern'],
  Bizeps: ['bizeps'],
  Trizeps: ['trizeps'],
  Bauch: ['bauch'],
};

export const CATEGORIES = ['Brust', 'Rücken', 'Beine', 'Schultern', 'Arme', 'Bauch', 'Cardio'];

const L = [
  // name, Kategorie, type, muscles, extra
  ['Bankdrücken', 'Brust', 'kg', ['brust', 'trizeps', 'schultern'], { bar: true }],
  ['Schrägbankdrücken KH', 'Brust', 'kg', ['brust', 'schultern', 'trizeps']],
  ['Schrägbankdrücken Multipresse', 'Brust', 'kg', ['brust', 'schultern', 'trizeps']],
  ['Schrägbank-Flys am Kabel', 'Brust', 'kg', ['brust', 'schultern']],
  ['Butterfly', 'Brust', 'kg', ['brust']],
  ['Kabel-Crossover', 'Brust', 'kg', ['brust']],
  ['Dips', 'Brust', 'bw', ['brust', 'trizeps', 'schultern']],
  ['Liegestütze', 'Brust', 'bw', ['brust', 'trizeps', 'schultern']],
  ['Liegestütze auf Knien', 'Brust', 'bw', ['brust', 'trizeps']],
  ['Liegestütze mit erhöhten Füssen', 'Brust', 'bw', ['brust', 'schultern', 'trizeps']],
  ['Liegestütz mit Rotation', 'Brust', 'time', ['brust', 'bauch']],
  ['Bodendrücken mit KH', 'Brust', 'kg', ['brust', 'trizeps']],

  ['Schulterdrücken', 'Schultern', 'kg', ['schultern', 'trizeps'], { bar: true }],
  ['Schulterdrücken mit KH', 'Schultern', 'kg', ['schultern', 'trizeps']],
  ['Arnold Press', 'Schultern', 'kg', ['schultern', 'trizeps']],
  ['Seitheben', 'Schultern', 'kg', ['schultern']],
  ['Face Pulls', 'Schultern', 'kg', ['schultern', 'ruecken']],
  ['Reverse Flys', 'Schultern', 'kg', ['schultern', 'ruecken']],

  ['Klimmzüge', 'Rücken', 'bw', ['ruecken', 'bizeps']],
  ['Negativ-Klimmzüge', 'Rücken', 'bw', ['ruecken', 'bizeps']],
  ['Latziehen', 'Rücken', 'kg', ['ruecken', 'bizeps']],
  ['Langhantelrudern', 'Rücken', 'kg', ['ruecken', 'bizeps', 'unten'], { bar: true }],
  ['Kabelrudern', 'Rücken', 'kg', ['ruecken', 'bizeps']],
  ['Kurzhantelrudern einarmig', 'Rücken', 'kg', ['ruecken', 'bizeps']],
  ['Tischrudern (Inverted Row)', 'Rücken', 'bw', ['ruecken', 'bizeps']],
  ['Kreuzheben', 'Rücken', 'kg', ['unten', 'beinbeuger', 'gesaess', 'ruecken'], { bar: true }],
  ['Hyperextensions', 'Rücken', 'bw', ['unten', 'gesaess']],
  ['Superman / Reverse Hyper', 'Rücken', 'bw', ['unten', 'gesaess']],

  ['Bizepscurls', 'Arme', 'kg', ['bizeps']],
  ['Hammercurls', 'Arme', 'kg', ['bizeps']],
  ['Trizepsdrücken Kabel', 'Arme', 'kg', ['trizeps']],
  ['French Press', 'Arme', 'kg', ['trizeps']],
  ['Trizepsstrecken mit KH', 'Arme', 'kg', ['trizeps']],
  ['Trizeps-Dips am Stuhl', 'Arme', 'time', ['trizeps', 'brust']],
  ['Dips am Stuhl', 'Arme', 'bw', ['trizeps', 'brust']],

  ['Kniebeugen', 'Beine', 'kg', ['quad', 'gesaess', 'unten'], { bar: true }],
  ['Beinpresse', 'Beine', 'kg', ['quad', 'gesaess']],
  ['Beinstrecker', 'Beine', 'kg', ['quad']],
  ['Beinbeuger', 'Beine', 'kg', ['beinbeuger']],
  ['Rumänisches Kreuzheben', 'Beine', 'kg', ['beinbeuger', 'gesaess', 'unten'], { bar: true }],
  ['Ausfallschritte', 'Beine', 'kg', ['quad', 'gesaess']],
  ['Split Squats', 'Beine', 'kg', ['quad', 'gesaess']],
  ['Bulgarian Split Squats', 'Beine', 'kg', ['quad', 'gesaess']],
  ['Hip Thrust', 'Beine', 'kg', ['gesaess', 'beinbeuger'], { bar: true }],
  ['Glute Bridge', 'Beine', 'bw', ['gesaess', 'beinbeuger']],
  ['Einbeiniges Kreuzheben', 'Beine', 'kg', ['beinbeuger', 'gesaess']],
  ['Wadenheben', 'Beine', 'kg', ['waden']],
  ['Step-ups auf Stuhl', 'Beine', 'time', ['quad', 'gesaess']],
  ['Wandsitzen', 'Beine', 'time', ['quad']],
  ['Sprung-Kniebeugen', 'Beine', 'time', ['quad', 'gesaess', 'waden']],
  ['Kniebeugen ohne Gewicht', 'Beine', 'bw', ['quad', 'gesaess']],

  ['Crunches', 'Bauch', 'bw', ['bauch']],
  ['Plank', 'Bauch', 'time', ['bauch']],
  ['Unterarmstütz (Plank)', 'Bauch', 'time', ['bauch']],
  ['Seitstütz', 'Bauch', 'time', ['bauch']],
  ['Beinheben hängend', 'Bauch', 'bw', ['bauch']],
  ['Plank / Ab-Rollout', 'Bauch', 'bw', ['bauch']],
  ['Seitstütz / Pallof Press', 'Bauch', 'bw', ['bauch']],
  ['Mountain Climbers', 'Bauch', 'time', ['bauch', 'quad']],

  ['Hampelmann', 'Cardio', 'time', ['waden', 'schultern']],
  ['Skippings an Ort', 'Cardio', 'time', ['quad', 'waden']],
  ['Burpees', 'Cardio', 'time', ['quad', 'brust', 'bauch']],
  ['Laufband (Zone 2)', 'Cardio', 'cardio', ['quad', 'waden']],
  ['Velo / Ergometer', 'Cardio', 'cardio', ['quad']],
  ['Rudergerät', 'Cardio', 'cardio', ['ruecken', 'quad']],
  ['Crosstrainer', 'Cardio', 'cardio', ['quad', 'gesaess']],
];

export function slug(name) {
  return name
    .toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export const EXERCISES = L.map(([name, cat, type, muscles, extra]) => ({
  id: slug(name), name, cat, type, muscles, ...(extra || {}),
}));

const BY_ID = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));

/** Übung nach id (auch eigene Übungen aus custom). */
export function getExercise(id, custom = []) {
  return BY_ID[id] || custom.find((c) => c.id === id) || { id, name: id, cat: 'Brust', type: 'kg', muscles: [] };
}

export function exerciseIdByName(name) {
  const id = slug(name);
  if (!BY_ID[id]) throw new Error('Unbekannte Übung: ' + name);
  return id;
}

/** Alternativen mit demselben Hauptmuskel (für «Gerät besetzt?»). */
export function alternatives(id, custom = []) {
  const ex = getExercise(id, custom);
  const all = [...EXERCISES, ...custom];
  return all.filter((e) => e.id !== id && e.muscles[0] === ex.muscles[0] && e.type !== 'cardio').slice(0, 5);
}

export function allExercises(custom = []) {
  return [...EXERCISES, ...custom];
}
