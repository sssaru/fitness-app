// Vorlagen für Trainingspläne (aus dem Prototyp). Werden beim ersten Start in die eigenen Pläne kopiert.
import { exerciseIdByName } from './exercises.js';

const e = (name, sets, reps, rest, unit) => ({ exId: exerciseIdByName(name), sets, reps, rest, unit: unit || 'x' });
const t = (name) => e(name, 2, 30, 10, 's');

export const DEFAULT_PLANS = [
  {
    id: 'push', name: 'Push', kind: 'split', muscles: 'Brust, Schultern & Trizeps',
    exercises: [e('Bankdrücken', 4, 8, 120), e('Schrägbankdrücken KH', 3, 10, 90), e('Schulterdrücken', 3, 10, 90), e('Seitheben', 3, 15, 60), e('Trizepsdrücken Kabel', 3, 12, 60)],
  },
  {
    id: 'pull', name: 'Pull', kind: 'split', muscles: 'Rücken & Bizeps',
    exercises: [e('Klimmzüge', 4, 8, 120), e('Langhantelrudern', 4, 10, 90), e('Face Pulls', 3, 15, 60), e('Bizepscurls', 3, 12, 60)],
  },
  {
    id: 'beine', name: 'Beine', kind: 'split', muscles: 'Quadrizeps, Beinbeuger, Gesäss & Waden',
    exercises: [e('Kniebeugen', 4, 6, 150), e('Beinpresse', 3, 12, 90), e('Beinbeuger', 3, 12, 60), e('Wadenheben', 4, 15, 45)],
  },
  {
    id: 'cardio', name: 'Cardio', kind: 'cardio', muscles: 'Laufband oder Velo, lockere Zone 2',
    exercises: [e('Laufband (Zone 2)', 1, 30, 0, 'min'), e('Rudergerät', 1, 15, 0, 'min')],
  },
];

export const HOME_PROGRAMS = [
  {
    id: 'home_7min', name: '7-Minuten-Workout', kind: 'home', short: '7-Minuten',
    desc: '12 Übungen, je 30 s Belastung und 10 s Pause. 2–3 Runden für ein volles Training. Der Klassiker unter den Home-Workouts.',
    time: '7 Min. pro Runde', gear: 'Stuhl & Wand', level: 'Alle Level', src: 'ACSM Health & Fitness Journal (2013)',
    exercises: [t('Hampelmann'), t('Wandsitzen'), e('Liegestütze', 2, 12, 10), t('Crunches'), t('Step-ups auf Stuhl'), e('Kniebeugen ohne Gewicht', 2, 15, 10), t('Trizeps-Dips am Stuhl'), t('Unterarmstütz (Plank)'), t('Skippings an Ort'), e('Ausfallschritte', 2, 12, 10), t('Liegestütz mit Rotation'), t('Seitstütz')],
  },
  {
    id: 'home_rr', name: 'Bodyweight-Grundprogramm', kind: 'home', short: 'Bodyweight-Routine',
    desc: 'Kraftaufbau nur mit Körpergewicht: drei Übungspaare plus Core-Triplet, je 3 × 5–8. Immer die schwerste Variante wählen, die sauber klappt.',
    time: '40–60 Min.', gear: 'Tisch, Stuhl, ev. Stange', level: 'Einsteiger bis Profi', src: 'Recommended Routine der r/bodyweightfitness-Community',
    exercises: [e('Negativ-Klimmzüge', 3, 5, 90), e('Split Squats', 3, 8, 90), e('Dips am Stuhl', 3, 8, 90), e('Einbeiniges Kreuzheben', 3, 8, 90), e('Tischrudern (Inverted Row)', 3, 8, 90), e('Liegestütze', 3, 8, 90), e('Plank / Ab-Rollout', 3, 10, 60), e('Seitstütz / Pallof Press', 3, 10, 60), e('Superman / Reverse Hyper', 3, 10, 60)],
  },
  {
    id: 'home_anf', name: 'Anfänger Ganzkörper', kind: 'home', short: 'Anfänger',
    desc: 'Fünf Grundübungen für den Einstieg, 3 Sätze pro Übung. Ideal für die ersten Wochen zuhause.',
    time: '25 Min.', gear: 'Ohne Geräte', level: 'Anfänger', src: 'Hevy, «Best Home Workout»',
    exercises: [e('Negativ-Klimmzüge', 3, 5, 60), e('Kniebeugen ohne Gewicht', 3, 12, 60), e('Glute Bridge', 3, 12, 60), e('Liegestütze auf Knien', 3, 10, 60), e('Ausfallschritte', 3, 10, 60)],
  },
  {
    id: 'home_kh', name: 'Kurzhantel Push', kind: 'home', short: 'Kurzhantel',
    desc: 'Tag 1 (Push) des 3-Tage-Splits mit Kurzhanteln. Pull- und Beintag kannst du als eigene Pläne anlegen.',
    time: '45 Min.', gear: 'Kurzhanteln', level: 'Anfänger bis Mittel', src: 'Hevy, «Best Home Workout»',
    exercises: [e('Bodendrücken mit KH', 4, 10, 90), e('Schulterdrücken mit KH', 4, 10, 90), e('Seitheben', 3, 12, 60), e('Trizepsstrecken mit KH', 3, 15, 60)],
  },
  {
    id: 'home_hiit', name: '20-Minuten-HIIT', kind: 'home', short: '20-Min-HIIT',
    desc: 'Nach dem Aufwärmen fünf Übungen à 40 s mit 30 s Pause, 3 Runden. Kurz, intensiv, viel Kalorienverbrauch.',
    time: '20 Min.', gear: 'Ohne Geräte', level: 'Mittel', src: 'Hevy, «Best Home Workout» (Struktur)',
    exercises: [e('Burpees', 3, 40, 30, 's'), e('Mountain Climbers', 3, 40, 30, 's'), e('Sprung-Kniebeugen', 3, 40, 30, 's'), e('Liegestütze', 3, 12, 30), e('Skippings an Ort', 3, 40, 30, 's')],
  },
];

export const DEFAULT_NOTES = {};

export const DEFAULT_TODOS = [
  { id: 't-wasser', title: '2.5 l Wasser trinken', repeat: 'daily', time: '10:00', cat: 'Gesundheit' },
  { id: 't-protein', title: 'Proteinshake nach dem Training', repeat: 'daily', time: '', cat: 'Ernährung' },
];
