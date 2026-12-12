# Fitness – Web-App fürs iPhone

Persönlicher Trainingsbegleiter als installierbare Web-App (PWA). Läuft offline, alle Daten bleiben lokal auf dem Gerät.

**Funktionen:** Onboarding mit Kalorienanalyse · Dashboard mit Trainingsvorschlag · Trainingspläne aus der Übungsbibliothek (Sätze, Wdh., Pause, Notizen, eigene Übungen, Home-Programme) · Aktives Training mit Pausen-Timer, Aufwärmsatz, Plattenrechner, Übung tauschen und Animationen · Automatische Progression · Kraft-Rating mit 1RM · Muskel-Map mit Levels und Level-up · Wochen- und Jahresanalyse · Körperanalyse mit allen Unique/InBody-Werten inkl. Segmenten, Bewertung, Erklärungen, Tipps und Verlaufsdiagrammen · Gesundheits-Auswertung mit gesundheitlichem Alter · Ernährungstagebuch mit Lebensmittel-Datenbank und Open-Food-Facts-Suche · Apple Health per Kurzbefehl · Planer mit To-dos · Lebensqualität (Schlaf, Schritte, Wasser, Ernährung, Stimmung) · XP & Level · Backup-Export/-Import.

## Auf dem iPhone installieren
1. Link in **Safari** öffnen.
2. Unten auf **Teilen** tippen → **Zum Home-Bildschirm**.
3. App über das neue Symbol starten. Sie läuft dann im Vollbild und auch ohne Internet.

Tipp: Unter *Einstellungen → Backup exportieren* regelmässig eine Sicherung in iCloud Drive ablegen.

## Aufbau
```
index.html, manifest.webmanifest, sw.js   PWA-Hülle (sw.js wird generiert)
css/app.css                               Design (Schwarz/Weiss/Blau)
src/core/   reine Logik ohne Browser-Abhängigkeit – wiederverwendbar für die native App
  exercises.js  Übungsbibliothek & Muskeln
  programs.js   Vorlagen für Pläne
  calc.js       Kalorien, Makros, 1RM, Plattenrechner
  strength.js   Kraft-Rating & Muskel-Level
  analytics.js  Wochenanalyse, Vorschlag, Progression, XP, Lebensqualität, To-dos
  workout.js    Trainingsablauf
  bodycomp.js   Körperanalyse: Felder, Bewertung, Gesundheitsauswertung
  foods.js      Lebensmittel-Datenbank & Nährwerte
  healthimport.js  Werte aus dem iOS-Kurzbefehl
  store.js      Zustand + austauschbarer Speicher-Adapter
src/ui/     Oberfläche (Preact + htm, ohne Build-Schritt)
vendor/     Preact/htm (MIT-Lizenz)
tests/      node --test tests/core.test.mjs
```

## Entwickeln
Kein Build nötig. Lokal starten: `python -m http.server` im Ordner, dann http://localhost:8000 öffnen.
Nach Änderungen `node scripts/gen-sw.mjs .` ausführen, damit der Offline-Cache die neue Version lädt.

## Später: native App
Die Logik in `src/core/` ist reines JavaScript und kann in einer Expo/React-Native-App direkt importiert werden. Dort kommen Apple Health (Schritte, Schlaf), Spotify, Push-Erinnerungen und Kalender-Import dazu; der Speicher-Adapter in `store.js` wird durch AsyncStorage/SQLite ersetzt.
