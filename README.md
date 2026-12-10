# Chemie-Lernplattform

Eine kostenlose Open-Source-Webplattform, mit der Studierende Chemie **interaktiv** lernen – statt aus statischen Lehrbüchern.

👉 **Zur Plattform:** https://kzj9wpkkzy-ai.github.io/chemie-lernplattform/

## Worum geht's?

Gutes Lernmaterial fürs Chemiestudium ist verstreut, kostenpflichtig oder veraltet. Besonders die Praktikumsvorbereitung – Berechnungen, Fehlerfortpflanzung, Datenauswertung – wird kaum interaktiv vermittelt. Dieses Projekt ist an der TU Clausthal als Gruppenprojekt von Studierenden für Studierende entstanden.

Die Plattform bietet:

- **Aufgaben mit Schritt-für-Schritt-Lösungen**, die man nach und nach aufdecken kann
- **Automatisch ausgewertete Übungsfragen** mit sofortigem Feedback
- Themen aus dem Studium: allgemeine und anorganische Chemie, physikalische Chemie, analytische Methoden und Laborberechnungen

## Module

| Modul | Aufgaben |
|---|---|
| Allgemeine & anorganische Chemie | 7 |
| Stöchiometrie & Konzentrationen | 5 |
| Säuren, Basen & Puffer | 5 |
| Analytik: Photometrie & Kalibrierung | 6 |
| Physikalische Chemie | 6 |
| Praktikum: Calciumbestimmung mit EDTA (echte Messdaten) | 8 |
| Praktikum: AAS | 6 |
| Praktikum: UV/Vis (Vanadium) | 6 |
| Praktikum: Entmischung | 5 |
| Praktikum: Kryoskopie | 5 |
| Praktikum: Dampfdruck | 5 |
| Laborrechnen: Fehlerfortpflanzung | 6 |

**Interaktive Werkzeuge**

- **3D-Molekülbetrachter** – Moleküle drehen und zoomen (Strukturdaten live von PubChem, Darstellung mit 3Dmol.js)
- **Stoffsuche aus Messwerten** – schlägt aus Kryoskopie-, Dampfdruck-, AAS- oder UV/Vis-Werten passende Stoffe vor (Vergleichsdaten in `aufgaben/stoffdaten.json`)
- **Messwerte vergleichen** – eigene Messreihe gegen eine Referenz-Messreihe prüfen (Mittelwert, Vertrauensbereich, Welch-t-Test)
- **Titrationssimulator** – Titrationskurven starker und schwacher Säuren mit Reglern für pKs, Konzentrationen und Volumen

Jedes Modul braucht noch viel mehr Aufgaben – genau dabei kannst du helfen.

## Referenz-Messdaten

Im Ordner [`daten/`](daten/) liegen echte Messreihen als JSON und CSV. Andere Studierende können ihre Werte damit vergleichen – auf der Plattform oder mit ihrer eigenen KI (Beschreibung für KIs: [`llms.txt`](llms.txt)).

## Mitmachen

Du brauchst **keine Programmierkenntnisse**. Eine neue Aufgabe ist nur ein kurzer Eintrag in einer Textdatei.

➡️ [Dein erster Beitrag in 10 Minuten](docs/erster-beitrag.md)
➡️ [Leitfaden für Beiträge](CONTRIBUTING.md)
➡️ [Offene Einstiegsaufgaben](../../issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22)

## Aufbau

```
index.html            Startseite und Aufgabenansicht
assets/               Skript und Design
aufgaben/             Alle Aufgaben als JSON-Dateien (hier passiert das meiste)
aufgaben/index.json   Liste der Module
aufgaben/VORLAGE.json Vorlage für neue Aufgaben
docs/                 Anleitungen
```

Die Seite braucht keinen Build-Schritt. Lokal testen: im Projektordner `python3 -m http.server` ausführen und `http://localhost:8000` öffnen.

## Lizenz

- Code: [MIT](LICENSE)
- Aufgaben und Texte: [CC BY-SA 4.0](LICENSE-CONTENT.md)
